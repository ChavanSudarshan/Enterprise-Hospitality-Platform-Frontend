
import { useEffect, useMemo, useState } from "react";
import {
    Utensils,
    Plus,
    RefreshCw,
    Search,
    ShoppingBag,
    IndianRupee,
    Users,
    BedDouble,
    UserRound,
    CalendarDays,
    CheckCircle2,
    AlertCircle,
    X,
    Minus,
    PlusCircle,
    LoaderCircle,
    ClipboardList
} from "lucide-react";

function FoodOrders() {
    const [orders, setOrders] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [foodItems, setFoodItems] = useState([]);

    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        bookingId: "",
        items: [{ foodItemId: "", quantity: 1 }]
    });

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const cardStyle = {
        background: "var(--card-bg)",
        border: "1px solid var(--border-color)",
        borderRadius: "14px",
        boxShadow: "var(--shadow-sm)"
    };

    const inputStyle = {
        background: "var(--input-bg, var(--card-bg))",
        color: "var(--text-primary)",
        border: "1px solid var(--border-color)"
    };

    const fetchData = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const [ordersRes, bookingsRes, foodRes] = await Promise.all([
                fetch("http://localhost:8080/api/food-orders", { headers }),
                fetch("http://localhost:8080/api/bookings", { headers }),
                fetch("http://localhost:8080/api/food-items", { headers })
            ]);

            if (!ordersRes.ok || !bookingsRes.ok || !foodRes.ok) {
                throw new Error("Failed to load food order data");
            }

            const [ordersData, bookingsData, foodData] = await Promise.all([
                ordersRes.json(),
                bookingsRes.json(),
                foodRes.json()
            ]);

            setOrders(ordersData);
            setBookings(bookingsData);
            setFoodItems(foodData.filter(item => item.available));

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const checkedInBookings = bookings.filter(
        booking => booking.status === "CHECKED_IN"
    );

    const addItemRow = () => {
        setFormData(prev => ({
            ...prev,
            items: [
                ...prev.items,
                { foodItemId: "", quantity: 1 }
            ]
        }));
    };

    const removeItemRow = (index) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const updateItemRow = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.map((item, i) =>
                i === index
                    ? { ...item, [field]: value }
                    : item
            )
        }));
    };

    const calculateTotal = () => {
        return formData.items.reduce((total, item) => {
            const food = foodItems.find(
                food => Number(food.id) === Number(item.foodItemId)
            );

            return total + (
                food
                    ? Number(food.price) * Number(item.quantity || 0)
                    : 0
            );
        }, 0);
    };

    const getFoodItem = (foodItemId) => {
        return foodItems.find(
            food => Number(food.id) === Number(foodItemId)
        );
    };

    const resetForm = () => {
        setFormData({
            bookingId: "",
            items: [{ foodItemId: "", quantity: 1 }]
        });

        setShowForm(false);
        setError("");
    };

    const openForm = () => {
        setError("");
        setSuccess("");

        setFormData({
            bookingId: "",
            items: [{ foodItemId: "", quantity: 1 }]
        });

        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.bookingId) {
            setError("Please select a booking.");
            return;
        }

        const hasInvalidItem = formData.items.some(
            item =>
                !item.foodItemId ||
                Number(item.quantity) <= 0 ||
                !Number.isInteger(Number(item.quantity))
        );

        if (hasInvalidItem) {
            setError("Please select valid food items and quantities.");
            return;
        }

        const validItems = formData.items;

        try {
            setSaving(true);

            const response = await fetch(
                "http://localhost:8080/api/food-orders",
                {
                    method: "POST",
                    headers: {
                        ...headers,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        bookingId: Number(formData.bookingId),
                        items: validItems.map(item => ({
                            foodItemId: Number(item.foodItemId),
                            quantity: Number(item.quantity)
                        }))
                    })
                }
            );

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to create food order");
            }

            setSuccess("Food order created successfully!");

            setShowForm(false);
            setFormData({
                bookingId: "",
                items: [{ foodItemId: "", quantity: 1 }]
            });

            await fetchData(true);

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const formatDateTime = (dateTime) => {
        if (!dateTime) return "-";

        return new Date(dateTime).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        });
    };

    const formatAmount = (amount) => {
        return `₹${Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    const totalItemsServed = orders.reduce(
        (total, order) =>
            total + (order.items || []).reduce(
                (sum, item) => sum + Number(item.quantity || 0),
                0
            ),
        0
    );

    const totalRevenue = orders.reduce(
        (total, order) => total + Number(order.totalAmount || 0),
        0
    );

    const filteredOrders = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        if (!searchText) return orders;

        return orders.filter(order =>
            String(order.id).includes(searchText) ||
            String(order.bookingId).includes(searchText)
        );
    }, [orders, search]);

    const selectedBooking = checkedInBookings.find(
        booking => Number(booking.id) === Number(formData.bookingId)
    );

    const stats = [
        {
            title: "Total Orders",
            value: orders.length,
            description: "Food orders created",
            icon: ShoppingBag,
            color: "#2563eb",
            background: "rgba(37,99,235,0.12)"
        },
        {
            title: "Items Served",
            value: totalItemsServed,
            description: "Total food quantities ordered",
            icon: Utensils,
            color: "#059669",
            background: "rgba(16,185,129,0.12)"
        },
        {
            title: "Food Revenue",
            value: formatAmount(totalRevenue),
            description: "Total recorded order value",
            icon: IndianRupee,
            color: "#d97706",
            background: "rgba(245,158,11,0.12)"
        },
        {
            title: "Checked-in Guests",
            value: checkedInBookings.length,
            description: "Eligible for food orders",
            icon: Users,
            color: "#8b5cf6",
            background: "rgba(139,92,246,0.12)"
        }
    ];

    return (
        <div className="container-fluid px-0 pb-4">

            {/* PAGE HEADER */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <Utensils size={23} color="#2563eb" />
                        <h2 className="fw-bold mb-0">Food Orders</h2>
                    </div>

                    <p className="text-muted mb-0">
                        Manage guest food orders and restaurant operations
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-primary d-flex align-items-center gap-2"
                        onClick={() => fetchData(true)}
                        disabled={refreshing}
                    >
                        <RefreshCw size={16} />
                        {refreshing ? "Refreshing..." : "Refresh"}
                    </button>

                    <button
                        className="btn btn-primary d-flex align-items-center gap-2"
                        onClick={openForm}
                    >
                        <Plus size={18} />
                        Create Order
                    </button>
                </div>

            </div>

            {/* ALERTS */}
            {success && (
                <div className="alert alert-success d-flex align-items-center gap-2">
                    <CheckCircle2 size={19} />
                    {success}
                    <button
                        className="btn-close ms-auto"
                        onClick={() => setSuccess("")}
                    />
                </div>
            )}

            {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2">
                    <AlertCircle size={19} />
                    {error}
                    <button
                        className="btn-close ms-auto"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            {/* STATISTICS */}
            <div className="row g-3 mb-4">
                {stats.map(stat => {
                    const Icon = stat.icon;

                    return (
                        <div className="col-12 col-sm-6 col-xl-3" key={stat.title}>
                            <div className="p-3 p-md-4 h-100" style={cardStyle}>
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <p className="text-muted small fw-semibold mb-2">
                                            {stat.title}
                                        </p>

                                        <h3 className="fw-bold mb-1">
                                            {stat.value}
                                        </h3>

                                        <small className="text-muted">
                                            {stat.description}
                                        </small>
                                    </div>

                                    <div
                                        className="rounded-3 p-3"
                                        style={{
                                            background: stat.background,
                                            color: stat.color
                                        }}
                                    >
                                        <Icon size={23} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* CREATE FOOD ORDER FORM */}
            {showForm && (
                <div className="p-3 p-md-4 mb-4" style={cardStyle}>

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h5 className="fw-bold mb-1">
                                Create Food Order
                            </h5>

                            <p className="text-muted small mb-0">
                                Select a checked-in guest and add food items
                            </p>
                        </div>

                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={resetForm}
                            disabled={saving}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3 mb-4">

                            <div className="col-md-6">
                                <label className="form-label fw-semibold">
                                    Select Checked-in Booking
                                </label>

                                <select
                                    className="form-select"
                                    style={inputStyle}
                                    value={formData.bookingId}
                                    onChange={e =>
                                        setFormData(prev => ({
                                            ...prev,
                                            bookingId: e.target.value
                                        }))
                                    }
                                    required
                                >
                                    <option value="">Select Booking</option>

                                    {checkedInBookings.map(booking => (
                                        <option key={booking.id} value={booking.id}>
                                            Booking #{booking.id} - {booking.customerName} - Room {booking.roomNumber}
                                        </option>
                                    ))}
                                </select>

                                {checkedInBookings.length === 0 && (
                                    <small className="text-danger">
                                        No currently checked-in bookings available.
                                    </small>
                                )}
                            </div>

                            {selectedBooking && (
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Guest Information
                                    </label>

                                    <div
                                        className="p-3 rounded-3 d-flex align-items-center gap-3"
                                        style={{
                                            background: "var(--body-bg)",
                                            border: "1px solid var(--border-color)"
                                        }}
                                    >
                                        <UserRound color="#2563eb" size={22} />

                                        <div>
                                            <div className="fw-semibold">
                                                {selectedBooking.customerName}
                                            </div>

                                            <small className="text-muted">
                                                Room {selectedBooking.roomNumber}
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            )}

                        </div>

                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="fw-bold mb-0">Order Items</h6>

                            <span className="text-muted small">
                                {formData.items.length} item row(s)
                            </span>
                        </div>

                        {formData.items.map((item, index) => {
                            const food = getFoodItem(item.foodItemId);

                            const itemTotal = food
                                ? Number(food.price) * Number(item.quantity || 0)
                                : 0;

                            return (
                                <div
                                    key={index}
                                    className="row g-3 align-items-end mb-3 p-3 rounded-3"
                                    style={{
                                        background: "var(--body-bg)",
                                        border: "1px solid var(--border-color)"
                                    }}
                                >

                                    <div className="col-12 col-md-5">
                                        <label className="form-label fw-semibold">
                                            Food Item
                                        </label>

                                        <select
                                            className="form-select"
                                            style={inputStyle}
                                            value={item.foodItemId}
                                            onChange={e =>
                                                updateItemRow(
                                                    index,
                                                    "foodItemId",
                                                    e.target.value
                                                )
                                            }
                                            required
                                        >
                                            <option value="">
                                                Select Food Item
                                            </option>

                                            {foodItems.map(food => (
                                                <option key={food.id} value={food.id}>
                                                    {food.name} - ₹{food.price}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-6 col-md-2">
                                        <label className="form-label fw-semibold">
                                            Quantity
                                        </label>

                                        <input
                                            type="number"
                                            className="form-control"
                                            style={inputStyle}
                                            min="1"
                                            step="1"
                                            value={item.quantity}
                                            onChange={e =>
                                                updateItemRow(
                                                    index,
                                                    "quantity",
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="col-6 col-md-3">
                                        <label className="form-label fw-semibold">
                                            Item Total
                                        </label>

                                        <div
                                            className="form-control fw-semibold"
                                            style={inputStyle}
                                        >
                                            {formatAmount(itemTotal)}
                                        </div>
                                    </div>

                                    <div className="col-12 col-md-2">
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
                                            onClick={() => removeItemRow(index)}
                                            disabled={formData.items.length === 1}
                                        >
                                            <Minus size={16} />
                                            Remove
                                        </button>
                                    </div>

                                </div>
                            );
                        })}

                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-3">

                            <button
                                type="button"
                                className="btn btn-outline-primary d-flex align-items-center gap-2"
                                onClick={addItemRow}
                                disabled={foodItems.length === 0}
                            >
                                <PlusCircle size={17} />
                                Add Another Item
                            </button>

                            <div className="text-end">
                                <small className="text-muted d-block">
                                    Order Total
                                </small>

                                <h4 className="fw-bold mb-0">
                                    {formatAmount(calculateTotal())}
                                </h4>
                            </div>

                        </div>

                        {foodItems.length === 0 && (
                            <div className="alert alert-warning mt-3 mb-0">
                                No available food items found. Please contact the admin.
                            </div>
                        )}

                        <div className="d-flex flex-wrap gap-2 mt-4">
                            <button
                                type="submit"
                                className="btn btn-primary d-flex align-items-center gap-2"
                                disabled={
                                    saving ||
                                    checkedInBookings.length === 0 ||
                                    foodItems.length === 0
                                }
                            >
                                {saving ? (
                                    <>
                                        <LoaderCircle size={17} />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={17} />
                                        Create Food Order
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={resetForm}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                        </div>

                    </form>
                </div>
            )}

            {/* FOOD ORDERS TABLE */}
            <div style={cardStyle}>

                <div className="p-3 p-md-4 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-3"
                    style={{ borderColor: "var(--border-color)" }}
                >
                    <div>
                        <h5 className="fw-bold mb-1">All Food Orders</h5>

                        <p className="text-muted small mb-0">
                            {filteredOrders.length} order(s) found
                        </p>
                    </div>

                    <div className="position-relative" style={{ width: "min(100%, 280px)" }}>
                        <Search
                            size={17}
                            className="position-absolute text-muted"
                            style={{
                                left: "12px",
                                top: "50%",
                                transform: "translateY(-50%)"
                            }}
                        />

                        <input
                            type="text"
                            className="form-control ps-5"
                            style={inputStyle}
                            placeholder="Search order or booking ID..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" />
                        <p className="text-muted mt-3 mb-0">
                            Loading food orders...
                        </p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-5">
                        <ShoppingBag size={40} className="text-muted mb-3" />

                        <h6 className="fw-semibold">
                            No Food Orders Yet
                        </h6>

                        <p className="text-muted small mb-3">
                            Food orders will appear here once created.
                        </p>

                        <button
                            className="btn btn-primary btn-sm"
                            onClick={openForm}
                        >
                            <Plus size={16} className="me-1" />
                            Create First Order
                        </button>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="text-center py-5">
                        <Search size={35} className="text-muted mb-3" />

                        <h6 className="fw-semibold">
                            No Matching Orders
                        </h6>

                        <p className="text-muted small mb-0">
                            Try another order or booking ID.
                        </p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">

                            <thead>
                                <tr style={{
                                    background: "var(--body-bg)",
                                    color: "var(--text-secondary)"
                                }}>
                                    <th className="px-3 py-3">Order ID</th>
                                    <th className="py-3">Booking</th>
                                    <th className="py-3">Order Date</th>
                                    <th className="py-3">Food Items</th>
                                    <th className="py-3">Total Amount</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map(order => (
                                    <tr key={order.id}>

                                        <td className="px-3">
                                            <strong>#{order.id}</strong>
                                        </td>

                                        <td>
                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    background: "rgba(37,99,235,0.12)",
                                                    color: "#2563eb"
                                                }}
                                            >
                                                #{order.bookingId}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="d-flex align-items-center gap-2">
                                                <CalendarDays size={15} className="text-muted" />
                                                <span className="small">
                                                    {formatDateTime(order.orderDate)}
                                                </span>
                                            </div>
                                        </td>

                                        <td style={{ minWidth: "220px" }}>
                                            {order.items?.length > 0 ? (
                                                <div className="d-flex flex-column gap-2">
                                                    {order.items.map(item => (
                                                        <div
                                                            key={item.id}
                                                            className="d-flex justify-content-between gap-3"
                                                        >
                                                            <span className="small">
                                                                <Utensils
                                                                    size={13}
                                                                    className="text-muted me-1"
                                                                />
                                                                {item.foodItemName}
                                                                <span className="text-muted">
                                                                    {" × "}{item.quantity}
                                                                </span>
                                                            </span>

                                                            <span className="small fw-semibold text-nowrap">
                                                                {formatAmount(item.itemTotal)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-muted small">
                                                    No items
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            <strong>
                                                {formatAmount(order.totalAmount)}
                                            </strong>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>

        </div>
    );
}

export default FoodOrders;
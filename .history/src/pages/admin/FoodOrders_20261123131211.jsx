import ConfirmDialog from "../../components/common/ConfirmDialog";
import { useEffect, useMemo, useState } from "react";
import {
    Utensils,
    Plus,
    RefreshCw,
    Search,
    ShoppingBag,
    IndianRupee,
    ClipboardList,
    Trash2,
    X,
    Minus,
    PlusCircle,
    CalendarDays,
    BedDouble,
    UserRound,
    CheckCircle2,
    AlertCircle,
    LoaderCircle
} from "lucide-react";

function FoodOrders() {
    const [foodOrders, setFoodOrders] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [foodItems, setFoodItems] = useState([]);
const [showDeleteDialog, setShowDeleteDialog] = useState(false);
const [orderToDelete, setOrderToDelete] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        bookingId: ""
    });

    const [orderItems, setOrderItems] = useState([
        {
            foodItemId: "",
            quantity: 1
        }
    ]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem("token");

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

    const fetchFoodOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:8080/api/food-orders",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to load food orders");
            }

            const data = await response.json();
            setFoodOrders(data);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchBookings = async () => {
        try {
            const response = await fetch(
                "http://localhost:8080/api/bookings",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to load bookings");
            }

            const data = await response.json();

            const checkedInBookings = data.filter(
                (booking) => booking.status === "CHECKED_IN"
            );

            setBookings(checkedInBookings);
        } catch (error) {
            setError(error.message);
        }
    };

    const fetchFoodItems = async () => {
        try {
            const response = await fetch(
                "http://localhost:8080/api/food-items",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to load food items");
            }

            const data = await response.json();

            const availableItems = data.filter(
                (item) => item.available === true
            );

            setFoodItems(availableItems);
        } catch (error) {
            setError(error.message);
        }
    };

    useEffect(() => {
        fetchFoodOrders();
        fetchBookings();
        fetchFoodItems();
    }, []);

    const openForm = () => {
        setError("");
        setSuccess("");

        setFormData({
            bookingId: ""
        });

        setOrderItems([
            {
                foodItemId: "",
                quantity: 1
            }
        ]);

        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setError("");
    };

    const handleItemChange = (index, field, value) => {
        const updatedItems = [...orderItems];

        updatedItems[index] = {
            ...updatedItems[index],
            [field]: value
        };

        setOrderItems(updatedItems);
    };

    const addItemRow = () => {
        setOrderItems([
            ...orderItems,
            {
                foodItemId: "",
                quantity: 1
            }
        ]);
    };

    const removeItemRow = (index) => {
        if (orderItems.length === 1) return;

        setOrderItems(
            orderItems.filter((_, itemIndex) => itemIndex !== index)
        );
    };

    const getFoodItem = (foodItemId) => {
        return foodItems.find(
            (item) => Number(item.id) === Number(foodItemId)
        );
    };

    const calculateTotal = () => {
        return orderItems.reduce((total, item) => {
            const foodItem = getFoodItem(item.foodItemId);

            if (!foodItem) return total;

            return total +
                Number(foodItem.price) * Number(item.quantity || 0);
        }, 0);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.bookingId) {
            setError("Please select a booking.");
            return;
        }

        const hasInvalidItem = orderItems.some(
            (item) =>
                !item.foodItemId ||
                Number(item.quantity) <= 0 ||
                !Number.isInteger(Number(item.quantity))
        );

        if (hasInvalidItem) {
            setError(
                "Please select a food item and enter a valid quantity."
            );
            return;
        }

        try {
            setSubmitting(true);

            const requestBody = {
                bookingId: Number(formData.bookingId),
                items: orderItems.map((item) => ({
                    foodItemId: Number(item.foodItemId),
                    quantity: Number(item.quantity)
                }))
            };

            const response = await fetch(
                "http://localhost:8080/api/food-orders",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(requestBody)
                }
            );

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    data?.message || "Failed to create food order"
                );
            }

            setSuccess(
                `Food order #${data.id} created successfully.`
            );

            setShowForm(false);
            await fetchFoodOrders();
        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

   
const handleDelete = (id) => {
    setOrderToDelete(id);
    setShowDeleteDialog(true);
};

const confirmDelete = async () => {
    if (orderToDelete === null) return;

    try {
        setDeletingId(orderToDelete);
        setError("");
        setSuccess("");

        const response = await fetch(
            `http://localhost:8080/api/food-orders/${orderToDelete}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            const data = await response.json().catch(() => null);

            throw new Error(
                data?.message || "Failed to delete food order"
            );
        }

        setSuccess("Food order deleted successfully.");
        await fetchFoodOrders();

    } catch (error) {
        setError(error.message);
    } finally {
        setDeletingId(null);
        setShowDeleteDialog(false);
        setOrderToDelete(null);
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

    const filteredOrders = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        if (!search) return foodOrders;

        return foodOrders.filter((order) =>
            String(order.id).includes(search) ||
            String(order.bookingId).includes(search)
        );
    }, [foodOrders, searchTerm]);

    const totalRevenue = foodOrders.reduce(
        (total, order) => total + Number(order.totalAmount || 0),
        0
    );

    const totalItems = foodOrders.reduce(
        (total, order) =>
            total + (order.items || []).reduce(
                (sum, item) => sum + Number(item.quantity || 0),
                0
            ),
        0
    );

    const selectedBooking = bookings.find(
        (booking) => Number(booking.id) === Number(formData.bookingId)
    );

    return (
        <div className="container-fluid px-0 pb-4">

            {/* PAGE HEADER */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <Utensils size={23} color="#2563eb" />
                        <h2 className="mb-0 fw-bold">
                            Food Orders
                        </h2>
                    </div>

                    <p className="mb-0 text-muted">
                        Manage guest food orders and restaurant sales
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary d-flex align-items-center gap-2"
                        onClick={fetchFoodOrders}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        className="btn btn-primary d-flex align-items-center gap-2"
                        onClick={openForm}
                    >
                        <Plus size={18} />
                        Create Food Order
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

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small mb-2">
                                    Total Orders
                                </p>
                                <h3 className="fw-bold mb-0">
                                    {foodOrders.length}
                                </h3>
                            </div>

                            <div className="rounded-3 p-3" style={{
                                background: "rgba(37,99,235,0.12)",
                                color: "#2563eb"
                            }}>
                                <ShoppingBag size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small mb-2">
                                    Food Items Served
                                </p>
                                <h3 className="fw-bold mb-0">
                                    {totalItems}
                                </h3>
                            </div>

                            <div className="rounded-3 p-3" style={{
                                background: "rgba(16,185,129,0.12)",
                                color: "#059669"
                            }}>
                                <Utensils size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small mb-2">
                                    Total Food Revenue
                                </p>
                                <h3 className="fw-bold mb-0">
                                    ₹{totalRevenue.toLocaleString("en-IN")}
                                </h3>
                            </div>

                            <div className="rounded-3 p-3" style={{
                                background: "rgba(245,158,11,0.12)",
                                color: "#d97706"
                            }}>
                                <IndianRupee size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small mb-2">
                                    Checked-In Bookings
                                </p>
                                <h3 className="fw-bold mb-0">
                                    {bookings.length}
                                </h3>
                            </div>

                            <div className="rounded-3 p-3" style={{
                                background: "rgba(139,92,246,0.12)",
                                color: "#8b5cf6"
                            }}>
                                <BedDouble size={24} />
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* CREATE ORDER FORM */}
            {showForm && (
                <div className="mb-4 p-3 p-md-4" style={cardStyle}>

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h5 className="fw-bold mb-1">
                                Create New Food Order
                            </h5>
                            <p className="text-muted small mb-0">
                                Select a checked-in guest and add food items
                            </p>
                        </div>

                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={closeForm}
                            disabled={submitting}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3 mb-4">

                            <div className="col-md-6">
                                <label className="form-label fw-semibold">
                                    Select Booking
                                </label>

                                <select
                                    className="form-select"
                                    style={inputStyle}
                                    value={formData.bookingId}
                                    onChange={(event) =>
                                        setFormData({
                                            bookingId: event.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="">
                                        Select Checked-In Booking
                                    </option>

                                    {bookings.map((booking) => (
                                        <option
                                            key={booking.id}
                                            value={booking.id}
                                        >
                                            Booking #{booking.id} - Room {booking.roomNumber} - {booking.customerName}
                                        </option>
                                    ))}
                                </select>

                                {bookings.length === 0 && (
                                    <small className="text-muted">
                                        No checked-in bookings available.
                                    </small>
                                )}
                            </div>

                            {selectedBooking && (
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Guest Information
                                    </label>

                                    <div
                                        className="rounded-3 p-3 d-flex align-items-center gap-3"
                                        style={{
                                            background: "var(--body-bg)",
                                            border: "1px solid var(--border-color)"
                                        }}
                                    >
                                        <UserRound color="#2563eb" size={23} />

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
                            <h6 className="fw-bold mb-0">
                                Order Items
                            </h6>

                            <span className="text-muted small">
                                {orderItems.length} item row(s)
                            </span>
                        </div>

                        {orderItems.map((item, index) => {
                            const selectedFoodItem = getFoodItem(
                                item.foodItemId
                            );

                            const itemTotal = selectedFoodItem
                                ? Number(selectedFoodItem.price) *
                                  Number(item.quantity || 0)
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
                                            onChange={(event) =>
                                                handleItemChange(
                                                    index,
                                                    "foodItemId",
                                                    event.target.value
                                                )
                                            }
                                            required
                                        >
                                            <option value="">
                                                Select Food Item
                                            </option>

                                            {foodItems.map((foodItem) => (
                                                <option
                                                    key={foodItem.id}
                                                    value={foodItem.id}
                                                >
                                                    {foodItem.name} - ₹{foodItem.price}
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
                                            onChange={(event) =>
                                                handleItemChange(
                                                    index,
                                                    "quantity",
                                                    event.target.value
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
                                            ₹{itemTotal.toLocaleString("en-IN")}
                                        </div>
                                    </div>

                                    <div className="col-12 col-md-2">
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger w-100 d-flex justify-content-center align-items-center gap-2"
                                            onClick={() => removeItemRow(index)}
                                            disabled={orderItems.length === 1}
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
                                    ₹{calculateTotal().toLocaleString("en-IN")}
                                </h4>
                            </div>

                        </div>

                        {foodItems.length === 0 && (
                            <div className="alert alert-warning mt-3 mb-0">
                                No available food items found. Please add or enable food items first.
                            </div>
                        )}

                        <div className="d-flex flex-wrap gap-2 mt-4">
                            <button
                                type="submit"
                                className="btn btn-primary d-flex align-items-center gap-2"
                                disabled={
                                    submitting ||
                                    foodItems.length === 0 ||
                                    bookings.length === 0
                                }
                            >
                                {submitting ? (
                                    <>
                                        <LoaderCircle size={17} className="spinner-border-sm" />
                                        Creating Order...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={17} />
                                        Create Order
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={closeForm}
                                disabled={submitting}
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
                        <h5 className="fw-bold mb-1">
                            All Food Orders
                        </h5>
                        <p className="text-muted small mb-0">
                            {filteredOrders.length} order(s) found
                        </p>
                    </div>

                    <div className="position-relative" style={{ width: "min(100%, 300px)" }}>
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
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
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
                ) : foodOrders.length === 0 ? (
                    <div className="text-center py-5">
                        <ShoppingBag
                            size={42}
                            className="text-muted mb-3"
                        />
                        <h6 className="fw-semibold">
                            No Food Orders Yet
                        </h6>
                        <p className="text-muted small mb-3">
                            Food orders will appear here once they are created.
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
                            Try searching with another order or booking ID.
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
                                    <th className="px-3 py-3">Order</th>
                                    <th className="py-3">Booking</th>
                                    <th className="py-3">Order Date</th>
                                    <th className="py-3">Food Items</th>
                                    <th className="py-3">Total Amount</th>
                                    <th className="py-3 text-center">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr key={order.id}>

                                        <td className="px-3">
                                            <span className="fw-bold">
                                                #{order.id}
                                            </span>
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
                                                <CalendarDays
                                                    size={16}
                                                    className="text-muted"
                                                />
                                                <span className="small">
                                                    {formatDateTime(order.orderDate)}
                                                </span>
                                            </div>
                                        </td>

                                        <td style={{ minWidth: "220px" }}>
                                            {order.items &&
                                            order.items.length > 0 ? (
                                                <div className="d-flex flex-column gap-2">
                                                    {order.items.map((item) => (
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
                                                                    {" × "}
                                                                    {item.quantity}
                                                                </span>
                                                            </span>

                                                            <span className="small fw-semibold text-nowrap">
                                                                ₹{item.itemTotal}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-muted">-</span>
                                            )}
                                        </td>

                                        <td>
                                            <span className="fw-bold">
                                                ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                                            </span>
                                        </td>

                                        <td className="text-center">
                                            <button
                                                className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                                                onClick={() => handleDelete(order.id)}
                                                disabled={deletingId === order.id}
                                                title="Delete food order"
                                            >
                                                {deletingId === order.id ? (
                                                    <LoaderCircle size={15} />
                                                ) : (
                                                    <Trash2 size={15} />
                                                )}
                                                Delete
                                            </button>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>
<ConfirmDialog
    show={showDeleteDialog}
    title="Delete Food Order?"
    message="Are you sure you want to delete this food order? This action cannot be undone."
    confirmText="Yes, Delete"
    cancelText="Cancel"
    variant="danger"
    loading={deletingId !== null}
    onCancel={() => {
        setShowDeleteDialog(false);
        setOrderToDelete(null);
    }}
    onConfirm={confirmDelete}
/>
        </div>
    );
}

export default FoodOrders;
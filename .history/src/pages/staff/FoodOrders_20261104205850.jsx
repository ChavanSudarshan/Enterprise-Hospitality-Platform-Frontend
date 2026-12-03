
import { useEffect, useState } from "react";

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
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [ordersRes, bookingsRes, foodRes] = await Promise.all([
                fetch("http://localhost:8080/api/food-orders", {
                    headers
                }),
                fetch("http://localhost:8080/api/bookings", {
                    headers
                }),
                fetch("http://localhost:8080/api/food-items", {
                    headers
                })
            ]);

            if (!ordersRes.ok || !bookingsRes.ok || !foodRes.ok) {
                throw new Error("Failed to load food order data");
            }

            const [ordersData, bookingsData, foodData] =
                await Promise.all([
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
        }
    };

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

    const resetForm = () => {
        setFormData({
            bookingId: "",
            items: [{ foodItemId: "", quantity: 1 }]
        });
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.bookingId) {
            setError("Please select a booking");
            return;
        }

        const validItems = formData.items.filter(
            item =>
                item.foodItemId &&
                Number(item.quantity) > 0
        );

        if (validItems.length === 0) {
            setError("Please add at least one valid food item");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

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

            resetForm();
            await fetchData();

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
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        });
    };

    return (
        <div>

            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3>Food Orders</h3>
                    <p className="text-muted mb-0">
                        Manage guest food orders
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-primary"
                        onClick={fetchData}
                    >
                        Refresh
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setError("");
                            setSuccess("");
                            setShowForm(!showForm);
                        }}
                    >
                        {showForm ? "Close Form" : "Create Order"}
                    </button>
                </div>
            </div>

            {/* Messages */}
            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Create Order Form */}
            {showForm && (
                <div className="card shadow-sm mb-4">
                    <div className="card-header">
                        <h5 className="mb-0">Create Food Order</h5>
                    </div>

                    <div className="card-body">
                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">
                                <label className="form-label">
                                    Select Checked-in Booking
                                </label>

                                <select
                                    className="form-select"
                                    value={formData.bookingId}
                                    onChange={e =>
                                        setFormData({
                                            ...formData,
                                            bookingId: e.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="">
                                        Select Booking
                                    </option>

                                    {checkedInBookings.map(booking => (
                                        <option
                                            key={booking.id}
                                            value={booking.id}
                                        >
                                            Booking #{booking.id} -
                                            {" "}{booking.customerName} -
                                            {" "}Room {booking.roomNumber}
                                        </option>
                                    ))}
                                </select>

                                {checkedInBookings.length === 0 && (
                                    <small className="text-danger">
                                        No currently checked-in bookings available.
                                    </small>
                                )}
                            </div>

                            <h6 className="mb-3">Food Items</h6>

                            {formData.items.map((item, index) => (
                                <div
                                    className="row g-2 mb-3 align-items-end"
                                    key={index}
                                >
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Food Item
                                        </label>

                                        <select
                                            className="form-select"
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
                                                <option
                                                    key={food.id}
                                                    value={food.id}
                                                >
                                                    {food.name} - ₹{food.price}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-md-3">
                                        <label className="form-label">
                                            Quantity
                                        </label>

                                        <input
                                            type="number"
                                            className="form-control"
                                            min="1"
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

                                    <div className="col-md-3">
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger w-100"
                                            disabled={formData.items.length === 1}
                                            onClick={() => removeItemRow(index)}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))}

                            <button
                                type="button"
                                className="btn btn-outline-primary mb-3"
                                onClick={addItemRow}
                            >
                                + Add Another Item
                            </button>

                            <div className="border rounded p-3 mb-3">
                                <h5 className="mb-0">
                                    Total Amount: ₹{calculateTotal().toFixed(2)}
                                </h5>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-success"
                                disabled={saving || checkedInBookings.length === 0}
                            >
                                {saving ? "Creating..." : "Create Food Order"}
                            </button>

                            <button
                                type="button"
                                className="btn btn-secondary ms-2"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>

                        </form>
                    </div>
                </div>
            )}

            {/* Orders Table */}
            <div className="card shadow-sm">
                <div className="card-header">
                    <h5 className="mb-0">All Food Orders</h5>
                </div>

                <div className="card-body">

                    {loading ? (
                        <p>Loading food orders...</p>
                    ) : orders.length === 0 ? (
                        <p className="text-muted mb-0">
                            No food orders found.
                        </p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-bordered table-hover align-middle">

                                <thead className="table-dark">
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Booking ID</th>
                                        <th>Order Date</th>
                                        <th>Items</th>
                                        <th>Total Amount</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id}>
                                            <td>#{order.id}</td>

                                            <td>
                                                #{order.bookingId}
                                            </td>

                                            <td>
                                                {formatDateTime(order.orderDate)}
                                            </td>

                                            <td>
                                                {order.items?.length > 0 ? (
                                                    order.items.map(item => (
                                                        <div key={item.id}>
                                                            {item.foodItemName}
                                                            {" "}x {item.quantity}
                                                        </div>
                                                    ))
                                                ) : (
                                                    <span className="text-muted">
                                                        No items
                                                    </span>
                                                )}
                                            </td>

                                            <td>
                                                ₹{Number(order.totalAmount || 0).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>
                    )}

                </div>
            </div>

        </div>
    );
}

export default FoodOrders;

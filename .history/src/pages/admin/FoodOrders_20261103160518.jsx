import { useEffect, useState } from "react";

function FoodOrders() {

    const [foodOrders, setFoodOrders] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [foodItems, setFoodItems] = useState([]);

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

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchFoodOrders = async () => {

        try {

            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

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

            const token = localStorage.getItem("token");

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

            // Food orders can only be created for checked-in bookings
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

            const token = localStorage.getItem("token");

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

            // Only available food items can be ordered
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

    const handleBookingChange = (event) => {

        setFormData({
            bookingId: event.target.value
        });
    };

    const handleItemChange = (index, field, value) => {

        const updatedItems = [...orderItems];

        updatedItems[index][field] = value;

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

        if (orderItems.length === 1) {
            return;
        }

        const updatedItems = orderItems.filter(
            (_, itemIndex) => itemIndex !== index
        );

        setOrderItems(updatedItems);
    };

    const getFoodItem = (foodItemId) => {

        return foodItems.find(
            (item) => Number(item.id) === Number(foodItemId)
        );
    };

    const calculateTotal = () => {

        return orderItems.reduce((total, item) => {

            const foodItem = getFoodItem(item.foodItemId);

            if (!foodItem) {
                return total;
            }

            return total + (
                Number(foodItem.price) * Number(item.quantity || 0)
            );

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
                Number(item.quantity) <= 0
        );

        if (hasInvalidItem) {
            setError(
                "Please select a food item and enter a valid quantity."
            );
            return;
        }

        try {

            setSubmitting(true);

            const token = localStorage.getItem("token");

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

    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this food order?"
        );

        if (!confirmed) {
            return;
        }

        try {

            setDeletingId(id);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:8080/api/food-orders/${id}`,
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
        }
    };

    const formatDateTime = (dateTime) => {

        if (!dateTime) {
            return "-";
        }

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

            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>
                    <h2 className="mb-1">Food Orders</h2>

                    <p className="text-muted mb-0">
                        Manage hotel food orders
                    </p>
                </div>

                <div>
                    <button
                        className="btn btn-primary me-2"
                        onClick={openForm}
                    >
                        + Create Food Order
                    </button>

                    <button
                        className="btn btn-secondary"
                        onClick={fetchFoodOrders}
                    >
                        Refresh
                    </button>
                </div>

            </div>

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

            {showForm && (
                <div className="card mb-4">

                    <div className="card-header">
                        <h5 className="mb-0">
                            Create Food Order
                        </h5>
                    </div>

                    <div className="card-body">

                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">

                                <label className="form-label">
                                    Booking
                                </label>

                                <select
                                    className="form-select"
                                    value={formData.bookingId}
                                    onChange={handleBookingChange}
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
                                            Booking #{booking.id}
                                            {" - Room "}
                                            {booking.roomNumber}
                                            {" - "}
                                            {booking.customerName}
                                        </option>
                                    ))}

                                </select>

                                {bookings.length === 0 && (
                                    <small className="text-muted">
                                        No checked-in bookings available.
                                    </small>
                                )}

                            </div>

                            <hr />

                            <h6 className="mb-3">
                                Food Items
                            </h6>

                            {orderItems.map((item, index) => {

                                const selectedFoodItem =
                                    getFoodItem(item.foodItemId);

                                const itemTotal = selectedFoodItem
                                    ? Number(selectedFoodItem.price) *
                                      Number(item.quantity || 0)
                                    : 0;

                                return (
                                    <div
                                        className="row g-2 mb-3"
                                        key={index}
                                    >

                                        <div className="col-md-5">

                                            <label className="form-label">
                                                Food Item
                                            </label>

                                            <select
                                                className="form-select"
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

                                                {foodItems.map(
                                                    (foodItem) => (
                                                        <option
                                                            key={
                                                                foodItem.id
                                                            }
                                                            value={
                                                                foodItem.id
                                                            }
                                                        >
                                                            {foodItem.name}
                                                            {" - ₹"}
                                                            {foodItem.price}
                                                        </option>
                                                    )
                                                )}

                                            </select>

                                        </div>

                                        <div className="col-md-2">

                                            <label className="form-label">
                                                Quantity
                                            </label>

                                            <input
                                                type="number"
                                                className="form-control"
                                                min="1"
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

                                        <div className="col-md-3">

                                            <label className="form-label">
                                                Item Total
                                            </label>

                                            <input
                                                type="text"
                                                className="form-control"
                                                value={`₹${itemTotal}`}
                                                readOnly
                                            />

                                        </div>

                                        <div className="col-md-2 d-flex align-items-end">

                                            <button
                                                type="button"
                                                className="btn btn-outline-danger w-100"
                                                onClick={() =>
                                                    removeItemRow(index)
                                                }
                                                disabled={
                                                    orderItems.length === 1
                                                }
                                            >
                                                Remove
                                            </button>

                                        </div>

                                    </div>
                                );
                            })}

                            <button
                                type="button"
                                className="btn btn-outline-primary mb-3"
                                onClick={addItemRow}
                            >
                                + Add Another Item
                            </button>

                            <div className="text-end mb-3">

                                <h5>
                                    Total: ₹{calculateTotal()}
                                </h5>

                            </div>

                            <button
                                type="submit"
                                className="btn btn-success me-2"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Creating..."
                                    : "Create Order"}
                            </button>

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={closeForm}
                                disabled={submitting}
                            >
                                Cancel
                            </button>

                        </form>

                    </div>

                </div>
            )}

            {loading ? (
                <div className="text-center py-5">

                    <div className="spinner-border"></div>

                    <p className="mt-2">
                        Loading food orders...
                    </p>

                </div>
            ) : foodOrders.length === 0 ? (

                <div className="alert alert-info">
                    No food orders found.
                </div>

            ) : (

                <div className="table-responsive">

                    <table className="table table-bordered table-hover align-middle">

                        <thead className="table-dark">

                            <tr>
                                <th>Order ID</th>
                                <th>Booking ID</th>
                                <th>Order Date</th>
                                <th>Food Items</th>
                                <th>Total Amount</th>
                                <th>Action</th>
                            </tr>

                        </thead>

                        <tbody>

                            {foodOrders.map((order) => (

                                <tr key={order.id}>

                                    <td>
                                        #{order.id}
                                    </td>

                                    <td>
                                        #{order.bookingId}
                                    </td>

                                    <td>
                                        {formatDateTime(order.orderDate)}
                                    </td>

                                    <td>

                                        {order.items &&
                                        order.items.length > 0 ? (

                                            <ul className="mb-0 ps-3">

                                                {order.items.map((item) => (

                                                    <li key={item.id}>

                                                        <strong>
                                                            {item.foodItemName}
                                                        </strong>

                                                        {" × "}

                                                        {item.quantity}

                                                        {" - ₹"}

                                                        {item.itemTotal}

                                                    </li>

                                                ))}

                                            </ul>

                                        ) : (
                                            "-"
                                        )}

                                    </td>

                                    <td>
                                        <strong>
                                            ₹{order.totalAmount}
                                        </strong>
                                    </td>

                                    <td>

                                        <button
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() =>
                                                handleDelete(order.id)
                                            }
                                            disabled={
                                                deletingId === order.id
                                            }
                                        >
                                            {deletingId === order.id
                                                ? "Deleting..."
                                                : "Delete"}
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>
            )}

        </div>
    );
}

export default FoodOrders;
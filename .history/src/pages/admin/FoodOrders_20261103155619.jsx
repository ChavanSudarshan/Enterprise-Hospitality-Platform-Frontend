```jsx
import { useEffect, useState } from "react";

function FoodOrders() {

    const [foodOrders, setFoodOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [deletingId, setDeletingId] = useState(null);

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

    useEffect(() => {
        fetchFoodOrders();
    }, []);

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

                <button
                    className="btn btn-primary"
                    onClick={fetchFoodOrders}
                >
                    Refresh
                </button>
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

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border"></div>
                    <p className="mt-2">Loading food orders...</p>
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

                                        {order.items && order.items.length > 0 ? (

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
```
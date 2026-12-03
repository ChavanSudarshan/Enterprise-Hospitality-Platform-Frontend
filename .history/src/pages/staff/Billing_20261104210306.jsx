
import { useEffect, useState } from "react";

function Billing() {

    const [bills, setBills] = useState([]);
    const [bookings, setBookings] = useState([]);

    const [showForm, setShowForm] = useState(false);
    const [expandedBillId, setExpandedBillId] = useState(null);

    const [formData, setFormData] = useState({
        bookingId: "",
        otherCharge: 0,
        discount: 0,
        tax: 0,
        paymentMethod: "CASH"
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

            const [billsResponse, bookingsResponse] = await Promise.all([
                fetch("http://localhost:8080/api/bills", { headers }),
                fetch("http://localhost:8080/api/bookings", { headers })
            ]);

            if (!billsResponse.ok || !bookingsResponse.ok) {
                throw new Error("Failed to load billing data");
            }

            const [billsData, bookingsData] = await Promise.all([
                billsResponse.json(),
                bookingsResponse.json()
            ]);

            setBills(billsData);
            setBookings(bookingsData);

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Only bookings without an existing bill
    const eligibleBookings = bookings.filter(booking => {

        const validStatus =
            booking.status === "CHECKED_IN" ||
            booking.status === "CHECKED_OUT";

        const billExists = bills.some(
            bill => Number(bill.bookingId) === Number(booking.id)
        );

        return validStatus && !billExists;
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await fetch(
                "http://localhost:8080/api/bills",
                {
                    method: "POST",
                    headers: {
                        ...headers,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        bookingId: Number(formData.bookingId),
                        otherCharge: Number(formData.otherCharge),
                        discount: Number(formData.discount),
                        tax: Number(formData.tax),
                        paymentMethod: formData.paymentMethod
                    })
                }
            );

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to generate bill");
            }

            setSuccess("Bill generated successfully!");

            setFormData({
                bookingId: "",
                otherCharge: 0,
                discount: 0,
                tax: 0,
                paymentMethod: "CASH"
            });

            setShowForm(false);

            await fetchData();

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleMarkAsPaid = async (bill) => {

        if (bill.paymentStatus === "PAID") {
            return;
        }

        const confirmed = window.confirm(
            `Mark Bill #${bill.id} as PAID?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            const response = await fetch(
                `http://localhost:8080/api/bills/${bill.id}/pay`,
                {
                    method: "PATCH",
                    headers
                }
            );

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to update payment status");
            }

            setSuccess(`Bill #${bill.id} marked as paid successfully!`);

            await fetchData();

        } catch (err) {
            console.error(err);
            setError(err.message);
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

    const getStatusClass = (status) => {
        switch (status) {
            case "PAID":
                return "bg-success";
            case "PENDING":
                return "bg-warning text-dark";
            case "FAILED":
                return "bg-danger";
            default:
                return "bg-secondary";
        }
    };

    return (
        <div>

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3>Billing</h3>
                    <p className="text-muted mb-0">
                        Manage guest bills and payments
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
                        {showForm ? "Close Form" : "Generate Bill"}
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

            {/* Generate Bill Form */}
            {showForm && (
                <div className="card shadow-sm mb-4">
                    <div className="card-header">
                        <h5 className="mb-0">Generate New Bill</h5>
                    </div>

                    <div className="card-body">
                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">
                                <label className="form-label">
                                    Select Booking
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

                                    {eligibleBookings.map(booking => (
                                        <option
                                            key={booking.id}
                                            value={booking.id}
                                        >
                                            Booking #{booking.id} -
                                            {" "}{booking.customerName} -
                                            {" "}Room {booking.roomNumber} -
                                            {" "}{booking.status}
                                        </option>
                                    ))}
                                </select>

                                {eligibleBookings.length === 0 && (
                                    <small className="text-danger">
                                        No eligible bookings available for billing.
                                    </small>
                                )}
                            </div>

                            <div className="row g-3">

                                <div className="col-md-4">
                                    <label className="form-label">
                                        Other Charges (₹)
                                    </label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        min="0"
                                        step="0.01"
                                        value={formData.otherCharge}
                                        onChange={e =>
                                            setFormData({
                                                ...formData,
                                                otherCharge: e.target.value
                                            })
                                        }
                                    />
                                </div>

                                <div className="col-md-4">
                                    <label className="form-label">
                                        Discount (₹)
                                    </label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        min="0"
                                        step="0.01"
                                        value={formData.discount}
                                        onChange={e =>
                                            setFormData({
                                                ...formData,
                                                discount: e.target.value
                                            })
                                        }
                                    />
                                </div>

                                <div className="col-md-4">
                                    <label className="form-label">
                                        Tax (₹)
                                    </label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        min="0"
                                        step="0.01"
                                        value={formData.tax}
                                        onChange={e =>
                                            setFormData({
                                                ...formData,
                                                tax: e.target.value
                                            })
                                        }
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Payment Method
                                    </label>

                                    <select
                                        className="form-select"
                                        value={formData.paymentMethod}
                                        onChange={e =>
                                            setFormData({
                                                ...formData,
                                                paymentMethod: e.target.value
                                            })
                                        }
                                    >
                                        <option value="CASH">Cash</option>
                                        <option value="CARD">Card</option>
                                        <option value="UPI">UPI</option>
                                    </select>
                                </div>

                            </div>

                            <div className="mt-4">
                                <button
                                    type="submit"
                                    className="btn btn-success"
                                    disabled={saving || eligibleBookings.length === 0}
                                >
                                    {saving ? "Generating..." : "Generate Bill"}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-secondary ms-2"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* Bills Table */}
            <div className="card shadow-sm">
                <div className="card-header">
                    <h5 className="mb-0">All Bills</h5>
                </div>

                <div className="card-body">

                    {loading ? (
                        <p>Loading bills...</p>
                    ) : bills.length === 0 ? (
                        <p className="text-muted mb-0">
                            No bills found.
                        </p>
                    ) : (

                        <div className="table-responsive">
                            <table className="table table-bordered table-hover align-middle">

                                <thead className="table-dark">
                                    <tr>
                                        <th>Bill ID</th>
                                        <th>Booking</th>
                                        <th>Customer</th>
                                        <th>Room</th>
                                        <th>Total</th>
                                        <th>Advance</th>
                                        <th>Balance</th>
                                        <th>Payment</th>
                                        <th>Status</th>
                                        <th>Created At</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {bills.map(bill => (
                                        <>
                                            <tr key={bill.id}>
                                                <td>#{bill.id}</td>
                                                <td>#{bill.bookingId}</td>
                                                <td>{bill.customerName}</td>
                                                <td>{bill.roomNumber}</td>
                                                <td>₹{Number(bill.totalAmount || 0).toFixed(2)}</td>
                                                <td>₹{Number(bill.advancePaid || 0).toFixed(2)}</td>
                                                <td>₹{Number(bill.balanceAmount || 0).toFixed(2)}</td>

                                                <td>{bill.paymentMethod}</td>

                                                <td>
                                                    <span className={`badge ${getStatusClass(bill.paymentStatus)}`}>
                                                        {bill.paymentStatus}
                                                    </span>
                                                </td>

                                                <td>{formatDateTime(bill.createdAt)}</td>

                                                <td>
                                                    <div className="d-flex flex-column gap-2">

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-primary"
                                                            onClick={() =>
                                                                setExpandedBillId(
                                                                    expandedBillId === bill.id
                                                                        ? null
                                                                        : bill.id
                                                                )
                                                            }
                                                        >
                                                            {expandedBillId === bill.id
                                                                ? "See Less"
                                                                : "See More"}
                                                        </button>

                                                        {bill.paymentStatus !== "PAID" && (
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-success"
                                                                onClick={() => handleMarkAsPaid(bill)}
                                                            >
                                                                Mark Paid
                                                            </button>
                                                        )}

                                                    </div>
                                                </td>
                                            </tr>

                                            {expandedBillId === bill.id && (
                                                <tr key={`details-${bill.id}`}>
                                                    <td colSpan="11">
                                                        <div className="row g-3 p-2">

                                                            <div className="col-md-4">
                                                                <strong>Room Charge</strong>
                                                                <div>
                                                                    ₹{Number(bill.roomCharge || 0).toFixed(2)}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <strong>Food Charge</strong>
                                                                <div>
                                                                    ₹{Number(bill.foodCharge || 0).toFixed(2)}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <strong>Other Charges</strong>
                                                                <div>
                                                                    ₹{Number(bill.otherCharge || 0).toFixed(2)}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <strong>Discount</strong>
                                                                <div>
                                                                    ₹{Number(bill.discount || 0).toFixed(2)}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <strong>Tax</strong>
                                                                <div>
                                                                    ₹{Number(bill.tax || 0).toFixed(2)}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <strong>Total Amount</strong>
                                                                <div>
                                                                    ₹{Number(bill.totalAmount || 0).toFixed(2)}
                                                                </div>
                                                            </div>

                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </>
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

export default Billing;

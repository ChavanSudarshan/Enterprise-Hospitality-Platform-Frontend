import { useEffect, useState } from "react";

function Billing() {

    const [bills, setBills] = useState([]);
    const [bookings, setBookings] = useState([]);

    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        bookingId: "",
        otherCharge: 0,
        discount: 0,
        tax: 0,
        paymentMethod: "CASH"
    });

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [payingId, setPayingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchBills = async () => {

        try {

            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/bills",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to load bills");
            }

            const data = await response.json();

            setBills(data);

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

            const billableBookings = data.filter(
                (booking) =>
                    booking.status === "CHECKED_IN" ||
                    booking.status === "CHECKED_OUT"
            );

            setBookings(billableBookings);

        } catch (error) {
            setError(error.message);
        }
    };

    useEffect(() => {
        fetchBills();
        fetchBookings();
    }, []);

    const openForm = () => {

        setError("");
        setSuccess("");

        setFormData({
            bookingId: "",
            otherCharge: 0,
            discount: 0,
            tax: 0,
            paymentMethod: "CASH"
        });

        setShowForm(true);
    };

    const closeForm = () => {

        setShowForm(false);
        setError("");
    };

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.bookingId) {
            setError("Please select a booking.");
            return;
        }

        try {

            setSubmitting(true);

            const token = localStorage.getItem("token");

            const requestBody = {
                bookingId: Number(formData.bookingId),
                otherCharge: Number(formData.otherCharge || 0),
                discount: Number(formData.discount || 0),
                tax: Number(formData.tax || 0),
                paymentMethod: formData.paymentMethod
            };

            const response = await fetch(
                "http://localhost:8080/api/bills",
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
                    data?.message || "Failed to create bill"
                );
            }

            setSuccess(
                `Bill #${data.id} created successfully.`
            );

            setShowForm(false);

            await fetchBills();
            await fetchBookings();

        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleMarkAsPaid = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to mark this bill as paid?"
        );

        if (!confirmed) {
            return;
        }

        try {

            setPayingId(id);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:8080/api/bills/${id}/pay`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {

                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.message || "Failed to mark bill as paid"
                );
            }

            setSuccess(
                `Bill #${id} marked as paid successfully.`
            );

            await fetchBills();

        } catch (error) {
            setError(error.message);
        } finally {
            setPayingId(null);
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

    const formatAmount = (amount) => {

        return `₹${Number(amount || 0).toFixed(2)}`;
    };

    return (
        <div>

            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>
                    <h2 className="mb-1">
                        Billing
                    </h2>

                    <p className="text-muted mb-0">
                        Manage hotel bills
                    </p>
                </div>

                <div>

                    <button
                        className="btn btn-primary me-2"
                        onClick={openForm}
                    >
                        + Create Bill
                    </button>

                    <button
                        className="btn btn-secondary"
                        onClick={fetchBills}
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
                            Create Bill
                        </h5>
                    </div>

                    <div className="card-body">

                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">

                                <label className="form-label">
                                    Booking
                                </label>

                                <select
                                    name="bookingId"
                                    className="form-select"
                                    value={formData.bookingId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select Checked-In / Checked-Out Booking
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
                                            {" - "}
                                            {booking.status}
                                        </option>
                                    ))}

                                </select>

                                {bookings.length === 0 && (
                                    <small className="text-muted">
                                        No billable bookings available.
                                    </small>
                                )}

                            </div>

                            <div className="row">

                                <div className="col-md-4 mb-3">

                                    <label className="form-label">
                                        Other Charge
                                    </label>

                                    <input
                                        type="number"
                                        name="otherCharge"
                                        className="form-control"
                                        min="0"
                                        step="0.01"
                                        value={formData.otherCharge}
                                        onChange={handleChange}
                                    />

                                </div>

                                <div className="col-md-4 mb-3">

                                    <label className="form-label">
                                        Discount
                                    </label>

                                    <input
                                        type="number"
                                        name="discount"
                                        className="form-control"
                                        min="0"
                                        step="0.01"
                                        value={formData.discount}
                                        onChange={handleChange}
                                    />

                                </div>

                                <div className="col-md-4 mb-3">

                                    <label className="form-label">
                                        Tax
                                    </label>

                                    <input
                                        type="number"
                                        name="tax"
                                        className="form-control"
                                        min="0"
                                        step="0.01"
                                        value={formData.tax}
                                        onChange={handleChange}
                                    />

                                </div>

                            </div>

                            <div className="mb-3">

                                <label className="form-label">
                                    Payment Method
                                </label>

                                <select
                                    name="paymentMethod"
                                    className="form-select"
                                    value={formData.paymentMethod}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="CASH">
                                        Cash
                                    </option>

                                    <option value="CARD">
                                        Card
                                    </option>

                                    <option value="UPI">
                                        UPI
                                    </option>

                                </select>

                            </div>

                            <div className="alert alert-info">
                                <strong>
                                    Note:
                                </strong>{" "}
                                Room charge, food charge, total amount,
                                advance paid and balance amount are
                                calculated automatically by the backend.
                            </div>

                            <button
                                type="submit"
                                className="btn btn-success me-2"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Creating..."
                                    : "Create Bill"}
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
                        Loading bills...
                    </p>

                </div>

            ) : bills.length === 0 ? (

                <div className="alert alert-info">
                    No bills found.
                </div>

            ) : (

                <div className="table-responsive">

                    <table className="table table-bordered table-hover align-middle">

                        <thead className="table-dark">

                            <tr>
                                <th>Bill ID</th>
                                <th>Booking</th>
                                <th>Customer</th>
                                <th>Room</th>
                                <th>Room Charge</th>
                                <th>Food Charge</th>
                                <th>Other</th>
                                <th>Discount</th>
                                <th>Tax</th>
                                <th>Total</th>
                                <th>Advance</th>
                                <th>Balance</th>
                                <th>Payment Method</th>
                                <th>Status</th>
                                <th>Created At</th>
                                <th>Action</th>
                            </tr>

                        </thead>

                        <tbody>

                            {bills.map((bill) => (

                                <tr key={bill.id}>

                                    <td>
                                        #{bill.id}
                                    </td>

                                    <td>
                                        #{bill.bookingId}
                                    </td>

                                    <td>
                                        {bill.customerName}
                                    </td>

                                    <td>
                                        {bill.roomNumber}
                                    </td>

                                    <td>
                                        {formatAmount(bill.roomCharge)}
                                    </td>

                                    <td>
                                        {formatAmount(bill.foodCharge)}
                                    </td>

                                    <td>
                                        {formatAmount(bill.otherCharge)}
                                    </td>

                                    <td>
                                        {formatAmount(bill.discount)}
                                    </td>

                                    <td>
                                        {formatAmount(bill.tax)}
                                    </td>

                                    <td>
                                        <strong>
                                            {formatAmount(bill.totalAmount)}
                                        </strong>
                                    </td>

                                    <td>
                                        {formatAmount(bill.advancePaid)}
                                    </td>

                                    <td>
                                        <strong>
                                            {formatAmount(bill.balanceAmount)}
                                        </strong>
                                    </td>

                                    <td>
                                        {bill.paymentMethod}
                                    </td>

                                    <td>

                                        {bill.paymentStatus === "PAID" ? (

                                            <span className="badge bg-success">
                                                PAID
                                            </span>

                                        ) : (

                                            <span className="badge bg-warning text-dark">
                                                {bill.paymentStatus}
                                            </span>

                                        )}

                                    </td>

                                    <td>
                                        {formatDateTime(bill.createdAt)}
                                    </td>

                                    <td>

                                        {bill.paymentStatus !== "PAID" ? (

                                            <button
                                                className="btn btn-sm btn-success"
                                                onClick={() =>
                                                    handleMarkAsPaid(
                                                        bill.id
                                                    )
                                                }
                                                disabled={
                                                    payingId === bill.id
                                                }
                                            >
                                                {payingId === bill.id
                                                    ? "Updating..."
                                                    : "Mark Paid"}
                                            </button>

                                        ) : (

                                            <span className="text-muted">
                                                Paid
                                            </span>

                                        )}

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

export default Billing;
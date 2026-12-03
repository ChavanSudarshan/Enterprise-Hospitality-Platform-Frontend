
import { useEffect, useMemo, useState } from "react";
import {
    Receipt,
    Plus,
    RefreshCw,
    Search,
    IndianRupee,
    CheckCircle2,
    Clock,
    Wallet,
    X,
    CalendarDays,
    UserRound,
    BedDouble,
    CreditCard,
    Banknote,
    Smartphone,
    AlertCircle,
    Eye,
    EyeOff,
    LoaderCircle
} from "lucide-react";

function Billing() {
    const [bills, setBills] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [pendingPayments, setPendingPayments] = useState([]);
    const [confirmingPaymentId, setConfirmingPaymentId] = useState(null);
    const [expandedBillId, setExpandedBillId] = useState(null);
    const [printBill, setPrintBill] = useState(null);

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

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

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

    const fetchBills = async () => {
        try {
            setLoading(true);
            setError("");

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

    const fetchPendingPayments = async () => {
    try {
        const response = await fetch(
            "http://localhost:8080/api/offline-payments/pending",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load pending payments");
        }

        const data = await response.json();
        setPendingPayments(data);

    } catch (error) {
        setError(error.message);
    }
};

const handleConfirmPayment = async (paymentId) => {
    try {
        setConfirmingPaymentId(paymentId);
        setError("");
        setSuccess("");

        const response = await fetch(
            `http://localhost:8080/api/offline-payments/${paymentId}/confirm`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(
                data?.message || "Failed to confirm payment"
            );
        }

        setSuccess(`Payment #${paymentId} confirmed successfully.`);

        await Promise.all([
            fetchBills(),
            fetchPendingPayments(),
            fetchBookings()
        ]);

    } catch (error) {
        setError(error.message);
    } finally {
        setConfirmingPaymentId(null);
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
    fetchPendingPayments();
}, []);

useEffect(() => {
    if (printBill) {
        window.print();
        setPrintBill(null);
    }
}, [printBill]);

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

        if (
            Number(formData.otherCharge) < 0 ||
            Number(formData.discount) < 0 ||
            Number(formData.tax) < 0
        ) {
            setError("Charges, discount and tax cannot be negative.");
            return;
        }

        try {
            setSubmitting(true);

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

            setSuccess(`Bill #${data.id} created successfully.`);
            setShowForm(false);

            await fetchBills();
            await fetchBookings();
        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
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

    const paidBills = bills.filter(
        (bill) => bill.paymentStatus === "PAID"
    );

    const pendingBills = bills.filter(
        (bill) => bill.paymentStatus !== "PAID"
    );

    const totalRevenue = paidBills.reduce(
        (total, bill) => total + Number(bill.totalAmount || 0),
        0
    );

    const outstandingBalance = pendingBills.reduce(
        (total, bill) => total + Number(bill.balanceAmount || 0),
        0
    );

    const filteredBills = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        return bills.filter((bill) => {
            const matchesSearch =
                String(bill.id).includes(search) ||
                String(bill.bookingId).includes(search) ||
                String(bill.customerName || "").toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "ALL" ||
                bill.paymentStatus === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [bills, searchTerm, statusFilter]);

    const selectedBooking = bookings.find(
        (booking) => Number(booking.id) === Number(formData.bookingId)
    );

    return (
        <div className="container-fluid px-0 pb-4">

            {/* PAGE HEADER */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <Receipt size={24} color="#2563eb" />
                        <h2 className="fw-bold mb-0">Billing</h2>
                    </div>

                    <p className="text-muted mb-0">
                        Manage guest bills, payments and outstanding balances
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary d-flex align-items-center gap-2"
                        onClick={fetchBills}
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
                        Create Bill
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
                                <p className="text-muted small mb-2">Total Bills</p>
                                <h3 className="fw-bold mb-0">{bills.length}</h3>
                            </div>

                            <div className="rounded-3 p-3" style={{
                                background: "rgba(37,99,235,0.12)",
                                color: "#2563eb"
                            }}>
                                <Receipt size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small mb-2">Paid Bills</p>
                                <h3 className="fw-bold mb-0">{paidBills.length}</h3>
                            </div>

                            <div className="rounded-3 p-3" style={{
                                background: "rgba(16,185,129,0.12)",
                                color: "#059669"
                            }}>
                                <CheckCircle2 size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small mb-2">Pending Bills</p>
                                <h3 className="fw-bold mb-0">{pendingBills.length}</h3>
                            </div>

                            <div className="rounded-3 p-3" style={{
                                background: "rgba(245,158,11,0.12)",
                                color: "#d97706"
                            }}>
                                <Clock size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted small mb-2">Outstanding Balance</p>
                                <h3 className="fw-bold mb-0">
                                    {formatAmount(outstandingBalance)}
                                </h3>
                            </div>

                            <div className="rounded-3 p-3" style={{
                                background: "rgba(239,68,68,0.12)",
                                color: "#dc2626"
                            }}>
                                <Wallet size={24} />
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* REVENUE SUMMARY */}
            <div className="p-3 p-md-4 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3"
                style={{
                    ...cardStyle,
                    background: "linear-gradient(115deg, #1d4ed8, #2563eb)",
                    border: "none",
                    color: "#ffffff"
                }}
            >
                <div>
                    <p className="mb-1 opacity-75 small">
                        Revenue from Paid Bills
                    </p>
                    <h2 className="fw-bold mb-0">
                        {formatAmount(totalRevenue)}
                    </h2>
                    <small className="opacity-75">
                        Based on bills marked as PAID
                    </small>
                </div>

                <div className="rounded-3 p-3"
                    style={{ background: "rgba(255,255,255,0.15)" }}
                >
                    <IndianRupee size={32} />
                </div>
            </div>

            {/* CREATE BILL FORM */}

            {/* PENDING OFFLINE PAYMENTS */}
<div className="p-3 p-md-4 mb-4" style={cardStyle}>

    <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
            <h5 className="fw-bold mb-1">
                <Banknote size={20} className="me-2 text-success" />
                Pending Offline Payments
            </h5>
            <p className="text-muted small mb-0">
                Confirm CASH/CARD payments after collecting money.
            </p>
        </div>

        <span className="badge bg-warning text-dark">
            {pendingPayments.length} Pending
        </span>
    </div>

    {pendingPayments.length === 0 ? (
        <div className="text-center py-4">
            <CheckCircle2 size={35} className="text-success mb-2" />
            <p className="text-muted mb-0">
                No pending offline payment requests.
            </p>
        </div>
    ) : (
        <div className="table-responsive">
            <table className="table align-middle mb-0">

                <thead>
                    <tr>
                        <th>Payment ID</th>
                        <th>Booking</th>
                        <th>Customer</th>
                        <th>Type</th>
                        <th>Method</th>
                        <th>Amount</th>
                        <th className="text-center">Action</th>
                    </tr>
                </thead>

                <tbody>
                    {pendingPayments.map((payment) => (
                        <tr key={payment.id}>

                            <td>#{payment.id}</td>

                            <td>#{payment.bookingId}</td>

                            <td>
                                {payment.customerName || "-"}
                            </td>

                            <td>
                                <span className="badge bg-info text-dark">
                                    {payment.paymentType}
                                </span>
                            </td>

                            <td>
                                {payment.paymentMethod === "CASH" ? (
                                    <span>
                                        <Banknote size={16} className="me-1" />
                                        CASH
                                    </span>
                                ) : (
                                    <span>
                                        <CreditCard size={16} className="me-1" />
                                        CARD
                                    </span>
                                )}
                            </td>

                            <td className="fw-bold">
                                {formatAmount(payment.amount)}
                            </td>

                            <td className="text-center">
                                <button
                                    className="btn btn-sm btn-success d-flex align-items-center gap-1 mx-auto"
                                    onClick={() => handleConfirmPayment(payment.id)}
                                    disabled={confirmingPaymentId !== null}
                                >
                                    {confirmingPaymentId === payment.id ? (
                                        <>
                                            <LoaderCircle size={15} />
                                            Confirming...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 size={15} />
                                            Confirm Payment
                                        </>
                                    )}
                                </button>
                            </td>

                        </tr>
                    ))}
                </tbody>

            </table>
        </div>
    )}
</div>
            {showForm && (
                <div className="p-3 p-md-4 mb-4" style={cardStyle}>

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h5 className="fw-bold mb-1">Create New Bill</h5>
                            <p className="text-muted small mb-0">
                                Generate a bill for a checked-in or checked-out guest
                            </p>
                        </div>

                        <button
                            className="btn btn-outline-secondary btn-sm"
                            onClick={closeForm}
                            disabled={submitting}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="mb-4">
                            <label className="form-label fw-semibold">
                                Select Booking
                            </label>

                            <select
                                name="bookingId"
                                className="form-select"
                                style={inputStyle}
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
                                        Booking #{booking.id} - Room {booking.roomNumber} - {booking.customerName} - {booking.status}
                                    </option>
                                ))}
                            </select>

                            {bookings.length === 0 && (
                                <small className="text-muted">
                                    No billable bookings available.
                                </small>
                            )}
                        </div>

                        {selectedBooking && (
                            <div className="p-3 rounded-3 mb-4"
                                style={{
                                    background: "var(--body-bg)",
                                    border: "1px solid var(--border-color)"
                                }}
                            >
                                <h6 className="fw-bold mb-3">
                                    Booking Information
                                </h6>

                                <div className="row g-3">
                                    <div className="col-md-4">
                                        <div className="d-flex align-items-center gap-2">
                                            <UserRound size={18} color="#2563eb" />
                                            <div>
                                                <small className="text-muted d-block">Customer</small>
                                                <strong>{selectedBooking.customerName}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-md-4">
                                        <div className="d-flex align-items-center gap-2">
                                            <BedDouble size={18} color="#2563eb" />
                                            <div>
                                                <small className="text-muted d-block">Room</small>
                                                <strong>{selectedBooking.roomNumber}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-md-4">
                                        <div className="d-flex align-items-center gap-2">
                                            <CheckCircle2 size={18} color="#059669" />
                                            <div>
                                                <small className="text-muted d-block">Booking Status</small>
                                                <strong>{selectedBooking.status}</strong>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <h6 className="fw-bold mb-3">Additional Charges</h6>

                        <div className="row g-3 mb-4">

                            <div className="col-md-4">
                                <label className="form-label fw-semibold">
                                    Other Charge (₹)
                                </label>
                                <input
                                    type="number"
                                    name="otherCharge"
                                    className="form-control"
                                    style={inputStyle}
                                    min="0"
                                    step="0.01"
                                    value={formData.otherCharge}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label fw-semibold">
                                    Discount (₹)
                                </label>
                                <input
                                    type="number"
                                    name="discount"
                                    className="form-control"
                                    style={inputStyle}
                                    min="0"
                                    step="0.01"
                                    value={formData.discount}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label fw-semibold">
                                    Tax (₹)
                                </label>
                                <input
                                    type="number"
                                    name="tax"
                                    className="form-control"
                                    style={inputStyle}
                                    min="0"
                                    step="0.01"
                                    value={formData.tax}
                                    onChange={handleChange}
                                />
                            </div>

                        </div>

                        <h6 className="fw-bold mb-3">Payment Information</h6>

                        <div className="mb-4">
                            <label className="form-label fw-semibold">
                                Payment Method
                            </label>

                            <select
                                name="paymentMethod"
                                className="form-select"
                                style={inputStyle}
                                value={formData.paymentMethod}
                                onChange={handleChange}
                                required
                            >
                                <option value="CASH">Cash</option>
                                <option value="CARD">Card</option>
                                <option value="UPI">UPI</option>
                            </select>

                            <small className="text-muted">
                                Selecting a method here records the method on the bill. It does not initiate an online payment.
                            </small>
                        </div>

                        <div className="alert alert-info d-flex gap-2">
                            <AlertCircle size={19} className="flex-shrink-0 mt-1" />
                            <div>
                                <strong>Automatic Calculation</strong>
                                <p className="mb-0 small">
                                    Room charge, food charge, total amount, advance paid and balance amount are calculated automatically by the backend.
                                </p>
                            </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                            <button
                                type="submit"
                                className="btn btn-primary d-flex align-items-center gap-2"
                                disabled={submitting || bookings.length === 0}
                            >
                                {submitting ? (
                                    <>
                                        <LoaderCircle size={17} />
                                        Creating Bill...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={17} />
                                        Create Bill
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

            {/* BILL LIST */}
            <div style={cardStyle}>

                <div className="p-3 p-md-4 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-3"
                    style={{ borderColor: "var(--border-color)" }}
                >
                    <div>
                        <h5 className="fw-bold mb-1">All Bills</h5>
                        <p className="text-muted small mb-0">
                            {filteredBills.length} bill(s) found
                        </p>
                    </div>

                    <div className="d-flex flex-wrap gap-2">

                        <div className="position-relative" style={{ width: "min(100%, 260px)" }}>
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
                                placeholder="Search bill, booking, customer..."
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                            />
                        </div>

                        <select
                            className="form-select"
                            style={{ ...inputStyle, width: "145px" }}
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                        >
                            <option value="ALL">All Status</option>
                            <option value="PAID">Paid</option>
                            <option value="PENDING">Pending</option>
                        </select>

                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" />
                        <p className="text-muted mt-3 mb-0">Loading bills...</p>
                    </div>
                ) : bills.length === 0 ? (
                    <div className="text-center py-5">
                        <Receipt size={42} className="text-muted mb-3" />
                        <h6 className="fw-semibold">No Bills Yet</h6>
                        <p className="text-muted small mb-3">
                            Create a bill for a guest to get started.
                        </p>
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={openForm}
                        >
                            <Plus size={16} className="me-1" />
                            Create First Bill
                        </button>
                    </div>
                ) : filteredBills.length === 0 ? (
                    <div className="text-center py-5">
                        <Search size={35} className="text-muted mb-3" />
                        <h6 className="fw-semibold">No Matching Bills</h6>
                        <p className="text-muted small mb-0">
                            Try changing your search or status filter.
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
                                    <th className="px-3 py-3">Bill</th>
                                    <th className="py-3">Customer</th>
                                    <th className="py-3">Room</th>
                                    <th className="py-3">Total</th>
                                    <th className="py-3">Advance</th>
                                    <th className="py-3">Balance</th>
                                    <th className="py-3">Payment</th>
                                    <th className="py-3">Status</th>
                                    <th className="py-3">Created At</th>
                                    <th className="py-3 text-center">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredBills.map((bill) => (
                                    <>
                                        <tr key={bill.id}>

                                            <td className="px-3">
                                                <strong>#{bill.id}</strong>
                                                <small className="text-muted d-block">
                                                    Booking #{bill.bookingId}
                                                </small>
                                            </td>

                                            <td>
                                                <div className="fw-semibold">
                                                    {bill.customerName}
                                                </div>
                                            </td>

                                            <td>{bill.roomNumber}</td>

                                            <td>
                                                <strong>{formatAmount(bill.totalAmount)}</strong>
                                            </td>

                                            <td>
                                                <span className="text-success fw-semibold">
                                                    {formatAmount(bill.advancePaid)}
                                                </span>
                                            </td>

                                            <td>
                                                <strong className={
                                                    bill.paymentStatus === "PAID"
                                                        ? "text-success"
                                                        : "text-danger"
                                                }>
                                                    {formatAmount(bill.balanceAmount)}
                                                </strong>
                                            </td>

                                            <td>
                                                <span className="small fw-semibold">
                                                    {bill.paymentMethod}
                                                </span>
                                            </td>

                                            <td>
                                                {bill.paymentStatus === "PAID" ? (
                                                    <span className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            background: "rgba(16,185,129,0.12)",
                                                            color: "#059669"
                                                        }}
                                                    >
                                                        PAID
                                                    </span>
                                                ) : (
                                                    <span className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            background: "rgba(245,158,11,0.15)",
                                                            color: "#b45309"
                                                        }}
                                                    >
                                                        {bill.paymentStatus}
                                                    </span>
                                                )}
                                            </td>

                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <CalendarDays size={15} className="text-muted" />
                                                    <span className="small">
                                                        {formatDateTime(bill.createdAt)}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
    <div className="d-flex justify-content-center gap-2 flex-wrap">
    <button
        className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
        onClick={() => setPrintBill(bill)}
    >
        <Receipt size={14} />
        Print
    </button>

    <button
        className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
        onClick={() =>
            setExpandedBillId(
                expandedBillId === bill.id ? null : bill.id
            )
        }
    >
        {expandedBillId === bill.id ? (
            <EyeOff size={14} />
        ) : (
            <Eye size={14} />
        )}

        {expandedBillId === bill.id ? "Hide" : "Details"}
    </button>
</div>
</td>
                                        </tr>

                                        {expandedBillId === bill.id && (
                                            <tr key={`details-${bill.id}`}>
                                                <td colSpan="10" className="p-3 p-md-4">
                                                    <div
                                                        className="p-3 p-md-4 rounded-3"
                                                        style={{
                                                            background: "var(--body-bg)",
                                                            border: "1px solid var(--border-color)"
                                                        }}
                                                    >
                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                            <h6 className="fw-bold mb-0">
                                                                Bill #{bill.id} - Detailed Breakdown
                                                            </h6>
                                                            <span className="small text-muted">
                                                                Booking #{bill.bookingId}
                                                            </span>
                                                        </div>

                                                        <div className="row g-3">

                                                            {[
                                                                ["Room Charge", bill.roomCharge],
                                                                ["Food Charge", bill.foodCharge],
                                                                ["Other Charge", bill.otherCharge],
                                                                ["Discount", bill.discount],
                                                                ["Tax", bill.tax]
                                                            ].map(([label, amount]) => (
                                                                <div className="col-12 col-sm-6 col-lg-4" key={label}>
                                                                    <div className="p-3 rounded-3"
                                                                        style={{
                                                                            background: "var(--card-bg)",
                                                                            border: "1px solid var(--border-color)"
                                                                        }}
                                                                    >
                                                                        <small className="text-muted d-block mb-1">
                                                                            {label}
                                                                        </small>
                                                                        <strong>{formatAmount(amount)}</strong>
                                                                    </div>
                                                                </div>
                                                            ))}

                                                        </div>

                                                        <div className="row g-3 mt-2">
                                                            <div className="col-12 col-md-4">
                                                                <div className="p-3 rounded-3"
                                                                    style={{
                                                                        background: "var(--card-bg)",
                                                                        border: "1px solid var(--border-color)"
                                                                    }}
                                                                >
                                                                    <small className="text-muted d-block mb-1">
                                                                        Total Amount
                                                                    </small>
                                                                    <h5 className="fw-bold mb-0">
                                                                        {formatAmount(bill.totalAmount)}
                                                                    </h5>
                                                                </div>
                                                            </div>

                                                            <div className="col-12 col-md-4">
                                                                <div className="p-3 rounded-3"
                                                                    style={{
                                                                        background: "var(--card-bg)",
                                                                        border: "1px solid var(--border-color)"
                                                                    }}
                                                                >
                                                                    <small className="text-muted d-block mb-1">
                                                                        Advance Paid
                                                                    </small>
                                                                    <h5 className="fw-bold text-success mb-0">
                                                                        {formatAmount(bill.advancePaid)}
                                                                    </h5>
                                                                </div>
                                                            </div>

                                                            <div className="col-12 col-md-4">
                                                                <div className="p-3 rounded-3"
                                                                    style={{
                                                                        background: "var(--card-bg)",
                                                                        border: "1px solid var(--border-color)"
                                                                    }}
                                                                >
                                                                    <small className="text-muted d-block mb-1">
                                                                        Remaining Balance
                                                                    </small>
                                                                    <h5 className="fw-bold text-danger mb-0">
                                                                        {formatAmount(bill.balanceAmount)}
                                                                    </h5>
                                                                </div>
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
            {printBill && (
                <>
                    <style>
    {`
        @page {
            size: A4;
            margin: 8mm;
        }

        @media print {
            html, body {
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
            }

            body * {
                visibility: hidden !important;
            }

            .print-area,
            .print-area * {
                visibility: visible !important;
            }

            .print-area {
                display: block !important;
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                padding: 0 !important;
                margin: 0 !important;
                background: white !important;
                color: black !important;
                font-size: 12px !important;
            }

            .print-area > div {
                max-width: 100% !important;
                margin: 0 auto !important;
            }

            .print-area h1 {
                font-size: 23px !important;
            }

            .print-area h2 {
                font-size: 19px !important;
                margin-top: 10px !important;
            }

            .print-area h3 {
                font-size: 17px !important;
            }

            .print-area h4 {
                font-size: 14px !important;
            }

            .print-area p {
                margin-bottom: 6px !important;
            }

            .print-area table td {
                padding: 7px !important;
            }

            .print-area hr {
                margin: 8px 0 !important;
            }
        }
    `}
</style>

                    <div
                        className="print-area"
                        style={{ display: "none" }}
                    >
                        <div style={{
                            fontFamily: "Arial, sans-serif",
                            maxWidth: "750px",
                            margin: "auto"
                        }}>
                            <div style={{
                                textAlign: "center",
                                borderBottom: "2px solid #b08d45",
                                paddingBottom: "20px",
                                marginBottom: "25px"
                            }}>
                                <h1 style={{
                                    color: "#172554",
                                    fontWeight: "bold",
                                    marginBottom: "5px"
                                }}>
                                    ENTERPRISE HOSPITALITY PLATFORM
                                </h1>

                                <p style={{ margin: 0 }}>
                                    HOTEL MANAGEMENT SYSTEM
                                </p>

                                <h2 style={{ marginTop: "20px" }}>
                                    INVOICE
                                </h2>
                            </div>

                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                marginBottom: "25px"
                            }}>
                                <div>
                                    <strong>Bill ID:</strong> #{printBill.id}
                                    <br />
                                    <strong>Booking ID:</strong> #{printBill.bookingId}
                                    <br />
                                    <strong>Bill Date:</strong> {formatDateTime(printBill.createdAt)}
                                </div>

                                <div style={{ textAlign: "right" }}>
                                    <strong>Payment Status:</strong>
                                    <br />
                                    <span style={{
                                        color: printBill.paymentStatus === "PAID"
                                            ? "green"
                                            : "#b45309",
                                        fontWeight: "bold"
                                    }}>
                                        {printBill.paymentStatus}
                                    </span>
                                    <br />
                                    <strong>Payment Method:</strong> {printBill.paymentMethod || "-"}
                                </div>
                            </div>

                            <div style={{
                                background: "#f3f4f6",
                                padding: "15px",
                                marginBottom: "25px"
                            }}>
                                <h4>Guest Information</h4>
                                <p><strong>Guest Name:</strong> {printBill.customerName || "-"}</p>
                                <p><strong>Room Number:</strong> {printBill.roomNumber || "-"}</p>
                            </div>

                            <h4>Bill Breakdown</h4>

                            <table style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                marginBottom: "25px"
                            }}>
                                <tbody>
                                    {[
                                        ["Room Charges", printBill.roomCharge],
                                        ["Food Charges", printBill.foodCharge],
                                        ["Other Charges", printBill.otherCharge],
                                        ["Discount", -Number(printBill.discount || 0)],
                                        ["Tax", printBill.tax]
                                    ].map(([label, amount]) => (
                                        <tr key={label}>
                                            <td style={{ padding: "12px", borderBottom: "1px solid #ddd" }}>
                                                {label}
                                            </td>
                                            <td style={{
                                                padding: "12px",
                                                borderBottom: "1px solid #ddd",
                                                textAlign: "right"
                                            }}>
                                                {formatAmount(amount)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div style={{
                                maxWidth: "350px",
                                marginLeft: "auto"
                            }}>
                                <p>
                                    <strong>Total Amount:</strong>
                                    <span style={{ float: "right" }}>
                                        {formatAmount(printBill.totalAmount)}
                                    </span>
                                </p>

                                <p>
                                    <strong>Advance Paid:</strong>
                                    <span style={{ float: "right" }}>
                                        {formatAmount(printBill.advancePaid)}
                                    </span>
                                </p>

                                <hr />

                                {printBill.paymentStatus === "PAID" ? (
    <h3 style={{ color: "#059669" }}>
        Final Payment Received:
        <span style={{ float: "right" }}>
            {formatAmount(
                Number(printBill.totalAmount || 0) -
                Number(printBill.advancePaid || 0)
            )}
        </span>
    </h3>
) : (
    <h3 style={{ color: "#172554" }}>
        Remaining Balance:
        <span style={{ float: "right" }}>
            {formatAmount(printBill.balanceAmount)}
        </span>
    </h3>
)}
                            </div>

                            <div style={{
                                textAlign: "center",
                                borderTop: "1px solid #ddd",
                                marginTop: "50px",
                                paddingTop: "20px"
                            }}>
                                <h4>Thank You for Staying With Us!</h4>
                                <p>We look forward to welcoming you again.</p>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Billing;
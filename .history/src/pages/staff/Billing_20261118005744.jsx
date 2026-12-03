
import { useEffect, useMemo, useState } from "react";
import {
    Receipt,
    IndianRupee,
    Wallet,
    CheckCircle2,
    Clock,
    RefreshCw,
    Plus,
    Search,
    X,
    Eye,
    ChevronDown,
    ChevronUp,
    CreditCard,
    Banknote,
    Smartphone,
    CalendarDays,
    UserRound,
    BedDouble,
    FileText,
    TrendingUp,
    AlertCircle
} from "lucide-react";

function Billing() {
    const [bills, setBills] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [pendingPayments, setPendingPayments] = useState([]);
    const [confirmingPaymentId, setConfirmingPaymentId] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [expandedBillId, setExpandedBillId] = useState(null);
    const [printBill, setPrintBill] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [formData, setFormData] = useState({
        bookingId: "",
        otherCharge: 0,
        discount: 0,
        tax: 0,
        paymentMethod: "CASH"
    });

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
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

    useEffect(() => {
    if (printBill) {
        window.print();
        setPrintBill(null);
    }
}, [printBill]);

    const fetchData = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const [billsResponse, bookingsResponse, paymentsResponse] = await Promise.all([
    fetch("http://localhost:8080/api/bills", { headers }),
    fetch("http://localhost:8080/api/bookings", { headers }),
    fetch("http://localhost:8080/api/offline-payments/pending", { headers })
]);

            if (!billsResponse.ok || !bookingsResponse.ok || !paymentsResponse.ok) {
    throw new Error("Failed to load billing data");
}

            const [billsData, bookingsData, paymentsData] = await Promise.all([
    billsResponse.json(),
    bookingsResponse.json(),
    paymentsResponse.json()
]);

            setBills(billsData);
            setBookings(bookingsData);
            setPendingPayments(paymentsData);

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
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
                headers
            }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(
                data?.message || "Failed to confirm payment"
            );
        }

        setSuccess("Payment confirmed successfully!");

        await fetchData(true);

    } catch (err) {
        setError(err.message);
    } finally {
        setConfirmingPaymentId(null);
    }
};

    const eligibleBookings = bookings.filter(booking => {
        const validStatus =
            booking.status === "CHECKED_IN" ||
            booking.status === "CHECKED_OUT";

        const billExists = bills.some(
            bill => Number(bill.bookingId) === Number(booking.id)
        );

        return validStatus && !billExists;
    });

    const totalRevenue = bills
        .filter(bill => bill.paymentStatus === "PAID")
        .reduce((sum, bill) => sum + Number(bill.totalAmount || 0), 0);

    const pendingAmount = bills
        .filter(bill => bill.paymentStatus !== "PAID")
        .reduce((sum, bill) => sum + Number(bill.balanceAmount || 0), 0);

    const paidBills = bills.filter(
        bill => bill.paymentStatus === "PAID"
    ).length;

    const pendingBills = bills.filter(
        bill => bill.paymentStatus !== "PAID"
    ).length;

    const filteredBills = useMemo(() => {
        return bills.filter(bill => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                String(bill.id).includes(search) ||
                String(bill.bookingId).includes(search) ||
                (bill.customerName || "").toLowerCase().includes(search) ||
                String(bill.roomNumber || "").toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "ALL" ||
                bill.paymentStatus === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [bills, searchTerm, statusFilter]);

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

            await fetchData(true);

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    

    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2
        });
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

    const getStatusStyle = (status) => {
        switch (status) {
            case "PAID":
                return {
                    background: "rgba(34, 197, 94, 0.12)",
                    color: "#16a34a"
                };
            case "PENDING":
                return {
                    background: "rgba(245, 158, 11, 0.14)",
                    color: "#d97706"
                };
            case "FAILED":
                return {
                    background: "rgba(239, 68, 68, 0.12)",
                    color: "#dc2626"
                };
            default:
                return {
                    background: "rgba(100, 116, 139, 0.12)",
                    color: "var(--text-secondary)"
                };
        }
    };

    const selectedBooking = bookings.find(
        booking => Number(booking.id) === Number(formData.bookingId)
    );

    const inputStyle = {
        background: "var(--input-bg, var(--card-bg))",
        color: "var(--text-primary)",
        border: "1px solid var(--border-color)"
    };

    const cardStyle = {
        background: "var(--card-bg)",
        border: "1px solid var(--border-color)",
        borderRadius: "16px"
    };

    return (
        <div className="container-fluid px-0">

            {/* PAGE HEADER */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <div
                            className="d-flex align-items-center justify-content-center rounded-3"
                            style={{
                                width: 42,
                                height: 42,
                                background: "rgba(37, 99, 235, 0.12)",
                                color: "#3b82f6"
                            }}
                        >
                            <Receipt size={22} />
                        </div>
                        <h3 className="fw-bold mb-0">Billing & Payments</h3>
                    </div>

                    <p className="mb-0" style={{ color: "var(--text-secondary)" }}>
                        Manage guest invoices, payment records and outstanding balances.
                    </p>
                </div>

                <div className="d-flex flex-wrap gap-2">
                    <button
                        className="btn btn-outline-primary d-flex align-items-center gap-2"
                        onClick={() => fetchData(true)}
                        disabled={refreshing}
                    >
                        <RefreshCw
                            size={16}
                            className={refreshing ? "spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        className="btn btn-primary d-flex align-items-center gap-2"
                        onClick={() => {
                            setError("");
                            setSuccess("");
                            setShowForm(!showForm);
                        }}
                    >
                        {showForm ? <X size={17} /> : <Plus size={17} />}
                        {showForm ? "Close Form" : "Generate Bill"}
                    </button>
                </div>
            </div>

            {/* ALERT MESSAGES */}
            {success && (
                <div className="alert alert-success d-flex align-items-center justify-content-between gap-2">
                    <span className="d-flex align-items-center gap-2">
                        <CheckCircle2 size={18} />
                        {success}
                    </span>
                    <button
                        className="btn-close"
                        onClick={() => setSuccess("")}
                    />
                </div>
            )}

            {error && (
                <div className="alert alert-danger d-flex align-items-center justify-content-between gap-2">
                    <span className="d-flex align-items-center gap-2">
                        <AlertCircle size={18} />
                        {error}
                    </span>
                    <button
                        className="btn-close"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="row g-3 mb-4">

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="mb-2 small" style={{ color: "var(--text-secondary)" }}>
                                    Total Bills
                                </p>
                                <h3 className="fw-bold mb-1">{bills.length}</h3>
                                <small style={{ color: "var(--text-secondary)" }}>
                                    Generated invoices
                                </small>
                            </div>
                            <div className="rounded-3 p-3" style={{
                                background: "rgba(59, 130, 246, 0.12)",
                                color: "#3b82f6"
                            }}>
                                <Receipt size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="mb-2 small" style={{ color: "var(--text-secondary)" }}>
                                    Total Revenue
                                </p>
                                <h3 className="fw-bold mb-1">
                                    {formatCurrency(totalRevenue)}
                                </h3>
                                <small style={{ color: "var(--text-secondary)" }}>
                                    From paid bills
                                </small>
                            </div>
                            <div className="rounded-3 p-3" style={{
                                background: "rgba(34, 197, 94, 0.12)",
                                color: "#16a34a"
                            }}>
                                <TrendingUp size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="mb-2 small" style={{ color: "var(--text-secondary)" }}>
                                    Pending Amount
                                </p>
                                <h3 className="fw-bold mb-1">
                                    {formatCurrency(pendingAmount)}
                                </h3>
                                <small style={{ color: "var(--text-secondary)" }}>
                                    Outstanding balance
                                </small>
                            </div>
                            <div className="rounded-3 p-3" style={{
                                background: "rgba(245, 158, 11, 0.13)",
                                color: "#d97706"
                            }}>
                                <Wallet size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="p-3 h-100" style={cardStyle}>
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="mb-2 small" style={{ color: "var(--text-secondary)" }}>
                                    Payment Status
                                </p>
                                <h3 className="fw-bold mb-1">
                                    {paidBills} / {bills.length}
                                </h3>
                                <small style={{ color: "var(--text-secondary)" }}>
                                    {pendingBills} pending bills
                                </small>
                            </div>
                            <div className="rounded-3 p-3" style={{
                                background: "rgba(139, 92, 246, 0.12)",
                                color: "#8b5cf6"
                            }}>
                                <CheckCircle2 size={23} />
                            </div>
                        </div>
                    </div>
                </div>

            </div>

{/* PENDING OFFLINE PAYMENTS */}
<div className="p-3 p-md-4 mb-4" style={cardStyle}>

    <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
            <h5 className="fw-bold mb-1">
                <Banknote size={20} className="me-2 text-success" />
                Pending Offline Payments
            </h5>
            <small style={{ color: "var(--text-secondary)" }}>
                Confirm CASH/CARD payments after collecting money.
            </small>
        </div>

        <span className="badge bg-warning text-dark">
            {pendingPayments.length} Pending
        </span>
    </div>

    {pendingPayments.length === 0 ? (
        <div className="text-center py-4">
            <CheckCircle2 size={32} className="text-success mb-2" />
            <p className="mb-0" style={{ color: "var(--text-secondary)" }}>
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
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {pendingPayments.map(payment => (
                        <tr key={payment.id}>
                            <td>#{payment.id}</td>
                            <td>#{payment.bookingId}</td>
                            <td>{payment.customerName || "-"}</td>
                            <td>{payment.paymentType}</td>
                            <td>{payment.paymentMethod}</td>
                            <td className="fw-bold">
                                {formatCurrency(payment.amount)}
                            </td>
                            <td>
                                <button
                                    className="btn btn-sm btn-success d-flex align-items-center gap-1"
                                    onClick={() => handleConfirmPayment(payment.id)}
                                    disabled={confirmingPaymentId !== null}
                                >
                                    {confirmingPaymentId === payment.id
                                        ? "Confirming..."
                                        : (
                                            <>
                                                <CheckCircle2 size={14} />
                                                Confirm Payment
                                            </>
                                        )
                                    }
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )}
</div>

            {/* GENERATE BILL FORM */}
            {showForm && (
                <div className="mb-4 p-3 p-md-4" style={cardStyle}>
                    <div className="d-flex align-items-center gap-2 mb-4">
                        <div className="rounded-3 p-2" style={{
                            background: "rgba(37, 99, 235, 0.12)",
                            color: "#3b82f6"
                        }}>
                            <FileText size={21} />
                        </div>
                        <div>
                            <h5 className="fw-bold mb-0">Generate New Bill</h5>
                            <small style={{ color: "var(--text-secondary)" }}>
                                Create an invoice for an eligible booking.
                            </small>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">

                            <div className="col-12">
                                <label className="form-label fw-semibold">
                                    Select Booking <span className="text-danger">*</span>
                                </label>

                                <select
                                    className="form-select"
                                    style={inputStyle}
                                    value={formData.bookingId}
                                    onChange={e => setFormData({
                                        ...formData,
                                        bookingId: e.target.value
                                    })}
                                    required
                                >
                                    <option value="">Select an eligible booking</option>

                                    {eligibleBookings.map(booking => (
                                        <option key={booking.id} value={booking.id}>
                                            Booking #{booking.id} - {booking.customerName} -
                                            Room {booking.roomNumber} - {booking.status}
                                        </option>
                                    ))}
                                </select>

                                {eligibleBookings.length === 0 && (
                                    <small className="text-danger d-block mt-2">
                                        No eligible bookings available for billing.
                                    </small>
                                )}
                            </div>

                            {selectedBooking && (
                                <div className="col-12">
                                    <div className="rounded-3 p-3" style={{
                                        background: "rgba(59, 130, 246, 0.07)",
                                        border: "1px solid rgba(59, 130, 246, 0.2)"
                                    }}>
                                        <div className="fw-semibold mb-2">
                                            Selected Guest Details
                                        </div>
                                        <div className="row g-2 small">
                                            <div className="col-sm-4">
                                                <UserRound size={15} className="me-2" />
                                                {selectedBooking.customerName}
                                            </div>
                                            <div className="col-sm-4">
                                                <BedDouble size={15} className="me-2" />
                                                Room {selectedBooking.roomNumber}
                                            </div>
                                            <div className="col-sm-4">
                                                <CalendarDays size={15} className="me-2" />
                                                Booking #{selectedBooking.id}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="col-md-4">
                                <label className="form-label fw-semibold">
                                    Other Charges (₹)
                                </label>
                                <input
                                    type="number"
                                    className="form-control"
                                    style={inputStyle}
                                    min="0"
                                    step="0.01"
                                    value={formData.otherCharge}
                                    onChange={e => setFormData({
                                        ...formData,
                                        otherCharge: e.target.value
                                    })}
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label fw-semibold">
                                    Discount (₹)
                                </label>
                                <input
                                    type="number"
                                    className="form-control"
                                    style={inputStyle}
                                    min="0"
                                    step="0.01"
                                    value={formData.discount}
                                    onChange={e => setFormData({
                                        ...formData,
                                        discount: e.target.value
                                    })}
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label fw-semibold">
                                    Tax (₹)
                                </label>
                                <input
                                    type="number"
                                    className="form-control"
                                    style={inputStyle}
                                    min="0"
                                    step="0.01"
                                    value={formData.tax}
                                    onChange={e => setFormData({
                                        ...formData,
                                        tax: e.target.value
                                    })}
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label fw-semibold">
                                    Payment Method
                                </label>
                                <select
                                    className="form-select"
                                    style={inputStyle}
                                    value={formData.paymentMethod}
                                    onChange={e => setFormData({
                                        ...formData,
                                        paymentMethod: e.target.value
                                    })}
                                >
                                    <option value="CASH">Cash</option>
                                    <option value="CARD">Card</option>
                                    <option value="UPI">UPI</option>
                                </select>
                            </div>

                            <div className="col-12 d-flex flex-wrap gap-2 mt-4">
                                <button
                                    type="submit"
                                    className="btn btn-primary px-4 d-flex align-items-center gap-2"
                                    disabled={saving || eligibleBookings.length === 0}
                                >
                                    {saving ? (
                                        <span className="spinner-border spinner-border-sm" />
                                    ) : (
                                        <Plus size={17} />
                                    )}
                                    {saving ? "Generating..." : "Generate Bill"}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary px-4"
                                    onClick={() => setShowForm(false)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                            </div>

                        </div>
                    </form>
                </div>
            )}

            {/* BILLING TABLE */}
            <div style={cardStyle} className="overflow-hidden">

                <div className="p-3 p-md-4 border-bottom" style={{
                    borderColor: "var(--border-color)"
                }}>
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <div>
                            <h5 className="fw-bold mb-1">All Bills</h5>
                            <small style={{ color: "var(--text-secondary)" }}>
                                View and manage guest invoices
                            </small>
                        </div>

                        <span className="badge rounded-pill px-3 py-2" style={{
                            background: "rgba(59, 130, 246, 0.12)",
                            color: "#3b82f6"
                        }}>
                            {filteredBills.length} Records
                        </span>
                    </div>

                    <div className="row g-2 mt-3">
                        <div className="col-12 col-md-7">
                            <div className="position-relative">
                                <Search
                                    size={18}
                                    className="position-absolute top-50 translate-middle-y"
                                    style={{
                                        left: 13,
                                        color: "var(--text-secondary)"
                                    }}
                                />
                                <input
                                    type="text"
                                    className="form-control ps-5"
                                    style={inputStyle}
                                    placeholder="Search bill, booking, guest or room..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-12 col-md-5">
                            <select
                                className="form-select"
                                style={inputStyle}
                                value={statusFilter}
                                onChange={e => setStatusFilter(e.target.value)}
                            >
                                <option value="ALL">All Payment Statuses</option>
                                <option value="PAID">Paid</option>
                                <option value="PENDING">Pending</option>
                                <option value="FAILED">Failed</option>
                            </select>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary mb-3" />
                        <p className="mb-0" style={{ color: "var(--text-secondary)" }}>
                            Loading billing records...
                        </p>
                    </div>
                ) : filteredBills.length === 0 ? (
                    <div className="text-center py-5 px-3">
                        <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                            style={{
                                width: 65,
                                height: 65,
                                background: "rgba(100, 116, 139, 0.12)",
                                color: "var(--text-secondary)"
                            }}
                        >
                            <Receipt size={30} />
                        </div>

                        <h6 className="fw-bold">No bills found</h6>
                        <p className="mb-0 small" style={{ color: "var(--text-secondary)" }}>
                            {searchTerm || statusFilter !== "ALL"
                                ? "Try changing your search or filter."
                                : "Generate a bill to get started."}
                        </p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr style={{
                                    background: "var(--table-header-bg, rgba(100,116,139,0.08))"
                                }}>
                                    <th className="px-3 py-3">Bill</th>
                                    <th className="py-3">Guest / Room</th>
                                    <th className="py-3">Total Amount</th>
                                    <th className="py-3">Advance</th>
                                    <th className="py-3">Balance</th>
                                    <th className="py-3">Payment</th>
                                    <th className="py-3">Status</th>
                                    <th className="py-3">Created At</th>
                                    <th className="py-3 text-center">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredBills.map(bill => (
                                    <>
                                        <tr key={bill.id}>
                                            <td className="px-3">
                                                <div className="fw-bold">#{bill.id}</div>
                                                <small style={{ color: "var(--text-secondary)" }}>
                                                    Booking #{bill.bookingId}
                                                </small>
                                            </td>

                                            <td>
                                                <div className="fw-semibold">
                                                    {bill.customerName}
                                                </div>
                                                <small style={{ color: "var(--text-secondary)" }}>
                                                    Room {bill.roomNumber}
                                                </small>
                                            </td>

                                            <td className="fw-bold">
                                                {formatCurrency(bill.totalAmount)}
                                            </td>

                                            <td>
                                                {formatCurrency(bill.advancePaid)}
                                            </td>

                                            <td className="fw-semibold">
                                                {formatCurrency(bill.balanceAmount)}
                                            </td>

                                            <td>
                                                <span className="d-flex align-items-center gap-1 small">
                                                    {bill.paymentMethod === "CASH" ? (
                                                        <Banknote size={15} />
                                                    ) : bill.paymentMethod === "UPI" ? (
                                                        <Smartphone size={15} />
                                                    ) : (
                                                        <CreditCard size={15} />
                                                    )}
                                                    {bill.paymentMethod}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className="badge rounded-pill px-3 py-2"
                                                    style={getStatusStyle(bill.paymentStatus)}
                                                >
                                                    {bill.paymentStatus}
                                                </span>
                                            </td>

                                            <td className="small" style={{
                                                color: "var(--text-secondary)",
                                                minWidth: 130
                                            }}>
                                                {formatDateTime(bill.createdAt)}
                                            </td>

                                            <td>
                                                <div className="d-flex align-items-center justify-content-center gap-2">

<button
    type="button"
    className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
    onClick={() => setPrintBill(bill)}
>
    <Receipt size={15} />
    Print
</button>

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                                                        onClick={() => setExpandedBillId(
                                                            expandedBillId === bill.id ? null : bill.id
                                                        )}
                                                    >

                                                        
                                                        <Eye size={15} />
                                                        Details
                                                        {expandedBillId === bill.id
                                                            ? <ChevronUp size={14} />
                                                            : <ChevronDown size={14} />}
                                                    </button>


                                                    
                                                </div>
                                            </td>
                                        </tr>

                                        {expandedBillId === bill.id && (
                                            <tr key={`details-${bill.id}`}>
                                                <td colSpan="9" className="p-3">
                                                    <div className="rounded-3 p-3" style={{
                                                        background: "var(--body-bg)",
                                                        border: "1px solid var(--border-color)"
                                                    }}>
                                                        <div className="d-flex align-items-center gap-2 mb-3">
                                                            <FileText size={18} className="text-primary" />
                                                            <h6 className="fw-bold mb-0">
                                                                Bill #{bill.id} - Charge Breakdown
                                                            </h6>
                                                        </div>

                                                        <div className="row g-3">
                                                            {[
                                                                ["Room Charge", bill.roomCharge],
                                                                ["Food Charge", bill.foodCharge],
                                                                ["Other Charges", bill.otherCharge],
                                                                ["Discount", bill.discount],
                                                                ["Tax", bill.tax]
                                                            ].map(([label, amount]) => (
                                                                <div className="col-6 col-md-4 col-xl" key={label}>
                                                                    <div className="p-3 rounded-3 h-100" style={{
                                                                        background: "var(--card-bg)",
                                                                        border: "1px solid var(--border-color)"
                                                                    }}>
                                                                        <small style={{
                                                                            color: "var(--text-secondary)"
                                                                        }}>
                                                                            {label}
                                                                        </small>
                                                                        <div className="fw-bold mt-1">
                                                                            {formatCurrency(amount)}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>

                                                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-3 border-top"
                                                            style={{ borderColor: "var(--border-color)" }}
                                                        >
                                                            <div>
                                                                <small style={{ color: "var(--text-secondary)" }}>
                                                                    Total Bill Amount
                                                                </small>
                                                                <h5 className="fw-bold mb-0">
                                                                    {formatCurrency(bill.totalAmount)}
                                                                </h5>
                                                            </div>

                                                            <div className="text-end">
                                                                <small style={{ color: "var(--text-secondary)" }}>
                                                                    Remaining Balance
                                                                </small>
                                                                <h5 className="fw-bold text-danger mb-0">
                                                                    {formatCurrency(bill.balanceAmount)}
                                                                </h5>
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

            <style>{`
                .spin {
                    animation: billing-spin 1s linear infinite;
                }

                @keyframes billing-spin {
                    to { transform: rotate(360deg); }
                }

                .table > :not(caption) > * > * {
                    background-color: transparent;
                    color: var(--text-primary);
                    border-color: var(--border-color);
                }

                .table thead th {
                    color: var(--text-secondary);
                    font-size: 12px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.4px;
                    white-space: nowrap;
                }

                .table tbody td {
                    white-space: nowrap;
                }

                .form-control:focus,
                .form-select:focus {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 0.2rem rgba(59, 130, 246, 0.15);
                }
            `}</style>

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

                    <div className="print-area" style={{ display: "none" }}>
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
                                    <strong>{printBill.paymentStatus}</strong>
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
                                <p>
                                    <strong>Guest Name:</strong> {printBill.customerName || "-"}
                                </p>
                                <p>
                                    <strong>Room Number:</strong> {printBill.roomNumber || "-"}
                                </p>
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
                                            <td style={{
                                                padding: "12px",
                                                borderBottom: "1px solid #ddd"
                                            }}>
                                                {label}
                                            </td>

                                            <td style={{
                                                padding: "12px",
                                                borderBottom: "1px solid #ddd",
                                                textAlign: "right"
                                            }}>
                                                {formatCurrency(amount)}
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
                                        {formatCurrency(printBill.totalAmount)}
                                    </span>
                                </p>

                                <p>
                                    <strong>Advance Paid:</strong>
                                    <span style={{ float: "right" }}>
                                        {formatCurrency(printBill.advancePaid)}
                                    </span>
                                </p>

                                <hr />

                                {printBill.paymentStatus === "PAID" ? (
                                    <h3 style={{ color: "#059669" }}>
                                        Final Payment Received:
                                        <span style={{ float: "right" }}>
                                            {formatCurrency(
                                                Number(printBill.totalAmount || 0) -
                                                Number(printBill.advancePaid || 0)
                                            )}
                                        </span>
                                    </h3>
                                ) : (
                                    <h3 style={{ color: "#172554" }}>
                                        Remaining Balance:
                                        <span style={{ float: "right" }}>
                                            {formatCurrency(printBill.balanceAmount)}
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
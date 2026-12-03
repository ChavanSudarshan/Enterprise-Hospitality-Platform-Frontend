
import React, { useEffect, useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import {
    Wallet,
    Clock,
    CheckCircle,
    XCircle,
    Receipt,
    RefreshCw,
} from "lucide-react";

const Payments = () => {

    const { theme } = useTheme();
    const isDark = theme === "dark";

    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    // FETCH PAYMENT HISTORY
    const fetchPayments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:8080/api/customer/payments/history",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (!response.ok) {
                throw new Error("Unable to load payment history.");
            }

            const data = await response.json();

            setPayments(data);

        } catch (err) {
            console.error("Payment history error:", err);

            setError(
                err.message ||
                "Unable to load payment history. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
    }, []);

    // PAYMENT TOTALS
    const totalPaid = payments
        .filter((payment) => payment.status === "PAID")
        .reduce(
            (total, payment) => total + Number(payment.amount),
            0
        );

    const totalPending = payments
        .filter((payment) => payment.status === "PENDING")
        .reduce(
            (total, payment) => total + Number(payment.amount),
            0
        );

    // CURRENCY FORMAT
    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(amount);

    // DATE FORMAT
    const formatDate = (date) => {
        if (!date) return "Not completed";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // STATUS STYLE
    const getStatusStyle = (status) => {

        switch (status) {

            case "PAID":
                return {
                    color: "#16a34a",
                    background: isDark
                        ? "rgba(22,163,74,0.15)"
                        : "#dcfce7",
                    icon: <CheckCircle size={15} />,
                };

            case "PENDING":
                return {
                    color: "#d97706",
                    background: isDark
                        ? "rgba(217,119,6,0.15)"
                        : "#fef3c7",
                    icon: <Clock size={15} />,
                };

            case "FAILED":
                return {
                    color: "#dc2626",
                    background: isDark
                        ? "rgba(220,38,38,0.15)"
                        : "#fee2e2",
                    icon: <XCircle size={15} />,
                };

            default:
                return {
                    color: isDark ? "#d1d5db" : "#374151",
                    background: isDark ? "#374151" : "#e5e7eb",
                    icon: null,
                };
        }
    };

    // THEME STYLES
    const cardStyle = {
        background: isDark ? "#1e293b" : "#ffffff",
        border: `1px solid ${isDark ? "#334155" : "#e5e7eb"}`,
        borderRadius: "14px",
    };

    const textColor = isDark ? "#f8fafc" : "#1e293b";
    const mutedColor = isDark ? "#94a3b8" : "#64748b";

    return (

        <div style={{ color: textColor }}>

            {/* PAGE HEADER */}

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>
                    <h3 className="fw-bold mb-1">
                        My Payments
                    </h3>

                    <p
                        style={{ color: mutedColor }}
                        className="mb-0"
                    >
                        View your payment transactions and history.
                    </p>
                </div>

                <button
                    className="btn btn-outline-secondary d-flex align-items-center gap-2"
                    onClick={fetchPayments}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {/* PAYMENT SUMMARY */}

            <div className="row g-3 mb-4">

                {/* TOTAL PAID */}

                <div className="col-md-6">

                    <div
                        className="p-4 h-100"
                        style={cardStyle}
                    >

                        <div className="d-flex align-items-center justify-content-between">

                            <div>
                                <p
                                    style={{ color: mutedColor }}
                                    className="mb-2"
                                >
                                    Total Paid
                                </p>

                                <h3
                                    className="fw-bold mb-0"
                                    style={{ color: "#16a34a" }}
                                >
                                    {formatCurrency(totalPaid)}
                                </h3>
                            </div>

                            <div
                                className="rounded-circle p-3"
                                style={{
                                    background: "rgba(22,163,74,0.12)",
                                }}
                            >
                                <CheckCircle
                                    size={25}
                                    color="#16a34a"
                                />
                            </div>

                        </div>

                    </div>

                </div>

                {/* TOTAL PENDING */}

                <div className="col-md-6">

                    <div
                        className="p-4 h-100"
                        style={cardStyle}
                    >

                        <div className="d-flex align-items-center justify-content-between">

                            <div>
                                <p
                                    style={{ color: mutedColor }}
                                    className="mb-2"
                                >
                                    Total Pending
                                </p>

                                <h3
                                    className="fw-bold mb-0"
                                    style={{ color: "#d97706" }}
                                >
                                    {formatCurrency(totalPending)}
                                </h3>
                            </div>

                            <div
                                className="rounded-circle p-3"
                                style={{
                                    background: "rgba(217,119,6,0.12)",
                                }}
                            >
                                <Clock
                                    size={25}
                                    color="#d97706"
                                />
                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {/* PAYMENT HISTORY */}

            <div
                className="p-3 p-md-4"
                style={cardStyle}
            >

                <div className="d-flex align-items-center gap-2 mb-4">

                    <Receipt
                        size={20}
                        color="#c5a253"
                    />

                    <h5 className="fw-bold mb-0">
                        Payment History
                    </h5>

                </div>

                {/* LOADING */}

                {loading ? (

                    <div className="text-center py-5">

                        <div
                            className="spinner-border text-warning"
                            role="status"
                        />

                        <p
                            style={{ color: mutedColor }}
                            className="mt-3 mb-0"
                        >
                            Loading payment history...
                        </p>

                    </div>

                ) : error ? (

                    /* ERROR */

                    <div className="text-center py-5">

                        <p className="text-danger">
                            {error}
                        </p>

                        <button
                            className="btn btn-outline-warning"
                            onClick={fetchPayments}
                        >
                            Try Again
                        </button>

                    </div>

                ) : payments.length === 0 ? (

                    /* EMPTY STATE */

                    <div className="text-center py-5">

                        <Wallet
                            size={40}
                            color={mutedColor}
                        />

                        <h6 className="mt-3 fw-semibold">
                            No Payments Found
                        </h6>

                        <p
                            style={{ color: mutedColor }}
                            className="mb-0"
                        >
                            Your transactions will appear here.
                        </p>

                    </div>

                ) : (

                    /* PAYMENT TABLE */

                    <div className="table-responsive">

                        <table className="table align-middle mb-0">

                            <thead>
                                <tr style={{ color: mutedColor }}>
                                    <th>Payment ID</th>
                                    <th>Booking ID</th>
                                    <th>Payment Type</th>
                                    <th>Method</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>

                                {payments.map((payment) => {

                                    const statusStyle =
                                        getStatusStyle(payment.status);

                                    return (

                                        <tr
                                            key={payment.id}
                                            style={{
                                                color: textColor,
                                                borderColor: isDark
                                                    ? "#334155"
                                                    : "#e5e7eb",
                                            }}
                                        >

                                            <td className="fw-semibold">
                                                #{payment.id}
                                            </td>

                                            <td>
                                                #{payment.bookingId}
                                            </td>

                                            <td>
                                                <span className="fw-semibold">
                                                    {payment.paymentType}
                                                </span>
                                            </td>

                                            <td>
                                                {payment.paymentMethod}
                                            </td>

                                            <td className="fw-semibold">
                                                {formatCurrency(
                                                    Number(payment.amount)
                                                )}
                                            </td>

                                            <td>

                                                <span
                                                    className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                                                    style={{
                                                        color: statusStyle.color,
                                                        background: statusStyle.background,
                                                        fontSize: "12px",
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {statusStyle.icon}
                                                    {payment.status}
                                                </span>

                                            </td>

                                            <td
                                                style={{
                                                    color: mutedColor,
                                                    fontSize: "13px",
                                                }}
                                            >
                                                {formatDate(payment.paymentDate)}
                                            </td>

                                        </tr>

                                    );

                                })}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
};

export default Payments;

import ConfirmDialog from "../../components/common/ConfirmDialog";
import { useEffect, useState } from "react";
import {
    CalendarDays,
    BedDouble,
    ClipboardList,
    CreditCard,
    Users,
    Clock,
    CheckCircle2,
    XCircle,
    RefreshCw
} from "lucide-react";

// Load Razorpay Checkout Script
const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

function CustomerBookings() {

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [paymentId, setPaymentId] = useState(null);

    // Confirmation Dialog State
    const [confirmation, setConfirmation] = useState(null);

    // Fetch My Bookings
    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/customer/bookings",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch bookings");
            }

            const data = await response.json();
            setBookings(data);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // Format Currency
    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    // Process Booking Cancellation
    const processCancel = async (id) => {
        try {
            setDeletingId(id);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:8080/api/customer/bookings/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);

                throw new Error(
                    errorData?.message || "Failed to cancel booking"
                );
            }

            setSuccess("Booking cancelled successfully.");
            await fetchBookings();

        } catch (error) {
            setError(error.message);
        } finally {
            setDeletingId(null);
        }
    };

    // Verify Razorpay Payment (Advance or Final)
    const verifyAdvancePayment = async (
        razorpayResponse,
        orderData,
        token,
        paymentType = "ADVANCE"
    ) => {

        try {
            setError("");
            setSuccess("Payment received. Verifying payment...");

            const response = await fetch(
                "http://localhost:8080/api/customer/payments/verify",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        paymentId: orderData.paymentId,
                        razorpayOrderId:
                            razorpayResponse.razorpay_order_id,
                        razorpayPaymentId:
                            razorpayResponse.razorpay_payment_id,
                        razorpaySignature:
                            razorpayResponse.razorpay_signature
                    })
                }
            );

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    data?.message ||
                    "Payment verification failed. Please contact the hotel."
                );
            }

            setSuccess(
                paymentType === "FINAL"
                    ? "Final payment successful! Your bill is fully paid."
                    : "Advance payment successful! Your booking is confirmed."
            );

            await fetchBookings();

        } catch (error) {
            setError(error.message);
            setSuccess("");
        } finally {
            setPaymentId(null);
        }
    };

    // Open Razorpay Checkout
    const openRazorpayCheckout = (
        orderData,
        bookingId,
        token,
        paymentType = "ADVANCE"
    ) => {

        const options = {
            key: orderData.keyId,
            amount: orderData.amount,
            currency: orderData.currency,
            name: "Enterprise Hospitality Platform",

            description: `${
                paymentType === "FINAL"
                    ? "Final Payment"
                    : "Advance Payment"
            } - Booking #${bookingId}`,

            order_id: orderData.orderId,

            handler: async function (razorpayResponse) {
                await verifyAdvancePayment(
                    razorpayResponse,
                    orderData,
                    token,
                    paymentType
                );
            },

            modal: {
                ondismiss: function () {
                    setPaymentId(null);
                    setError(
                        "Payment was not completed. You can retry the payment anytime."
                    );
                }
            },

            theme: {
                color: "#B08D57"
            }
        };

        const razorpay = new window.Razorpay(options);

        razorpay.on("payment.failed", function (response) {
            setPaymentId(null);
            setError(
                response.error?.description ||
                "Payment failed. Please try again."
            );
        });

        razorpay.open();
    };

    // Process Advance Payment Through Razorpay
    const processAdvancePayment = async (bookingId) => {

        try {
            setPaymentId(bookingId);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Please login again to continue.");
            }

            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                throw new Error(
                    "Unable to load Razorpay Checkout. Please try again."
                );
            }

            const response = await fetch(
                `http://localhost:8080/api/customer/payments/advance/${bookingId}/order`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const orderData = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    orderData?.message ||
                    "Unable to create advance payment order."
                );
            }

            if (
                !orderData.orderId ||
                !orderData.keyId ||
                !orderData.paymentId ||
                !orderData.amount
            ) {
                throw new Error(
                    "Invalid payment order response received from server."
                );
            }

            openRazorpayCheckout(
                orderData,
                bookingId,
                token,
                "ADVANCE"
            );

        } catch (error) {
            setError(error.message);
            setPaymentId(null);
        }
    };

    // Process Final Payment Through Razorpay
    const processFinalPayment = async (bookingId) => {

        try {
            setPaymentId(bookingId);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Please login again to continue.");
            }

            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                throw new Error(
                    "Unable to load Razorpay Checkout. Please try again."
                );
            }

            const response = await fetch(
                `http://localhost:8080/api/customer/payments/final/${bookingId}/order`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const orderData = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    orderData?.message ||
                    "Unable to create final payment order."
                );
            }

            if (
                !orderData?.orderId ||
                !orderData?.keyId ||
                !orderData?.paymentId ||
                !orderData?.amount
            ) {
                throw new Error(
                    "Invalid payment order response received from server."
                );
            }

            openRazorpayCheckout(
                orderData,
                bookingId,
                token,
                "FINAL"
            );

        } catch (error) {
            setError(error.message);
            setPaymentId(null);
        }
    };

    // Process Final Payment Through Cash or Card
    const processOfflineFinalPayment = async (bookingId, method) => {

        try {
            setPaymentId(bookingId);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Please login again to continue.");
            }

            const response = await fetch(
                `http://localhost:8080/api/customer/payments/final/${bookingId}/offline?paymentMethod=${method}`,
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
                    data?.message ||
                    `Unable to create ${method} payment request.`
                );
            }

            setSuccess(
                `${method} payment request created successfully. Please complete the payment with hotel staff. Your bill will be marked paid after staff confirmation.`
            );

        } catch (error) {
            setError(error.message);
        } finally {
            setPaymentId(null);
        }
    };

    // Open Cancel Booking Confirmation
    const handleCancel = (id) => {
        setConfirmation({
            type: "CANCEL",
            bookingId: id,
            title: "Cancel Booking?",
            message: `Are you sure you want to cancel Booking #${id}?`,
            confirmText: "Yes, Cancel",
            variant: "danger"
        });
    };

    // Open Advance Payment Confirmation
    const handleAdvancePayment = (id) => {
        setConfirmation({
            type: "ADVANCE",
            bookingId: id,
            title: "Confirm Advance Payment?",
            message: `Do you want to pay the 50% advance amount for Booking #${id}?`,
            confirmText: "Continue to Payment",
            variant: "primary"
        });
    };

    // Open Final Payment Confirmation
    const handleFinalPayment = (id) => {
        setConfirmation({
            type: "FINAL",
            bookingId: id,
            title: "Confirm Final Payment?",
            message: `Do you want to pay the remaining bill amount for Booking #${id} through Razorpay?`,
            confirmText: "Continue to Payment",
            variant: "primary"
        });
    };

    // Open Offline Payment Confirmation
    const handleOfflineFinalPayment = (id, method) => {
        setConfirmation({
            type: "OFFLINE",
            bookingId: id,
            method,
            title: `Confirm ${method} Payment?`,
            message: `Do you want to request ${method} payment for Booking #${id}? Hotel staff must confirm collection.`,
            confirmText: "Confirm Request",
            variant: "primary"
        });
    };

    // Execute Confirmed Action
    const confirmAction = async () => {
        if (!confirmation) return;

        const action = confirmation;

        setConfirmation(null);

        switch (action.type) {
            case "CANCEL":
                await processCancel(action.bookingId);
                break;

            case "ADVANCE":
                await processAdvancePayment(action.bookingId);
                break;

            case "FINAL":
                await processFinalPayment(action.bookingId);
                break;

            case "OFFLINE":
                await processOfflineFinalPayment(
                    action.bookingId,
                    action.method
                );
                break;

            default:
                break;
        }
    };

    // Booking Status Configuration
    const getStatusDetails = (status) => {

        const statuses = {
            RESERVED: {
                className: "bg-warning text-dark",
                icon: Clock,
                label: "Reserved"
            },
            CONFIRMED: {
                className: "bg-primary",
                icon: CheckCircle2,
                label: "Confirmed"
            },
            CHECKED_IN: {
                className: "bg-success",
                icon: BedDouble,
                label: "Checked In"
            },
            CHECKED_OUT: {
                className: "bg-secondary",
                icon: CheckCircle2,
                label: "Checked Out"
            },
            CANCELLED: {
                className: "bg-danger",
                icon: XCircle,
                label: "Cancelled"
            }
        };

        return statuses[status] || {
            className: "bg-dark",
            icon: ClipboardList,
            label: status
        };
    };

    // Payment Status Configuration
    const getPaymentStatusDetails = (paymentStatus) => {

        if (paymentStatus === "PAID") {
            return {
                className: "bg-success",
                label: "Paid"
            };
        }

        return {
            className: "bg-warning text-dark",
            label: "Pending"
        };
    };

    // Format Date
    const formatDate = (dateTime) => {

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

    // Summary Counts
    const totalBookings = bookings.length;

    const activeBookings = bookings.filter(
        booking =>
            booking.status === "RESERVED" ||
            booking.status === "CONFIRMED" ||
            booking.status === "CHECKED_IN"
    ).length;

    const completedBookings = bookings.filter(
        booking => booking.status === "CHECKED_OUT"
    ).length;

    const cancelledBookings = bookings.filter(
        booking => booking.status === "CANCELLED"
    ).length;

    const summaryCards = [
        {
            title: "Total Bookings",
            count: totalBookings,
            icon: ClipboardList,
            color: "#2563EB",
            background: "#EFF6FF"
        },
        {
            title: "Active Bookings",
            count: activeBookings,
            icon: CalendarDays,
            color: "#0D9488",
            background: "#F0FDFA"
        },
        {
            title: "Completed",
            count: completedBookings,
            icon: CheckCircle2,
            color: "#16A34A",
            background: "#F0FDF4"
        },
        {
            title: "Cancelled",
            count: cancelledBookings,
            icon: XCircle,
            color: "#DC2626",
            background: "#FEF2F2"
        }
    ];

    return (
        <div>

            {/* Page Header */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <CalendarDays
                            size={20}
                            color="var(--primary)"
                        />

                        <span className="text-muted fw-semibold">
                            BOOKING MANAGEMENT
                        </span>
                    </div>

                    <h2 className="fw-bold mb-2">
                        My Bookings
                    </h2>

                    <p className="text-muted mb-0">
                        View and manage all your hotel reservations.
                    </p>
                </div>

                <button
                    className="btn btn-outline-primary d-flex align-items-center gap-2"
                    onClick={fetchBookings}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* Alerts */}
            {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2">
                    <XCircle size={19} />
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success d-flex align-items-center gap-2">
                    <CheckCircle2 size={19} />
                    {success}
                </div>
            )}

            {/* Summary Cards */}
            <div className="row g-3 mb-4">

                {summaryCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            className="col-6 col-xl-3"
                            key={item.title}
                        >
                            <div className="card border-0 h-100 rounded-4">
                                <div className="card-body p-3 p-md-4">

                                    <div className="d-flex justify-content-between align-items-center mb-3">

                                        <span className="text-muted small fw-semibold">
                                            {item.title}
                                        </span>

                                        <div
                                            className="rounded-3 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "38px",
                                                height: "38px",
                                                background: item.background,
                                                color: item.color
                                            }}
                                        >
                                            <Icon size={20} />
                                        </div>
                                    </div>

                                    <h3 className="fw-bold mb-0">
                                        {loading ? "—" : item.count}
                                    </h3>
                                </div>
                            </div>
                        </div>
                    );
                })}

            </div>

            {/* Bookings Table */}
            <div className="card border-0 rounded-4">

                <div className="card-header bg-transparent border-bottom-0 p-3 p-md-4">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">

                        <div>
                            <h5 className="fw-bold mb-1">
                                Booking History
                            </h5>

                            <p className="text-muted small mb-0">
                                Your reservation details and payment information.
                            </p>
                        </div>

                        <span className="badge bg-primary">
                            {bookings.length} Bookings
                        </span>
                    </div>
                </div>

                <div className="card-body p-0">

                    {loading ? (

                        <div className="text-center py-5">
                            <div
                                className="spinner-border text-primary"
                                role="status"
                            />

                            <p className="text-muted mt-3 mb-0">
                                Loading your bookings...
                            </p>
                        </div>

                    ) : bookings.length === 0 ? (

                        <div className="text-center py-5 px-3">

                            <div
                                className="rounded-circle mx-auto d-flex align-items-center justify-content-center mb-3"
                                style={{
                                    width: "75px",
                                    height: "75px",
                                    background: "var(--primary-light)",
                                    color: "var(--primary)"
                                }}
                            >
                                <CalendarDays size={35} />
                            </div>

                            <h5 className="fw-bold">
                                No Bookings Yet
                            </h5>

                            <p className="text-muted mb-0">
                                You haven't made any hotel reservations yet.
                            </p>
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead>
                                    <tr>
                                        <th className="ps-4">Booking</th>
                                        <th>Room</th>
                                        <th>Check-in</th>
                                        <th>Check-out</th>
                                        <th>Guests</th>
                                        <th>Advance Amount</th>
                                        <th>Advance Paid</th>
                                        <th>Payment Status</th>
                                        <th>Status</th>
                                        <th className="pe-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {bookings.map(booking => {

                                        const status = getStatusDetails(
                                            booking.status
                                        );

                                        const StatusIcon = status.icon;

                                        const paymentStatus =
                                            getPaymentStatusDetails(
                                                booking.paymentStatus
                                            );

                                        return (
                                            <tr key={booking.id}>

                                                {/* Booking ID */}
                                                <td className="ps-4">
                                                    <strong>
                                                        #{booking.id}
                                                    </strong>

                                                    <div className="small text-muted">
                                                        Reservation
                                                    </div>
                                                </td>

                                                {/* Room */}
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">

                                                        <BedDouble
                                                            size={19}
                                                            color="var(--primary)"
                                                        />

                                                        <strong>
                                                            Room {booking.roomNumber}
                                                        </strong>
                                                    </div>
                                                </td>

                                                {/* Check-in */}
                                                <td>
                                                    <div className="small">
                                                        {formatDate(booking.checkIn)}
                                                    </div>
                                                </td>

                                                {/* Check-out */}
                                                <td>
                                                    <div className="small">
                                                        {formatDate(booking.checkOut)}
                                                    </div>
                                                </td>

                                                {/* Guests */}
                                                <td>
                                                    <div className="d-flex align-items-center gap-1">
                                                        <Users
                                                            size={16}
                                                            className="text-muted"
                                                        />
                                                        {booking.numberOfGuests}
                                                    </div>
                                                </td>

                                                {/* Advance Amount */}
                                                <td>
                                                    <strong className="text-nowrap">
                                                        ₹{formatCurrency(booking.advanceAmount)}
                                                    </strong>
                                                </td>

                                                {/* Advance Paid */}
                                                <td>
                                                    <strong
                                                        className={`text-nowrap ${
                                                            Number(booking.advancePaid || 0) > 0
                                                                ? "text-success"
                                                                : "text-muted"
                                                        }`}
                                                    >
                                                        ₹{formatCurrency(booking.advancePaid)}
                                                    </strong>
                                                </td>

                                                {/* Payment Status */}
                                                <td>
                                                    <span className={`badge ${paymentStatus.className}`}>
                                                        {paymentStatus.label}
                                                    </span>
                                                </td>

                                                {/* Booking Status */}
                                                <td>
                                                    <span className={`badge d-inline-flex align-items-center gap-1 ${status.className}`}>
                                                        <StatusIcon size={13} />
                                                        {status.label}
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="pe-4">

                                                    <div className="d-flex flex-wrap gap-2">

                                                        {/* Advance Payment */}
                                                        {booking.status === "RESERVED" && (
                                                            <button
                                                                className="btn btn-sm btn-success d-flex align-items-center gap-1"
                                                                onClick={() => handleAdvancePayment(booking.id)}
                                                                disabled={paymentId === booking.id}
                                                            >
                                                                <CreditCard size={14} />

                                                                {paymentId === booking.id
                                                                    ? "Processing..."
                                                                    : "Pay Advance"
                                                                }
                                                            </button>
                                                        )}

                                                        {/* Cancel Booking */}
                                                        {(booking.status === "RESERVED" ||
                                                            booking.status === "CONFIRMED") && (
                                                            <button
                                                                className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                                                                onClick={() => handleCancel(booking.id)}
                                                                disabled={
                                                                    deletingId === booking.id ||
                                                                    paymentId === booking.id
                                                                }
                                                            >
                                                                <XCircle size={14} />

                                                                {deletingId === booking.id
                                                                    ? "Cancelling..."
                                                                    : "Cancel"
                                                                }
                                                            </button>
                                                        )}

                                                        {/* Final Payment */}
                                                        {booking.status === "CHECKED_IN" && (
                                                            <>
                                                                {booking.billPaymentStatus === "PAID" ? (
                                                                    <span className="badge bg-success d-flex align-items-center gap-1">
                                                                        <CheckCircle2 size={13} />
                                                                        Paid
                                                                    </span>
                                                                ) : Number(booking.balanceAmount || 0) > 0 ? (
                                                                    <>
                                                                        <button
                                                                            className="btn btn-sm btn-success d-flex align-items-center gap-1"
                                                                            onClick={() => handleFinalPayment(booking.id)}
                                                                            disabled={paymentId === booking.id}
                                                                        >
                                                                            <CreditCard size={14} />

                                                                            {paymentId === booking.id
                                                                                ? "Processing..."
                                                                                : "Pay Balance"}
                                                                        </button>

                                                                        <button
                                                                            className="btn btn-sm btn-outline-primary"
                                                                            onClick={() =>
                                                                                handleOfflineFinalPayment(booking.id, "CASH")
                                                                            }
                                                                            disabled={paymentId === booking.id}
                                                                        >
                                                                            Cash
                                                                        </button>

                                                                        <button
                                                                            className="btn btn-sm btn-outline-primary"
                                                                            onClick={() =>
                                                                                handleOfflineFinalPayment(booking.id, "CARD")
                                                                            }
                                                                            disabled={paymentId === booking.id}
                                                                        >
                                                                            Card
                                                                        </button>
                                                                    </>
                                                                ) : (
                                                                    <span className="text-muted small">
                                                                        Bill not generated
                                                                    </span>
                                                                )}
                                                            </>
                                                        )}

                                                        {/* No Actions */}
                                                        {booking.status !== "RESERVED" &&
                                                            booking.status !== "CONFIRMED" &&
                                                            booking.status !== "CHECKED_IN" && (
                                                                <span className="text-muted small">
                                                                    No actions
                                                                </span>
                                                            )}

                                                    </div>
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

            {/* Reusable Confirmation Dialog */}
            <ConfirmDialog
                show={!!confirmation}
                title={confirmation?.title}
                message={confirmation?.message}
                confirmText={confirmation?.confirmText}
                cancelText="Cancel"
                variant={confirmation?.variant || "primary"}
                loading={deletingId !== null || paymentId !== null}
                onCancel={() => setConfirmation(null)}
                onConfirm={confirmAction}
            />

        </div>
    );
}

export default CustomerBookings;
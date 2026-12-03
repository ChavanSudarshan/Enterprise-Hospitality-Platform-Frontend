
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    BedDouble,
    CalendarDays,
    Users,
    IndianRupee,
    ArrowLeft,
    CheckCircle2,
    Clock,
    ShieldCheck,
    Sparkles,
    CreditCard,
    Wallet,
    Globe,
    Info,
    Moon,
    Receipt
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

// Get current local date and time for datetime-local input
const getLocalDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    return now.toISOString().slice(0, 16);
};

// Calculate hotel nights using calendar dates
const getNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;

    const start = new Date(`${checkIn.slice(0, 10)}T00:00:00`);
    const end = new Date(`${checkOut.slice(0, 10)}T00:00:00`);

    const difference = Math.round(
        (end - start) / (1000 * 60 * 60 * 24)
    );

    return difference > 0 ? difference : 1;
};

function BookingForm() {

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const roomId = searchParams.get("roomId");

    const [room, setRoom] = useState(null);

    const [formData, setFormData] = useState({
        checkIn: "",
        checkOut: "",
        numberOfGuests: 1
    });

    const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Booking price calculations
    const nights = getNights(
        formData.checkIn,
        formData.checkOut
    );

    const roomPrice = Number(room?.pricePerDay || 0);

    const totalAmount = nights * roomPrice;
    const advanceAmount = totalAmount * 0.5;
    const remainingAmount = totalAmount - advanceAmount;

    const formatPrice = (amount) =>
        Number(amount).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });

    // Fetch Room
    const fetchRoom = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/customer/rooms",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch rooms");
            }

            const data = await response.json();

            const selectedRoom = data.find(
                room => Number(room.id) === Number(roomId)
            );

            if (!selectedRoom) {
                throw new Error("Selected room was not found");
            }

            setRoom(selectedRoom);

        } catch (error) {
            setError(error.message);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!roomId) {
            setError("No room selected.");
            setLoading(false);
            return;
        }

        fetchRoom();
    }, [roomId]);

    // Handle Input
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData(previous => {
            const updated = {
                ...previous,
                [name]: value
            };

            // Reset checkout if it is before or equal to check-in
            if (
                name === "checkIn" &&
                updated.checkOut &&
                new Date(updated.checkOut) <= new Date(value)
            ) {
                updated.checkOut = "";
            }

            return updated;
        });

        setError("");
    };

    // Verify Razorpay Payment on Backend
    const verifyPayment = async (
        razorpayResponse,
        orderData,
        token
    ) => {
        try {
            setSubmitting(true);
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
                "Advance payment successful! Your booking is confirmed."
            );

            setTimeout(() => {
                navigate("/customer/bookings");
            }, 1500);

        } catch (error) {
            setError(error.message);
            setSuccess("");

        } finally {
            setSubmitting(false);
        }
    };

    // Open Razorpay Checkout
    const openRazorpayCheckout = (
        orderData,
        bookingId,
        token
    ) => {

        const options = {
            key: orderData.keyId,
            amount: orderData.amount,
            currency: orderData.currency,

            name: "Enterprise Hospitality Platform",

            description: "50% Room Booking Advance",

            order_id: orderData.orderId,

            handler: async function (razorpayResponse) {
                await verifyPayment(
                    razorpayResponse,
                    orderData,
                    token
                );
            },

            modal: {
                ondismiss: function () {
                    setSubmitting(false);

                    setError(
                        `Payment was not completed. Your booking #${bookingId} remains pending until the advance is collected.`
                    );
                }
            },

            theme: {
                color: "#B08D57"
            }
        };

        const razorpay = new window.Razorpay(options);

        razorpay.on("payment.failed", function (response) {
            setSubmitting(false);

            setError(
                response.error?.description ||
                "Payment failed. Please try again."
            );
        });

        razorpay.open();
    };

    // Create Booking and Process Advance Payment
    const handleSubmit = async (event) => {

        event.preventDefault();

        let bookingCreated = false;

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            // Validate Room
            if (!roomId) {
                throw new Error("Room not selected");
            }

            // Validate Dates
            if (!formData.checkIn || !formData.checkOut) {
                throw new Error(
                    "Please select check-in and check-out"
                );
            }

            if (new Date(formData.checkIn) < new Date(getLocalDateTime())) {
                throw new Error(
                    "Check-in date and time cannot be in the past."
                );
            }

            if (
                new Date(formData.checkIn) >=
                new Date(formData.checkOut)
            ) {
                throw new Error(
                    "Check-out must be after check-in."
                );
            }

            if (Number(formData.numberOfGuests) < 1) {
                throw new Error(
                    "At least one guest is required."
                );
            }

            // Get JWT Token
            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Please login again to continue.");
            }

            const headers = {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            };

            // STEP 1: Create Booking
            const requestData = {
                roomId: Number(roomId),
                checkIn: formData.checkIn,
                checkOut: formData.checkOut,
                numberOfGuests: Number(formData.numberOfGuests)
            };

            const bookingResponse = await fetch(
                "http://localhost:8080/api/customer/bookings",
                {
                    method: "POST",
                    headers,
                    body: JSON.stringify(requestData)
                }
            );

            const bookingData = await bookingResponse
                .json()
                .catch(() => null);

            if (!bookingResponse.ok) {
                throw new Error(
                    bookingData?.message ||
                    "Room is not available for the selected dates. Please choose different dates."
                );
            }

            bookingCreated = true;

            // Get Booking ID
            const bookingId =
                bookingData?.id ??
                bookingData?.bookingId ??
                bookingData?.data?.id ??
                bookingData?.data?.bookingId;

            if (!bookingId) {
                throw new Error(
                    "Booking was created, but the booking ID was not returned by the server."
                );
            }

            // STEP 2: Process Offline Payment
            if (
                paymentMethod === "CASH" ||
                paymentMethod === "CARD"
            ) {
                setSuccess(
                    "Booking created. Submitting offline payment request..."
                );

                const offlineResponse = await fetch(
                    `http://localhost:8080/api/customer/payments/advance/${bookingId}/offline?paymentMethod=${paymentMethod}`,
                    {
                        method: "POST",
                        headers
                    }
                );

                const offlineData = await offlineResponse
                    .json()
                    .catch(() => null);

                if (!offlineResponse.ok) {
                    throw new Error(
                        offlineData?.message ||
                        "Offline payment request failed."
                    );
                }

                if (offlineData?.status !== "PENDING") {
                    throw new Error(
                        "Unexpected payment status received. Please contact the hotel."
                    );
                }

                setSuccess(
                    `Booking #${bookingId} created successfully. Your ${paymentMethod} advance payment request is pending hotel confirmation.`
                );

                setTimeout(() => {
                    navigate("/customer/bookings");
                }, 2000);

                return;
            }

            // STEP 3: Load Razorpay Script
            setSuccess("Booking created. Preparing secure payment...");

            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                throw new Error(
                    `Booking #${bookingId} was created, but Razorpay could not be loaded. Please contact the hotel or retry payment from your booking.`
                );
            }

            // STEP 4: Create Razorpay Advance Payment Order
            const orderResponse = await fetch(
                `http://localhost:8080/api/customer/payments/advance/${bookingId}/order`,
                {
                    method: "POST",
                    headers
                }
            );

            const orderData = await orderResponse
                .json()
                .catch(() => null);

            if (!orderResponse.ok) {
                throw new Error(
                    orderData?.message ||
                    `Booking #${bookingId} was created, but the advance payment order could not be created.`
                );
            }

            // STEP 5: Open Razorpay Checkout
            setSuccess("Opening secure payment gateway...");

            openRazorpayCheckout(
                orderData,
                bookingId,
                token
            );

        } catch (error) {
            setError(error.message);
            setSuccess("");

            setSubmitting(false);

            if (bookingCreated) {
                console.error(
                    "Booking was created but payment could not be completed:",
                    error
                );
            }
        }
    };

    // Loading
    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" />

                <p className="text-muted mt-3">
                    Loading room details...
                </p>
            </div>
        );
    }

    return (
        <div>

            {/* Page Header */}
            <div className="mb-4">

                <div className="d-flex align-items-center gap-2 mb-2">
                    <Sparkles
                        size={20}
                        color="var(--primary)"
                    />

                    <span className="text-muted fw-semibold">
                        ROOM RESERVATION
                    </span>
                </div>

                <h2 className="fw-bold mb-2">
                    Complete Your Booking
                </h2>

                <p className="text-muted mb-3">
                    Select your stay dates, review your booking amount
                    and choose your advance payment method.
                </p>

                <div className="alert alert-info d-flex align-items-start gap-2">
                    <Info size={20} className="flex-shrink-0 mt-1" />

                    <div>
                        <strong>Before you book</strong>

                        <p className="mb-0 mt-1">
                            Select your preferred dates. Room availability
                            will be checked when you submit your booking.
                            Selecting a room does not guarantee a reservation.
                        </p>
                    </div>
                </div>

            </div>

            {/* Alerts */}
            {error && (
                <div className="alert alert-danger d-flex align-items-start gap-2">
                    <Info size={19} className="flex-shrink-0 mt-1" />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="alert alert-success d-flex align-items-center gap-2">
                    <CheckCircle2 size={19} />
                    {success}
                </div>
            )}

            {room && (
                <div className="row g-4">

                    {/* Booking Form */}
                    <div className="col-lg-8">

                        <div className="card border-0 rounded-4 shadow-sm">

                            <div className="card-body p-4 p-md-5">

                                <div className="d-flex align-items-center gap-2 mb-4">

                                    <CalendarDays
                                        size={22}
                                        color="var(--primary)"
                                    />

                                    <h5 className="fw-bold mb-0">
                                        Your Stay Details
                                    </h5>

                                </div>

                                <form onSubmit={handleSubmit}>

                                    <div className="row g-4">

                                        {/* Check-in */}
                                        <div className="col-md-6">

                                            <label className="form-label fw-semibold">
                                                Check-in Date & Time
                                            </label>

                                            <div className="input-group">

                                                <span className="input-group-text">
                                                    <CalendarDays size={18} />
                                                </span>

                                                <input
                                                    type="datetime-local"
                                                    name="checkIn"
                                                    className="form-control"
                                                    value={formData.checkIn}
                                                    onChange={handleChange}
                                                    min={getLocalDateTime()}
                                                    required
                                                    disabled={submitting}
                                                />

                                            </div>

                                            <small className="text-muted">
                                                Select your arrival date and time.
                                            </small>

                                        </div>

                                        {/* Check-out */}
                                        <div className="col-md-6">

                                            <label className="form-label fw-semibold">
                                                Check-out Date & Time
                                            </label>

                                            <div className="input-group">

                                                <span className="input-group-text">
                                                    <CalendarDays size={18} />
                                                </span>

                                                <input
                                                    type="datetime-local"
                                                    name="checkOut"
                                                    className="form-control"
                                                    value={formData.checkOut}
                                                    onChange={handleChange}
                                                    min={
                                                        formData.checkIn ||
                                                        getLocalDateTime()
                                                    }
                                                    required
                                                    disabled={submitting}
                                                />

                                            </div>

                                            <small className="text-muted">
                                                Check-out must be after check-in.
                                            </small>

                                        </div>

                                        {/* Guests */}
                                        <div className="col-md-6">

                                            <label className="form-label fw-semibold">
                                                Number of Guests
                                            </label>

                                            <div className="input-group">

                                                <span className="input-group-text">
                                                    <Users size={18} />
                                                </span>

                                                <input
                                                    type="number"
                                                    name="numberOfGuests"
                                                    className="form-control"
                                                    value={formData.numberOfGuests}
                                                    onChange={handleChange}
                                                    min="1"
                                                    step="1"
                                                    required
                                                    disabled={submitting}
                                                />

                                            </div>

                                            <small className="text-muted">
                                                Enter the total number of guests.
                                            </small>

                                        </div>

                                        {/* Booking Price Summary */}
                                        <div className="col-12">

                                            <div className="card border rounded-3">

                                                <div className="card-body p-4">

                                                    <div className="d-flex align-items-center gap-2 mb-3">

                                                        <Receipt
                                                            size={21}
                                                            color="var(--primary)"
                                                        />

                                                        <h5 className="fw-bold mb-0">
                                                            Booking Price Summary
                                                        </h5>

                                                    </div>

                                                    <div className="d-flex justify-content-between mb-3">
                                                        <span className="text-muted">
                                                            Room price per night
                                                        </span>

                                                        <strong>
                                                            ₹{formatPrice(roomPrice)}
                                                        </strong>
                                                    </div>

                                                    <div className="d-flex justify-content-between mb-3">
                                                        <span className="text-muted">
                                                            Number of nights
                                                        </span>

                                                        <strong>
                                                            {nights}
                                                        </strong>
                                                    </div>

                                                    <div className="d-flex justify-content-between border-top pt-3 mb-3">
                                                        <strong>
                                                            Total Room Amount
                                                        </strong>

                                                        <strong>
                                                            ₹{formatPrice(totalAmount)}
                                                        </strong>
                                                    </div>

                                                    <div className="d-flex justify-content-between mb-2">
                                                        <span className="text-muted">
                                                            Advance Payment (50%)
                                                        </span>

                                                        <strong className="text-success">
                                                            ₹{formatPrice(advanceAmount)}
                                                        </strong>
                                                    </div>

                                                    <div className="d-flex justify-content-between">
                                                        <span className="text-muted">
                                                            Remaining Amount
                                                        </span>

                                                        <strong>
                                                            ₹{formatPrice(remainingAmount)}
                                                        </strong>
                                                    </div>

                                                    {!formData.checkIn || !formData.checkOut ? (
                                                        <div className="alert alert-light border mt-3 mb-0">
                                                            <small className="text-muted">
                                                                Select your check-in and check-out dates
                                                                to calculate your booking amount.
                                                            </small>
                                                        </div>
                                                    ) : (
                                                        <div className="mt-3 pt-3 border-top">
                                                            <small className="text-muted">
                                                                This is an estimated room amount.
                                                                Additional services, food orders and
                                                                applicable taxes may be charged separately.
                                                            </small>
                                                        </div>
                                                    )}

                                                </div>

                                            </div>

                                        </div>

                                        {/* Advance Payment Notice */}
                                        <div className="col-12">

                                            <div
                                                className="p-3 rounded-3"
                                                style={{
                                                    background: "var(--primary-light)",
                                                    border: "1px solid var(--primary)"
                                                }}
                                            >

                                                <div className="d-flex align-items-center gap-2 mb-2">

                                                    <CreditCard
                                                        size={20}
                                                        color="var(--primary)"
                                                    />

                                                    <strong>
                                                        Advance Payment Required
                                                    </strong>

                                                </div>

                                                <p className="mb-1">
                                                    50% of the total room booking amount is payable
                                                    at the time of reservation.
                                                </p>

                                                <small className="text-muted">
                                                    The remaining amount, along with food orders,
                                                    additional services and applicable taxes,
                                                    will be payable at checkout.
                                                </small>

                                            </div>

                                        </div>

                                        {/* Payment Method Selection */}
                                        <div className="col-12">

                                            <h5 className="fw-bold mb-3">
                                                Choose Payment Method
                                            </h5>

                                            <div className="row g-3">

                                                {/* Razorpay */}
                                                <div className="col-md-4">

                                                    <button
                                                        type="button"
                                                        className={`btn w-100 h-100 text-start p-3 rounded-3 ${
                                                            paymentMethod === "RAZORPAY"
                                                                ? "btn-primary"
                                                                : "btn-outline-secondary"
                                                        }`}
                                                        onClick={() => setPaymentMethod("RAZORPAY")}
                                                        disabled={submitting}
                                                        style={{ minHeight: "125px" }}
                                                    >

                                                        <Globe size={25} />

                                                        <div className="fw-bold mt-2">
                                                            Razorpay
                                                        </div>

                                                        <small>
                                                            Pay online securely
                                                        </small>

                                                    </button>

                                                </div>

                                                {/* Cash */}
                                                <div className="col-md-4">

                                                    <button
                                                        type="button"
                                                        className={`btn w-100 h-100 text-start p-3 rounded-3 ${
                                                            paymentMethod === "CASH"
                                                                ? "btn-primary"
                                                                : "btn-outline-secondary"
                                                        }`}
                                                        onClick={() => setPaymentMethod("CASH")}
                                                        disabled={submitting}
                                                        style={{ minHeight: "125px" }}
                                                    >

                                                        <Wallet size={25} />

                                                        <div className="fw-bold mt-2">
                                                            Cash
                                                        </div>

                                                        <small>
                                                            Pay at hotel reception
                                                        </small>

                                                    </button>

                                                </div>

                                                {/* Card */}
                                                <div className="col-md-4">

                                                    <button
                                                        type="button"
                                                        className={`btn w-100 h-100 text-start p-3 rounded-3 ${
                                                            paymentMethod === "CARD"
                                                                ? "btn-primary"
                                                                : "btn-outline-secondary"
                                                        }`}
                                                        onClick={() => setPaymentMethod("CARD")}
                                                        disabled={submitting}
                                                        style={{ minHeight: "125px" }}
                                                    >

                                                        <CreditCard size={25} />

                                                        <div className="fw-bold mt-2">
                                                            Card
                                                        </div>

                                                        <small>
                                                            Pay using card at hotel
                                                        </small>

                                                    </button>

                                                </div>

                                            </div>

                                            {(paymentMethod === "CASH" ||
                                                paymentMethod === "CARD") && (

                                                <div className="alert alert-warning mt-3 mb-0">

                                                    <strong>
                                                        Hotel confirmation required
                                                    </strong>

                                                    <p className="mb-0 mt-1">
                                                        Your booking will remain reserved until
                                                        hotel staff collects and confirms your
                                                        {` ${paymentMethod.toLowerCase()} `}
                                                        advance payment.
                                                    </p>

                                                </div>

                                            )}

                                        </div>

                                        {/* Cancellation Policy */}
                                        <div className="col-12">

                                            <div className="alert alert-warning mb-0">

                                                <strong>
                                                    Cancellation Policy
                                                </strong>

                                                <p className="mb-0 mt-1">
                                                    The advance payment is non-refundable,
                                                    subject to the hotel's applicable cancellation
                                                    policy. Please review the terms before proceeding.
                                                </p>

                                            </div>

                                        </div>

                                        {/* Buttons */}
                                        <div className="col-12 mt-4">

                                            <div className="d-flex flex-wrap gap-3">

                                                <button
                                                    type="submit"
                                                    className="btn btn-primary d-flex align-items-center gap-2"
                                                    disabled={
                                                        submitting ||
                                                        !formData.checkIn ||
                                                        !formData.checkOut ||
                                                        nights <= 0
                                                    }
                                                >

                                                    {submitting ? (
                                                        <>
                                                            <span className="spinner-border spinner-border-sm" />
                                                            Processing...
                                                        </>
                                                    ) : (
                                                        <>
                                                            {paymentMethod === "RAZORPAY"
                                                                ? "Book & Pay Advance"
                                                                : "Book & Request Advance"
                                                            }

                                                            {paymentMethod === "CASH" ? (
                                                                <Wallet size={18} />
                                                            ) : (
                                                                <CreditCard size={18} />
                                                            )}
                                                        </>
                                                    )}

                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary d-flex align-items-center gap-2"
                                                    onClick={() => navigate("/customer/rooms")}
                                                    disabled={submitting}
                                                >

                                                    <ArrowLeft size={17} />
                                                    Back to Rooms

                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                </form>

                            </div>

                        </div>

                    </div>

                    {/* Room Summary */}
                    <div className="col-lg-4">

                        <div
                            className="card border-0 rounded-4 shadow-sm"
                            style={{ position: "sticky", top: "20px" }}
                        >

                            <div
                                className="rounded-top-4 d-flex align-items-center justify-content-center"
                                style={{
                                    height: "150px",
                                    background: "var(--primary-light)"
                                }}
                            >

                                <BedDouble
                                    size={75}
                                    strokeWidth={1.2}
                                    color="var(--primary)"
                                />

                            </div>

                            <div className="card-body p-4">

                                <small className="text-muted fw-semibold">
                                    SELECTED ROOM
                                </small>

                                <h4 className="fw-bold mt-2 mb-1">
                                    Room {room.roomNumber}
                                </h4>

                                <p className="text-muted mb-4">
                                    {room.roomType}
                                </p>

                                <div className="border-top border-bottom py-3 mb-3">

                                    <small className="text-muted">
                                        Price per night
                                    </small>

                                    <div className="d-flex align-items-center gap-1 mt-1">

                                        <IndianRupee
                                            size={22}
                                            color="var(--primary)"
                                        />

                                        <h3
                                            className="fw-bold mb-0"
                                            style={{
                                                color: "var(--primary)"
                                            }}
                                        >
                                            {formatPrice(roomPrice)}
                                        </h3>

                                    </div>

                                </div>

                                {/* Stay Summary */}
                                {nights > 0 && (
                                    <div className="rounded-3 p-3 mb-3"
                                        style={{
                                            background: "var(--primary-light)"
                                        }}
                                    >

                                        <small className="text-muted">
                                            Your stay
                                        </small>

                                        <h5 className="fw-bold mt-1 mb-2">
                                            {nights} {nights === 1 ? "Night" : "Nights"}
                                        </h5>

                                        <div className="d-flex justify-content-between mb-2">
                                            <small className="text-muted">
                                                Total amount
                                            </small>

                                            <strong>
                                                ₹{formatPrice(totalAmount)}
                                            </strong>
                                        </div>

                                        <div className="d-flex justify-content-between">
                                            <small className="text-muted">
                                                Pay now
                                            </small>

                                            <strong className="text-success">
                                                ₹{formatPrice(advanceAmount)}
                                            </strong>
                                        </div>

                                    </div>
                                )}

                                <div className="d-flex align-items-center gap-2 mb-3">

                                    <CheckCircle2
                                        size={18}
                                        color="#16A34A"
                                    />

                                    <small className="text-muted">
                                        Room selected
                                    </small>

                                </div>

                                <div className="d-flex align-items-center gap-2 mb-3">

                                    <Moon
                                        size={18}
                                        color="var(--primary)"
                                    />

                                    <small className="text-muted">
                                        {nights > 0
                                            ? `${nights} nights selected`
                                            : "Select your stay dates"
                                        }
                                    </small>

                                </div>

                                <div className="d-flex align-items-center gap-2 mb-3">

                                    <Clock
                                        size={18}
                                        color="var(--primary)"
                                    />

                                    <small className="text-muted">
                                        Availability checked during booking
                                    </small>

                                </div>

                                <div className="d-flex align-items-center gap-2">

                                    <ShieldCheck
                                        size={18}
                                        color="var(--primary)"
                                    />

                                    <small className="text-muted">
                                        Secure payment verification
                                    </small>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default BookingForm;
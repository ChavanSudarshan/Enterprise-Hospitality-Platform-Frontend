import { useEffect, useState } from "react";

function CustomerBookings() {

    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [paymentId, setPaymentId] = useState(null);


    // =========================
    // FETCH MY BOOKINGS
    // =========================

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


    // =========================
    // LOAD BOOKINGS
    // =========================

    useEffect(() => {

        fetchBookings();

    }, []);


    // =========================
    // CANCEL BOOKING
    // =========================

    const handleCancel = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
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
                `http://localhost:8080/api/customer/bookings/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {

                const errorData =
                    await response.json().catch(() => null);

                throw new Error(
                    errorData?.message ||
                    "Failed to cancel booking"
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

    const handleAdvancePayment = async (bookingId) => {

    const confirmed = window.confirm(
        "Do you want to pay the advance amount for this booking?"
    );

    if (!confirmed) {
        return;
    }

    try {

        setPaymentId(bookingId);
        setError("");
        setSuccess("");

        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:8080/api/customer/payments/advance/${bookingId}`,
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
                "Advance payment failed"
            );

        }

        setSuccess(
            `Advance payment successful. Payment ID: ${data.id}`
        );

        await fetchBookings();

    } catch (error) {

        setError(error.message);

    } finally {

        setPaymentId(null);

    }
};

    // =========================
    // STATUS BADGE
    // =========================

    const getStatusBadge = (status) => {

        switch (status) {

            case "RESERVED":
                return "bg-warning text-dark";

            case "CONFIRMED":
                return "bg-primary";

            case "CHECKED_IN":
                return "bg-success";

            case "CHECKED_OUT":
                return "bg-secondary";

            case "CANCELLED":
                return "bg-danger";

            default:
                return "bg-dark";
        }
    };


    // =========================
    // FORMAT DATE
    // =========================

    const formatDate = (dateTime) => {

        if (!dateTime) {
            return "-";
        }

        return new Date(dateTime).toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false
            }
        );
    };


    return (

        <div>

            {/* =========================
                PAGE HEADER
            ========================= */}

            <div className="mb-4">

                <h1>
                    My Bookings
                </h1>

                <p className="text-muted mb-0">
                    View and manage your hotel bookings.
                </p>

            </div>


            {/* =========================
                ALERTS
            ========================= */}

            {error && (

                <div className="alert alert-danger">
                    {error}
                </div>

            )}


            {success && (

                <div className="alert alert-success">
                    {success}
                </div>

            )}


            {/* =========================
                BOOKINGS
            ========================= */}

            <div className="card shadow-sm border-0">

                <div className="card-body">

                    {loading ? (

                        <div className="text-center py-5">

                            <div
                                className="spinner-border text-primary"
                                role="status"
                            >
                            </div>

                            <p className="text-muted mt-2 mb-0">
                                Loading your bookings...
                            </p>

                        </div>

                    ) : bookings.length === 0 ? (

                        <div className="text-center py-5">

                            <h5>
                                No bookings found
                            </h5>

                            <p className="text-muted mb-0">
                                You haven't made any bookings yet.
                            </p>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead className="table-light">

                                    <tr>

                                        <th>Booking ID</th>

                                        <th>Room</th>

                                        <th>Check-in</th>

                                        <th>Check-out</th>

                                        <th>Guests</th>

                                        <th>Status</th>

                                        <th>Action</th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {bookings.map(booking => (

                                        <tr key={booking.id}>

                                            <td>
                                                #{booking.id}
                                            </td>


                                            <td>

                                                <strong>
                                                    Room {booking.roomNumber}
                                                </strong>

                                            </td>


                                            <td>
                                                {formatDate(
                                                    booking.checkIn
                                                )}
                                            </td>


                                            <td>
                                                {formatDate(
                                                    booking.checkOut
                                                )}
                                            </td>


                                            <td>
                                                {booking.numberOfGuests}
                                            </td>


                                            <td>

                                                <span
                                                    className={`badge ${getStatusBadge(
                                                        booking.status
                                                    )}`}
                                                >
                                                    {booking.status}
                                                </span>

                                            </td>


                                            <td>

                                                {(booking.status ===
                                                    "RESERVED" ||
                                                    booking.status ===
                                                        "CONFIRMED") && (

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() =>
                                                            handleCancel(
                                                                booking.id
                                                            )
                                                        }
                                                        disabled={
                                                            deletingId ===
                                                            booking.id
                                                        }
                                                    >

                                                        {deletingId ===
                                                        booking.id
                                                            ? "Cancelling..."
                                                            : "Cancel"
                                                        }

                                                    </button>

                                                )}

                                                {booking.status !==
                                                    "RESERVED" &&
                                                    booking.status !==
                                                        "CONFIRMED" && (
                                                        <span className="text-muted">
                                                            -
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

            </div>

        </div>
    );
}

export default CustomerBookings;
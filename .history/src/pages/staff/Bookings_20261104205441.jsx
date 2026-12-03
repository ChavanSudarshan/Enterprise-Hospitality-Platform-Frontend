import { useEffect, useState } from "react";

function Bookings() {

    const [bookings, setBookings] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {

        try {
            setLoading(true);
            setError("");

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

            setBookings(data);

        } catch (error) {
            console.error(error);
            setError(error.message);
        } finally {
            setLoading(false);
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

    const handleCheckIn = async (booking) => {

        if (
            booking.status !== "RESERVED" &&
            booking.status !== "CONFIRMED"
        ) {
            return;
        }

        const confirmed = window.confirm(
            `Check-in Booking #${booking.id} for ${booking.customerName}?`
        );

        if (!confirmed) {
            return;
        }

        try {

            setError("");
            setSuccess("");

            const response = await fetch(
                `http://localhost:8080/api/bookings/${booking.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        customerId: booking.customerId,
                        roomId: booking.roomId,
                        checkIn: booking.checkIn,
                        checkOut: booking.checkOut,
                        numberOfGuests: booking.numberOfGuests,
                        status: "CHECKED_IN"
                    })
                }
            );

            if (!response.ok) {

                const message = await response.text();

                throw new Error(
                    message || "Failed to check-in booking"
                );
            }

            setSuccess(
                `Booking #${booking.id} checked-in successfully.`
            );

            fetchBookings();

        } catch (error) {
            console.error(error);
            setError(error.message);
        }
    };

    const handleCheckOut = async (booking) => {

        if (booking.status !== "CHECKED_IN") {
            return;
        }

        const confirmed = window.confirm(
            `Check-out Booking #${booking.id} for ${booking.customerName}?`
        );

        if (!confirmed) {
            return;
        }

        try {

            setError("");
            setSuccess("");

            const response = await fetch(
                `http://localhost:8080/api/bookings/${booking.id}/checkout`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {

                const message = await response.text();

                throw new Error(
                    message || "Failed to check-out booking"
                );
            }

            setSuccess(
                `Booking #${booking.id} checked-out successfully.`
            );

            fetchBookings();

        } catch (error) {
            console.error(error);
            setError(error.message);
        }
    };

    const getStatusClass = (status) => {

        switch (status) {

            case "RESERVED":
                return "bg-secondary";

            case "CONFIRMED":
                return "bg-primary";

            case "CHECKED_IN":
                return "bg-success";

            case "CHECKED_OUT":
                return "bg-dark";

            case "CANCELLED":
                return "bg-danger";

            default:
                return "bg-secondary";
        }
    };

    const filteredBookings = bookings.filter((booking) => {

        const searchText = search.toLowerCase();

        return (
            String(booking.id).includes(searchText) ||
            String(booking.customerName || "")
                .toLowerCase()
                .includes(searchText) ||
            String(booking.roomNumber || "")
                .toLowerCase()
                .includes(searchText) ||
            String(booking.status || "")
                .toLowerCase()
                .includes(searchText)
        );
    });

    return (
        <div>

            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>
                    <h3>Bookings</h3>

                    <p className="text-muted mb-0">
                        Manage hotel guest bookings
                    </p>
                </div>

                <button
                    className="btn btn-outline-primary"
                    onClick={fetchBookings}
                >
                    Refresh
                </button>

            </div>

            {/* Success Message */}
            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Search */}
            <div className="card shadow-sm mb-4">

                <div className="card-body">

                    <label className="form-label">
                        Search Booking
                    </label>

                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by booking ID, customer, room or status..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                </div>

            </div>

            {/* Bookings Table */}
            <div className="card shadow-sm">

                <div className="card-body">

                    {loading ? (
                        <p className="mb-0">
                            Loading bookings...
                        </p>
                    ) : filteredBookings.length === 0 ? (
                        <p className="text-muted mb-0">
                            No bookings found.
                        </p>
                    ) : (

                        <div className="table-responsive">

                            <table className="table table-bordered table-hover align-middle">

                                <thead className="table-dark">

                                    <tr>
                                        <th>ID</th>
                                        <th>Customer</th>
                                        <th>Room</th>
                                        <th>Check-in</th>
                                        <th>Check-out</th>
                                        <th>Guests</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredBookings.map((booking) => (

                                        <tr key={booking.id}>

                                            <td>
                                                #{booking.id}
                                            </td>

                                            <td>
                                                {booking.customerName}
                                            </td>

                                            <td>
                                                {booking.roomNumber}
                                            </td>

                                            <td>
                                                {formatDateTime(
                                                    booking.checkIn
                                                )}
                                            </td>

                                            <td>
                                                {formatDateTime(
                                                    booking.checkOut
                                                )}
                                            </td>

                                            <td>
                                                {booking.numberOfGuests}
                                            </td>

                                            <td>
                                                <span
                                                    className={`badge ${getStatusClass(
                                                        booking.status
                                                    )}`}
                                                >
                                                    {booking.status}
                                                </span>
                                            </td>

                                            <td>

                                                <div className="d-flex gap-2">

                                                    {(booking.status === "RESERVED" ||
                                                        booking.status === "CONFIRMED") && (
                                                        <button
                                                            className="btn btn-sm btn-success"
                                                            onClick={() =>
                                                                handleCheckIn(
                                                                    booking
                                                                )
                                                            }
                                                        >
                                                            Check In
                                                        </button>
                                                    )}

                                                    {booking.status === "CHECKED_IN" && (
                                                        <button
                                                            className="btn btn-sm btn-warning"
                                                            onClick={() =>
                                                                handleCheckOut(
                                                                    booking
                                                                )
                                                            }
                                                        >
                                                            Check Out
                                                        </button>
                                                    )}

                                                    {booking.status === "CHECKED_OUT" && (
                                                        <span className="text-muted">
                                                            Completed
                                                        </span>
                                                    )}

                                                    {booking.status === "CANCELLED" && (
                                                        <span className="text-danger">
                                                            Cancelled
                                                        </span>
                                                    )}

                                                </div>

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

export default Bookings;
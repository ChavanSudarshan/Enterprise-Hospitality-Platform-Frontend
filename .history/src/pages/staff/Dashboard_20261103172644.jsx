import { useEffect, useState } from "react";

function Dashboard() {

    const [bookings, setBookings] = useState([]);
    const [rooms, setRooms] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {

        try {
            setLoading(true);
            setError("");

            const headers = {
                Authorization: `Bearer ${token}`
            };

            const [bookingsResponse, roomsResponse] = await Promise.all([
                fetch("http://localhost:8080/api/bookings", {
                    headers
                }),
                fetch("http://localhost:8080/api/rooms", {
                    headers
                })
            ]);

            if (!bookingsResponse.ok || !roomsResponse.ok) {
                throw new Error("Failed to load dashboard data");
            }

            const bookingsData = await bookingsResponse.json();
            const roomsData = await roomsResponse.json();

            setBookings(bookingsData);
            setRooms(roomsData);

        } catch (error) {
            console.error(error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    // Today's date
    const today = new Date();

    const isToday = (dateTime) => {

        if (!dateTime) return false;

        const date = new Date(dateTime);

        return (
            date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth() &&
            date.getDate() === today.getDate()
        );
    };

    // Today's check-ins
    const todayCheckIns = bookings.filter(
        (booking) =>
            isToday(booking.checkIn) &&
            booking.status !== "CANCELLED"
    ).length;

    // Today's check-outs
    const todayCheckOuts = bookings.filter(
        (booking) =>
            isToday(booking.checkOut) &&
            booking.status !== "CANCELLED"
    ).length;

    // Currently checked-in guests
    const checkedInGuests = bookings.filter(
        (booking) => booking.status === "CHECKED_IN"
    ).length;

    // Available rooms
    const availableRooms = rooms.filter(
        (room) => room.status === "AVAILABLE"
    ).length;

    if (loading) {
        return (
            <div>
                <h4>Staff Dashboard</h4>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div>
                <h4>Staff Dashboard</h4>

                <div className="alert alert-danger">
                    {error}
                </div>

                <button
                    className="btn btn-primary"
                    onClick={fetchDashboardData}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div>

            <div className="mb-4">
                <h3>Staff Dashboard</h3>
                <p className="text-muted mb-0">
                    Overview of today's hotel operations
                </p>
            </div>

            <div className="row g-4">

                {/* Today's Check-ins */}
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">
                                Today's Check-ins
                            </h6>

                            <h2 className="mb-0">
                                {todayCheckIns}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Today's Check-outs */}
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">
                                Today's Check-outs
                            </h6>

                            <h2 className="mb-0">
                                {todayCheckOuts}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Checked-in Guests */}
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">
                                Checked-in Guests
                            </h6>

                            <h2 className="mb-0">
                                {checkedInGuests}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Available Rooms */}
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">
                                Available Rooms
                            </h6>

                            <h2 className="mb-0">
                                {availableRooms}
                            </h2>
                        </div>
                    </div>
                </div>

            </div>

        </div>
    );
}

export default Dashboard;
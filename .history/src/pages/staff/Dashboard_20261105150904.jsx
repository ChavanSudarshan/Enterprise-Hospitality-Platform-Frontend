
import { useEffect, useState } from "react";
import {
    CalendarCheck,
    CalendarClock,
    Users,
    BedDouble,
    RefreshCw,
    Clock,
    ArrowRight,
    UserRound,
    DoorOpen,
    CheckCircle2,
    AlertCircle,
    Hotel,
    LoaderCircle
} from "lucide-react";

function Dashboard() {
    const [bookings, setBookings] = useState([]);
    const [rooms, setRooms] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");
    const staffName = localStorage.getItem("name") || "Staff Member";

    const cardStyle = {
        background: "var(--card-bg)",
        border: "1px solid var(--border-color)",
        borderRadius: "14px",
        boxShadow: "var(--shadow-sm)"
    };

    const fetchDashboardData = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const headers = {
                Authorization: `Bearer ${token}`
            };

            const [bookingsResponse, roomsResponse] = await Promise.all([
                fetch("http://localhost:8080/api/bookings", { headers }),
                fetch("http://localhost:8080/api/rooms", { headers })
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
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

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

    const formatTime = (dateTime) => {
        if (!dateTime) return "-";

        return new Date(dateTime).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        });
    };

    const todayCheckIns = bookings.filter(
        (booking) =>
            isToday(booking.checkIn) &&
            booking.status !== "CANCELLED"
    );

    const todayCheckOuts = bookings.filter(
        (booking) =>
            isToday(booking.checkOut) &&
            booking.status !== "CANCELLED"
    );

    const checkedInGuests = bookings.filter(
        (booking) => booking.status === "CHECKED_IN"
    );

    const availableRooms = rooms.filter(
        (room) => room.status === "AVAILABLE"
    );

    const stats = [
        {
            title: "Today's Check-ins",
            value: todayCheckIns.length,
            description: "Scheduled guest arrivals",
            icon: CalendarCheck,
            color: "#2563eb",
            background: "rgba(37,99,235,0.12)"
        },
        {
            title: "Today's Check-outs",
            value: todayCheckOuts.length,
            description: "Scheduled guest departures",
            icon: CalendarClock,
            color: "#d97706",
            background: "rgba(245,158,11,0.12)"
        },
        {
            title: "Checked-in Guests",
            value: checkedInGuests.length,
            description: "Currently staying guests",
            icon: Users,
            color: "#059669",
            background: "rgba(16,185,129,0.12)"
        },
        {
            title: "Available Rooms",
            value: availableRooms.length,
            description: "Rooms ready for booking",
            icon: BedDouble,
            color: "#8b5cf6",
            background: "rgba(139,92,246,0.12)"
        }
    ];

    const getStatusStyle = (status) => {
        if (status === "CHECKED_IN") {
            return {
                background: "rgba(16,185,129,0.12)",
                color: "#059669"
            };
        }

        if (status === "CHECKED_OUT") {
            return {
                background: "rgba(100,116,139,0.12)",
                color: "#64748b"
            };
        }

        if (status === "CONFIRMED") {
            return {
                background: "rgba(37,99,235,0.12)",
                color: "#2563eb"
            };
        }

        return {
            background: "rgba(245,158,11,0.12)",
            color: "#d97706"
        };
    };

    const renderBookingList = (items, type) => {
        if (items.length === 0) {
            return (
                <div className="text-center py-4">
                    <CalendarClock
                        size={32}
                        className="text-muted mb-2"
                    />
                    <p className="text-muted small mb-0">
                        No {type === "arrival" ? "arrivals" : "departures"} scheduled for today.
                    </p>
                </div>
            );
        }

        return (
            <div className="d-flex flex-column">
                {items.map((booking) => (
                    <div
                        key={booking.id}
                        className="d-flex flex-wrap justify-content-between align-items-center gap-3 py-3"
                        style={{
                            borderBottom: "1px solid var(--border-color)"
                        }}
                    >
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-3 p-2"
                                style={{
                                    background: "var(--body-bg)",
                                    color: "#2563eb"
                                }}
                            >
                                <UserRound size={20} />
                            </div>

                            <div>
                                <div className="fw-semibold">
                                    {booking.customerName}
                                </div>
                                <small className="text-muted">
                                    Booking #{booking.id} · Room {booking.roomNumber}
                                </small>
                            </div>
                        </div>

                        <div className="d-flex align-items-center gap-3">
                            <div className="text-end">
                                <div className="fw-semibold small">
                                    <Clock size={14} className="me-1" />
                                    {formatTime(
                                        type === "arrival"
                                            ? booking.checkIn
                                            : booking.checkOut
                                    )}
                                </div>

                                <span
                                    className="badge rounded-pill mt-1"
                                    style={getStatusStyle(booking.status)}
                                >
                                    {booking.status}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="d-flex flex-column align-items-center justify-content-center py-5">
                <LoaderCircle
                    size={35}
                    className="text-primary mb-3"
                />
                <h6 className="fw-semibold">Loading Staff Dashboard...</h6>
                <p className="text-muted small mb-0">
                    Fetching hotel operations data
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container-fluid px-0">
                <div className="p-4 text-center" style={cardStyle}>
                    <AlertCircle
                        size={40}
                        color="#dc2626"
                        className="mb-3"
                    />

                    <h5 className="fw-bold">Unable to Load Dashboard</h5>

                    <p className="text-muted">{error}</p>

                    <button
                        className="btn btn-primary d-inline-flex align-items-center gap-2"
                        onClick={() => fetchDashboardData()}
                    >
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid px-0 pb-4">

            {/* PAGE HEADER */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <Hotel size={23} color="#2563eb" />
                        <h2 className="fw-bold mb-0">Staff Dashboard</h2>
                    </div>

                    <p className="text-muted mb-0">
                        Monitor guest services and daily hotel operations
                    </p>
                </div>

                <button
                    className="btn btn-outline-primary d-flex align-items-center gap-2"
                    onClick={() => fetchDashboardData(true)}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "spinner-border-sm" : ""}
                    />
                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {/* WELCOME BANNER */}
            <div
                className="p-4 p-md-5 mb-4 rounded-4"
                style={{
                    background: "linear-gradient(115deg, #172554, #2563eb)",
                    color: "#ffffff",
                    position: "relative",
                    overflow: "hidden"
                }}
            >
                <div className="row align-items-center">
                    <div className="col-md-8 position-relative">
                        <span
                            className="badge rounded-pill px-3 py-2 mb-3"
                            style={{
                                background: "rgba(255,255,255,0.16)",
                                color: "#ffffff"
                            }}
                        >
                            STAFF OPERATIONS
                        </span>

                        <h2 className="fw-bold mb-2">
                            Welcome back, {staffName}!
                        </h2>

                        <p className="mb-0 opacity-75">
                            Here's your daily overview. Keep every guest experience smooth and comfortable.
                        </p>
                    </div>

                    <div className="col-md-4 d-none d-md-flex justify-content-end">
                        <div
                            className="rounded-4 p-4"
                            style={{
                                background: "rgba(255,255,255,0.12)"
                            }}
                        >
                            <Hotel size={65} color="#ffffff" />
                        </div>
                    </div>
                </div>
            </div>

            {/* STATISTICS */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                    <h5 className="fw-bold mb-1">Today's Overview</h5>
                    <p className="text-muted small mb-0">
                        Key hotel operation statistics
                    </p>
                </div>
            </div>

            <div className="row g-3 mb-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            className="col-12 col-sm-6 col-xl-3"
                            key={stat.title}
                        >
                            <div
                                className="p-3 p-md-4 h-100"
                                style={cardStyle}
                            >
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <p className="text-muted small fw-semibold mb-2">
                                            {stat.title}
                                        </p>

                                        <h2 className="fw-bold mb-1">
                                            {stat.value}
                                        </h2>

                                        <small className="text-muted">
                                            {stat.description}
                                        </small>
                                    </div>

                                    <div
                                        className="rounded-3 p-3"
                                        style={{
                                            background: stat.background,
                                            color: stat.color
                                        }}
                                    >
                                        <Icon size={23} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* DAILY OPERATIONS */}
            <div className="row g-3">

                {/* ARRIVALS */}
                <div className="col-12 col-xl-6">
                    <div className="p-3 p-md-4 h-100" style={cardStyle}>

                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="d-flex align-items-center gap-2">
                                <div
                                    className="rounded-3 p-2"
                                    style={{
                                        background: "rgba(37,99,235,0.12)",
                                        color: "#2563eb"
                                    }}
                                >
                                    <DoorOpen size={20} />
                                </div>

                                <div>
                                    <h6 className="fw-bold mb-0">
                                        Today's Arrivals
                                    </h6>
                                    <small className="text-muted">
                                        Expected guest check-ins
                                    </small>
                                </div>
                            </div>

                            <span className="badge bg-primary rounded-pill px-3 py-2">
                                {todayCheckIns.length}
                            </span>
                        </div>

                        {renderBookingList(todayCheckIns, "arrival")}

                    </div>
                </div>

                {/* DEPARTURES */}
                <div className="col-12 col-xl-6">
                    <div className="p-3 p-md-4 h-100" style={cardStyle}>

                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="d-flex align-items-center gap-2">
                                <div
                                    className="rounded-3 p-2"
                                    style={{
                                        background: "rgba(245,158,11,0.12)",
                                        color: "#d97706"
                                    }}
                                >
                                    <CalendarClock size={20} />
                                </div>

                                <div>
                                    <h6 className="fw-bold mb-0">
                                        Today's Departures
                                    </h6>
                                    <small className="text-muted">
                                        Expected guest check-outs
                                    </small>
                                </div>
                            </div>

                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    background: "rgba(245,158,11,0.12)",
                                    color: "#b45309"
                                }}
                            >
                                {todayCheckOuts.length}
                            </span>
                        </div>

                        {renderBookingList(todayCheckOuts, "departure")}

                    </div>
                </div>

            </div>

            {/* CURRENT GUESTS */}
            <div className="mt-3 p-3 p-md-4" style={cardStyle}>

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div>
                        <h6 className="fw-bold mb-1">
                            Currently Staying Guests
                        </h6>
                        <small className="text-muted">
                            Guests currently checked into the hotel
                        </small>
                    </div>

                    <span
                        className="badge rounded-pill px-3 py-2"
                        style={{
                            background: "rgba(16,185,129,0.12)",
                            color: "#059669"
                        }}
                    >
                        <CheckCircle2 size={13} className="me-1" />
                        {checkedInGuests.length} Staying
                    </span>
                </div>

                {checkedInGuests.length === 0 ? (
                    <div className="text-center py-4">
                        <Users size={32} className="text-muted mb-2" />
                        <p className="text-muted small mb-0">
                            No guests are currently checked in.
                        </p>
                    </div>
                ) : (
                    <div className="row g-3">
                        {checkedInGuests.map((booking) => (
                            <div
                                className="col-12 col-md-6 col-xl-4"
                                key={booking.id}
                            >
                                <div
                                    className="p-3 rounded-3 h-100"
                                    style={{
                                        background: "var(--body-bg)",
                                        border: "1px solid var(--border-color)"
                                    }}
                                >
                                    <div className="d-flex align-items-center gap-3">
                                        <div
                                            className="rounded-circle p-2"
                                            style={{
                                                background: "rgba(16,185,129,0.12)",
                                                color: "#059669"
                                            }}
                                        >
                                            <UserRound size={20} />
                                        </div>

                                        <div className="flex-grow-1">
                                            <div className="fw-semibold">
                                                {booking.customerName}
                                            </div>
                                            <small className="text-muted">
                                                Booking #{booking.id}
                                            </small>
                                        </div>
                                    </div>

                                    <div className="d-flex justify-content-between mt-3 pt-3"
                                        style={{
                                            borderTop: "1px solid var(--border-color)"
                                        }}
                                    >
                                        <small className="text-muted">
                                            Room {booking.roomNumber}
                                        </small>

                                        <span
                                            className="small fw-semibold"
                                            style={{ color: "#059669" }}
                                        >
                                            Checked In
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>

        </div>
    );
}

export default Dashboard;
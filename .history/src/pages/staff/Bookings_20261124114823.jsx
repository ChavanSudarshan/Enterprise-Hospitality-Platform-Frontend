
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    RefreshCw,
    Search,
    Users,
    BedDouble,
    CheckCircle2,
    Clock,
    LogIn,
    LogOut,
    UserRound,
    AlertCircle,
    LoaderCircle,
    Filter
} from "lucide-react";

function Bookings() {
    const [bookings, setBookings] = useState([]);
    const [search, setSearch] = useState("");

    // Default filter: Active Bookings
    const [statusFilter, setStatusFilter] = useState("ACTIVE");

    const [showCheckInDialog, setShowCheckInDialog] = useState(false);
    const [showCheckOutDialog, setShowCheckOutDialog] = useState(false);

    const [selectedBooking, setSelectedBooking] = useState(null);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [actionId, setActionId] = useState(null);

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

    // FETCH BOOKINGS
    const fetchBookings = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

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
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // FORMAT DATE AND TIME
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

    // GET TODAY'S DATE IN INDIA
    const getTodayInIndia = () => {
        const parts = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(new Date());

        const year = parts.find(p => p.type === "year").value;
        const month = parts.find(p => p.type === "month").value;
        const day = parts.find(p => p.type === "day").value;

        return `${year}-${month}-${day}`;
    };

    // CHECK WHETHER BOOKING CHECK-IN DATE IS TODAY
    const isCheckInDateToday = (checkIn) => {
        if (!checkIn) return false;

        return checkIn.substring(0, 10) === getTodayInIndia();
    };

    // OPEN CHECK-IN DIALOG
    const handleCheckIn = (booking) => {
        if (
            booking.status !== "RESERVED" &&
            booking.status !== "CONFIRMED"
        ) {
            return;
        }

        if (!isCheckInDateToday(booking.checkIn)) {
            setError(
                `Check-in is allowed only on the booking check-in date: ${booking.checkIn.substring(0, 10)}`
            );
            return;
        }

        setError("");
        setSelectedBooking(booking);
        setShowCheckInDialog(true);
    };

    // CONFIRM CHECK-IN
    const confirmCheckIn = async () => {
        if (!selectedBooking) return;

        const booking = selectedBooking;

        try {
            setActionId(booking.id);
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
                const errorData = await response.json().catch(() => null);

                throw new Error(
                    errorData?.message || "Failed to check-in booking"
                );
            }

            setSuccess(`Booking #${booking.id} checked-in successfully.`);
            setShowCheckInDialog(false);
            setSelectedBooking(null);

            await fetchBookings(true);

        } catch (error) {
            console.error(error);
            setError(error.message);
        } finally {
            setActionId(null);
        }
    };

    // OPEN CHECK-OUT DIALOG
    const handleCheckOut = (booking) => {
        if (booking.status !== "CHECKED_IN") return;

        setSelectedBooking(booking);
        setShowCheckOutDialog(true);
    };

    // CONFIRM CHECK-OUT
    const confirmCheckOut = async () => {
        if (!selectedBooking) return;

        const booking = selectedBooking;

        try {
            setActionId(booking.id);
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
                throw new Error(message || "Failed to check-out booking");
            }

            setSuccess(`Booking #${booking.id} checked-out successfully.`);
            setShowCheckOutDialog(false);
            setSelectedBooking(null);

            await fetchBookings(true);

        } catch (error) {
            console.error(error);
            setError(error.message);
        } finally {
            setActionId(null);
        }
    };

    // STATUS STYLES
    const getStatusStyle = (status) => {
        const styles = {
            RESERVED: {
                background: "rgba(100,116,139,0.12)",
                color: "#64748b"
            },
            CONFIRMED: {
                background: "rgba(37,99,235,0.12)",
                color: "#2563eb"
            },
            CHECKED_IN: {
                background: "rgba(16,185,129,0.12)",
                color: "#059669"
            },
            CHECKED_OUT: {
                background: "rgba(139,92,246,0.12)",
                color: "#8b5cf6"
            },
            CANCELLED: {
                background: "rgba(239,68,68,0.12)",
                color: "#dc2626"
            }
        };

        return styles[status] || styles.RESERVED;
    };

    // STATISTICS
    const totalBookings = bookings.length;

    const reservedBookings = bookings.filter(
        (booking) =>
            booking.status === "RESERVED" ||
            booking.status === "CONFIRMED"
    ).length;

    const checkedInBookings = bookings.filter(
        (booking) => booking.status === "CHECKED_IN"
    ).length;

    const checkedOutBookings = bookings.filter(
        (booking) => booking.status === "CHECKED_OUT"
    ).length;

    const stats = [
        {
            title: "Total Bookings",
            value: totalBookings,
            description: "All hotel bookings",
            icon: CalendarDays,
            color: "#2563eb",
            background: "rgba(37,99,235,0.12)"
        },
        {
            title: "Upcoming / Reserved",
            value: reservedBookings,
            description: "Awaiting guest check-in",
            icon: Clock,
            color: "#d97706",
            background: "rgba(245,158,11,0.12)"
        },
        {
            title: "Currently Staying",
            value: checkedInBookings,
            description: "Guests checked into hotel",
            icon: Users,
            color: "#059669",
            background: "rgba(16,185,129,0.12)"
        },
        {
            title: "Checked Out",
            value: checkedOutBookings,
            description: "Completed stays",
            icon: CheckCircle2,
            color: "#8b5cf6",
            background: "rgba(139,92,246,0.12)"
        }
    ];

    // SEARCH AND STATUS FILTER
    const filteredBookings = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        return bookings.filter((booking) => {
            const matchesSearch =
                String(booking.id).includes(searchText) ||
                String(booking.customerName || "")
                    .toLowerCase()
                    .includes(searchText) ||
                String(booking.roomNumber || "")
                    .toLowerCase()
                    .includes(searchText) ||
                String(booking.status || "")
                    .toLowerCase()
                    .includes(searchText);

            const matchesStatus =
                statusFilter === "ALL"
                    ? true
                    : statusFilter === "ACTIVE"
                        ? [
                            "RESERVED",
                            "CONFIRMED",
                            "CHECKED_IN"
                        ].includes(booking.status)
                        : booking.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [bookings, search, statusFilter]);

    return (
        <div className="container-fluid px-0 pb-4">

            {/* PAGE HEADER */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <CalendarDays size={23} color="#2563eb" />
                        <h2 className="fw-bold mb-0">Bookings</h2>
                    </div>

                    <p className="text-muted mb-0">
                        Manage guest reservations, check-ins and check-outs
                    </p>
                </div>

                <button
                    className="btn btn-outline-primary d-flex align-items-center gap-2"
                    onClick={() => fetchBookings(true)}
                    disabled={refreshing || actionId !== null}
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "spin" : ""}
                    />
                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>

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

                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            className="col-12 col-sm-6 col-xl-3"
                            key={stat.title}
                        >
                            <div className="p-3 p-md-4 h-100" style={cardStyle}>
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

            {/* BOOKING LIST */}
            <div style={cardStyle}>

                {/* TABLE HEADER */}
                <div
                    className="p-3 p-md-4 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-3"
                    style={{ borderColor: "var(--border-color)" }}
                >
                    <div>
                        <h5 className="fw-bold mb-1">
                            {statusFilter === "ACTIVE"
                                ? "Active Bookings"
                                : statusFilter === "ALL"
                                    ? "All Bookings"
                                    : `${statusFilter.replace("_", " ")} Bookings`}
                        </h5>

                        <p className="text-muted small mb-0">
                            {filteredBookings.length} booking(s) found
                        </p>
                    </div>

                    <div className="d-flex flex-wrap gap-2">

                        <div
                            className="position-relative"
                            style={{ width: "min(100%, 270px)" }}
                        >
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
                                placeholder="Search bookings..."
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                            />
                        </div>

                        <div className="position-relative">
                            <Filter
                                size={15}
                                className="position-absolute text-muted"
                                style={{
                                    left: "11px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    pointerEvents: "none"
                                }}
                            />

                            <select
                                className="form-select ps-5"
                                style={{
                                    ...inputStyle,
                                    minWidth: "170px"
                                }}
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                            >
                                <option value="ACTIVE">Active Bookings</option>
                                <option value="ALL">All Status</option>
                                <option value="RESERVED">Reserved</option>
                                <option value="CONFIRMED">Confirmed</option>
                                <option value="CHECKED_IN">Checked In</option>
                                <option value="CHECKED_OUT">Checked Out</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>

                    </div>
                </div>

                {/* TABLE CONTENT */}
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" />
                        <p className="text-muted mt-3 mb-0">
                            Loading bookings...
                        </p>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="text-center py-5">
                        <CalendarDays size={40} className="text-muted mb-3" />
                        <h6 className="fw-semibold">No Bookings Yet</h6>
                        <p className="text-muted small mb-0">
                            Guest bookings will appear here.
                        </p>
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="text-center py-5">
                        <Search size={35} className="text-muted mb-3" />
                        <h6 className="fw-semibold">No Matching Bookings</h6>
                        <p className="text-muted small mb-0">
                            Try another search term or status filter.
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
                                    <th className="px-3 py-3">Booking</th>
                                    <th className="py-3">Customer</th>
                                    <th className="py-3">Room</th>
                                    <th className="py-3">Check-in</th>
                                    <th className="py-3">Check-out</th>
                                    <th className="py-3">Guests</th>
                                    <th className="py-3">Status</th>
                                    <th className="py-3">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredBookings.map((booking) => {
                                    const checkInAllowed = isCheckInDateToday(booking.checkIn);

                                    return (
                                        <tr key={booking.id}>

                                            <td className="px-3">
                                                <strong>#{booking.id}</strong>
                                            </td>

                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <div
                                                        className="rounded-circle p-2"
                                                        style={{
                                                            background: "var(--body-bg)",
                                                            color: "#2563eb"
                                                        }}
                                                    >
                                                        <UserRound size={17} />
                                                    </div>

                                                    <span className="fw-semibold">
                                                        {booking.customerName}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="d-flex align-items-center gap-2">
                                                    <BedDouble
                                                        size={16}
                                                        className="text-muted"
                                                    />
                                                    {booking.roomNumber}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="small">
                                                    {formatDateTime(booking.checkIn)}
                                                </div>
                                            </td>

                                            <td>
                                                <div className="small">
                                                    {formatDateTime(booking.checkOut)}
                                                </div>
                                            </td>

                                            <td>
                                                <span className="d-flex align-items-center gap-1">
                                                    <Users size={15} className="text-muted" />
                                                    {booking.numberOfGuests}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className="badge rounded-pill px-3 py-2"
                                                    style={getStatusStyle(booking.status)}
                                                >
                                                    {booking.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="d-flex align-items-center gap-2">

                                                    {(booking.status === "RESERVED" ||
                                                        booking.status === "CONFIRMED") && (
                                                        <button
                                                            className="btn btn-sm btn-success d-flex align-items-center gap-1"
                                                            onClick={() => handleCheckIn(booking)}
                                                            disabled={
                                                                actionId !== null ||
                                                                !checkInAllowed
                                                            }
                                                            title={
                                                                !checkInAllowed
                                                                    ? `Check-in available on ${booking.checkIn.substring(0, 10)}`
                                                                    : "Check in guest"
                                                            }
                                                        >
                                                            {actionId === booking.id ? (
                                                                <LoaderCircle size={14} />
                                                            ) : (
                                                                <LogIn size={14} />
                                                            )}
                                                            Check In
                                                        </button>
                                                    )}

                                                    {booking.status === "CHECKED_IN" && (
                                                        <button
                                                            className="btn btn-sm btn-warning d-flex align-items-center gap-1"
                                                            onClick={() => handleCheckOut(booking)}
                                                            disabled={actionId !== null}
                                                        >
                                                            {actionId === booking.id ? (
                                                                <LoaderCircle size={14} />
                                                            ) : (
                                                                <LogOut size={14} />
                                                            )}
                                                            Check Out
                                                        </button>
                                                    )}

                                                    {booking.status === "CHECKED_OUT" && (
                                                        <span className="text-success small fw-semibold d-flex align-items-center gap-1">
                                                            <CheckCircle2 size={15} />
                                                            Completed
                                                        </span>
                                                    )}

                                                    {booking.status === "CANCELLED" && (
                                                        <span className="text-danger small fw-semibold">
                                                            Cancelled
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

            <style>{`
                .spin {
                    animation: booking-spin 1s linear infinite;
                }

                @keyframes booking-spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                .table > :not(caption) > * > * {
                    background-color: transparent;
                    color: var(--text-primary);
                    border-color: var(--border-color);
                }

                .table thead th {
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

            {/* CHECK-IN CONFIRMATION */}
            <ConfirmDialog
                show={showCheckInDialog}
                title="Confirm Check-in?"
                message={`Are you sure you want to check in Booking #${selectedBooking?.id} for ${selectedBooking?.customerName}?`}
                confirmText="Yes, Check In"
                cancelText="Cancel"
                variant="primary"
                loading={actionId !== null}
                onCancel={() => {
                    setShowCheckInDialog(false);
                    setSelectedBooking(null);
                }}
                onConfirm={confirmCheckIn}
            />

            {/* CHECK-OUT CONFIRMATION */}
            <ConfirmDialog
                show={showCheckOutDialog}
                title="Confirm Check-out?"
                message={`Are you sure you want to check out Booking #${selectedBooking?.id} for ${selectedBooking?.customerName}?`}
                confirmText="Yes, Check Out"
                cancelText="Cancel"
                variant="primary"
                loading={actionId !== null}
                onCancel={() => {
                    setShowCheckOutDialog(false);
                    setSelectedBooking(null);
                }}
                onConfirm={confirmCheckOut}
            />

        </div>
    );
}

export default Bookings;
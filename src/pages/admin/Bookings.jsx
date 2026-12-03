
import { useEffect, useState } from "react";
import {
    CalendarDays,
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
    X,
    Users,
    BedDouble,
    CheckCircle,
    Clock,
    LogIn,
    LogOut,
    CalendarCheck,
    Filter
} from "lucide-react";
import ConfirmDialog from "../../components/common/ConfirmDialog";

function Bookings() {
    const [bookings, setBookings] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [rooms, setRooms] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [checkoutId, setCheckoutId] = useState(null);

    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [bookingToDelete, setBookingToDelete] = useState(null);

    const [showCheckoutDialog, setShowCheckoutDialog] = useState(false);
    const [bookingToCheckout, setBookingToCheckout] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingBooking, setEditingBooking] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");

    // Default filter: Active Bookings
    const [statusFilter, setStatusFilter] = useState("ACTIVE");

    const [formData, setFormData] = useState({
        customerId: "",
        roomId: "",
        checkIn: "",
        checkOut: "",
        numberOfGuests: 1,
        status: "RESERVED"
    });

    // FETCH BOOKINGS
    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/bookings",
                {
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

    // FETCH CUSTOMERS AND ROOMS
    const fetchCustomersAndRooms = async () => {
        try {
            const token = localStorage.getItem("token");

            const [customersResponse, roomsResponse] = await Promise.all([
                fetch("http://localhost:8080/api/customers", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }),

                fetch("http://localhost:8080/api/rooms", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
            ]);

            if (!customersResponse.ok) {
                throw new Error("Failed to fetch customers");
            }

            if (!roomsResponse.ok) {
                throw new Error("Failed to fetch rooms");
            }

            const customersData = await customersResponse.json();
            const roomsData = await roomsResponse.json();

            setCustomers(customersData);
            setRooms(roomsData);

        } catch (error) {
            setError(error.message);
        }
    };

    // CHECK ROOM AVAILABILITY
    const isRoomAvailableForDates = (roomId) => {
        if (!formData.checkIn || !formData.checkOut) {
            return true;
        }

        return !bookings.some((booking) => {
            if (Number(booking.roomId) !== Number(roomId)) {
                return false;
            }

            if (Number(booking.id) === Number(formData.id)) {
                return false;
            }

            if (
                booking.status === "CHECKED_OUT" ||
                booking.status === "CANCELLED"
            ) {
                return false;
            }

            const existingCheckIn = new Date(booking.checkIn);
            const existingCheckOut = new Date(booking.checkOut);

            const newCheckIn = new Date(formData.checkIn);
            const newCheckOut = new Date(formData.checkOut);

            return (
                newCheckIn < existingCheckOut &&
                newCheckOut > existingCheckIn
            );
        });
    };

    useEffect(() => {
        fetchBookings();
        fetchCustomersAndRooms();
    }, []);

    // FORM CHANGE
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // RESET FORM
    const resetForm = () => {
        setFormData({
            customerId: "",
            roomId: "",
            checkIn: "",
            checkOut: "",
            numberOfGuests: 1,
            status: "RESERVED"
        });

        setEditingBooking(null);
        setShowForm(false);
    };

    // CREATE / UPDATE BOOKING
    const handleSubmit = async (event) => {
        event.preventDefault();

        // Allow a new check-in only on the scheduled check-in calendar date.
        // Existing CHECKED_IN bookings can still be edited without being blocked.
        if (
            formData.status === "CHECKED_IN" &&
            editingBooking?.status !== "CHECKED_IN" &&
            !isCheckInDateToday(formData.checkIn)
        ) {
            setError(
                `Check-in is allowed only on the booking check-in date: ${
                    formData.checkIn
                        ? formData.checkIn.substring(0, 10)
                        : "Not selected"
                }`
            );
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const url = editingBooking
                ? `http://localhost:8080/api/bookings/${editingBooking.id}`
                : "http://localhost:8080/api/bookings";

            const method = editingBooking ? "PUT" : "POST";

            const requestData = {
                customerId: Number(formData.customerId),
                roomId: Number(formData.roomId),
                checkIn: formData.checkIn,
                checkOut: formData.checkOut,
                numberOfGuests: Number(formData.numberOfGuests),
                status: formData.status
            };

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(requestData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to save booking"
                );
            }

            setSuccess(
                editingBooking
                    ? "Booking updated successfully."
                    : "Booking created successfully."
            );

            resetForm();
            await fetchBookings();

        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    // EDIT BOOKING
    const handleEdit = (booking) => {
        setEditingBooking(booking);

        setFormData({
            id: booking.id,
            customerId: booking.customerId,
            roomId: booking.roomId,
            checkIn: booking.checkIn
                ? booking.checkIn.slice(0, 16)
                : "",
            checkOut: booking.checkOut
                ? booking.checkOut.slice(0, 16)
                : "",
            numberOfGuests: booking.numberOfGuests,
            status: booking.status
        });

        setShowForm(true);
        setError("");
        setSuccess("");

        document.querySelector(".admin-main > div")?.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // DELETE BOOKING
    const handleDelete = (id) => {
        setBookingToDelete(id);
        setShowDeleteDialog(true);
    };

    const confirmDelete = async () => {
        if (bookingToDelete === null) return;

        try {
            setDeletingId(bookingToDelete);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:8080/api/bookings/${bookingToDelete}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                let message = "Failed to delete booking";

                try {
                    const data = await response.json();
                    message = data.message || message;
                } catch {
                    // Response may not contain JSON
                }

                throw new Error(message);
            }

            setSuccess("Booking deleted successfully.");
            await fetchBookings();

        } catch (error) {
            setError(error.message);
        } finally {
            setDeletingId(null);
            setShowDeleteDialog(false);
            setBookingToDelete(null);
        }
    };

    // CHECKOUT
    const handleCheckout = (id) => {
        setBookingToCheckout(id);
        setShowCheckoutDialog(true);
    };

    const confirmCheckout = async () => {
        if (bookingToCheckout === null) return;

        try {
            setCheckoutId(bookingToCheckout);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:8080/api/bookings/${bookingToCheckout}/checkout`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                let message = "Failed to checkout booking";

                try {
                    const data = await response.json();
                    message = data.message || message;
                } catch {
                    // Response may not contain JSON
                }

                throw new Error(message);
            }

            setSuccess("Booking checked out successfully.");
            await fetchBookings();

        } catch (error) {
            setError(error.message);
        } finally {
            setCheckoutId(null);
            setShowCheckoutDialog(false);
            setBookingToCheckout(null);
        }
    };

    // STATUS STYLES
    const getStatusStyle = (status) => {
        const styles = {
            RESERVED: {
                background: "rgba(100, 116, 139, 0.12)",
                color: "#64748b"
            },
            CONFIRMED: {
                background: "rgba(37, 99, 235, 0.12)",
                color: "#2563eb"
            },
            CHECKED_IN: {
                background: "rgba(5, 150, 105, 0.12)",
                color: "#059669"
            },
            CHECKED_OUT: {
                background: "rgba(71, 85, 105, 0.12)",
                color: "#475569"
            },
            CANCELLED: {
                background: "rgba(220, 38, 38, 0.12)",
                color: "#dc2626"
            }
        };

        return styles[status] || styles.RESERVED;
    };

    // FORMAT DATE TIME
    const formatDateTime = (dateTime) => {
        if (!dateTime) return "-";

        const date = new Date(dateTime);

        return date.toLocaleString("en-IN", {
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

        const year = parts.find(part => part.type === "year").value;
        const month = parts.find(part => part.type === "month").value;
        const day = parts.find(part => part.type === "day").value;

        return `${year}-${month}-${day}`;
    };

    // CHECK WHETHER BOOKING CHECK-IN DATE IS TODAY
    const isCheckInDateToday = (checkIn) => {
        if (!checkIn) return false;
        return checkIn.substring(0, 10) === getTodayInIndia();
    };

    // SEARCH AND STATUS FILTER
    const filteredBookings = bookings.filter(booking => {
        const search = searchTerm.toLowerCase().trim();

        const matchesSearch =
            String(booking.id).includes(search) ||
            booking.customerName?.toLowerCase().includes(search) ||
            String(booking.customerId).includes(search) ||
            String(booking.roomNumber).toLowerCase().includes(search) ||
            String(booking.roomId).includes(search);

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

    // STATISTICS
    const stats = [
        {
            title: "Total Bookings",
            value: bookings.length,
            icon: CalendarDays,
            color: "#2563eb",
            background: "rgba(37, 99, 235, 0.10)"
        },
        {
            title: "Reserved",
            value: bookings.filter(b => b.status === "RESERVED").length,
            icon: Clock,
            color: "#64748b",
            background: "rgba(100, 116, 139, 0.10)"
        },
        {
            title: "Checked In",
            value: bookings.filter(b => b.status === "CHECKED_IN").length,
            icon: LogIn,
            color: "#059669",
            background: "rgba(5, 150, 105, 0.10)"
        },
        {
            title: "Completed",
            value: bookings.filter(b => b.status === "CHECKED_OUT").length,
            icon: CheckCircle,
            color: "#7c3aed",
            background: "rgba(124, 58, 237, 0.10)"
        }
    ];

    const availableRooms = rooms.filter(room =>
        (
            room.status === "AVAILABLE" ||
            Number(room.id) === Number(formData.roomId)
        ) &&
        isRoomAvailableForDates(room.id)
    );

    return (
        <div className="container-fluid px-0">

            {/* PAGE HEADER */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <div
                            className="d-flex align-items-center justify-content-center rounded-3"
                            style={{
                                width: "42px",
                                height: "42px",
                                background: "rgba(37, 99, 235, 0.12)",
                                color: "#2563eb"
                            }}
                        >
                            <CalendarDays size={22} />
                        </div>

                        <span className="small fw-semibold text-primary">
                            RESERVATION MANAGEMENT
                        </span>
                    </div>

                    <h3 className="fw-bold mb-1">Bookings</h3>

                    <p className="text-muted mb-0">
                        Manage reservations, guest check-ins and check-outs.
                    </p>
                </div>

                <button
                    className="btn btn-primary d-flex align-items-center justify-content-center gap-2 px-4 py-2"
                    onClick={() => {
                        if (showForm) {
                            resetForm();
                        } else {
                            setShowForm(true);
                            setEditingBooking(null);
                            setError("");
                            setSuccess("");
                        }
                    }}
                >
                    {showForm ? <X size={18} /> : <Plus size={18} />}
                    {showForm ? "Close Form" : "Add Booking"}
                </button>

            </div>

            {/* ALERTS */}
            {error && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center">
                    <span>{error}</span>
                    <button
                        className="btn-close"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            {success && (
                <div className="alert alert-success d-flex justify-content-between align-items-center">
                    <span>{success}</span>
                    <button
                        className="btn-close"
                        onClick={() => setSuccess("")}
                    />
                </div>
            )}

            {/* STATISTICS */}
            <div className="row g-3 mb-4">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;

                    return (
                        <div className="col-12 col-sm-6 col-xl-3" key={index}>
                            <div
                                className="card border-0 shadow-sm h-100"
                                style={{
                                    background: "var(--card-bg)",
                                    borderRadius: "14px"
                                }}
                            >
                                <div className="card-body p-3">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <p className="text-muted small mb-2">
                                                {stat.title}
                                            </p>

                                            <h3 className="fw-bold mb-0">
                                                {stat.value}
                                            </h3>
                                        </div>

                                        <div
                                            className="rounded-3 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "48px",
                                                height: "48px",
                                                background: stat.background,
                                                color: stat.color
                                            }}
                                        >
                                            <Icon size={23} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* BOOKING FORM */}
            {showForm && (
                <div
                    className="card border-0 shadow-sm mb-4"
                    style={{
                        background: "var(--card-bg)",
                        borderRadius: "14px"
                    }}
                >
                    <div className="card-body p-4">

                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <CalendarCheck size={20} className="text-primary" />
                            {editingBooking ? "Update Booking" : "Create New Booking"}
                        </h5>

                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Customer
                                    </label>

                                    <select
                                        name="customerId"
                                        className="form-select"
                                        value={formData.customerId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select Customer</option>

                                        {customers.map(customer => (
                                            <option
                                                key={customer.id}
                                                value={customer.id}
                                            >
                                                {customer.name} — ID: {customer.id}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Room
                                    </label>

                                    <select
                                        name="roomId"
                                        className="form-select"
                                        value={formData.roomId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select Available Room</option>

                                        {availableRooms.map(room => (
                                            <option
                                                key={room.id}
                                                value={room.id}
                                            >
                                                Room {room.roomNumber} — {room.roomType} — ₹{room.pricePerDay}/day
                                            </option>
                                        ))}
                                    </select>

                                    <small className="text-muted">
                                        Only rooms available for the selected dates are shown.
                                    </small>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Check-in
                                    </label>

                                    <input
                                        type="datetime-local"
                                        name="checkIn"
                                        className="form-control"
                                        value={formData.checkIn}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Check-out
                                    </label>

                                    <input
                                        type="datetime-local"
                                        name="checkOut"
                                        className="form-control"
                                        value={formData.checkOut}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Number of Guests
                                    </label>

                                    <input
                                        type="number"
                                        name="numberOfGuests"
                                        className="form-control"
                                        value={formData.numberOfGuests}
                                        onChange={handleChange}
                                        min="1"
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Booking Status
                                    </label>

                                    <select
                                        name="status"
                                        className="form-select"
                                        value={formData.status}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="RESERVED">RESERVED</option>
                                        <option value="CONFIRMED">CONFIRMED</option>

                                        <option
                                            value="CHECKED_IN"
                                            disabled={
                                                !isCheckInDateToday(formData.checkIn) &&
                                                editingBooking?.status !== "CHECKED_IN"
                                            }
                                        >
                                            CHECKED_IN
                                        </option>

                                        <option value="CHECKED_OUT">CHECKED_OUT</option>
                                        <option value="CANCELLED">CANCELLED</option>
                                    </select>

                                    {!isCheckInDateToday(formData.checkIn) &&
                                        editingBooking?.status !== "CHECKED_IN" && (
                                            <small className="text-muted">
                                                Check-in can be selected only on the scheduled check-in date.
                                            </small>
                                        )}
                                </div>

                                <div className="col-12 d-flex flex-wrap gap-2 pt-2">
                                    <button
                                        type="submit"
                                        className="btn btn-primary px-4 d-flex align-items-center gap-2"
                                        disabled={submitting}
                                    >
                                        {submitting ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <CalendarCheck size={17} />
                                                {editingBooking ? "Update Booking" : "Create Booking"}
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-4"
                                        onClick={resetForm}
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>
                                </div>

                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* BOOKING DIRECTORY */}
            <div
                className="card border-0 shadow-sm"
                style={{
                    background: "var(--card-bg)",
                    borderRadius: "14px"
                }}
            >
                <div className="card-body p-3 p-md-4">

                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">

                        <div>
                            <h5 className="fw-bold mb-1">
                                {statusFilter === "ACTIVE"
                                    ? "Active Bookings"
                                    : statusFilter === "ALL"
                                        ? "Booking Directory"
                                        : `${statusFilter.replace("_", " ")} Bookings`}
                            </h5>

                            <p className="text-muted small mb-0">
                                View and manage hotel reservations.
                            </p>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                            <span className="badge rounded-pill bg-primary px-3 py-2">
                                {filteredBookings.length} Bookings
                            </span>

                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={fetchBookings}
                                disabled={loading}
                                title="Refresh bookings"
                            >
                                <RefreshCw size={16} />
                            </button>
                        </div>

                    </div>

                    {/* SEARCH AND FILTER */}
                    <div className="row g-3 mb-4">

                        <div className="col-12 col-lg-6">
                            <div className="position-relative">
                                <Search
                                    size={18}
                                    className="position-absolute text-muted"
                                    style={{
                                        left: "14px",
                                        top: "50%",
                                        transform: "translateY(-50%)"
                                    }}
                                />

                                <input
                                    type="text"
                                    className="form-control ps-5"
                                    placeholder="Search booking, customer or room..."
                                    value={searchTerm}
                                    onChange={event => setSearchTerm(event.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-12 col-lg-4">
                            <div className="position-relative">
                                <Filter
                                    size={16}
                                    className="position-absolute text-muted"
                                    style={{
                                        left: "12px",
                                        top: "50%",
                                        transform: "translateY(-50%)",
                                        pointerEvents: "none"
                                    }}
                                />

                                <select
                                    className="form-select ps-5"
                                    value={statusFilter}
                                    onChange={event => setStatusFilter(event.target.value)}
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

                    {/* TABLE */}
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />
                            <p className="text-muted mt-3 mb-0">
                                Loading bookings...
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead>
                                    <tr>
                                        <th className="text-muted small py-3">BOOKING</th>
                                        <th className="text-muted small py-3">CUSTOMER</th>
                                        <th className="text-muted small py-3">ROOM</th>
                                        <th className="text-muted small py-3">CHECK-IN</th>
                                        <th className="text-muted small py-3">CHECK-OUT</th>
                                        <th className="text-muted small py-3">GUESTS</th>
                                        <th className="text-muted small py-3">STATUS</th>
                                        <th className="text-muted small py-3 text-center">ACTIONS</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredBookings.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="text-center py-5">
                                                <CalendarDays
                                                    size={38}
                                                    className="text-muted mb-3"
                                                />

                                                <h6 className="fw-semibold">
                                                    No Bookings Found
                                                </h6>

                                                <p className="text-muted small mb-0">
                                                    {searchTerm || statusFilter !== "ACTIVE"
                                                        ? "Try changing your search or status filter."
                                                        : "Create your first booking to get started."}
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredBookings.map(booking => {
                                            const statusStyle = getStatusStyle(booking.status);

                                            return (
                                                <tr key={booking.id}>

                                                    <td className="py-3">
                                                        <div className="fw-semibold">
                                                            #{booking.id}
                                                        </div>
                                                        <small className="text-muted">
                                                            Reservation
                                                        </small>
                                                    </td>

                                                    <td className="py-3">
                                                        <div className="fw-semibold">
                                                            {booking.customerName}
                                                        </div>
                                                        <small className="text-muted">
                                                            Customer ID: {booking.customerId}
                                                        </small>
                                                    </td>

                                                    <td className="py-3">
                                                        <div className="d-flex align-items-center gap-2">
                                                            <BedDouble
                                                                size={17}
                                                                className="text-primary"
                                                            />
                                                            <div>
                                                                <div className="fw-semibold">
                                                                    Room {booking.roomNumber}
                                                                </div>
                                                                <small className="text-muted">
                                                                    ID: {booking.roomId}
                                                                </small>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="py-3">
                                                        <small>
                                                            {formatDateTime(booking.checkIn)}
                                                        </small>
                                                    </td>

                                                    <td className="py-3">
                                                        <small>
                                                            {formatDateTime(booking.checkOut)}
                                                        </small>
                                                    </td>

                                                    <td className="py-3">
                                                        <span className="d-flex align-items-center gap-1">
                                                            <Users size={15} className="text-muted" />
                                                            {booking.numberOfGuests}
                                                        </span>
                                                    </td>

                                                    <td className="py-3">
                                                        <span
                                                            className="badge rounded-pill px-3 py-2"
                                                            style={{
                                                                background: statusStyle.background,
                                                                color: statusStyle.color
                                                            }}
                                                        >
                                                            {booking.status?.replace("_", " ")}
                                                        </span>
                                                    </td>

                                                    <td
                                                        className="py-3"
                                                        style={{
                                                            whiteSpace: "nowrap",
                                                            minWidth: "270px"
                                                        }}
                                                    >
                                                        <div className="d-flex align-items-center justify-content-center gap-2 flex-nowrap">

                                                            <button
                                                                className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                                                                onClick={() => handleEdit(booking)}
                                                                title="Edit booking"
                                                            >
                                                                <Pencil size={14} />
                                                                Edit
                                                            </button>

                                                            {booking.status === "CHECKED_IN" && (
                                                                <button
                                                                    className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1"
                                                                    onClick={() => handleCheckout(booking.id)}
                                                                    disabled={checkoutId === booking.id}
                                                                >
                                                                    {checkoutId === booking.id ? (
                                                                        <span className="spinner-border spinner-border-sm" />
                                                                    ) : (
                                                                        <LogOut size={14} />
                                                                    )}
                                                                    Checkout
                                                                </button>
                                                            )}

                                                            <button
                                                                className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                                                                onClick={() => handleDelete(booking.id)}
                                                                disabled={deletingId === booking.id}
                                                            >
                                                                {deletingId === booking.id ? (
                                                                    <span className="spinner-border spinner-border-sm" />
                                                                ) : (
                                                                    <Trash2 size={14} />
                                                                )}
                                                                Delete
                                                            </button>

                                                        </div>
                                                    </td>

                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>

                            </table>

                        </div>
                    )}

                    <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                        <small className="text-muted">
                            Showing {filteredBookings.length} of {bookings.length} bookings
                        </small>
                    </div>

                </div>
            </div>

            {/* DELETE BOOKING CONFIRMATION */}
            <ConfirmDialog
                show={showDeleteDialog}
                title="Delete Booking?"
                message="Are you sure you want to delete this booking? This action cannot be undone."
                confirmText="Yes, Delete"
                cancelText="Cancel"
                variant="danger"
                loading={deletingId !== null}
                onCancel={() => {
                    setShowDeleteDialog(false);
                    setBookingToDelete(null);
                }}
                onConfirm={confirmDelete}
            />

            {/* CHECKOUT CONFIRMATION */}
            <ConfirmDialog
                show={showCheckoutDialog}
                title="Confirm Checkout?"
                message="Are you sure you want to checkout this booking?"
                confirmText="Yes, Checkout"
                cancelText="Cancel"
                variant="primary"
                loading={checkoutId !== null}
                onCancel={() => {
                    setShowCheckoutDialog(false);
                    setBookingToCheckout(null);
                }}
                onConfirm={confirmCheckout}
            />

        </div>
    );
}

export default Bookings;
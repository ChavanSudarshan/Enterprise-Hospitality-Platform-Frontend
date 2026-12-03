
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
    Sparkles
} from "lucide-react";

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

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Create Booking
    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            if (!roomId) {
                throw new Error("Room not selected");
            }

            if (!formData.checkIn || !formData.checkOut) {
                throw new Error(
                    "Please select check-in and check-out"
                );
            }

            if (
                new Date(formData.checkIn) >=
                new Date(formData.checkOut)
            ) {
                throw new Error(
                    "Check-in must be before check-out"
                );
            }

            const token = localStorage.getItem("token");

            const requestData = {
                roomId: Number(roomId),
                checkIn: formData.checkIn,
                checkOut: formData.checkOut,
                numberOfGuests: Number(formData.numberOfGuests)
            };

            const response = await fetch(
                "http://localhost:8080/api/customer/bookings",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(requestData)
                }
            );

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    data?.message || "Failed to create booking"
                );
            }

            setSuccess("Booking created successfully.");

            setTimeout(() => {
                navigate("/customer/bookings");
            }, 1000);

        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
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
                    <Sparkles size={20} color="var(--primary)" />
                    <span className="text-muted fw-semibold">
                        ROOM RESERVATION
                    </span>
                </div>

                <h2 className="fw-bold mb-2">
                    Complete Your Booking
                </h2>

                <p className="text-muted mb-0">
                    Enter your stay details to reserve your room.
                </p>

            </div>

            {/* Alerts */}
            {error && (
                <div className="alert alert-danger">
                    {error}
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

                        <div className="card border-0 rounded-4">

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

                                            <label className="form-label">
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
                                                    required
                                                />
                                            </div>

                                        </div>

                                        {/* Check-out */}
                                        <div className="col-md-6">

                                            <label className="form-label">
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
                                                    required
                                                />
                                            </div>

                                        </div>

                                        {/* Guests */}
                                        <div className="col-md-6">

                                            <label className="form-label">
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
                                                    required
                                                />
                                            </div>

                                        </div>

                                        {/* Buttons */}
                                        <div className="col-12 mt-4">

                                            <div className="d-flex flex-wrap gap-3">

                                                <button
                                                    type="submit"
                                                    className="btn btn-primary d-flex align-items-center gap-2"
                                                    disabled={submitting}
                                                >
                                                    {submitting
                                                        ? "Creating Booking..."
                                                        : "Confirm Booking"
                                                    }

                                                    {!submitting && (
                                                        <CheckCircle2 size={18} />
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary d-flex align-items-center gap-2"
                                                    onClick={() =>
                                                        navigate("/customer/rooms")
                                                    }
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

                        <div className="card border-0 rounded-4">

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
                                        Price per day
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
                                            {Number(room.pricePerDay).toLocaleString("en-IN")}
                                        </h3>

                                    </div>

                                </div>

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
                                    <Clock
                                        size={18}
                                        color="var(--primary)"
                                    />
                                    <small className="text-muted">
                                        Flexible stay dates
                                    </small>
                                </div>

                                <div className="d-flex align-items-center gap-2">
                                    <ShieldCheck
                                        size={18}
                                        color="var(--primary)"
                                    />
                                    <small className="text-muted">
                                        Secure booking process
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
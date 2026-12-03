import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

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


    // =========================
    // FETCH ROOM
    // =========================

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


    // =========================
    // LOAD ROOM
    // =========================

    useEffect(() => {

        if (!roomId) {
            setError("No room selected.");
            setLoading(false);
            return;
        }

        fetchRoom();

    }, [roomId]);


    // =========================
    // HANDLE INPUT
    // =========================

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

    };


    // =========================
    // CREATE BOOKING
    // =========================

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
                numberOfGuests: Number(
                    formData.numberOfGuests
                )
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
                    data?.message ||
                    "Failed to create booking"
                );

            }

            setSuccess(
                "Booking created successfully."
            );

            setTimeout(() => {
                navigate("/customer/bookings");
            }, 1000);

        } catch (error) {

            setError(error.message);

        } finally {

            setSubmitting(false);

        }
    };


    // =========================
    // LOADING
    // =========================

    if (loading) {

        return (

            <div className="text-center py-5">

                <div
                    className="spinner-border text-primary"
                    role="status"
                >
                </div>

                <p className="text-muted mt-2">
                    Loading room details...
                </p>

            </div>

        );
    }


    return (

        <div>

            {/* =========================
                PAGE HEADER
            ========================= */}

            <div className="mb-4">

                <h1>
                    Book Room
                </h1>

                <p className="text-muted mb-0">
                    Enter your stay details.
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
                ROOM DETAILS
            ========================= */}

            {room && (

                <div className="card shadow-sm border-0 mb-4">

                    <div className="card-body">

                        <div className="d-flex justify-content-between align-items-center">

                            <div>

                                <h4 className="mb-1">
                                    Room {room.roomNumber}
                                </h4>

                                <p className="text-muted mb-0">
                                    {room.roomType}
                                </p>

                            </div>


                            <div className="text-end">

                                <h5 className="mb-0">
                                    ₹{room.pricePerDay}
                                </h5>

                                <small className="text-muted">
                                    per day
                                </small>

                            </div>

                        </div>

                    </div>

                </div>

            )}


            {/* =========================
                BOOKING FORM
            ========================= */}

            <div className="card shadow-sm border-0">

                <div className="card-body">

                    <h5 className="mb-4">
                        Booking Details
                    </h5>


                    <form onSubmit={handleSubmit}>

                        <div className="row g-3">

                            {/* CHECK-IN */}

                            <div className="col-md-6">

                                <label className="form-label">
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


                            {/* CHECK-OUT */}

                            <div className="col-md-6">

                                <label className="form-label">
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


                            {/* GUESTS */}

                            <div className="col-md-6">

                                <label className="form-label">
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


                            {/* BUTTONS */}

                            <div className="col-12 d-flex gap-2 mt-3">

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submitting}
                                >

                                    {submitting
                                        ? "Booking..."
                                        : "Confirm Booking"
                                    }

                                </button>


                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() =>
                                        navigate(
                                            "/customer/rooms"
                                        )
                                    }
                                    disabled={submitting}
                                >
                                    Back
                                </button>

                            </div>

                        </div>

                    </form>

                </div>

            </div>

        </div>
    );
}

export default BookingForm;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function CustomerRooms() {

    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();


    // =========================
    // FETCH ROOMS
    // =========================

    const fetchRooms = async () => {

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

            setRooms(data);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    };


    // =========================
    // LOAD ROOMS
    // =========================

    useEffect(() => {

        fetchRooms();

    }, []);


    // =========================
    // AVAILABLE ROOMS
    // =========================

    const availableRooms = rooms.filter(
        room => room.status === "AVAILABLE"
    );


    return (

        <div>

            {/* =========================
                PAGE HEADER
            ========================= */}

            <div className="mb-4">

                <h1>
                    Available Rooms
                </h1>

                <p className="text-muted mb-0">
                    Choose a room for your stay.
                </p>

            </div>


            {/* =========================
                ERROR
            ========================= */}

            {error && (

                <div className="alert alert-danger">

                    {error}

                </div>

            )}


            {/* =========================
                LOADING
            ========================= */}

            {loading ? (

                <div className="text-center py-5">

                    <div
                        className="spinner-border text-primary"
                        role="status"
                    >
                    </div>

                    <p className="text-muted mt-2">
                        Loading available rooms...
                    </p>

                </div>

            ) : availableRooms.length === 0 ? (

                /* =========================
                   NO ROOMS
                   ========================= */

                <div className="card border-0 shadow-sm">

                    <div className="card-body text-center py-5">

                        <h5>
                            No rooms available
                        </h5>

                        <p className="text-muted mb-0">
                            There are currently no available rooms.
                        </p>

                    </div>

                </div>

            ) : (

                /* =========================
                   ROOM CARDS
                   ========================= */

                <div className="row g-4">

                    {availableRooms.map(room => (

                        <div
                            className="col-sm-6 col-lg-4 col-xl-3"
                            key={room.id}
                        >

                            <div className="card shadow-sm border-0 h-100">

                                <div className="card-body d-flex flex-column">

                                    {/* Room Number */}

                                    <div className="d-flex justify-content-between align-items-center mb-3">

                                        <h4 className="mb-0">
                                            Room {room.roomNumber}
                                        </h4>

                                        <span className="badge bg-success">
                                            Available
                                        </span>

                                    </div>


                                    {/* Room Type */}

                                    <p className="mb-2">

                                        <strong>
                                            Room Type:
                                        </strong>

                                        <br />

                                        {room.roomType}

                                    </p>


                                    {/* Price */}

                                    <p className="mb-4">

                                        <strong>
                                            Price:
                                        </strong>

                                        <br />

                                        <span className="fs-5">
                                            ₹{room.pricePerDay}
                                        </span>

                                        <span className="text-muted">
                                            {" "} / day
                                        </span>

                                    </p>


                                    {/* Book Button */}

                                    <button
                                        className="btn btn-primary mt-auto"
                                        onClick={() =>
                                            navigate(
                                                `/customer/bookings?roomId=${room.id}`
                                            )
                                        }
                                    >
                                        Book Now
                                    </button>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default CustomerRooms;
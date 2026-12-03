
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BedDouble,
    Search,
    IndianRupee,
    ArrowRight,
    RefreshCw,
    SlidersHorizontal
} from "lucide-react";

function CustomerRooms() {

    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedType, setSelectedType] = useState("ALL");

    const navigate = useNavigate();

    // Fetch Rooms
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

    useEffect(() => {
        fetchRooms();
    }, []);

    // Available Rooms
    const availableRooms = rooms.filter(
        room => room.status === "AVAILABLE"
    );

    // Room Types
    const roomTypes = [
        "ALL",
        ...new Set(availableRooms.map(room => room.roomType))
    ];

    // Search and Filter
    const filteredRooms = useMemo(() => {

        return availableRooms.filter(room => {

            const matchesSearch =
                String(room.roomNumber)
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                String(room.roomType)
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesType =
                selectedType === "ALL" ||
                room.roomType === selectedType;

            return matchesSearch && matchesType;
        });

    }, [availableRooms, search, selectedType]);

    return (
        <div>

            {/* Page Header */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <BedDouble size={20} color="var(--primary)" />
                        <span className="text-muted fw-semibold">
                            ROOM RESERVATIONS
                        </span>
                    </div>

                    <h2 className="fw-bold mb-2">
                        Explore Our Rooms
                    </h2>

                    <p className="text-muted mb-0">
                        Find the perfect room for a comfortable stay.
                    </p>
                </div>

                <div
                    className="rounded-3 px-3 py-2"
                    style={{
                        background: "var(--primary-light)",
                        color: "var(--primary)"
                    }}
                >
                    <strong>{availableRooms.length}</strong>
                    <span className="ms-2">Rooms Available</span>
                </div>

            </div>

            {/* Search and Filters */}
            <div className="card border-0 shadow-sm rounded-4 mb-4">

                <div className="card-body p-3">

                    <div className="row g-3">

                        <div className="col-lg-7">

                            <div className="position-relative">
                                <Search
                                    size={19}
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
                                    placeholder="Search by room number or room type..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />
                            </div>

                        </div>

                        <div className="col-lg-5">

                            <div className="d-flex align-items-center gap-2">

                                <SlidersHorizontal
                                    size={19}
                                    className="text-muted flex-shrink-0"
                                />

                                <select
                                    className="form-select"
                                    value={selectedType}
                                    onChange={(e) =>
                                        setSelectedType(e.target.value)
                                    }
                                >
                                    {roomTypes.map(type => (
                                        <option key={type} value={type}>
                                            {type === "ALL"
                                                ? "All Room Types"
                                                : type}
                                        </option>
                                    ))}
                                </select>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {/* Error */}
            {error && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center">

                    <span>{error}</span>

                    <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={fetchRooms}
                    >
                        <RefreshCw size={15} className="me-1" />
                        Retry
                    </button>

                </div>
            )}

            {/* Loading */}
            {loading ? (

                <div className="text-center py-5">

                    <div
                        className="spinner-border text-primary"
                        role="status"
                    />

                    <p className="text-muted mt-3">
                        Finding available rooms...
                    </p>

                </div>

            ) : !error && availableRooms.length === 0 ? (

                /* No Available Rooms */
                <div className="card border-0 shadow-sm rounded-4">

                    <div className="card-body text-center py-5">

                        <BedDouble
                            size={55}
                            color="var(--text-secondary)"
                            className="mb-3"
                        />

                        <h5 className="fw-bold">
                            No Rooms Available
                        </h5>

                        <p className="text-muted mb-0">
                            Currently, there are no available rooms.
                            Please check again later.
                        </p>

                    </div>

                </div>

            ) : !error && filteredRooms.length === 0 ? (

                /* No Search Results */
                <div className="card border-0 shadow-sm rounded-4">

                    <div className="card-body text-center py-5">

                        <Search
                            size={45}
                            color="var(--text-secondary)"
                            className="mb-3"
                        />

                        <h5 className="fw-bold">
                            No Matching Rooms
                        </h5>

                        <p className="text-muted">
                            Try changing your search or filter.
                        </p>

                        <button
                            className="btn btn-outline-primary"
                            onClick={() => {
                                setSearch("");
                                setSelectedType("ALL");
                            }}
                        >
                            Clear Filters
                        </button>

                    </div>

                </div>

            ) : !error ? (

                /* Room Cards */
                <>

                    <div className="d-flex justify-content-between align-items-center mb-3">

                        <h5 className="fw-bold mb-0">
                            Available Rooms
                        </h5>

                        <small className="text-muted">
                            Showing {filteredRooms.length} rooms
                        </small>

                    </div>

                    <div className="row g-4">

                        {filteredRooms.map(room => (

                            <div
                                className="col-sm-6 col-xl-4"
                                key={room.id}
                            >

                                <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">

                                    {/* Room Visual */}
                                    <div
                                        className="d-flex justify-content-center align-items-center position-relative"
                                        style={{
                                            height: "155px",
                                            background: "var(--primary-light)"
                                        }}
                                    >

                                        <BedDouble
                                            size={75}
                                            strokeWidth={1.2}
                                            color="var(--primary)"
                                        />

                                        <span
                                            className="badge bg-success position-absolute top-0 end-0 m-3 px-3 py-2 rounded-pill"
                                        >
                                            Available
                                        </span>

                                    </div>

                                    {/* Room Details */}
                                    <div className="card-body p-4 d-flex flex-column">

                                        <div className="mb-3">

                                            <small className="text-muted">
                                                ROOM NUMBER
                                            </small>

                                            <h4 className="fw-bold mb-1">
                                                Room {room.roomNumber}
                                            </h4>

                                            <span className="text-muted">
                                                {room.roomType}
                                            </span>

                                        </div>

                                        <div className="border-top pt-3 mb-4 mt-auto">

                                            <small className="text-muted">
                                                PRICE PER DAY
                                            </small>

                                            <div className="d-flex align-items-center gap-1">

                                                <IndianRupee
                                                    size={21}
                                                    color="var(--primary)"
                                                />

                                                <h4
                                                    className="fw-bold mb-0"
                                                    style={{
                                                        color: "var(--primary)"
                                                    }}
                                                >
                                                    {Number(room.pricePerDay).toLocaleString("en-IN")}
                                                </h4>

                                                <span className="text-muted">
                                                    / day
                                                </span>

                                            </div>

                                        </div>

                                        <button
                                            className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                                            onClick={() =>
                                                navigate(
                                                    `/customer/book?roomId=${room.id}`
                                                )
                                            }
                                        >
                                            Book This Room
                                            <ArrowRight size={18} />
                                        </button>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                </>

            ) : null}

        </div>
    );
}

export default CustomerRooms;
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { useEffect, useMemo, useState } from "react";
import {
    BedDouble,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Save,
    RefreshCw,
    IndianRupee,
    CheckCircle2,
    Wrench,
    Users,
    SlidersHorizontal
} from "lucide-react";

function Rooms() {

    const [rooms, setRooms] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);

    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
const [roomToDelete, setRoomToDelete] = useState(null);
const [deleting, setDeleting] = useState(false);

    const emptyForm = {
        roomNumber: "",
        roomType: "",
        pricePerDay: "",
        status: "AVAILABLE"
    };

    const [formData, setFormData] = useState(emptyForm);

    // Fetch Rooms
    const fetchRooms = async () => {

        try {

            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/rooms",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch rooms.");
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

    // Room Statistics
    const totalRooms = rooms.length;

    const availableRooms = rooms.filter(
        room => room.status === "AVAILABLE"
    ).length;

    const occupiedRooms = rooms.filter(
        room => room.status === "OCCUPIED"
    ).length;

    const maintenanceRooms = rooms.filter(
        room => room.status === "MAINTENANCE"
    ).length;

    const statistics = [
        {
            title: "Total Rooms",
            count: totalRooms,
            icon: BedDouble,
            color: "#2563EB",
            background: "#EFF6FF"
        },
        {
            title: "Available",
            count: availableRooms,
            icon: CheckCircle2,
            color: "#16A34A",
            background: "#F0FDF4"
        },
        {
            title: "Occupied",
            count: occupiedRooms,
            icon: Users,
            color: "#DC2626",
            background: "#FEF2F2"
        },
        {
            title: "Maintenance",
            count: maintenanceRooms,
            icon: Wrench,
            color: "#D97706",
            background: "#FFFBEB"
        }
    ];

    // Search and Filters
    const filteredRooms = useMemo(() => {

        return rooms.filter(room => {

            const matchesSearch = String(room.roomNumber)
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesType =
                typeFilter === "ALL" ||
                room.roomType === typeFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                room.status === statusFilter;

            return matchesSearch && matchesType && matchesStatus;

        });

    }, [rooms, search, typeFilter, statusFilter]);

    // Open Add Form
    const openAddForm = () => {

        setEditingRoom(null);
        setFormData(emptyForm);
        setError("");
        setSuccess("");
        setShowForm(true);

    };

    // Open Edit Form
    const openEditForm = (room) => {

        setFormData({
            roomNumber: room.roomNumber,
            roomType: room.roomType,
            pricePerDay: room.pricePerDay,
            status: room.status
        });

        setEditingRoom(room);
        setShowForm(true);
        setError("");
        setSuccess("");

    };

    // Handle Form Inputs
    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

    };

    // Add / Update Room
    const handleSubmit = async (event) => {

        event.preventDefault();

        try {

            setSaving(true);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const requestData = {
                roomNumber: formData.roomNumber.trim(),
                roomType: formData.roomType,
                pricePerDay: Number(formData.pricePerDay),
                status: formData.status
            };

            const isEditing = Boolean(editingRoom);

            const response = await fetch(
                isEditing
                    ? `http://localhost:8080/api/rooms/${editingRoom.id}`
                    : "http://localhost:8080/api/rooms",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(requestData)
                }
            );

            if (!response.ok) {

                const errorText = await response.text();

                throw new Error(
                    errorText || `Failed to ${isEditing ? "update" : "add"} room.`
                );

            }

            const savedRoom = await response.json();

            if (isEditing) {

                setRooms(previous =>
                    previous.map(room =>
                        room.id === savedRoom.id
                            ? savedRoom
                            : room
                    )
                );

                setSuccess("Room updated successfully.");

            } else {

                setRooms(previous => [...previous, savedRoom]);

                setSuccess("Room added successfully.");

            }

            setShowForm(false);
            setEditingRoom(null);
            setFormData(emptyForm);

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);

        }
    };

    // Delete Room
   
const handleDeleteRoom = (id) => {
    setRoomToDelete(id);
    setShowDeleteDialog(true);
};

const confirmDeleteRoom = async () => {
    if (!roomToDelete) return;

    try {
        setDeleting(true);
        setError("");
        setSuccess("");

        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:8080/api/rooms/${roomToDelete}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Failed to delete room.");
        }

        setRooms(previous =>
            previous.filter(room => room.id !== roomToDelete)
        );

        setSuccess("Room deleted successfully.");
        setShowDeleteDialog(false);
        setRoomToDelete(null);

    } catch (error) {
        setError(error.message);
        setShowDeleteDialog(false);
        setRoomToDelete(null);
    } finally {
        setDeleting(false);
    }
};


    // Status Styling
    const getStatusStyle = (status) => {

        const styles = {
            AVAILABLE: {
                background: "#DCFCE7",
                color: "#15803D"
            },
            OCCUPIED: {
                background: "#FEE2E2",
                color: "#B91C1C"
            },
            MAINTENANCE: {
                background: "#FEF3C7",
                color: "#B45309"
            }
        };

        return styles[status] || {
            background: "var(--primary-light)",
            color: "var(--primary)"
        };
    };

    return (

        <div>

            {/* Page Header */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <div className="d-flex align-items-center gap-2 mb-2">
                        <BedDouble size={20} color="var(--primary)" />

                        <span className="text-muted fw-semibold">
                            ROOM MANAGEMENT
                        </span>
                    </div>

                    <h2 className="fw-bold mb-2">
                        Rooms
                    </h2>

                    <p className="text-muted mb-0">
                        Manage your hotel's rooms, pricing and availability.
                    </p>

                </div>

                <button
                    className="btn btn-primary d-flex align-items-center gap-2"
                    onClick={openAddForm}
                >
                    <Plus size={19} />
                    Add New Room
                </button>

            </div>

            {/* Alerts */}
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

            {/* Statistics */}
            <div className="row g-3 mb-4">

                {statistics.map(item => {

                    const Icon = item.icon;

                    return (

                        <div
                            className="col-6 col-xl-3"
                            key={item.title}
                        >

                            <div className="card border-0 rounded-4 h-100">

                                <div className="card-body p-3 p-md-4">

                                    <div className="d-flex justify-content-between align-items-center mb-3">

                                        <span className="text-muted small fw-semibold">
                                            {item.title}
                                        </span>

                                        <div
                                            className="rounded-3 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "40px",
                                                height: "40px",
                                                background: item.background,
                                                color: item.color
                                            }}
                                        >
                                            <Icon size={21} />
                                        </div>

                                    </div>

                                    <h3 className="fw-bold mb-0">
                                        {loading ? "—" : item.count}
                                    </h3>

                                </div>

                            </div>

                        </div>

                    );

                })}

            </div>

            {/* Add / Edit Room Form */}
            {showForm && (

                <div className="card border-0 rounded-4 mb-4">

                    <div className="card-header d-flex justify-content-between align-items-center p-3 p-md-4">

                        <div className="d-flex align-items-center gap-2">

                            {editingRoom
                                ? <Pencil size={20} color="var(--primary)" />
                                : <Plus size={21} color="var(--primary)" />
                            }

                            <h5 className="fw-bold mb-0">
                                {editingRoom ? "Update Room" : "Add New Room"}
                            </h5>

                        </div>

                        <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => {
                                setShowForm(false);
                                setEditingRoom(null);
                            }}
                        >
                            <X size={17} />
                        </button>

                    </div>

                    <div className="card-body p-3 p-md-4">

                        <form onSubmit={handleSubmit}>

                            <div className="row g-3">

                                <div className="col-md-6">

                                    <label className="form-label">
                                        Room Number
                                    </label>

                                    <input
                                        type="text"
                                        name="roomNumber"
                                        className="form-control"
                                        placeholder="Enter room number"
                                        value={formData.roomNumber}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="col-md-6">

                                    <label className="form-label">
                                        Room Type
                                    </label>

                                    <select
                                        name="roomType"
                                        className="form-select"
                                        value={formData.roomType}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Select Room Type
                                        </option>

                                        <option value="STANDARD">
                                            STANDARD
                                        </option>

                                        <option value="DELUXE">
                                            DELUXE
                                        </option>

                                        <option value="SUITE">
                                            SUITE
                                        </option>

                                    </select>

                                </div>

                                <div className="col-md-6">

                                    <label className="form-label">
                                        Price Per Day (₹)
                                    </label>

                                    <input
                                        type="number"
                                        name="pricePerDay"
                                        className="form-control"
                                        placeholder="Enter price"
                                        value={formData.pricePerDay}
                                        onChange={handleChange}
                                        min="1"
                                        required
                                    />

                                </div>

                                <div className="col-md-6">

                                    <label className="form-label">
                                        Room Status
                                    </label>

                                    <select
                                        name="status"
                                        className="form-select"
                                        value={formData.status}
                                        onChange={handleChange}
                                        required
                                    >

                                        <option value="AVAILABLE">
                                            AVAILABLE
                                        </option>

                                        <option value="OCCUPIED">
                                            OCCUPIED
                                        </option>

                                        <option value="MAINTENANCE">
                                            MAINTENANCE
                                        </option>

                                    </select>

                                </div>

                            </div>

                            <div className="d-flex flex-wrap gap-2 mt-4">

                                <button
                                    type="submit"
                                    className="btn btn-primary d-flex align-items-center gap-2"
                                    disabled={saving}
                                >
                                    <Save size={17} />

                                    {saving
                                        ? "Saving..."
                                        : editingRoom
                                            ? "Update Room"
                                            : "Save Room"
                                    }

                                </button>

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingRoom(null);
                                    }}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* Rooms Table */}
            <div className="card border-0 rounded-4">

                <div className="card-header bg-transparent border-bottom-0 p-3 p-md-4">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                        <div>
                            <h5 className="fw-bold mb-1">
                                All Rooms
                            </h5>

                            <p className="text-muted small mb-0">
                                View and manage your hotel room inventory.
                            </p>
                        </div>

                        <button
                            className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                            onClick={fetchRooms}
                            disabled={loading}
                        >
                            <RefreshCw size={15} />
                            Refresh
                        </button>

                    </div>

                </div>

                {/* Search and Filters */}
                <div className="px-3 px-md-4 pb-3">

                    <div className="row g-2">

                        <div className="col-lg-5">

                            <div className="position-relative">

                                <Search
                                    size={18}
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
                                    placeholder="Search room number..."
                                    value={search}
                                    onChange={event =>
                                        setSearch(event.target.value)
                                    }
                                />

                            </div>

                        </div>

                        <div className="col-sm-6 col-lg-3">

                            <select
                                className="form-select"
                                value={typeFilter}
                                onChange={event =>
                                    setTypeFilter(event.target.value)
                                }
                            >
                                <option value="ALL">All Room Types</option>
                                <option value="STANDARD">STANDARD</option>
                                <option value="DELUXE">DELUXE</option>
                                <option value="SUITE">SUITE</option>
                            </select>

                        </div>

                        <div className="col-sm-6 col-lg-4">

                            <div className="d-flex align-items-center gap-2">

                                <SlidersHorizontal
                                    size={18}
                                    className="text-muted"
                                />

                                <select
                                    className="form-select"
                                    value={statusFilter}
                                    onChange={event =>
                                        setStatusFilter(event.target.value)
                                    }
                                >
                                    <option value="ALL">All Statuses</option>
                                    <option value="AVAILABLE">AVAILABLE</option>
                                    <option value="OCCUPIED">OCCUPIED</option>
                                    <option value="MAINTENANCE">MAINTENANCE</option>
                                </select>

                            </div>

                        </div>

                    </div>

                </div>

                <div className="card-body p-0">

                    {loading ? (

                        <div className="text-center py-5">

                            <div className="spinner-border text-primary" />

                            <p className="text-muted mt-3 mb-0">
                                Loading rooms...
                            </p>

                        </div>

                    ) : rooms.length === 0 ? (

                        <div className="text-center py-5">

                            <BedDouble
                                size={45}
                                color="var(--text-secondary)"
                            />

                            <h5 className="fw-bold mt-3">
                                No Rooms Found
                            </h5>

                            <p className="text-muted mb-0">
                                Start by adding your first hotel room.
                            </p>

                        </div>

                    ) : filteredRooms.length === 0 ? (

                        <div className="text-center py-5">

                            <Search
                                size={40}
                                color="var(--text-secondary)"
                            />

                            <h5 className="fw-bold mt-3">
                                No Matching Rooms
                            </h5>

                            <p className="text-muted">
                                Try changing your search or filters.
                            </p>

                            <button
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => {
                                    setSearch("");
                                    setTypeFilter("ALL");
                                    setStatusFilter("ALL");
                                }}
                            >
                                Clear Filters
                            </button>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead>
                                    <tr>
                                        <th className="ps-4">Room</th>
                                        <th>Room Type</th>
                                        <th>Price / Day</th>
                                        <th>Status</th>
                                        <th className="text-end pe-4">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredRooms.map(room => {

                                        const statusStyle =
                                            getStatusStyle(room.status);

                                        return (

                                            <tr key={room.id}>

                                                <td className="ps-4">

                                                    <div className="d-flex align-items-center gap-2">

                                                        <div
                                                            className="rounded-3 d-flex align-items-center justify-content-center"
                                                            style={{
                                                                width: "38px",
                                                                height: "38px",
                                                                background: "var(--primary-light)",
                                                                color: "var(--primary)"
                                                            }}
                                                        >
                                                            <BedDouble size={19} />
                                                        </div>

                                                        <div>
                                                            <strong>
                                                                Room {room.roomNumber}
                                                            </strong>

                                                            <div className="small text-muted">
                                                                ID: {room.id}
                                                            </div>
                                                        </div>

                                                    </div>

                                                </td>

                                                <td>
                                                    <span className="fw-semibold">
                                                        {room.roomType}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="d-flex align-items-center gap-1 fw-semibold">

                                                        <IndianRupee size={15} />

                                                        {Number(room.pricePerDay).toLocaleString("en-IN")}

                                                    </div>
                                                </td>

                                                <td>

                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={statusStyle}
                                                    >
                                                        {room.status}
                                                    </span>

                                                </td>

                                                <td className="text-end pe-4">

                                                    <div className="d-flex justify-content-end gap-2">

                                                        <button
                                                            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                                                            onClick={() =>
                                                                openEditForm(room)
                                                            }
                                                        >
                                                            <Pencil size={14} />
                                                            Edit
                                                        </button>

                                                        <button
                                                            className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                                                            onClick={() =>
                                                                handleDeleteRoom(room.id)
                                                            }
                                                        >
                                                            <Trash2 size={14} />
                                                            Delete
                                                        </button>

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

                {!loading && rooms.length > 0 && (

                    <div className="card-footer bg-transparent px-4 py-3">

                        <small className="text-muted">
                            Showing {filteredRooms.length} of {rooms.length} rooms
                        </small>

                    </div>

                )}

            </div>
<ConfirmDialog
    show={showDeleteDialog}
    title="Delete Room?"
    message="Are you sure you want to delete this room? This action cannot be undone."
    confirmText="Yes, Delete"
    cancelText="Cancel"
    variant="danger"
    loading={deleting}
    onCancel={() => {
        setShowDeleteDialog(false);
        setRoomToDelete(null);
    }}
    onConfirm={confirmDeleteRoom}
/>
        </div>
    );
}

export default Rooms;
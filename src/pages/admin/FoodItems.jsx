import ConfirmDialog from "../../components/common/ConfirmDialog";
import { useEffect, useState } from "react";
import {
    UtensilsCrossed,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    CheckCircle,
    XCircle,
    IndianRupee,
    Tags,
    Package,
    RefreshCw
} from "lucide-react";

function FoodItems() {
    const [foodItems, setFoodItems] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingFoodItem, setEditingFoodItem] = useState(null);

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [price, setPrice] = useState("");
    const [available, setAvailable] = useState(true);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("ALL");

    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
const [foodItemToDelete, setFoodItemToDelete] = useState(null);

    const fetchFoodItems = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/food-items",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch food items");
            }

            const data = await response.json();
            setFoodItems(data);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFoodItems();
    }, []);

    const resetForm = () => {
        setName("");
        setCategory("");
        setPrice("");
        setAvailable(true);
    };

    const handleAddFoodItem = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/food-items",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name,
                        category,
                        price: Number(price),
                        available
                    })
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to add food item");
            }

            const newFoodItem = await response.json();

            setFoodItems(previous => [...previous, newFoodItem]);
            setSuccess("Food item added successfully.");
            setShowForm(false);
            resetForm();

        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

  const handleDeleteFoodItem = (id) => {
    setFoodItemToDelete(id);
    setShowDeleteDialog(true);
};

const confirmDeleteFoodItem = async () => {
    if (foodItemToDelete === null) return;

    try {
        setDeletingId(foodItemToDelete);
        setError("");
        setSuccess("");

        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:8080/api/food-items/${foodItemToDelete}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Failed to delete food item");
        }

        setFoodItems(previous =>
            previous.filter(item => item.id !== foodItemToDelete)
        );

        setSuccess("Food item deleted successfully.");

    } catch (error) {
        setError(error.message);
    } finally {
        setDeletingId(null);
        setShowDeleteDialog(false);
        setFoodItemToDelete(null);
    }
};
    const handleUpdateFoodItem = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:8080/api/food-items/${editingFoodItem.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: editingFoodItem.name,
                        category: editingFoodItem.category,
                        price: Number(editingFoodItem.price),
                        available: editingFoodItem.available
                    })
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to update food item");
            }

            const updatedFoodItem = await response.json();

            setFoodItems(previous =>
                previous.map(item =>
                    item.id === updatedFoodItem.id
                        ? updatedFoodItem
                        : item
                )
            );

            setSuccess("Food item updated successfully.");
            setEditingFoodItem(null);

        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const categories = [
        ...new Set(foodItems.map(item => item.category).filter(Boolean))
    ];

    const filteredFoodItems = foodItems.filter(item => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            item.name?.toLowerCase().includes(search) ||
            item.category?.toLowerCase().includes(search) ||
            String(item.id).includes(search);

        const matchesCategory =
            categoryFilter === "ALL" ||
            item.category === categoryFilter;

        return matchesSearch && matchesCategory;
    });

    const stats = [
        {
            title: "Total Food Items",
            value: foodItems.length,
            icon: UtensilsCrossed,
            color: "#2563eb",
            background: "rgba(37, 99, 235, 0.10)"
        },
        {
            title: "Available Items",
            value: foodItems.filter(item => item.available).length,
            icon: CheckCircle,
            color: "#059669",
            background: "rgba(5, 150, 105, 0.10)"
        },
        {
            title: "Unavailable Items",
            value: foodItems.filter(item => !item.available).length,
            icon: XCircle,
            color: "#dc2626",
            background: "rgba(220, 38, 38, 0.10)"
        },
        {
            title: "Categories",
            value: categories.length,
            icon: Tags,
            color: "#7c3aed",
            background: "rgba(124, 58, 237, 0.10)"
        }
    ];

    const openEditForm = (item) => {
        setShowForm(false);
        setError("");
        setSuccess("");

        setEditingFoodItem({
            ...item,
            price: String(item.price)
        });
    };

    const openAddForm = () => {
        setEditingFoodItem(null);
        resetForm();
        setError("");
        setSuccess("");
        setShowForm(true);
    };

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
                            <UtensilsCrossed size={22} />
                        </div>

                        <span className="small fw-semibold text-primary">
                            MENU MANAGEMENT
                        </span>
                    </div>

                    <h3 className="fw-bold mb-1">Food Items</h3>

                    <p className="text-muted mb-0">
                        Manage your hotel's food menu and item availability.
                    </p>
                </div>

                <button
                    className="btn btn-primary d-flex align-items-center justify-content-center gap-2 px-4 py-2"
                    onClick={showForm ? () => setShowForm(false) : openAddForm}
                >
                    {showForm ? <X size={18} /> : <Plus size={18} />}
                    {showForm ? "Close Form" : "Add Food Item"}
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

            {/* ADD FORM */}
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
                            <Plus size={20} className="text-primary" />
                            Add New Food Item
                        </h5>

                        <form onSubmit={handleAddFoodItem}>
                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Food Name
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter food name"
                                        value={name}
                                        onChange={event => setName(event.target.value)}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Breakfast, Main Course"
                                        value={category}
                                        onChange={event => setCategory(event.target.value)}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Price (₹)
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        placeholder="Enter price"
                                        value={price}
                                        onChange={event => setPrice(event.target.value)}
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Availability
                                    </label>
                                    <select
                                        className="form-select"
                                        value={available ? "true" : "false"}
                                        onChange={event =>
                                            setAvailable(event.target.value === "true")
                                        }
                                    >
                                        <option value="true">AVAILABLE</option>
                                        <option value="false">UNAVAILABLE</option>
                                    </select>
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
                                                <Plus size={17} />
                                                Save Food Item
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-4"
                                        onClick={() => {
                                            setShowForm(false);
                                            resetForm();
                                        }}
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

            {/* EDIT FORM */}
            {editingFoodItem && (
                <div
                    className="card border-0 shadow-sm mb-4"
                    style={{
                        background: "var(--card-bg)",
                        borderRadius: "14px"
                    }}
                >
                    <div className="card-body p-4">

                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <Pencil size={19} className="text-primary" />
                            Update Food Item
                        </h5>

                        <form onSubmit={handleUpdateFoodItem}>
                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Food Name
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={editingFoodItem.name}
                                        onChange={event =>
                                            setEditingFoodItem({
                                                ...editingFoodItem,
                                                name: event.target.value
                                            })
                                        }
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={editingFoodItem.category}
                                        onChange={event =>
                                            setEditingFoodItem({
                                                ...editingFoodItem,
                                                category: event.target.value
                                            })
                                        }
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Price (₹)
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={editingFoodItem.price}
                                        onChange={event =>
                                            setEditingFoodItem({
                                                ...editingFoodItem,
                                                price: event.target.value
                                            })
                                        }
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Availability
                                    </label>
                                    <select
                                        className="form-select"
                                        value={editingFoodItem.available ? "true" : "false"}
                                        onChange={event =>
                                            setEditingFoodItem({
                                                ...editingFoodItem,
                                                available: event.target.value === "true"
                                            })
                                        }
                                    >
                                        <option value="true">AVAILABLE</option>
                                        <option value="false">UNAVAILABLE</option>
                                    </select>
                                </div>

                                <div className="col-12 d-flex flex-wrap gap-2 pt-2">
                                    <button
                                        type="submit"
                                        className="btn btn-primary px-4"
                                        disabled={submitting}
                                    >
                                        {submitting ? "Updating..." : "Update Food Item"}
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-4"
                                        onClick={() => setEditingFoodItem(null)}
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

            {/* FOOD ITEM DIRECTORY */}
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
                                Food Item Directory
                            </h5>
                            <p className="text-muted small mb-0">
                                View, edit and manage your menu items.
                            </p>
                        </div>

                        <button
                            className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                            onClick={fetchFoodItems}
                            disabled={loading}
                        >
                            <RefreshCw size={15} />
                            Refresh
                        </button>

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
                                    placeholder="Search food name or category..."
                                    value={searchTerm}
                                    onChange={event => setSearchTerm(event.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-12 col-lg-4">
                            <select
                                className="form-select"
                                value={categoryFilter}
                                onChange={event => setCategoryFilter(event.target.value)}
                            >
                                <option value="ALL">All Categories</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>

                    </div>

                    {/* TABLE */}
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />
                            <p className="text-muted mt-3 mb-0">
                                Loading food items...
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead>
                                    <tr>
                                        <th className="text-muted small py-3">
                                            FOOD ITEM
                                        </th>
                                        <th className="text-muted small py-3">
                                            CATEGORY
                                        </th>
                                        <th className="text-muted small py-3">
                                            PRICE
                                        </th>
                                        <th className="text-muted small py-3">
                                            AVAILABILITY
                                        </th>
                                        <th className="text-muted small py-3 text-center">
                                            ACTIONS
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredFoodItems.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="text-center py-5">
                                                <Package
                                                    size={38}
                                                    className="text-muted mb-3"
                                                />
                                                <h6 className="fw-semibold">
                                                    No Food Items Found
                                                </h6>
                                                <p className="text-muted small mb-0">
                                                    {searchTerm || categoryFilter !== "ALL"
                                                        ? "Try changing your search or category filter."
                                                        : "Add your first food item to get started."}
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredFoodItems.map(item => (
                                            <tr key={item.id}>

                                                <td className="py-3">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div
                                                            className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                                                            style={{
                                                                width: "42px",
                                                                height: "42px",
                                                                background: "rgba(37, 99, 235, 0.10)",
                                                                color: "#2563eb"
                                                            }}
                                                        >
                                                            <UtensilsCrossed size={20} />
                                                        </div>

                                                        <div>
                                                            <div className="fw-semibold">
                                                                {item.name}
                                                            </div>
                                                            <small className="text-muted">
                                                                ID: #{item.id}
                                                            </small>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="py-3">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            background: "rgba(124, 58, 237, 0.10)",
                                                            color: "#7c3aed"
                                                        }}
                                                    >
                                                        {item.category}
                                                    </span>
                                                </td>

                                                <td className="py-3 fw-semibold">
                                                    <span className="d-inline-flex align-items-center">
                                                        <IndianRupee size={15} />
                                                        {Number(item.price).toFixed(2)}
                                                    </span>
                                                </td>

                                                <td className="py-3">
                                                    {item.available ? (
                                                        <span className="badge rounded-pill text-bg-success px-3 py-2">
                                                            <CheckCircle size={12} className="me-1" />
                                                            AVAILABLE
                                                        </span>
                                                    ) : (
                                                        <span className="badge rounded-pill text-bg-danger px-3 py-2">
                                                            <XCircle size={12} className="me-1" />
                                                            UNAVAILABLE
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="text-center py-3">
                                                    <div className="d-flex justify-content-center gap-2">

                                                        <button
                                                            className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                                                            onClick={() => openEditForm(item)}
                                                            title="Edit food item"
                                                        >
                                                            <Pencil size={14} />
                                                            Edit
                                                        </button>

                                                        <button
                                                            className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                                                            onClick={() => handleDeleteFoodItem(item.id)}
                                                            disabled={deletingId === item.id}
                                                            title="Delete food item"
                                                        >
                                                            {deletingId === item.id ? (
                                                                <span className="spinner-border spinner-border-sm" />
                                                            ) : (
                                                                <Trash2 size={14} />
                                                            )}
                                                            Delete
                                                        </button>

                                                    </div>
                                                </td>

                                            </tr>
                                        ))
                                    )}
                                </tbody>

                            </table>

                        </div>
                    )}

                    <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                        <small className="text-muted">
                            Showing {filteredFoodItems.length} of {foodItems.length} food items
                        </small>
                    </div>

                </div>
            </div>
<ConfirmDialog
    show={showDeleteDialog}
    title="Delete Food Item?"
    message="Are you sure you want to delete this food item? This action cannot be undone."
    confirmText="Yes, Delete"
    cancelText="Cancel"
    variant="danger"
    loading={deletingId !== null}
    onCancel={() => {
        setShowDeleteDialog(false);
        setFoodItemToDelete(null);
    }}
    onConfirm={confirmDeleteFoodItem}
/>
        </div>
    );
}

export default FoodItems;
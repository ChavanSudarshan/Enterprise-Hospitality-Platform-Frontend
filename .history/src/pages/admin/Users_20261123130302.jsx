import ConfirmDialog from "../../components/common/ConfirmDialog";
import { useEffect, useState } from "react";
import {
    Users,
    UserPlus,
    Search,
    ShieldCheck,
    UserRound,
    BriefcaseBusiness,
    Trash2,
    X,
    Mail,
    RefreshCw
} from "lucide-react";

function UsersPage() {
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");


    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "STAFF"
    });

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/users",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch users");
            }

            const data = await response.json();
            setUsers(data);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            name: "",
            email: "",
            password: "",
            role: "STAFF"
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/users",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to create user"
                );
            }

            setSuccess("User created successfully.");

            resetForm();
            setShowForm(false);

            await fetchUsers();

        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    
const handleDelete = (id) => {
    setUserToDelete(id);
    setShowDeleteDialog(true);
};

const confirmDelete = async () => {
    if (userToDelete === null) return;

    try {
        setDeletingId(userToDelete);
        setError("");
        setSuccess("");

        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:8080/api/users/${userToDelete}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            let message = "Failed to delete user";

            try {
                const data = await response.json();
                message = data.message || message;
            } catch {
                // Response may not contain JSON
            }

            throw new Error(message);
        }

        setSuccess("User deleted successfully.");
        await fetchUsers();

    } catch (error) {
        setError(error.message);
    } finally {
        setDeletingId(null);
        setShowDeleteDialog(false);
        setUserToDelete(null);
    }
};


    const filteredUsers = users.filter(user => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            user.name?.toLowerCase().includes(search) ||
            user.email?.toLowerCase().includes(search) ||
            String(user.id).includes(search);

        const matchesRole =
            roleFilter === "ALL" ||
            user.role === roleFilter;

        return matchesSearch && matchesRole;
    });

    const stats = [
        {
            title: "Total Users",
            value: users.length,
            icon: Users,
            color: "#2563eb",
            background: "rgba(37, 99, 235, 0.10)"
        },
        {
            title: "Administrators",
            value: users.filter(user => user.role === "ADMIN").length,
            icon: ShieldCheck,
            color: "#dc2626",
            background: "rgba(220, 38, 38, 0.10)"
        },
        {
            title: "Staff Members",
            value: users.filter(user => user.role === "STAFF").length,
            icon: BriefcaseBusiness,
            color: "#d97706",
            background: "rgba(217, 119, 6, 0.10)"
        },
        {
            title: "Customers",
            value: users.filter(user => user.role === "CUSTOMER").length,
            icon: UserRound,
            color: "#059669",
            background: "rgba(5, 150, 105, 0.10)"
        }
    ];

    const getRoleStyle = (role) => {
        const styles = {
            ADMIN: {
                background: "rgba(220, 38, 38, 0.10)",
                color: "#dc2626",
                icon: ShieldCheck
            },
            STAFF: {
                background: "rgba(217, 119, 6, 0.12)",
                color: "#d97706",
                icon: BriefcaseBusiness
            },
            CUSTOMER: {
                background: "rgba(37, 99, 235, 0.10)",
                color: "#2563eb",
                icon: UserRound
            }
        };

        return styles[role] || styles.CUSTOMER;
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
                            <Users size={22} />
                        </div>

                        <span className="small fw-semibold text-primary">
                            ACCESS MANAGEMENT
                        </span>
                    </div>

                    <h3 className="fw-bold mb-1">
                        Users
                    </h3>

                    <p className="text-muted mb-0">
                        Manage system accounts and their access roles.
                    </p>
                </div>

                <button
                    className="btn btn-primary d-flex align-items-center justify-content-center gap-2 px-4 py-2"
                    onClick={() => {
                        setShowForm(!showForm);
                        setError("");
                        setSuccess("");
                    }}
                >
                    {showForm ? <X size={18} /> : <UserPlus size={18} />}
                    {showForm ? "Close Form" : "Add User"}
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
                        <div
                            className="col-12 col-sm-6 col-xl-3"
                            key={index}
                        >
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

            {/* CREATE USER FORM */}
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
                            <UserPlus size={20} className="text-primary" />
                            Create New User
                        </h5>

                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        name="name"
                                        className="form-control"
                                        placeholder="Enter full name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        placeholder="Enter email address"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Password
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        className="form-control"
                                        placeholder="Create a password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        User Role
                                    </label>

                                    <select
                                        name="role"
                                        className="form-select"
                                        value={formData.role}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="ADMIN">
                                            ADMIN
                                        </option>

                                        <option value="STAFF">
                                            STAFF
                                        </option>

                                        <option value="CUSTOMER">
                                            CUSTOMER
                                        </option>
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
                                                Creating...
                                            </>
                                        ) : (
                                            <>
                                                <UserPlus size={17} />
                                                Create User
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-4"
                                        onClick={() => {
                                            setShowForm(false);
                                            resetForm();
                                            setError("");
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

            {/* USER DIRECTORY */}
            <div
                className="card border-0 shadow-sm"
                style={{
                    background: "var(--card-bg)",
                    borderRadius: "14px"
                }}
            >
                <div className="card-body p-3 p-md-4">

                    {/* DIRECTORY HEADER */}
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">

                        <div>
                            <h5 className="fw-bold mb-1">
                                User Directory
                            </h5>

                            <p className="text-muted small mb-0">
                                View and manage registered system users.
                            </p>
                        </div>

                        <div className="d-flex align-items-center gap-2">

                            <span className="badge rounded-pill bg-primary px-3 py-2">
                                {filteredUsers.length} Users
                            </span>

                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={fetchUsers}
                                disabled={loading}
                                title="Refresh users"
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
                                    placeholder="Search by name, email or user ID..."
                                    value={searchTerm}
                                    onChange={event =>
                                        setSearchTerm(event.target.value)
                                    }
                                />

                            </div>
                        </div>

                        <div className="col-12 col-lg-4">
                            <select
                                className="form-select"
                                value={roleFilter}
                                onChange={event =>
                                    setRoleFilter(event.target.value)
                                }
                            >
                                <option value="ALL">
                                    All Roles
                                </option>
                                <option value="ADMIN">
                                    Administrators
                                </option>
                                <option value="STAFF">
                                    Staff
                                </option>
                                <option value="CUSTOMER">
                                    Customers
                                </option>
                            </select>
                        </div>

                    </div>

                    {/* USERS TABLE */}
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />

                            <p className="text-muted mt-3 mb-0">
                                Loading users...
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead>
                                    <tr>
                                        <th className="text-muted small py-3">
                                            USER
                                        </th>

                                        <th className="text-muted small py-3">
                                            EMAIL ADDRESS
                                        </th>

                                        <th className="text-muted small py-3">
                                            ROLE
                                        </th>

                                        <th className="text-muted small py-3 text-center">
                                            ACTION
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredUsers.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="4"
                                                className="text-center py-5"
                                            >
                                                <Users
                                                    size={38}
                                                    className="text-muted mb-3"
                                                />

                                                <h6 className="fw-semibold">
                                                    No Users Found
                                                </h6>

                                                <p className="text-muted small mb-0">
                                                    {searchTerm || roleFilter !== "ALL"
                                                        ? "Try changing your search or role filter."
                                                        : "Create your first user to get started."}
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredUsers.map(user => {
                                            const roleStyle = getRoleStyle(user.role);
                                            const RoleIcon = roleStyle.icon;

                                            return (
                                                <tr key={user.id}>

                                                    {/* USER */}
                                                    <td className="py-3">
                                                        <div className="d-flex align-items-center gap-3">

                                                            <div
                                                                className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                                                style={{
                                                                    width: "42px",
                                                                    height: "42px",
                                                                    background: roleStyle.background,
                                                                    color: roleStyle.color
                                                                }}
                                                            >
                                                                <UserRound size={20} />
                                                            </div>

                                                            <div>
                                                                <div className="fw-semibold">
                                                                    {user.name}
                                                                </div>

                                                                <small className="text-muted">
                                                                    ID: #{user.id}
                                                                </small>
                                                            </div>

                                                        </div>
                                                    </td>

                                                    {/* EMAIL */}
                                                    <td className="py-3">
                                                        <div className="d-flex align-items-center gap-2 small">
                                                            <Mail
                                                                size={15}
                                                                className="text-muted"
                                                            />
                                                            {user.email}
                                                        </div>
                                                    </td>

                                                    {/* ROLE */}
                                                    <td className="py-3">
                                                        <span
                                                            className="badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1"
                                                            style={{
                                                                background: roleStyle.background,
                                                                color: roleStyle.color
                                                            }}
                                                        >
                                                            <RoleIcon size={13} />
                                                            {user.role}
                                                        </span>
                                                    </td>

                                                    {/* ACTION */}
                                                    <td className="text-center py-3">
                                                        <button
                                                            className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                                                            onClick={() => handleDelete(user.id)}
                                                            disabled={deletingId === user.id}
                                                        >
                                                            {deletingId === user.id ? (
                                                                <span className="spinner-border spinner-border-sm" />
                                                            ) : (
                                                                <Trash2 size={15} />
                                                            )}

                                                            Delete
                                                        </button>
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
                            Showing {filteredUsers.length} of {users.length} users
                        </small>
                    </div>

                </div>
            </div>
<ConfirmDialog
    show={showDeleteDialog}
    title="Delete User?"
    message="Are you sure you want to delete this user? This action cannot be undone."
    confirmText="Yes, Delete"
    cancelText="Cancel"
    variant="danger"
    loading={deletingId !== null}
    onCancel={() => {
        setShowDeleteDialog(false);
        setUserToDelete(null);
    }}
    onConfirm={confirmDelete}
/>
        </div>
    );
}

export default UsersPage;
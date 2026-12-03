import ConfirmDialog from "../../components/common/ConfirmDialog";
import { useEffect, useState } from "react";
import {
    Users,
    UserPlus,
    Search,
    Phone,
    Mail,
    MapPin,
    CreditCard,
    Trash2,
    X,
    UserRound,
    UsersRound,
    UserCheck,
    Plus,
    RefreshCw
} from "lucide-react";

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
const [customerToDelete, setCustomerToDelete] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        mobile: "",
        email: "",
        address: "",
        idProof: ""
    });

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/customers",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch customers");
            }

            const data = await response.json();
            setCustomers(data);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:8080/api/customers",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);

                throw new Error(
                    errorData?.message || "Failed to create customer"
                );
            }

            await response.json();

            setSuccess("Customer added successfully.");

            setFormData({
                name: "",
                mobile: "",
                email: "",
                address: "",
                idProof: ""
            });

            setShowForm(false);
            await fetchCustomers();

        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

   
const handleDelete = (id) => {
    setCustomerToDelete(id);
    setShowDeleteDialog(true);
};

const confirmDelete = async () => {
    if (customerToDelete === null) return;

    try {
        setDeletingId(customerToDelete);
        setError("");
        setSuccess("");

        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:8080/api/customers/${customerToDelete}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);

            throw new Error(
                errorData?.message || "Failed to delete customer"
            );
        }

        setSuccess("Customer deleted successfully.");
        await fetchCustomers();

    } catch (error) {
        setError(error.message);
    } finally {
        setDeletingId(null);
        setShowDeleteDialog(false);
        setCustomerToDelete(null);
    }
};


    const handleCancel = () => {
        setShowForm(false);

        setFormData({
            name: "",
            mobile: "",
            email: "",
            address: "",
            idProof: ""
        });

        setError("");
    };

    const filteredCustomers = customers.filter(customer => {
        const search = searchTerm.toLowerCase();

        return (
            customer.name?.toLowerCase().includes(search) ||
            customer.email?.toLowerCase().includes(search) ||
            customer.mobile?.toLowerCase().includes(search) ||
            customer.address?.toLowerCase().includes(search) ||
            customer.idProof?.toLowerCase().includes(search) ||
            String(customer.id).includes(search)
        );
    });

    const stats = [
        {
            title: "Total Customers",
            value: customers.length,
            icon: Users,
            color: "#2563eb",
            background: "rgba(37, 99, 235, 0.10)"
        },
        {
            title: "Showing Results",
            value: filteredCustomers.length,
            icon: UserCheck,
            color: "#059669",
            background: "rgba(5, 150, 105, 0.10)"
        },
        {
            title: "Registered Emails",
            value: customers.filter(c => c.email).length,
            icon: Mail,
            color: "#7c3aed",
            background: "rgba(124, 58, 237, 0.10)"
        },
        {
            title: "Registered Mobiles",
            value: customers.filter(c => c.mobile).length,
            icon: Phone,
            color: "#d97706",
            background: "rgba(217, 119, 6, 0.10)"
        }
    ];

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
                            CUSTOMER MANAGEMENT
                        </span>
                    </div>

                    <h3 className="fw-bold mb-1">
                        Customers
                    </h3>

                    <p className="text-muted mb-0">
                        Manage customer information and registration records.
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
                    {showForm ? <X size={18} /> : <Plus size={18} />}
                    {showForm ? "Close Form" : "Add Customer"}
                </button>

            </div>

            {/* ALERTS */}
            {error && (
                <div className="alert alert-danger d-flex align-items-center justify-content-between">
                    <span>{error}</span>
                    <button
                        className="btn-close"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            {success && (
                <div className="alert alert-success d-flex align-items-center justify-content-between">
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
                                    <div className="d-flex align-items-center justify-content-between">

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

            {/* ADD CUSTOMER FORM */}
            {showForm && (
                <div
                    className="card border-0 shadow-sm mb-4"
                    style={{
                        background: "var(--card-bg)",
                        borderRadius: "14px"
                    }}
                >
                    <div className="card-body p-4">

                        <div className="d-flex align-items-center gap-2 mb-4">
                            <UserPlus size={21} className="text-primary" />
                            <h5 className="fw-bold mb-0">
                                Register New Customer
                            </h5>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Customer Name
                                    </label>

                                    <input
                                        type="text"
                                        name="name"
                                        className="form-control"
                                        placeholder="Enter customer name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Mobile Number
                                    </label>

                                    <input
                                        type="tel"
                                        name="mobile"
                                        className="form-control"
                                        placeholder="Enter mobile number"
                                        value={formData.mobile}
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
                                        ID Proof
                                    </label>

                                    <input
                                        type="text"
                                        name="idProof"
                                        className="form-control"
                                        placeholder="Aadhaar / PAN / Passport"
                                        value={formData.idProof}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-12">
                                    <label className="form-label fw-semibold">
                                        Residential Address
                                    </label>

                                    <textarea
                                        name="address"
                                        className="form-control"
                                        rows="3"
                                        placeholder="Enter complete address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        required
                                    />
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
                                                <UserPlus size={17} />
                                                Register Customer
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-4"
                                        onClick={handleCancel}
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

            {/* CUSTOMER LIST */}
            <div
                className="card border-0 shadow-sm"
                style={{
                    background: "var(--card-bg)",
                    borderRadius: "14px"
                }}
            >

                <div className="card-body p-3 p-md-4">

                    {/* TABLE HEADER */}
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">

                        <div>
                            <h5 className="fw-bold mb-1">
                                Customer Directory
                            </h5>

                            <p className="text-muted small mb-0">
                                View and manage registered hotel customers.
                            </p>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                            <span className="badge rounded-pill bg-primary px-3 py-2">
                                {filteredCustomers.length} Customers
                            </span>

                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={fetchCustomers}
                                disabled={loading}
                                title="Refresh customers"
                            >
                                <RefreshCw
                                    size={16}
                                    className={loading ? "spin" : ""}
                                />
                            </button>
                        </div>

                    </div>

                    {/* SEARCH */}
                    <div className="row mb-4">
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
                                    placeholder="Search by name, email, mobile, ID..."
                                    value={searchTerm}
                                    onChange={(event) =>
                                        setSearchTerm(event.target.value)
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {/* TABLE */}
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />

                            <p className="text-muted mt-3 mb-0">
                                Loading customer records...
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">

                            <table className="table align-middle table-hover mb-0">

                                <thead>
                                    <tr>
                                        <th className="text-muted small py-3">
                                            CUSTOMER
                                        </th>

                                        <th className="text-muted small py-3">
                                            CONTACT DETAILS
                                        </th>

                                        <th className="text-muted small py-3">
                                            ADDRESS
                                        </th>

                                        <th className="text-muted small py-3">
                                            ID PROOF
                                        </th>

                                        <th className="text-muted small py-3 text-center">
                                            ACTION
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredCustomers.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="text-center py-5"
                                            >
                                                <UsersRound
                                                    size={38}
                                                    className="text-muted mb-3"
                                                />

                                                <h6 className="fw-semibold">
                                                    No Customers Found
                                                </h6>

                                                <p className="text-muted small mb-0">
                                                    {searchTerm
                                                        ? "Try changing your search keywords."
                                                        : "Register your first customer to get started."}
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredCustomers.map(customer => (
                                            <tr key={customer.id}>

                                                {/* CUSTOMER */}
                                                <td className="py-3">
                                                    <div className="d-flex align-items-center gap-3">

                                                        <div
                                                            className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                                            style={{
                                                                width: "40px",
                                                                height: "40px",
                                                                background: "rgba(37, 99, 235, 0.12)",
                                                                color: "#2563eb"
                                                            }}
                                                        >
                                                            <UserRound size={20} />
                                                        </div>

                                                        <div>
                                                            <div className="fw-semibold">
                                                                {customer.name}
                                                            </div>

                                                            <small className="text-muted">
                                                                ID: #{customer.id}
                                                            </small>
                                                        </div>

                                                    </div>
                                                </td>

                                                {/* CONTACT */}
                                                <td className="py-3">
                                                    <div className="d-flex flex-column gap-2">

                                                        <div className="d-flex align-items-center gap-2 small">
                                                            <Phone
                                                                size={14}
                                                                className="text-muted"
                                                            />
                                                            {customer.mobile}
                                                        </div>

                                                        <div className="d-flex align-items-center gap-2 small">
                                                            <Mail
                                                                size={14}
                                                                className="text-muted"
                                                            />
                                                            {customer.email}
                                                        </div>

                                                    </div>
                                                </td>

                                                {/* ADDRESS */}
                                                <td
                                                    className="py-3"
                                                    style={{ minWidth: "180px", maxWidth: "250px" }}
                                                >
                                                    <div className="d-flex align-items-start gap-2 small">
                                                        <MapPin
                                                            size={15}
                                                            className="text-muted flex-shrink-0 mt-1"
                                                        />

                                                        <span>
                                                            {customer.address}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* ID PROOF */}
                                                <td className="py-3">
                                                    <div className="d-flex align-items-center gap-2 small">
                                                        <CreditCard
                                                            size={15}
                                                            className="text-muted"
                                                        />

                                                        {customer.idProof}
                                                    </div>
                                                </td>

                                                {/* ACTION */}
                                                <td className="text-center py-3">
                                                    <button
                                                        className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                                                        onClick={() =>
                                                            handleDelete(customer.id)
                                                        }
                                                        disabled={deletingId === customer.id}
                                                    >
                                                        {deletingId === customer.id ? (
                                                            <span className="spinner-border spinner-border-sm" />
                                                        ) : (
                                                            <Trash2 size={15} />
                                                        )}

                                                        Delete
                                                    </button>
                                                </td>

                                            </tr>
                                        ))
                                    )}
                                </tbody>

                            </table>

                        </div>
                    )}

                </div>
            </div>
<ConfirmDialog
    show={showDeleteDialog}
    title="Delete Customer?"
    message="Are you sure you want to delete this customer? This action cannot be undone."
    confirmText="Yes, Delete"
    cancelText="Cancel"
    variant="danger"
    loading={deletingId !== null}
    onCancel={() => {
        setShowDeleteDialog(false);
        setCustomerToDelete(null);
    }}
    onConfirm={confirmDelete}
/>
        </div>
    );
}

export default Customers;
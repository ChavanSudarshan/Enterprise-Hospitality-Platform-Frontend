
import { useEffect, useState } from "react";
import {
    UserRound,
    Mail,
    Phone,
    MapPin,
    CreditCard,
    Pencil,
    Save,
    X,
    ShieldCheck,
    LoaderCircle
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";

function CustomerProfile() {

    const { theme } = useTheme();
    const isDark = theme === "dark";

    const fieldStyle = {
        backgroundColor: isDark ? "#1E293B" : "#FFFFFF",
        color: isDark ? "#F1F5F9" : "#212529",
        borderColor: isDark ? "#475569" : "#DEE2E6",
        opacity: 1,
        colorScheme: isDark ? "dark" : "light"
    };

    const iconStyle = {
        backgroundColor: isDark ? "#273449" : "#F8F9FA",
        color: isDark ? "#CBD5E1" : "#495057",
        borderColor: isDark ? "#475569" : "#DEE2E6"
    };

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        mobile: "",
        address: "",
        idProof: ""
    });

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        mobile: "",
        address: "",
        idProof: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem("token");

    // FETCH CUSTOMER PROFILE
    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:8080/api/customers/profile",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to load profile information.");
            }

            const data = await response.json();

            setProfile(data);

            setFormData({
                name: data.name || "",
                email: data.email || "",
                mobile: data.mobile || "",
                address: data.address || "",
                idProof: data.idProof || ""
            });

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // SAVE PROFILE
    const handleSave = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await fetch(
                "http://localhost:8080/api/customers/profile",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: formData.name,
                        mobile: formData.mobile,
                        email: profile.email,
                        address: formData.address,
                        idProof: formData.idProof
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update profile."
                );
            }

            setProfile(data);

            setFormData({
                name: data.name || "",
                email: data.email || "",
                mobile: data.mobile || "",
                address: data.address || "",
                idProof: data.idProof || ""
            });

            localStorage.setItem("name", data.name);

            setEditing(false);
            setSuccess("Your profile has been updated successfully.");

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // CANCEL EDITING
    const handleCancel = () => {
        setFormData({
            name: profile.name || "",
            email: profile.email || "",
            mobile: profile.mobile || "",
            address: profile.address || "",
            idProof: profile.idProof || ""
        });

        setEditing(false);
        setError("");
        setSuccess("");
    };

    // REUSABLE INPUT GROUP STYLE
    const inputClass = `form-control ${isDark ? "border-secondary" : ""}`;

    // LOADING SCREEN
    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center py-5">
                <LoaderCircle
                    size={30}
                    className="spinner-border"
                    color="var(--primary)"
                />
                <span className="ms-2 text-muted">
                    Loading your profile...
                </span>
            </div>
        );
    }

    return (
        <div className="customer-profile">

            {/* PAGE INTRODUCTION */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <UserRound size={20} color="var(--primary)" />
                        <span className="text-muted fw-semibold">
                            PERSONAL INFORMATION
                        </span>
                    </div>

                    <h3 className="fw-bold mb-1">
                        My Profile
                    </h3>

                    <p className="text-muted mb-0">
                        Manage your personal details and account information.
                    </p>
                </div>

                {!editing && (
                    <button
                        type="button"
                        className="btn btn-primary d-flex align-items-center gap-2"
                        onClick={() => {
                            setEditing(true);
                            setSuccess("");
                            setError("");
                        }}
                    >
                        <Pencil size={17} />
                        Edit Profile
                    </button>
                )}

            </div>

            {/* ALERT MESSAGES */}
            {error && (
                <div className="alert alert-danger rounded-3">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success rounded-3">
                    {success}
                </div>
            )}

            <div className="row g-4">

                {/* PROFILE SUMMARY */}
                <div className="col-12 col-lg-4">

                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-body p-4 text-center">

                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                                style={{
                                    width: "100px",
                                    height: "100px",
                                    background: "var(--primary-light)",
                                    color: "var(--primary)"
                                }}
                            >
                                <UserRound size={48} />
                            </div>

                            <h4 className="fw-bold mb-1">
                                {profile.name}
                            </h4>

                            <p className="text-muted mb-3">
                                {profile.email}
                            </p>

                            <span className="badge rounded-pill px-3 py-2 bg-success-subtle text-success">
                                Customer Account
                            </span>

                            <hr className="my-4" />

                            <div className="d-flex align-items-center gap-2 justify-content-center text-muted">
                                <ShieldCheck size={18} color="var(--primary)" />
                                <small>
                                    Your account information is protected.
                                </small>
                            </div>

                        </div>
                    </div>

                </div>

                {/* PROFILE DETAILS */}
                <div className="col-12 col-lg-8">

                    <div className="card border-0 shadow-sm rounded-4">
                        <div className="card-body p-4">

                            <div className="mb-4">
                                <h5 className="fw-bold mb-1">
                                    Personal Details
                                </h5>

                                <p className="text-muted mb-0">
                                    Your registered account information.
                                </p>
                            </div>

                            <form onSubmit={handleSave}>

                                <div className="row g-4">

                                    {/* FULL NAME */}
                                    <div className="col-12 col-md-6">

                                        <label className="form-label fw-semibold">
                                            Full Name
                                        </label>

                                        <div className="input-group">
                                            <span className="input-group-text" style={iconStyle}>
                                                <UserRound size={17} />
                                            </span>

                                            <input
                                                type="text"
                                                name="name"
                                                className={inputClass}
                                                style={fieldStyle}
                                                value={formData.name}
                                                onChange={handleChange}
                                                disabled={!editing}
                                                required
                                            />
                                        </div>

                                    </div>

                                    {/* EMAIL */}
                                    <div className="col-12 col-md-6">

                                        <label className="form-label fw-semibold">
                                            Email Address
                                        </label>

                                        <div className="input-group">
                                            <span className="input-group-text" style={iconStyle}>
                                                <Mail size={17} />
                                            </span>

                                            <input
                                                type="email"
                                                className={inputClass}
                                                style={fieldStyle}
                                                value={formData.email}
                                                disabled
                                            />
                                        </div>

                                        <small className="text-muted">
                                            Registered email cannot be changed.
                                        </small>

                                    </div>

                                    {/* MOBILE */}
                                    <div className="col-12 col-md-6">

                                        <label className="form-label fw-semibold">
                                            Mobile Number
                                        </label>

                                        <div className="input-group">
                                            <span className="input-group-text" style={iconStyle}>
                                                <Phone size={17} />
                                            </span>

                                            <input
                                                type="tel"
                                                name="mobile"
                                                className={inputClass}
                                                style={fieldStyle}
                                                value={formData.mobile}
                                                onChange={handleChange}
                                                disabled={!editing}
                                                required
                                            />
                                        </div>

                                    </div>

                                    {/* ID PROOF */}
                                    <div className="col-12 col-md-6">

                                        <label className="form-label fw-semibold">
                                            ID Proof
                                        </label>

                                        <div className="input-group">
                                            <span className="input-group-text" style={iconStyle}>
                                                <CreditCard size={17} />
                                            </span>

                                            <select
                                                name="idProof"
                                                className="form-select"
                                                style={fieldStyle}
                                                value={formData.idProof}
                                                onChange={handleChange}
                                                disabled={!editing}
                                                required
                                            >
                                                <option value="">
                                                    Select ID Proof
                                                </option>
                                                <option value="Aadhaar">
                                                    Aadhaar Card
                                                </option>
                                                <option value="PAN">
                                                    PAN Card
                                                </option>
                                                <option value="Passport">
                                                    Passport
                                                </option>
                                                <option value="Driving License">
                                                    Driving License
                                                </option>
                                                <option value="Voter ID">
                                                    Voter ID
                                                </option>
                                            </select>
                                        </div>

                                    </div>

                                    {/* ADDRESS */}
                                    <div className="col-12">

                                        <label className="form-label fw-semibold">
                                            Address
                                        </label>

                                        <div className="input-group">
                                            <span
                                                className="input-group-text align-items-start pt-2"
                                                style={iconStyle}
                                            >
                                                <MapPin size={17} />
                                            </span>

                                            <textarea
                                                name="address"
                                                className={inputClass}
                                                style={fieldStyle}
                                                rows="3"
                                                value={formData.address}
                                                onChange={handleChange}
                                                disabled={!editing}
                                                required
                                            />
                                        </div>

                                    </div>

                                </div>

                                {/* FORM ACTIONS */}
                                {editing && (
                                    <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary d-flex align-items-center gap-2"
                                            onClick={handleCancel}
                                            disabled={saving}
                                        >
                                            <X size={17} />
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="btn btn-primary d-flex align-items-center gap-2"
                                            disabled={saving}
                                        >
                                            {saving ? (
                                                <>
                                                    <LoaderCircle size={17} className="spinner-border" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <Save size={17} />
                                                    Save Changes
                                                </>
                                            )}
                                        </button>

                                    </div>
                                )}

                            </form>

                        </div>
                    </div>

                </div>

            </div>

        </div>
    );
}

export default CustomerProfile;
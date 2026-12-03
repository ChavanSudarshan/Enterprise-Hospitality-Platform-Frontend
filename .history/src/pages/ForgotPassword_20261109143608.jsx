
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    Mail,
    ShieldCheck,
    LockKeyhole,
    Eye,
    EyeOff,
    CheckCircle,
    RefreshCw
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";

function ForgotPassword() {

    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const isDark = theme === "dark";

    const [step, setStep] = useState(1);

    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // COMMON API REQUEST
    const apiRequest = async (endpoint, body) => {

        const response = await fetch(
            `http://localhost:8080/api/auth/${endpoint}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || data.error || "Something went wrong."
            );
        }

        return data;
    };

    // STEP 1: SEND OTP
    const handleSendOtp = async (event) => {

        event.preventDefault();

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const data = await apiRequest("forgot-password", {
                email
            });

            setSuccess(data.message || "OTP sent successfully.");
            setStep(2);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // STEP 2: VERIFY OTP
    const handleVerifyOtp = async (event) => {

        event.preventDefault();

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const data = await apiRequest("verify-otp", {
                email,
                otp
            });

            setSuccess(data.message || "OTP verified successfully.");
            setStep(3);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // RESEND OTP
    const handleResendOtp = async () => {

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const data = await apiRequest("forgot-password", {
                email
            });

            setOtp("");
            setSuccess(data.message || "New OTP sent successfully.");

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // STEP 3: RESET PASSWORD
    const handleResetPassword = async (event) => {

        event.preventDefault();

        if (newPassword.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const data = await apiRequest("reset-password", {
                email,
                newPassword
            });

            setSuccess(
                data.message || "Password reset successfully."
            );

            setStep(4);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // CARD STYLING
    const cardStyle = {
        background: isDark ? "#111E30" : "#FFFFFF",
        border: `1px solid ${isDark ? "#293C54" : "#E9EDF3"}`,
        boxShadow: isDark
            ? "0 20px 55px rgba(0,0,0,0.25)"
            : "0 20px 55px rgba(15,23,42,0.09)"
    };

    // INPUT STYLING
    const inputStyle = {
        background: isDark ? "#17263A" : "#FFFFFF",
        color: isDark ? "#F1F5F9" : "#172B46",
        border: `1px solid ${isDark ? "#34445A" : "#DCE3EC"}`
    };

    // INPUT ICON AND BUTTON STYLING
    const inputAddonStyle = {
        background: isDark ? "#26364B" : "#F1F4F8",
        color: isDark ? "#D5DFEC" : "#526174",
        border: `1px solid ${isDark ? "#34445A" : "#DCE3EC"}`
    };

    const mutedColor = isDark ? "#AAB7C8" : "#8994A4";

    const primaryColor = isDark ? "#E4C46B" : "#A47D2C";

    return (

        <div
            style={{
                height: "100vh",
                minHeight: "100vh",
                overflowY: "auto",
                overflowX: "hidden",
                background: isDark ? "#0B1423" : "#F5F7FB",
                color: isDark ? "#E5EAF2" : "#14243D",
                display: "flex",
                flexDirection: "column",
                fontFamily: "Inter, sans-serif",
                transition: "0.25s"
            }}
        >

            {/* HEADER */}
            <header
                className="d-flex justify-content-between align-items-center px-3 px-md-5 py-3"
                style={{
                    background: isDark ? "#111E30" : "#FFFFFF",
                    borderBottom: `1px solid ${isDark ? "#26364B" : "#E9EDF3"}`,
                    flexShrink: 0
                }}
            >

                <div
                    className="d-flex align-items-center gap-2"
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate("/")}
                >
                    <img
                        src="/hotel-logo.png"
                        alt="Hotel Logo"
                        style={{
                            width: "48px",
                            height: "48px",
                            objectFit: "contain"
                        }}
                    />

                    <div className="d-flex flex-column">
                        <strong style={{
                            color: isDark ? "#F1F5F9" : "#102B4E"
                        }}>
                            Enterprise
                        </strong>

                        <small style={{
                            color: "#A98539",
                            fontSize: "9px",
                            letterSpacing: "1.2px",
                            fontWeight: "800"
                        }}>
                            HOSPITALITY PLATFORM
                        </small>
                    </div>
                </div>

                <div className="d-flex align-items-center gap-2">

                    <button
                        type="button"
                        className="btn btn-outline-secondary rounded-circle"
                        onClick={toggleTheme}
                        title="Toggle theme"
                    >
                        {isDark ? "☀" : "☾"}
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-secondary d-flex align-items-center gap-2"
                        onClick={() => navigate("/login")}
                    >
                        <ArrowLeft size={16} />

                        <span className="d-none d-sm-inline">
                            Back to Login
                        </span>
                    </button>

                </div>

            </header>

            {/* MAIN CONTENT */}
            <main
                className="d-flex align-items-center justify-content-center p-3"
                style={{
                    flex: "1 0 auto",
                    minHeight: "fit-content"
                }}
            >

                <div
                    className="w-100 rounded-4 p-4 p-md-5"
                    style={{
                        ...cardStyle,
                        width: "100%",
                        maxWidth: "460px",
                        flexShrink: 0,
                        marginTop: "4px",
                        marginBottom: "4px"
                    }}
                >

                    {/* ICON */}
                    <div className="text-center mb-4">

                        <div
                            className="rounded-3 d-flex align-items-center justify-content-center mx-auto mb-3"
                            style={{
                                width: "60px",
                                height: "60px",
                                background: isDark ? "#26364B" : "#F4EEDF",
                                color: "#A78336"
                            }}
                        >
                            {step === 1 && <Mail size={28} />}
                            {step === 2 && <ShieldCheck size={28} />}
                            {step === 3 && <LockKeyhole size={28} />}
                            {step === 4 && <CheckCircle size={28} />}
                        </div>

                        <span
                            style={{
                                color: primaryColor,
                                fontSize: "10px",
                                fontWeight: "800",
                                letterSpacing: "1.8px"
                            }}
                        >
                            ACCOUNT RECOVERY
                        </span>

                        <h3
                            className="fw-bold mt-2 mb-2"
                            style={{
                                color: isDark ? "#F1F5F9" : "#102B4E"
                            }}
                        >
                            {step === 1 && "Forgot Password?"}
                            {step === 2 && "Verify Your OTP"}
                            {step === 3 && "Create New Password"}
                            {step === 4 && "Password Reset!"}
                        </h3>

                        <p
                            className="small mb-0"
                            style={{ color: mutedColor }}
                        >
                            {step === 1 &&
                                "Enter your registered email address to receive a verification code."
                            }

                            {step === 2 &&
                                `Enter the 6-digit OTP sent to ${email}.`
                            }

                            {step === 3 &&
                                "Create a new password for your account."
                            }

                            {step === 4 &&
                                "Your password has been changed successfully. You can now sign in."
                            }
                        </p>

                    </div>

                    {/* PROGRESS */}
                    {step !== 4 && (
                        <div className="d-flex gap-2 mb-4">

                            {[1, 2, 3].map((number) => (
                                <div
                                    key={number}
                                    style={{
                                        height: "5px",
                                        flex: 1,
                                        borderRadius: "10px",
                                        background: number <= step
                                            ? "#A78336"
                                            : isDark ? "#34445A" : "#E2E8F0"
                                    }}
                                />
                            ))}

                        </div>
                    )}

                    {/* ERROR */}
                    {error && (
                        <div className="alert alert-danger py-2 small">
                            {error}
                        </div>
                    )}

                    {/* SUCCESS */}
                    {success && step !== 4 && (
                        <div className="alert alert-success py-2 small">
                            {success}
                        </div>
                    )}

                    {/* STEP 1: EMAIL */}
                    {step === 1 && (

                        <form onSubmit={handleSendOtp}>

                            <label className="form-label fw-semibold small">
                                Registered Email Address
                            </label>

                            <div className="input-group mb-4">

                                <span
                                    className="input-group-text"
                                    style={inputAddonStyle}
                                >
                                    <Mail size={18} />
                                </span>

                                <input
                                    type="email"
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />

                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100 py-2 d-flex justify-content-center align-items-center gap-2"
                                disabled={loading}
                            >
                                {loading ? "Sending OTP..." : "Send OTP"}
                                {!loading && <ArrowRight size={18} />}
                            </button>

                        </form>
                    )}

                    {/* STEP 2: OTP */}
                    {step === 2 && (

                        <form onSubmit={handleVerifyOtp}>

                            <label className="form-label fw-semibold small">
                                Enter 6-Digit OTP
                            </label>

                            <input
                                type="text"
                                className="form-control text-center mb-3"
                                style={{
                                    ...inputStyle,
                                    letterSpacing: "10px",
                                    fontSize: "22px",
                                    fontWeight: "700"
                                }}
                                placeholder="000000"
                                value={otp}
                                onChange={(e) =>
                                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                                }
                                inputMode="numeric"
                                maxLength={6}
                                required
                            />

                            <button
                                type="submit"
                                className="btn btn-primary w-100 py-2 d-flex justify-content-center align-items-center gap-2"
                                disabled={loading || otp.length !== 6}
                            >
                                {loading ? "Verifying..." : "Verify OTP"}
                                {!loading && <ArrowRight size={18} />}
                            </button>

                            <button
                                type="button"
                                className="btn btn-link w-100 mt-2 text-decoration-none"
                                style={{ color: primaryColor }}
                                onClick={handleResendOtp}
                                disabled={loading}
                            >
                                <RefreshCw size={15} className="me-2" />
                                Resend OTP
                            </button>

                            <button
                                type="button"
                                className="btn btn-link w-100 text-decoration-none"
                                style={{ color: mutedColor }}
                                onClick={() => {
                                    setStep(1);
                                    setOtp("");
                                    setError("");
                                    setSuccess("");
                                }}
                            >
                                Change Email Address
                            </button>

                        </form>
                    )}

                    {/* STEP 3: NEW PASSWORD */}
                    {step === 3 && (

                        <form onSubmit={handleResetPassword}>

                            {/* NEW PASSWORD */}
                            <label className="form-label fw-semibold small">
                                New Password
                            </label>

                            <div className="input-group mb-3">

                                <span
                                    className="input-group-text"
                                    style={inputAddonStyle}
                                >
                                    <LockKeyhole size={17} />
                                </span>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="Enter new password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    minLength={8}
                                    required
                                />

                                <button
                                    type="button"
                                    className="input-group-text"
                                    style={inputAddonStyle}
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword
                                        ? <EyeOff size={17} />
                                        : <Eye size={17} />
                                    }
                                </button>

                            </div>

                            {/* CONFIRM PASSWORD */}
                            <label className="form-label fw-semibold small">
                                Confirm New Password
                            </label>

                            <div className="input-group mb-4">

                                <span
                                    className="input-group-text"
                                    style={inputAddonStyle}
                                >
                                    <LockKeyhole size={17} />
                                </span>

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />

                                <button
                                    type="button"
                                    className="input-group-text"
                                    style={inputAddonStyle}
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                >
                                    {showConfirmPassword
                                        ? <EyeOff size={17} />
                                        : <Eye size={17} />
                                    }
                                </button>

                            </div>

                            <small
                                className="d-block mb-3"
                                style={{ color: mutedColor }}
                            >
                                Password must contain at least 8 characters.
                            </small>

                            <button
                                type="submit"
                                className="btn btn-primary w-100 py-2 d-flex justify-content-center align-items-center gap-2"
                                disabled={loading}
                            >
                                {loading ? "Resetting Password..." : "Reset Password"}
                                {!loading && <ArrowRight size={18} />}
                            </button>

                        </form>
                    )}

                    {/* STEP 4: SUCCESS */}
                    {step === 4 && (

                        <div className="text-center">

                            <div
                                className="rounded-circle d-flex justify-content-center align-items-center mx-auto mb-4"
                                style={{
                                    width: "75px",
                                    height: "75px",
                                    background: "#DCFCE7",
                                    color: "#15803D"
                                }}
                            >
                                <CheckCircle size={40} />
                            </div>

                            <p style={{ color: mutedColor }}>
                                You can now log in using your new password.
                            </p>

                            <button
                                type="button"
                                className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                                onClick={() => navigate("/login")}
                            >
                                Go to Login
                                <ArrowRight size={18} />
                            </button>

                        </div>
                    )}

                    {/* FOOTER */}
                    {step !== 4 && (
                        <div className="text-center mt-4">

                            <button
                                type="button"
                                className="btn btn-link text-decoration-none small"
                                style={{ color: mutedColor }}
                                onClick={() => navigate("/login")}
                            >
                                <ArrowLeft size={15} className="me-1" />
                                Back to Login
                            </button>

                        </div>
                    )}

                </div>

            </main>

            {/* FOOTER */}
            <footer
                className="text-center py-3 small"
                style={{
                    color: mutedColor,
                    flexShrink: 0
                }}
            >
                © {new Date().getFullYear()} Enterprise Hospitality Platform.
                All rights reserved.
            </footer>

        </div>
    );
}

export default ForgotPassword;
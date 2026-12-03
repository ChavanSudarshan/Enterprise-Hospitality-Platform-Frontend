
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

import {
    ArrowLeft,
    ArrowRight,
    Sun,
    Moon,
    User,
    Mail,
    Phone,
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    Hotel,
    MapPin,
    CreditCard
} from "lucide-react";

function Register() {

    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const isDark = theme === "dark";

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        mobile: "",
        address: "",
        idProof: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleRegister = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (!/^\d{10}$/.test(formData.mobile)) {
            setError("Please enter a valid 10-digit mobile number.");
            return;
        }

        try {

            setLoading(true);

            const response = await fetch(
                "http://localhost:8080/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: formData.name,
                        email: formData.email,
                        password: formData.password,
                        mobile: formData.mobile,
                        address: formData.address,
                        idProof: formData.idProof
                    })
                }
            );

            const responseText = await response.text();

            let data = {};

            try {
                data = responseText ? JSON.parse(responseText) : {};
            } catch {
                data = { message: responseText };
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    "Registration failed. Please try again."
                );
            }

            setSuccess(
                "Your account has been created successfully! You can now sign in."
            );

            setFormData({
                name: "",
                email: "",
                password: "",
                confirmPassword: "",
                mobile: "",
                address: "",
                idProof: ""
            });

        } catch (error) {

            console.error("Registration error:", error);

            setError(
                error.message || "Something went wrong. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className={`register-page ${isDark ? "register-dark" : ""}`}>

            {/* HEADER */}

            <header className="register-navbar">

                <div
                    className="register-brand"
                    onClick={() => navigate("/")}
                >
                    <img src="/hotel-logo.png" alt="Hotel Logo" />

                    <div>
                        <strong>Enterprise</strong>
                        <span>HOSPITALITY PLATFORM</span>
                    </div>
                </div>

                <div className="register-nav-actions">

                    <button
                        type="button"
                        className="register-theme-toggle"
                        onClick={toggleTheme}
                        aria-label="Toggle theme"
                    >
                        {isDark ? <Sun size={19} /> : <Moon size={19} />}
                    </button>

                    <button
                        type="button"
                        className="register-home-btn"
                        onClick={() => navigate("/")}
                    >
                        <ArrowLeft size={17} />
                        <span>Back to Home</span>
                    </button>

                </div>

            </header>

            {/* MAIN */}

            <main className="register-main">

                <div className="register-container">

                    {/* LEFT BRANDING */}

                    <section className="register-branding">

                        <div className="register-branding-content">

                            <span className="register-branding-badge">
                                <ShieldCheck size={15} />
                                CREATE YOUR ACCOUNT
                            </span>

                            <h1>
                                Experience
                                <span> Hospitality.</span>
                            </h1>

                            <p>
                                Create your personal account and enjoy a
                                seamless hotel experience. Manage your
                                bookings and access your information
                                from one place.
                            </p>

                            <div className="register-branding-logo">
                                <img
                                    src="/hotel-logo.png"
                                    alt="Enterprise Hospitality Platform"
                                />
                            </div>

                            <div className="register-branding-footer">
                                <ShieldCheck size={17} />
                                <span>Your comfort. Our priority.</span>
                            </div>

                        </div>

                    </section>

                    {/* REGISTRATION FORM */}

                    <section className="register-form-section">

                        <div className="register-form-card">

                            <div className="register-form-icon">
                                <User size={25} />
                            </div>

                            <div className="register-form-heading">

                                <span>NEW CUSTOMER</span>

                                <h2>Create Account</h2>

                                <p>
                                    Fill in your details to get started.
                                </p>

                            </div>

                            {error && (
                                <div className="register-message register-error">
                                    <ShieldCheck size={17} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {success && (
                                <div className="register-message register-success">
                                    <ShieldCheck size={17} />
                                    <span>{success}</span>
                                </div>
                            )}

                            <form onSubmit={handleRegister}>

                                {/* NAME */}

                                <div className="register-input-group">

                                    <label htmlFor="name">Full Name</label>

                                    <div className="register-input-wrapper">
                                        <User size={18} />

                                        <input
                                            id="name"
                                            name="name"
                                            type="text"
                                            placeholder="Enter your full name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            autoComplete="name"
                                            required
                                        />
                                    </div>

                                </div>

                                {/* EMAIL */}

                                <div className="register-input-group">

                                    <label htmlFor="email">Email Address</label>

                                    <div className="register-input-wrapper">
                                        <Mail size={18} />

                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="Enter your email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            autoComplete="email"
                                            required
                                        />
                                    </div>

                                </div>

                                {/* MOBILE */}

                                <div className="register-input-group">

                                    <label htmlFor="mobile">Mobile Number</label>

                                    <div className="register-input-wrapper">
                                        <Phone size={18} />

                                        <input
                                            id="mobile"
                                            name="mobile"
                                            type="tel"
                                            placeholder="10-digit mobile number"
                                            value={formData.mobile}
                                            onChange={handleChange}
                                            maxLength={10}
                                            inputMode="numeric"
                                            autoComplete="tel"
                                            required
                                        />
                                    </div>

                                </div>

                                {/* PASSWORD */}

                                <div className="register-input-group">

                                    <label htmlFor="password">Password</label>

                                    <div className="register-input-wrapper">
                                        <LockKeyhole size={18} />

                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Create a password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            autoComplete="new-password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="register-password-toggle"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword
                                                ? <EyeOff size={18} />
                                                : <Eye size={18} />
                                            }
                                        </button>

                                    </div>

                                </div>

                                {/* CONFIRM PASSWORD */}

                                <div className="register-input-group">

                                    <label htmlFor="confirmPassword">
                                        Confirm Password
                                    </label>

                                    <div className="register-input-wrapper">
                                        <LockKeyhole size={18} />

                                        <input
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            type={showConfirmPassword ? "text" : "password"}
                                            placeholder="Confirm your password"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            autoComplete="new-password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="register-password-toggle"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                        >
                                            {showConfirmPassword
                                                ? <EyeOff size={18} />
                                                : <Eye size={18} />
                                            }
                                        </button>

                                    </div>

                                </div>

                                {/* ADDRESS */}

                                <div className="register-input-group">

                                    <label htmlFor="address">Address</label>

                                    <div className="register-input-wrapper register-textarea-wrapper">
                                        <MapPin size={18} />

                                        <textarea
                                            id="address"
                                            name="address"
                                            placeholder="Enter your complete address"
                                            value={formData.address}
                                            onChange={handleChange}
                                            required
                                        />

                                    </div>

                                </div>

                                {/* ID PROOF */}

                                <div className="register-input-group">

                                    <label htmlFor="idProof">ID Proof</label>

                                    <div className="register-input-wrapper">
                                        <CreditCard size={18} />

                                        <select
                                            id="idProof"
                                            name="idProof"
                                            value={formData.idProof}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select ID proof</option>
                                            <option value="Aadhaar">Aadhaar Card</option>
                                            <option value="PAN">PAN Card</option>
                                            <option value="Passport">Passport</option>
                                            <option value="Driving License">Driving License</option>
                                            <option value="Voter ID">Voter ID</option>
                                        </select>

                                    </div>

                                </div>

                                {/* SUBMIT */}

                                <button
                                    type="submit"
                                    className="register-submit-btn"
                                    disabled={loading || !!success}
                                >

                                    {loading ? (
                                        <>
                                            <span className="register-spinner"></span>
                                            Creating Account...
                                        </>
                                    ) : (
                                        <>
                                            Create Account
                                            <ArrowRight size={19} />
                                        </>
                                    )}

                                </button>

                            </form>

                            {success && (
                                <button
                                    type="button"
                                    className="register-login-success-btn"
                                    onClick={() => navigate("/login")}
                                >
                                    Continue to Login
                                    <ArrowRight size={17} />
                                </button>
                            )}

                            {/* LOGIN LINK */}

                            <div className="register-login-section">

                                <span>Already have an account?</span>

                                <button
                                    type="button"
                                    onClick={() => navigate("/login")}
                                >
                                    Sign In
                                    <ArrowRight size={15} />
                                </button>

                            </div>

                            <div className="register-security-note">
                                <ShieldCheck size={16} />
                                <span>Your account information is securely handled.</span>
                            </div>

                        </div>

                    </section>

                </div>

            </main>

            {/* FOOTER */}

            <footer className="register-footer">
                © {new Date().getFullYear()} Enterprise Hospitality Platform.
                All rights reserved.
            </footer>

            {/* STYLES */}

            <style>{`

                * {
                    box-sizing: border-box;
                }

                .register-page {
                    width: 100%;
                    height: 100vh;
                    height: 100dvh;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    background: #f5f7fb;
                    color: #14243d;
                    font-family: 'Inter', sans-serif;
                    transition: background 0.25s ease, color 0.25s ease;
                }

                /* HEADER */

                .register-navbar {
                    position: sticky;
                    top: 0;
                    z-index: 1000;
                    min-height: 75px;
                    flex-shrink: 0;
                    padding: 8px 7%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 20px;
                    background: #ffffff;
                    border-bottom: 1px solid #e9edf3;
                    box-shadow: 0 3px 15px rgba(15, 23, 42, 0.04);
                }

                .register-brand {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                }

                .register-brand img {
                    width: 55px;
                    height: 53px;
                    object-fit: contain;
                }

                .register-brand div {
                    display: flex;
                    flex-direction: column;
                    gap: 3px;
                }

                .register-brand strong {
                    color: #102b4e;
                    font-size: 17px;
                    font-weight: 800;
                }

                .register-brand span {
                    color: #a98539;
                    font-size: 9px;
                    font-weight: 750;
                    letter-spacing: 1.5px;
                }

                .register-nav-actions {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .register-theme-toggle {
                    width: 39px;
                    height: 39px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid #dce3ec;
                    border-radius: 50%;
                    background: #f7f9fc;
                    color: #17385f;
                    cursor: pointer;
                }

                .register-home-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 16px;
                    border: 1px solid #dce3ec;
                    border-radius: 8px;
                    background: white;
                    color: #17385f;
                    font-size: 12px;
                    font-weight: 700;
                    cursor: pointer;
                }

                /* MAIN */

                .register-main {
                    flex: 1;
                    min-height: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 12px 5%;
                    overflow: hidden;
                }

                .register-container {
                    width: 100%;
                    max-width: 1120px;
                    height: 100%;
                    max-height: 720px;
                    min-height: 0;
                    display: grid;
                    grid-template-columns: 0.85fr 1.15fr;
                    overflow: hidden;
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 18px;
                    box-shadow: 0 20px 55px rgba(15, 23, 42, 0.09);
                }

                /* BRANDING */

                .register-branding {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-width: 0;
                    padding: 35px;
                    background:
                        radial-gradient(circle at 85% 15%, rgba(228, 196, 107, 0.12), transparent 30%),
                        linear-gradient(145deg, #102b4e, #071a35);
                    color: white;
                }

                .register-branding-content {
                    width: 100%;
                    max-width: 420px;
                }

                .register-branding-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 12px;
                    border: 1px solid rgba(228, 196, 107, 0.3);
                    border-radius: 30px;
                    background: rgba(228, 196, 107, 0.1);
                    color: #e4c46b;
                    font-size: 9px;
                    font-weight: 800;
                    letter-spacing: 1px;
                }

                .register-branding h1 {
                    margin: 20px 0 12px;
                    color: white;
                    font-size: clamp(29px, 3vw, 40px);
                    font-weight: 800;
                    line-height: 1.2;
                }

                .register-branding h1 span {
                    color: #e4c46b;
                }

                .register-branding-content > p {
                    max-width: 420px;
                    color: rgba(255,255,255,0.72);
                    font-size: 12px;
                    line-height: 1.8;
                }

                .register-branding-logo {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 20px 0;
                }

                .register-branding-logo img {
                    width: 100%;
                    max-width: 290px;
                    height: 190px;
                    object-fit: contain;
                }

                .register-branding-footer {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    color: #d5c08a;
                    font-size: 10px;
                    font-weight: 600;
                }

                /* FORM */

                .register-form-section {
                    min-width: 0;
                    min-height: 0;
                    display: flex;
                    align-items: flex-start;
                    justify-content: center;
                    padding: 25px 35px;
                    background: #ffffff;
                    overflow-y: auto;
                }

                .register-form-card {
                    width: 100%;
                    max-width: 450px;
                    padding-bottom: 10px;
                }

                .register-form-icon {
                    width: 43px;
                    height: 43px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 12px;
                    border-radius: 11px;
                    background: #f4eedf;
                    color: #a78336;
                }

                .register-form-heading > span {
                    color: #a78336;
                    font-size: 10px;
                    font-weight: 800;
                    letter-spacing: 1.8px;
                }

                .register-form-heading h2 {
                    margin: 5px 0;
                    color: #102b4e;
                    font-size: 27px;
                    font-weight: 800;
                }

                .register-form-heading p {
                    margin-bottom: 15px;
                    color: #8994a4;
                    font-size: 12px;
                }

                /* MESSAGES */

                .register-message {
                    display: flex;
                    align-items: flex-start;
                    gap: 9px;
                    padding: 10px 12px;
                    margin-bottom: 13px;
                    border-radius: 8px;
                    font-size: 11px;
                    line-height: 1.5;
                }

                .register-message svg {
                    flex-shrink: 0;
                }

                .register-error {
                    border: 1px solid #fecaca;
                    background: #fef2f2;
                    color: #dc2626;
                }

                .register-success {
                    border: 1px solid #bbf7d0;
                    background: #f0fdf4;
                    color: #15803d;
                }

                /* INPUTS */

                .register-input-group {
                    margin-bottom: 12px;
                }

                .register-input-group label {
                    display: block;
                    margin-bottom: 6px;
                    color: #334155;
                    font-size: 11px;
                    font-weight: 700;
                }

                .register-input-wrapper {
                    min-height: 43px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 0 12px;
                    border: 1px solid #dce3ec;
                    border-radius: 8px;
                    background: #ffffff;
                    color: #94a3b8;
                }

                .register-input-wrapper:focus-within {
                    border-color: #315b86;
                    box-shadow: 0 0 0 3px rgba(49, 91, 134, 0.1);
                }

                .register-input-wrapper input,
                .register-input-wrapper select {
                    width: 100%;
                    min-width: 0;
                    height: 41px;
                    border: none;
                    outline: none;
                    background: transparent;
                    color: #172b46;
                    font-size: 12px;
                }

                .register-input-wrapper select {
                    cursor: pointer;
                }

                .register-input-wrapper input::placeholder,
                .register-input-wrapper textarea::placeholder {
                    color: #a1aab8;
                }

                .register-textarea-wrapper {
                    align-items: flex-start;
                    padding-top: 11px;
                }

                .register-textarea-wrapper svg {
                    flex-shrink: 0;
                }

                .register-input-wrapper textarea {
                    width: 100%;
                    min-width: 0;
                    min-height: 48px;
                    padding: 0;
                    border: none;
                    outline: none;
                    resize: vertical;
                    background: transparent;
                    color: #172b46;
                    font-family: inherit;
                    font-size: 12px;
                }

                .register-password-toggle {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 5px;
                    border: none;
                    background: transparent;
                    color: #8994a4;
                    cursor: pointer;
                }

                /* SUBMIT */

                .register-submit-btn,
                .register-login-success-btn {
                    width: 100%;
                    min-height: 47px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    margin-top: 16px;
                    border: none;
                    border-radius: 8px;
                    background: linear-gradient(110deg, #102b4e, #204a75);
                    color: white;
                    font-size: 13px;
                    font-weight: 750;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .register-submit-btn:hover:not(:disabled),
                .register-login-success-btn:hover {
                    background: linear-gradient(110deg, #17385f, #315b86);
                    transform: translateY(-2px);
                }

                .register-submit-btn:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                .register-spinner {
                    width: 16px;
                    height: 16px;
                    border: 2px solid rgba(255,255,255,0.35);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: register-spin 0.7s linear infinite;
                }

                @keyframes register-spin {
                    to { transform: rotate(360deg); }
                }

                /* LOGIN LINK */

                .register-login-section {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-wrap: wrap;
                    gap: 6px;
                    margin-top: 17px;
                    color: #8994a4;
                    font-size: 11px;
                }

                .register-login-section button {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    padding: 0;
                    border: none;
                    background: transparent;
                    color: #a47d2c;
                    font-size: 11px;
                    font-weight: 800;
                    cursor: pointer;
                }

                .register-security-note {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    margin-top: 15px;
                    color: #8994a4;
                    font-size: 10px;
                    text-align: center;
                }

                .register-security-note svg {
                    color: #a78336;
                    flex-shrink: 0;
                }

                /* FOOTER */

                .register-footer {
                    min-height: 42px;
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 8px 15px;
                    color: #8994a4;
                    font-size: 10px;
                    text-align: center;
                }

                /* DARK THEME */

                .register-dark {
                    background: #0b1423;
                    color: #e5eaf2;
                }

                .register-dark .register-navbar {
                    background: #111e30;
                    border-color: #26364b;
                }

                .register-dark .register-brand strong {
                    color: #f1f5f9;
                }

                .register-dark .register-home-btn {
                    background: #17263a;
                    border-color: #34445a;
                    color: #e5eaf2;
                }

                .register-dark .register-theme-toggle {
                    background: #1c2c42;
                    border-color: #3a4b61;
                    color: #f2cc70;
                }

                .register-dark .register-container {
                    background: #111e30;
                    border-color: #293c54;
                    box-shadow: 0 20px 55px rgba(0, 0, 0, 0.25);
                }

                .register-dark .register-form-section {
                    background: #111e30;
                }

                .register-dark .register-form-heading h2 {
                    color: #f1f5f9;
                }

                .register-dark .register-form-heading p {
                    color: #aab7c8;
                }

                .register-dark .register-input-group label {
                    color: #d5deea;
                }

                .register-dark .register-input-wrapper {
                    background: #17263a;
                    border-color: #34445a;
                    color: #aab7c8;
                }

                .register-dark .register-input-wrapper input,
                .register-dark .register-input-wrapper select,
                .register-dark .register-input-wrapper textarea {
                    color: #f1f5f9;
                }

                .register-dark .register-input-wrapper select option {
                    background: #17263a;
                    color: #f1f5f9;
                }

                .register-dark .register-input-wrapper input::placeholder,
                .register-dark .register-input-wrapper textarea::placeholder {
                    color: #8493a8;
                }

                .register-dark .register-login-section {
                    color: #aab7c8;
                }

                .register-dark .register-security-note,
                .register-dark .register-footer {
                    color: #aab7c8;
                }

                /* RESPONSIVE */

                @media (max-width: 850px) {

                    .register-navbar {
                        padding: 8px 4%;
                    }

                    .register-main {
                        padding: 12px 3%;
                    }

                    .register-container {
                        grid-template-columns: 0.7fr 1.3fr;
                    }

                    .register-branding {
                        padding: 22px;
                    }

                    .register-form-section {
                        padding: 20px 25px;
                    }

                }

                @media (max-width: 650px) {

                    .register-navbar {
                        min-height: 68px;
                        padding: 7px 15px;
                    }

                    .register-brand {
                        gap: 7px;
                    }

                    .register-brand img {
                        width: 42px;
                        height: 42px;
                    }

                    .register-brand strong {
                        font-size: 13px;
                    }

                    .register-brand span {
                        font-size: 7px;
                        letter-spacing: 1px;
                    }

                    .register-nav-actions {
                        gap: 7px;
                    }

                    .register-theme-toggle {
                        width: 34px;
                        height: 34px;
                    }

                    .register-home-btn {
                        width: 36px;
                        height: 36px;
                        justify-content: center;
                        padding: 0;
                    }

                    .register-home-btn span {
                        display: none;
                    }

                    .register-main {
                        display: block;
                        padding: 12px;
                        overflow-y: auto;
                    }

                    .register-container {
                        display: block;
                        height: auto;
                        max-height: none;
                        max-width: 460px;
                        margin: 0 auto;
                    }

                    .register-branding {
                        display: none;
                    }

                    .register-form-section {
                        display: block;
                        padding: 25px 22px;
                        overflow: visible;
                    }

                    .register-form-icon {
                        width: 40px;
                        height: 40px;
                    }

                }

                @media (max-height: 720px) and (min-width: 651px) {

                    .register-navbar {
                        min-height: 60px;
                    }

                    .register-main {
                        padding-top: 6px;
                        padding-bottom: 6px;
                    }

                    .register-container {
                        max-height: 100%;
                    }

                    .register-branding {
                        padding: 15px 25px;
                    }

                    .register-branding-logo img {
                        height: 130px;
                    }

                    .register-form-section {
                        padding-top: 15px;
                        padding-bottom: 15px;
                    }

                }

            `}</style>

        </div>
    );
}

export default Register;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

import {
    ArrowLeft,
    ArrowRight,
    Sun,
    Moon,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    Hotel
} from "lucide-react";

function Login() {

    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const isDark = theme === "dark";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (event) => {

        event.preventDefault();

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:8080/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Invalid email or password");
            }

            // Store login details
            localStorage.setItem("token", data.token);
            localStorage.setItem("role", data.role);
            localStorage.setItem("name", data.name);
            localStorage.setItem("email", data.email);

            console.log("Login successful:", data);

            // Role-based redirection
            if (data.role === "ADMIN") {

                navigate("/admin");

            } else if (data.role === "STAFF") {

                navigate("/staff");

            } else if (data.role === "CUSTOMER") {

                navigate("/customer");

            } else {

                localStorage.removeItem("token");
                localStorage.removeItem("role");
                localStorage.removeItem("name");
                localStorage.removeItem("email");

                setError("Invalid user role");

            }

        } catch (error) {

            console.error("Login error:", error);
            setError(error.message || "Something went wrong. Please try again.");

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className={`login-page ${isDark ? "login-dark" : ""}`}>

            {/* STICKY HEADER */}

            <header className="login-navbar">

                <div
                    className="login-brand"
                    onClick={() => navigate("/")}
                >

                    <img
                        src="/hotel-logo.png"
                        alt="Hotel Logo"
                    />

                    <div>
                        <strong>Enterprise</strong>
                        <span>HOSPITALITY PLATFORM</span>
                    </div>

                </div>

                <div className="login-nav-actions">

                    <button
                        type="button"
                        className="login-theme-toggle"
                        onClick={toggleTheme}
                        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                    >
                        {isDark ? <Sun size={19} /> : <Moon size={19} />}
                    </button>

                    <button
                        type="button"
                        className="login-home-btn"
                        onClick={() => navigate("/")}
                    >
                        <ArrowLeft size={17} />
                        <span>Back to Home</span>
                    </button>

                </div>

            </header>

            {/* LOGIN CONTENT */}

            <main className="login-main">

                <div className="login-container">

                    {/* LEFT BRANDING SECTION */}

                    <div className="login-branding">

                        <div className="login-branding-content">

                            <span className="login-branding-badge">
                                <ShieldCheck size={15} />
                                SECURE HOTEL MANAGEMENT
                            </span>

                            <h1>
                                Welcome Back.
                                <span> Manage Smarter.</span>
                            </h1>

                            <p>
                                Sign in to access your personalized dashboard
                                and manage your hospitality operations
                                seamlessly.
                            </p>

                            <div className="login-branding-logo">

                                <img
                                    src="/hotel-logo.png"
                                    alt="Enterprise Hospitality Platform"
                                />

                            </div>

                            <div className="login-branding-footer">
                                <ShieldCheck size={17} />
                                <span>One platform. Complete hotel management.</span>
                            </div>

                        </div>

                    </div>

                    {/* RIGHT LOGIN FORM */}

                    <div className="login-form-section">

                        <div className="login-form-card">

                            <div className="login-form-icon">
                                <Hotel size={27} />
                            </div>

                            <div className="login-form-heading">

                                <span>ACCOUNT ACCESS</span>

                                <h2>Sign In</h2>

                                <p>
                                    Enter your credentials to continue.
                                </p>

                            </div>

                            {/* ERROR MESSAGE */}

                            {error && (

                                <div className="login-error">
                                    <ShieldCheck size={17} />
                                    <span>{error}</span>
                                </div>

                            )}

                            {/* LOGIN FORM */}

                            <form onSubmit={handleLogin}>

                                <div className="login-input-group">

                                    <label htmlFor="email">
                                        Email Address
                                    </label>

                                    <div className="login-input-wrapper">

                                        <Mail size={19} />

                                        <input
                                            id="email"
                                            type="email"
                                            placeholder="Enter your email"
                                            value={email}
                                            onChange={(event) =>
                                                setEmail(event.target.value)
                                            }
                                            autoComplete="username"
                                            required
                                        />

                                    </div>

                                </div>

                                <div className="login-input-group">

                                    <label htmlFor="password">
                                        Password
                                    </label>

                                    <div className="login-input-wrapper">

                                        <LockKeyhole size={19} />

                                        <input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(event) =>
                                                setPassword(event.target.value)
                                            }
                                            autoComplete="current-password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="login-password-toggle"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword
                                                ? <EyeOff size={19} />
                                                : <Eye size={19} />
                                            }
                                        </button>

                                    </div>

                                </div>

                                <button
                                    type="submit"
                                    className="login-submit-btn"
                                    disabled={loading}
                                >

                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" />
                                            Signing In...
                                        </>
                                    ) : (
                                        <>
                                            Sign In
                                            <ArrowRight size={19} />
                                        </>
                                    )}

                                </button>

                            </form>

                            <div className="login-security-note">
                                <ShieldCheck size={16} />
                                <span>Your account information is securely handled.</span>
                            </div>

                        </div>

                    </div>

                </div>

            </main>

            {/* FOOTER */}

            <footer className="login-footer">
                © {new Date().getFullYear()} Enterprise Hospitality Platform.
                All rights reserved.
            </footer>

            {/* PAGE STYLES */}

            <style>{`

                /* GLOBAL */

                .login-page {
                    min-height: 100vh;
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    overflow-x: hidden;
                    background: #f5f7fb;
                    color: #14243d;
                    font-family: 'Inter', sans-serif;
                    transition: background 0.25s ease, color 0.25s ease;
                }

                /* STICKY NAVBAR */

                .login-navbar {
                    position: sticky;
                    top: 0;
                    z-index: 1000;
                    min-height: 82px;
                    padding: 10px 7%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 20px;
                    background: #ffffff;
                    border-bottom: 1px solid #e9edf3;
                    box-shadow: 0 3px 15px rgba(15, 23, 42, 0.04);
                    transition: background 0.25s ease, border-color 0.25s ease;
                }

                .login-brand {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                }

                .login-brand img {
                    width: 62px;
                    height: 58px;
                    object-fit: contain;
                }

                .login-brand div {
                    display: flex;
                    flex-direction: column;
                    gap: 3px;
                }

                .login-brand strong {
                    color: #102b4e;
                    font-size: 18px;
                    font-weight: 800;
                }

                .login-brand span {
                    color: #a98539;
                    font-size: 9px;
                    font-weight: 750;
                    letter-spacing: 1.5px;
                }

                .login-nav-actions {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                }

                /* THEME BUTTON */

                .login-theme-toggle {
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid #dce3ec;
                    border-radius: 50%;
                    background: #f7f9fc;
                    color: #17385f;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .login-theme-toggle:hover {
                    background: #edf1f7;
                    transform: rotate(15deg);
                }

                /* HOME BUTTON */

                .login-home-btn {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    padding: 11px 17px;
                    border: 1px solid #dce3ec;
                    border-radius: 8px;
                    background: white;
                    color: #17385f;
                    font-size: 13px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .login-home-btn:hover {
                    background: #f1f5f9;
                    border-color: #b9c7d8;
                }

                /* MAIN */

                .login-main {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 55px 7%;
                }

                .login-container {
                    width: 100%;
                    max-width: 1120px;
                    min-height: 570px;
                    display: grid;
                    grid-template-columns: 1fr 0.85fr;
                    overflow: hidden;
                    background: white;
                    border-radius: 20px;
                    border: 1px solid #e9edf3;
                    box-shadow: 0 25px 65px rgba(15, 23, 42, 0.09);
                }

                /* BRANDING SECTION */

                .login-branding {
                    position: relative;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 55px 45px;
                    background:
                        radial-gradient(circle at 85% 15%, rgba(228, 196, 107, 0.12), transparent 30%),
                        linear-gradient(145deg, #102b4e, #071a35);
                    color: white;
                }

                .login-branding-content {
                    width: 100%;
                    max-width: 460px;
                }

                .login-branding-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 9px 13px;
                    border: 1px solid rgba(228, 196, 107, 0.3);
                    border-radius: 30px;
                    background: rgba(228, 196, 107, 0.1);
                    color: #e4c46b;
                    font-size: 10px;
                    font-weight: 800;
                    letter-spacing: 1px;
                }

                .login-branding h1 {
                    margin: 25px 0 15px;
                    color: #ffffff;
                    font-size: clamp(32px, 3.5vw, 43px);
                    font-weight: 800;
                    line-height: 1.2;
                    letter-spacing: -1px;
                }

                .login-branding h1 span {
                    color: #e4c46b;
                }

                .login-branding-content > p {
                    max-width: 430px;
                    color: rgba(255,255,255,0.72);
                    font-size: 13px;
                    line-height: 1.9;
                }

                .login-branding-logo {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 25px 0 15px;
                }

                .login-branding-logo img {
                    width: 100%;
                    max-width: 310px;
                    height: 190px;
                    object-fit: contain;
                }

                .login-branding-footer {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    color: #d5c08a;
                    font-size: 11px;
                    font-weight: 600;
                }

                /* FORM SECTION */

                .login-form-section {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 50px 42px;
                    background: #ffffff;
                }

                .login-form-card {
                    width: 100%;
                    max-width: 390px;
                }

                .login-form-icon {
                    width: 57px;
                    height: 57px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 24px;
                    border-radius: 14px;
                    background: #f4eedf;
                    color: #a78336;
                }

                .login-form-heading > span {
                    color: #a78336;
                    font-size: 10px;
                    font-weight: 800;
                    letter-spacing: 1.8px;
                }

                .login-form-heading h2 {
                    margin: 10px 0 8px;
                    color: #102b4e;
                    font-size: 32px;
                    font-weight: 800;
                }

                .login-form-heading p {
                    margin-bottom: 28px;
                    color: #8994a4;
                    font-size: 13px;
                }

                /* ERROR */

                .login-error {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 12px 14px;
                    margin-bottom: 20px;
                    border: 1px solid #fecaca;
                    border-radius: 8px;
                    background: #fef2f2;
                    color: #dc2626;
                    font-size: 12px;
                }

                .login-error svg {
                    flex-shrink: 0;
                }

                /* INPUTS */

                .login-input-group {
                    margin-bottom: 22px;
                }

                .login-input-group label {
                    display: block;
                    margin-bottom: 9px;
                    color: #334155;
                    font-size: 12px;
                    font-weight: 700;
                }

                .login-input-wrapper {
                    min-height: 51px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 0 15px;
                    border: 1px solid #dce3ec;
                    border-radius: 8px;
                    background: #ffffff;
                    color: #94a3b8;
                    transition: all 0.2s ease;
                }

                .login-input-wrapper:focus-within {
                    border-color: #315b86;
                    box-shadow: 0 0 0 3px rgba(49, 91, 134, 0.1);
                }

                .login-input-wrapper input {
                    width: 100%;
                    min-width: 0;
                    height: 49px;
                    border: none;
                    outline: none;
                    background: transparent;
                    color: #172b46;
                    font-size: 13px;
                }

                .login-input-wrapper input::placeholder {
                    color: #a1aab8;
                }

                .login-password-toggle {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 5px;
                    border: none;
                    background: transparent;
                    color: #8994a4;
                    cursor: pointer;
                }

                .login-password-toggle:hover {
                    color: #17385f;
                }

                /* SUBMIT BUTTON */

                .login-submit-btn {
                    width: 100%;
                    min-height: 51px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                    margin-top: 10px;
                    border: none;
                    border-radius: 8px;
                    background: linear-gradient(110deg, #102b4e, #204a75);
                    color: white;
                    font-size: 14px;
                    font-weight: 750;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .login-submit-btn:hover:not(:disabled) {
                    background: linear-gradient(110deg, #17385f, #315b86);
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(16, 43, 78, 0.2);
                }

                .login-submit-btn:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                /* SECURITY NOTE */

                .login-security-note {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    margin-top: 27px;
                    color: #8994a4;
                    font-size: 10px;
                }

                .login-security-note svg {
                    color: #a78336;
                }

                /* FOOTER */

                .login-footer {
                    padding: 20px;
                    text-align: center;
                    color: #8994a4;
                    font-size: 11px;
                }

                /* DARK THEME */

                .login-dark {
                    background: #0b1423;
                    color: #e5eaf2;
                }

                .login-dark .login-navbar {
                    background: #111e30;
                    border-color: #26364b;
                }

                .login-dark .login-brand strong {
                    color: #f1f5f9;
                }

                .login-dark .login-home-btn {
                    background: #17263a;
                    border-color: #34445a;
                    color: #e5eaf2;
                }

                .login-dark .login-home-btn:hover {
                    background: #243750;
                }

                .login-dark .login-theme-toggle {
                    background: #1c2c42;
                    border-color: #3a4b61;
                    color: #f2cc70;
                }

                .login-dark .login-theme-toggle:hover {
                    background: #293d57;
                }

                .login-dark .login-container {
                    background: #111e30;
                    border-color: #293c54;
                    box-shadow: 0 25px 65px rgba(0, 0, 0, 0.25);
                }

                .login-dark .login-form-section {
                    background: #111e30;
                }

                .login-dark .login-form-heading h2 {
                    color: #f1f5f9;
                }

                .login-dark .login-form-heading p {
                    color: #aab7c8;
                }

                .login-dark .login-input-group label {
                    color: #d5deea;
                }

                .login-dark .login-input-wrapper {
                    background: #17263a;
                    border-color: #34445a;
                    color: #aab7c8;
                }

                .login-dark .login-input-wrapper input {
                    color: #f1f5f9;
                }

                .login-dark .login-input-wrapper input::placeholder {
                    color: #8493a8;
                }

                .login-dark .login-input-wrapper:focus-within {
                    border-color: #7198c2;
                }

                .login-dark .login-security-note {
                    color: #aab7c8;
                }

                .login-dark .login-footer {
                    color: #8493a8;
                }

                /* SMOOTH TRANSITIONS */

                .login-page,
                .login-navbar,
                .login-container,
                .login-form-section,
                .login-home-btn,
                .login-theme-toggle,
                .login-input-wrapper {
                    transition:
                        background-color 0.25s ease,
                        color 0.25s ease,
                        border-color 0.25s ease;
                }

                /* RESPONSIVE */

                @media (max-width: 900px) {

                    .login-navbar {
                        padding: 10px 4%;
                    }

                    .login-main {
                        padding: 40px 4%;
                    }

                    .login-container {
                        grid-template-columns: 1fr 0.9fr;
                    }

                    .login-branding {
                        padding: 40px 30px;
                    }

                    .login-form-section {
                        padding: 40px 28px;
                    }

                }

                @media (max-width: 650px) {

                    .login-navbar {
                        min-height: 72px;
                        padding: 9px 17px;
                    }

                    .login-brand {
                        gap: 8px;
                    }

                    .login-brand img {
                        width: 45px;
                        height: 45px;
                    }

                    .login-brand strong {
                        font-size: 14px;
                    }

                    .login-brand span {
                        font-size: 7px;
                        letter-spacing: 1px;
                    }

                    .login-nav-actions {
                        gap: 7px;
                    }

                    .login-theme-toggle {
                        width: 36px;
                        height: 36px;
                    }

                    .login-home-btn {
                        padding: 9px 10px;
                        gap: 6px;
                        font-size: 11px;
                    }

                    .login-home-btn svg {
                        width: 15px;
                        height: 15px;
                    }

                    .login-main {
                        padding: 25px 16px;
                    }

                    .login-container {
                        grid-template-columns: 1fr;
                        max-width: 440px;
                    }

                    .login-branding {
                        padding: 30px 25px;
                    }

                    .login-branding h1 {
                        font-size: 29px;
                        margin: 18px 0 12px;
                    }

                    .login-branding-content > p {
                        font-size: 12px;
                    }

                    .login-branding-logo {
                        margin: 12px 0;
                    }

                    .login-branding-logo img {
                        height: 135px;
                    }

                    .login-form-section {
                        padding: 35px 25px;
                    }

                    .login-form-icon {
                        width: 48px;
                        height: 48px;
                        margin-bottom: 18px;
                    }

                    .login-form-heading h2 {
                        font-size: 28px;
                    }

                }

                @media (max-width: 360px) {

                    .login-brand img {
                        width: 38px;
                        height: 38px;
                    }

                    .login-brand strong {
                        font-size: 12px;
                    }

                    .login-brand span {
                        font-size: 6px;
                    }

                    .login-home-btn span {
                        display: none;
                    }

                    .login-home-btn {
                        width: 36px;
                        height: 36px;
                        justify-content: center;
                        padding: 0;
                    }

                }

            `}</style>

        </div>
    );
}

export default Login;
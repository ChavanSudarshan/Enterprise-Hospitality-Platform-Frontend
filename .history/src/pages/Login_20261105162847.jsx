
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
                    body: JSON.stringify({ email, password })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Invalid email or password");
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("role", data.role);
            localStorage.setItem("name", data.name);
            localStorage.setItem("email", data.email);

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
            setError(error.message || "Something went wrong.");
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
                    <img src="/hotel-logo.png" alt="Hotel Logo" />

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
                        aria-label="Toggle theme"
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

            {/* MAIN LOGIN AREA */}

            <main className="login-main">

                <div className="login-container">

                    {/* LEFT BRANDING */}

                    <section className="login-branding">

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
                                and manage your hospitality operations seamlessly.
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

                    </section>

                    {/* LOGIN FORM */}

                    <section className="login-form-section">

                        <div className="login-form-card">

                            <div className="login-form-icon">
                                <Hotel size={26} />
                            </div>

                            <div className="login-form-heading">
                                <span>ACCOUNT ACCESS</span>
                                <h2>Sign In</h2>
                                <p>Enter your credentials to continue.</p>
                            </div>

                            {error && (
                                <div className="login-error">
                                    <ShieldCheck size={17} />
                                    <span>{error}</span>
                                </div>
                            )}

                            <form onSubmit={handleLogin}>

                                <div className="login-input-group">

                                    <label htmlFor="email">Email Address</label>

                                    <div className="login-input-wrapper">
                                        <Mail size={19} />

                                        <input
                                            id="email"
                                            type="email"
                                            placeholder="Enter your email"
                                            value={email}
                                            onChange={event => setEmail(event.target.value)}
                                            autoComplete="username"
                                            required
                                        />
                                    </div>

                                </div>

                                <div className="login-input-group">

                                    <label htmlFor="password">Password</label>

                                    <div className="login-input-wrapper">
                                        <LockKeyhole size={19} />

                                        <input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={event => setPassword(event.target.value)}
                                            autoComplete="current-password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="login-password-toggle"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword
                                                ? <EyeOff size={19} />
                                                : <Eye size={19} />
                                            }
                                        </button>
                                    </div>

                                    <div className="login-forgot-wrapper">
                                        <button
                                            type="button"
                                            className="login-forgot-link"
                                            onClick={() => {}}
                                        >
                                            Forgot Password?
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
                                            <span className="login-spinner"></span>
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

                            {/* REGISTER LINK */}

                            <div className="login-register-section">
                                <span>New User?</span>

                                <button
                                    type="button"
                                    onClick={() => navigate("/register")}
                                >
                                    Register Now
                                    <ArrowRight size={15} />
                                </button>
                            </div>

                            <div className="login-security-note">
                                <ShieldCheck size={16} />
                                <span>Your account information is securely handled.</span>
                            </div>

                        </div>

                    </section>

                </div>

            </main>

            {/* FOOTER */}

            <footer className="login-footer">
                © {new Date().getFullYear()} Enterprise Hospitality Platform.
                All rights reserved.
            </footer>

            {/* STYLES */}

            <style>{`

                * {
                    box-sizing: border-box;
                }

                .login-page {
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

                .login-navbar {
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

                .login-brand {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                }

                .login-brand img {
                    width: 55px;
                    height: 53px;
                    object-fit: contain;
                }

                .login-brand div {
                    display: flex;
                    flex-direction: column;
                    gap: 3px;
                }

                .login-brand strong {
                    color: #102b4e;
                    font-size: 17px;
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
                    gap: 12px;
                }

                .login-theme-toggle {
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

                .login-theme-toggle:hover {
                    background: #edf1f7;
                }

                .login-home-btn {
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

                .login-home-btn:hover {
                    background: #f1f5f9;
                }

                /* MAIN */

                .login-main {
                    flex: 1;
                    min-height: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px 7%;
                }

                .login-container {
                    width: 100%;
                    max-width: 1080px;
                    height: 100%;
                    max-height: 570px;
                    min-height: 0;
                    display: grid;
                    grid-template-columns: 1fr 0.9fr;
                    overflow: hidden;
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 18px;
                    box-shadow: 0 20px 55px rgba(15, 23, 42, 0.09);
                }

                /* BRANDING */

                .login-branding {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-width: 0;
                    padding: 35px 40px;
                    background:
                        radial-gradient(circle at 85% 15%, rgba(228, 196, 107, 0.12), transparent 30%),
                        linear-gradient(145deg, #102b4e, #071a35);
                    color: white;
                }

                .login-branding-content {
                    width: 100%;
                    max-width: 440px;
                }

                .login-branding-badge {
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

                .login-branding h1 {
                    margin: 20px 0 12px;
                    color: white;
                    font-size: clamp(29px, 3vw, 40px);
                    font-weight: 800;
                    line-height: 1.2;
                }

                .login-branding h1 span {
                    color: #e4c46b;
                }

                .login-branding-content > p {
                    max-width: 420px;
                    color: rgba(255,255,255,0.72);
                    font-size: 12px;
                    line-height: 1.8;
                }

                .login-branding-logo {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 12px 0;
                }

                .login-branding-logo img {
                    width: 100%;
                    max-width: 290px;
                    height: 175px;
                    object-fit: contain;
                }

                .login-branding-footer {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    color: #d5c08a;
                    font-size: 10px;
                    font-weight: 600;
                }

                /* FORM */

                .login-form-section {
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 25px 40px;
                    background: #ffffff;
                }

                .login-form-card {
                    width: 100%;
                    max-width: 370px;
                }

                .login-form-icon {
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 16px;
                    border-radius: 12px;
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
                    margin: 7px 0;
                    color: #102b4e;
                    font-size: 30px;
                    font-weight: 800;
                }

                .login-form-heading p {
                    margin-bottom: 20px;
                    color: #8994a4;
                    font-size: 12px;
                }

                /* ERROR */

                .login-error {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    padding: 10px 12px;
                    margin-bottom: 15px;
                    border: 1px solid #fecaca;
                    border-radius: 8px;
                    background: #fef2f2;
                    color: #dc2626;
                    font-size: 11px;
                }

                /* INPUTS */

                .login-input-group {
                    margin-bottom: 16px;
                }

                .login-input-group label {
                    display: block;
                    margin-bottom: 7px;
                    color: #334155;
                    font-size: 12px;
                    font-weight: 700;
                }

                .login-input-wrapper {
                    min-height: 47px;
                    display: flex;
                    align-items: center;
                    gap: 11px;
                    padding: 0 13px;
                    border: 1px solid #dce3ec;
                    border-radius: 8px;
                    background: #ffffff;
                    color: #94a3b8;
                }

                .login-input-wrapper:focus-within {
                    border-color: #315b86;
                    box-shadow: 0 0 0 3px rgba(49, 91, 134, 0.1);
                }

                .login-input-wrapper input {
                    width: 100%;
                    min-width: 0;
                    height: 45px;
                    border: none;
                    outline: none;
                    background: transparent;
                    color: #172b46;
                    font-size: 12px;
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

                /* FORGOT PASSWORD */

                .login-forgot-wrapper {
                    display: flex;
                    justify-content: flex-end;
                    margin-top: 8px;
                }

                .login-forgot-link {
                    padding: 0;
                    border: none;
                    background: transparent;
                    color: #a47d2c;
                    font-size: 11px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .login-forgot-link:hover {
                    color: #17385f;
                    text-decoration: underline;
                }

                /* SIGN IN */

                .login-submit-btn {
                    width: 100%;
                    min-height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 11px;
                    margin-top: 13px;
                    border: none;
                    border-radius: 8px;
                    background: linear-gradient(110deg, #102b4e, #204a75);
                    color: white;
                    font-size: 13px;
                    font-weight: 750;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .login-submit-btn:hover:not(:disabled) {
                    background: linear-gradient(110deg, #17385f, #315b86);
                    transform: translateY(-2px);
                }

                .login-submit-btn:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                .login-spinner {
                    width: 16px;
                    height: 16px;
                    border: 2px solid rgba(255,255,255,0.35);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: login-spin 0.7s linear infinite;
                }

                @keyframes login-spin {
                    to { transform: rotate(360deg); }
                }

                /* REGISTER */

                .login-register-section {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    margin-top: 19px;
                    color: #8994a4;
                    font-size: 12px;
                }

                .login-register-section button {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    padding: 0;
                    border: none;
                    background: transparent;
                    color: #a47d2c;
                    font-size: 12px;
                    font-weight: 800;
                    cursor: pointer;
                }

                .login-register-section button:hover {
                    color: #17385f;
                    text-decoration: underline;
                }

                /* SECURITY */

                .login-security-note {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    margin-top: 18px;
                    color: #8994a4;
                    font-size: 10px;
                }

                .login-security-note svg {
                    color: #a78336;
                    flex-shrink: 0;
                }

                /* FOOTER */

                .login-footer {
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

                .login-dark .login-theme-toggle {
                    background: #1c2c42;
                    border-color: #3a4b61;
                    color: #f2cc70;
                }

                .login-dark .login-container {
                    background: #111e30;
                    border-color: #293c54;
                    box-shadow: 0 20px 55px rgba(0, 0, 0, 0.25);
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

                .login-dark .login-register-section {
                    color: #aab7c8;
                }

                .login-dark .login-security-note,
                .login-dark .login-footer {
                    color: #aab7c8;
                }

                .login-dark .login-forgot-link {
                    color: #e4c46b;
                }

                .login-dark .login-register-section button {
                    color: #e4c46b;
                }

                /* RESPONSIVE */

                @media (max-width: 900px) {

                    .login-navbar {
                        padding: 8px 4%;
                    }

                    .login-main {
                        padding: 15px 4%;
                    }

                    .login-container {
                        grid-template-columns: 1fr 0.95fr;
                    }

                    .login-branding {
                        padding: 25px;
                    }

                    .login-form-section {
                        padding: 20px 25px;
                    }

                }

                @media (max-width: 650px) {

                    .login-navbar {
                        min-height: 68px;
                        padding: 7px 15px;
                    }

                    .login-brand {
                        gap: 7px;
                    }

                    .login-brand img {
                        width: 42px;
                        height: 42px;
                    }

                    .login-brand strong {
                        font-size: 13px;
                    }

                    .login-brand span {
                        font-size: 7px;
                        letter-spacing: 1px;
                    }

                    .login-nav-actions {
                        gap: 7px;
                    }

                    .login-theme-toggle {
                        width: 34px;
                        height: 34px;
                    }

                    .login-home-btn {
                        width: 36px;
                        height: 36px;
                        justify-content: center;
                        padding: 0;
                    }

                    .login-home-btn span {
                        display: none;
                    }

                    .login-main {
                        padding: 12px;
                    }

                    .login-container {
                        grid-template-columns: 1fr;
                        max-width: 420px;
                        max-height: 100%;
                    }

                    .login-branding {
                        display: none;
                    }

                    .login-form-section {
                        padding: 25px 22px;
                    }

                    .login-form-icon {
                        width: 42px;
                        height: 42px;
                        margin-bottom: 12px;
                    }

                    .login-form-heading h2 {
                        font-size: 27px;
                    }

                    .login-form-heading p {
                        margin-bottom: 17px;
                    }

                    .login-input-group {
                        margin-bottom: 13px;
                    }

                    .login-register-section {
                        margin-top: 15px;
                    }

                }

                /* SHORT SCREENS */

                @media (max-height: 650px) and (min-width: 651px) {

                    .login-navbar {
                        min-height: 60px;
                    }

                    .login-main {
                        padding-top: 8px;
                        padding-bottom: 8px;
                    }

                    .login-container {
                        max-height: 100%;
                    }

                    .login-branding {
                        padding: 15px 30px;
                    }

                    .login-branding h1 {
                        margin: 12px 0 8px;
                        font-size: 28px;
                    }

                    .login-branding-logo img {
                        height: 125px;
                    }

                    .login-form-section {
                        padding: 12px 25px;
                    }

                    .login-form-icon {
                        display: none;
                    }

                    .login-form-heading h2 {
                        font-size: 25px;
                    }

                    .login-form-heading p {
                        margin-bottom: 12px;
                    }

                    .login-input-group {
                        margin-bottom: 10px;
                    }

                    .login-register-section {
                        margin-top: 10px;
                    }

                    .login-security-note {
                        margin-top: 10px;
                    }

                    .login-footer {
                        min-height: 30px;
                    }

                }

            `}</style>

        </div>
    );
}

export default Login;
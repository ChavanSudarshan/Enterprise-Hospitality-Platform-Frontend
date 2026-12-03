
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    ArrowRight,
    ShieldCheck
} from "lucide-react";

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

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

            localStorage.setItem("token", data.token);
            localStorage.setItem("role", data.role);
            localStorage.setItem("name", data.name);
            localStorage.setItem("email", data.email);

            console.log("Login successful:", data);

            if (data.role === "ADMIN") {
                navigate("/admin");
            } else if (data.role === "STAFF") {
                navigate("/staff");
            } else if (data.role === "CUSTOMER") {
                navigate("/customer");
            } else {
                localStorage.clear();
                setError("Invalid user role");
            }

        } catch (error) {

            console.error("Login error:", error);
            setError(error.message);

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="login-page">

            <div className="login-container">

                {/* LEFT BRANDING SECTION */}

                <div className="login-brand-section">

                    <div className="login-brand-content">

                        <div className="login-logo-wrapper">
                            <img
                                src="/hotel-logo.png"
                                alt="Enterprise Hospitality Platform Logo"
                                className="login-logo"
                            />
                        </div>

                        <div className="login-brand-text">
                            <span className="login-eyebrow">
                                WELCOME TO
                            </span>

                            <h1>
                                Enterprise
                                <br />
                                Hospitality Platform
                            </h1>

                            <div className="login-gold-line"></div>

                            <p>
                                Experience smarter hotel management
                                with a unified platform designed for
                                seamless hospitality operations.
                            </p>
                        </div>

                        <div className="login-brand-footer">
                            <ShieldCheck size={17} />
                            <span>Secure Hotel Management System</span>
                        </div>

                    </div>

                </div>

                {/* RIGHT LOGIN SECTION */}

                <div className="login-form-section">

                    <div className="login-form-wrapper">

                        <div className="login-mobile-logo">
                            <img
                                src="/hotel-logo.png"
                                alt="Hotel Logo"
                            />
                        </div>

                        <div className="login-heading">

                            <span className="login-subtitle">
                                ACCOUNT ACCESS
                            </span>

                            <h2>Welcome Back</h2>

                            <p>
                                Sign in to access your dashboard.
                            </p>

                        </div>

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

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
                                    <Lock size={19} />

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
                                className="login-submit-button"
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

                        <div className="login-security-note">
                            <ShieldCheck size={16} />
                            <span>Your account is protected with secure authentication.</span>
                        </div>

                        <div className="login-copyright">
                            © {new Date().getFullYear()} Enterprise Hospitality Platform
                        </div>

                    </div>

                </div>

            </div>

            {/* LOGIN PAGE STYLES */}

            <style>{`

                .login-page {
                    min-height: 100vh;
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 35px;
                    background: #eef2f8;
                    font-family: 'Inter', sans-serif;
                }

                .login-container {
                    width: 100%;
                    max-width: 1200px;
                    min-height: 680px;
                    display: grid;
                    grid-template-columns: 1.05fr 0.95fr;
                    background: #ffffff;
                    border-radius: 24px;
                    overflow: hidden;
                    box-shadow: 0 25px 70px rgba(15, 23, 42, 0.13);
                }

                /* BRANDING */

                .login-brand-section {
                    position: relative;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 45px;
                    background:
                        radial-gradient(circle at 20% 15%, rgba(212, 175, 55, 0.14), transparent 35%),
                        linear-gradient(145deg, #071a35, #102d52 65%, #071a35);
                    color: white;
                }

                .login-brand-content {
                    width: 100%;
                    max-width: 450px;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                }

                .login-logo-wrapper {
                    width: 100%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin-bottom: 28px;
                }

                .login-logo {
                    width: 100%;
                    max-width: 390px;
                    height: 270px;
                    object-fit: contain;
                    filter: drop-shadow(0 12px 25px rgba(0, 0, 0, 0.25));
                }

                .login-brand-text {
                    width: 100%;
                }

                .login-eyebrow {
                    color: #e4c46b;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 4px;
                }

                .login-brand-text h1 {
                    margin-top: 15px;
                    margin-bottom: 18px;
                    color: #ffffff;
                    font-size: clamp(28px, 3vw, 39px);
                    font-weight: 750;
                    line-height: 1.2;
                }

                .login-gold-line {
                    width: 65px;
                    height: 3px;
                    background: #d9b65d;
                    margin-bottom: 20px;
                    border-radius: 10px;
                }

                .login-brand-text p {
                    color: rgba(255, 255, 255, 0.75);
                    font-size: 14px;
                    line-height: 1.9;
                    max-width: 390px;
                }

                .login-brand-footer {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    margin-top: 38px;
                    color: #e4c46b;
                    font-size: 12px;
                    font-weight: 600;
                    letter-spacing: 0.4px;
                }

                /* LOGIN FORM */

                .login-form-section {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 55px;
                    background: #ffffff;
                }

                .login-form-wrapper {
                    width: 100%;
                    max-width: 390px;
                }

                .login-mobile-logo {
                    display: none;
                }

                .login-heading {
                    margin-bottom: 35px;
                }

                .login-subtitle {
                    color: #b18a32;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 2.5px;
                }

                .login-heading h2 {
                    margin-top: 12px;
                    margin-bottom: 9px;
                    color: #10233f;
                    font-size: 34px;
                    font-weight: 750;
                }

                .login-heading p {
                    margin: 0;
                    color: #718096;
                    font-size: 14px;
                }

                .login-error {
                    padding: 13px 15px;
                    margin-bottom: 22px;
                    border-radius: 9px;
                    background: #fff0f0;
                    color: #c53030;
                    font-size: 13px;
                    border: 1px solid #fed7d7;
                }

                .login-input-group {
                    margin-bottom: 23px;
                }

                .login-input-group label {
                    display: block;
                    margin-bottom: 9px;
                    color: #26364d;
                    font-size: 13px;
                    font-weight: 650;
                }

                .login-input-wrapper {
                    height: 54px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 0 15px;
                    border: 1px solid #dce3ed;
                    border-radius: 10px;
                    background: #f9fafc;
                    color: #8290a5;
                    transition: all 0.2s ease;
                }

                .login-input-wrapper:focus-within {
                    border-color: #244b78;
                    background: #ffffff;
                    box-shadow: 0 0 0 3px rgba(36, 75, 120, 0.09);
                }

                .login-input-wrapper input {
                    width: 100%;
                    height: 100%;
                    border: none;
                    outline: none;
                    background: transparent;
                    color: #172b46;
                    font-size: 14px;
                }

                .login-input-wrapper input::placeholder {
                    color: #a1acba;
                }

                .login-password-toggle {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: none;
                    background: transparent;
                    color: #8290a5;
                    cursor: pointer;
                    padding: 3px;
                }

                .login-password-toggle:hover {
                    color: #17385f;
                }

                .login-submit-button {
                    width: 100%;
                    height: 55px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                    margin-top: 32px;
                    border: none;
                    border-radius: 10px;
                    background: linear-gradient(110deg, #102b4e, #1d4775);
                    color: #ffffff;
                    font-size: 15px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .login-submit-button:hover:not(:disabled) {
                    background: linear-gradient(110deg, #173b66, #285b91);
                    box-shadow: 0 9px 20px rgba(16, 43, 78, 0.2);
                    transform: translateY(-2px);
                }

                .login-submit-button:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                .login-spinner {
                    width: 17px;
                    height: 17px;
                    border: 2px solid rgba(255,255,255,0.35);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: login-spin 0.7s linear infinite;
                }

                @keyframes login-spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                .login-security-note {
                    display: flex;
                    align-items: flex-start;
                    justify-content: center;
                    gap: 8px;
                    margin-top: 28px;
                    color: #8290a5;
                    font-size: 11px;
                    line-height: 1.6;
                    text-align: center;
                }

                .login-security-note svg {
                    flex-shrink: 0;
                    color: #b18a32;
                }

                .login-copyright {
                    margin-top: 45px;
                    color: #a0aaba;
                    font-size: 11px;
                    text-align: center;
                }

                /* RESPONSIVE */

                @media (max-width: 900px) {

                    .login-page {
                        padding: 20px;
                    }

                    .login-container {
                        grid-template-columns: 0.9fr 1.1fr;
                    }

                    .login-brand-section {
                        padding: 30px;
                    }

                    .login-logo {
                        max-width: 300px;
                        height: 220px;
                    }

                    .login-form-section {
                        padding: 35px;
                    }

                }

                @media (max-width: 650px) {

                    .login-page {
                        min-height: 100vh;
                        padding: 15px;
                        align-items: flex-start;
                    }

                    .login-container {
                        max-width: 450px;
                        min-height: auto;
                        grid-template-columns: 1fr;
                        border-radius: 18px;
                    }

                    .login-brand-section {
                        display: none;
                    }

                    .login-form-section {
                        padding: 30px 24px;
                    }

                    .login-mobile-logo {
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        margin-bottom: 22px;
                    }

                    .login-mobile-logo img {
                        width: 100%;
                        max-width: 270px;
                        height: 190px;
                        object-fit: contain;
                    }

                    .login-heading {
                        margin-bottom: 28px;
                    }

                    .login-heading h2 {
                        font-size: 29px;
                    }

                    .login-copyright {
                        margin-top: 30px;
                    }

                }

            `}</style>

        </div>
    );
}

export default Login;
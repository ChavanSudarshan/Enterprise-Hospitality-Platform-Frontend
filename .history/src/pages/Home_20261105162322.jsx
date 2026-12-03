
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

import {
    ArrowRight,
    BedDouble,
    CalendarCheck,
    Users,
    Utensils,
    Receipt,
    BarChart3,
    ShieldCheck,
    Sun,
    Moon
} from "lucide-react";

function Home() {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const isDark = theme === "dark";

    const features = [
        {
            icon: BedDouble,
            title: "Room Management",
            description: "Manage room availability, room categories and reservations efficiently."
        },
        {
            icon: CalendarCheck,
            title: "Booking Management",
            description: "Simplify guest reservations, check-ins and check-outs."
        },
        {
            icon: Users,
            title: "Customer & Staff Management",
            description: "Organize customer records and manage staff access from one place."
        },
        {
            icon: Utensils,
            title: "Food Order Management",
            description: "Manage food items, customer orders and restaurant operations."
        },
        {
            icon: Receipt,
            title: "Billing Management",
            description: "Generate bills and maintain accurate payment records."
        },
        {
            icon: BarChart3,
            title: "Dashboard & Reports",
            description: "Get a clear overview of hotel operations and business performance."
        }
    ];

    return (
        <div className={`home-page ${isDark ? "home-dark" : ""}`}>

            {/* NAVBAR */}

            <nav className="home-navbar">

                <div
                    className="home-brand"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                >
                    <img src="/hotel-logo.png" alt="Hotel Logo" />

                    <div>
                        <strong>Enterprise</strong>
                        <span>HOSPITALITY PLATFORM</span>
                    </div>
                </div>

                <div className="home-nav-links">
                    <a href="#home">Home</a>
                    <a href="#about">About</a>
                    <a href="#features">Features</a>
                </div>

                <div className="home-nav-actions">

                    <button
                        type="button"
                        className="home-theme-toggle"
                        onClick={toggleTheme}
                        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                    >
                        {isDark ? <Sun size={19} /> : <Moon size={19} />}
                    </button>

                    <button
                        className="home-login-btn"
                        onClick={() => navigate("/login")}
                    >
                        Login
                    </button>

                    <button
                        className="home-signup-btn"
                        onClick={() => navigate("/register")}
                    >
                        Sign Up <ArrowRight size={16} />
                    </button>

                </div>

            </nav>

            {/* HERO SECTION */}

            <section className="home-hero" id="home">

                <div className="home-hero-content">

                    <span className="home-badge">
                        <ShieldCheck size={15} />
                        SMART HOTEL MANAGEMENT SOLUTION
                    </span>

                    <h1>
                        Simplifying Hotel Operations.
                        <span> Elevating Guest Experiences.</span>
                    </h1>

                    <p>
                        Manage your entire hospitality business from one
                        unified platform. Handle rooms, bookings, customers,
                        staff, food orders and billing with ease.
                    </p>

                    <div className="home-hero-actions">

                        <button
                            className="home-primary-btn"
                            onClick={() => navigate("/login")}
                        >
                            Get Started <ArrowRight size={19} />
                        </button>

                        <a href="#features" className="home-secondary-btn">
                            Explore Features
                        </a>

                    </div>

                    <div className="home-hero-note">
                        <ShieldCheck size={17} />
                        <span>One platform. Complete hotel management.</span>
                    </div>

                </div>

                {/* HERO LOGO AND FLOATING CARDS */}

                <div className="home-hero-visual">

                    <div className="home-logo-card">

                        <img
                            src="/hotel-logo.png"
                            alt="Enterprise Hospitality Platform"
                        />

                        <div className="home-logo-caption">
                            <span>ENTERPRISE HOSPITALITY PLATFORM</span>
                            <p>Smarter Hospitality. Seamless Operations.</p>
                        </div>

                    </div>

                    <div className="home-floating-card home-floating-top">
                        <CalendarCheck size={20} />

                        <div>
                            <strong>Bookings</strong>
                            <span>Organized & Simplified</span>
                        </div>
                    </div>

                    <div className="home-floating-card home-floating-bottom">
                        <ShieldCheck size={20} />

                        <div>
                            <strong>Centralized Platform</strong>
                            <span>Everything in one place</span>
                        </div>
                    </div>

                </div>

            </section>

            {/* ABOUT SECTION */}

            <section className="home-about" id="about">

                <div className="home-section-heading">
                    <span>ABOUT THE PLATFORM</span>

                    <h2>Everything Your Hotel Needs, In One Place</h2>

                    <p>
                        A centralized hotel management solution designed
                        to simplify daily operations and improve efficiency.
                    </p>
                </div>

                <div className="home-about-content">

                    <div className="home-about-logo">
                        <img src="/hotel-logo.png" alt="Hotel Platform Logo" />
                    </div>

                    <div className="home-about-text">

                        <h3>Manage Smarter. Operate Better.</h3>

                        <p>
                            Enterprise Hospitality Platform brings essential
                            hotel operations together in a single digital
                            environment. From room reservations to billing,
                            every important activity can be managed through
                            dedicated dashboards.
                        </p>

                        <p>
                            With separate access for administrators, staff
                            and customers, the platform provides an organized
                            experience for everyone.
                        </p>

                        <button
                            className="home-text-link"
                            onClick={() => navigate("/login")}
                        >
                            Access Your Dashboard <ArrowRight size={17} />
                        </button>

                    </div>

                </div>

            </section>

            {/* FEATURES SECTION */}

            <section className="home-features" id="features">

                <div className="home-section-heading">
                    <span>PLATFORM FEATURES</span>

                    <h2>Powerful Features. Simple Management.</h2>

                    <p>
                        Manage key hotel operations through one
                        easy-to-use platform.
                    </p>
                </div>

                <div className="home-feature-grid">

                    {features.map((feature, index) => {
                        const Icon = feature.icon;

                        return (
                            <div className="home-feature-card" key={index}>

                                <div className="home-feature-icon">
                                    <Icon size={25} />
                                </div>

                                <h3>{feature.title}</h3>

                                <p>{feature.description}</p>

                            </div>
                        );
                    })}

                </div>

            </section>

            {/* CTA SECTION */}

            <section className="home-cta">

                <div>
                    <span>GET STARTED TODAY</span>

                    <h2>Bring Your Hotel Operations Together.</h2>

                    <p>
                        Access your dedicated dashboard and manage
                        your hospitality operations with confidence.
                    </p>
                </div>

                <button onClick={() => navigate("/login")}>
                    Login to Platform <ArrowRight size={19} />
                </button>

            </section>

            {/* FOOTER */}

            <footer className="home-footer">

                <div className="home-footer-brand">

                    <img src="/hotel-logo.png" alt="Hotel Logo" />

                    <div>
                        <strong>Enterprise Hospitality Platform</strong>
                        <span>Smarter Hospitality. Seamless Operations.</span>
                    </div>

                </div>

                <div className="home-footer-links">
                    <a href="#home">Home</a>
                    <a href="#about">About</a>
                    <a href="#features">Features</a>

                    <button onClick={() => navigate("/login")}>
                        Login
                    </button>
                </div>

                <p>
                    © {new Date().getFullYear()} Enterprise Hospitality Platform.
                    All rights reserved.
                </p>

            </footer>

            {/* STYLES */}

            <style>{`

                /* GLOBAL */

                .home-page {
                    width: 100%;
                    min-height: 100vh;
                    overflow-x: hidden;
                    background: #ffffff;
                    color: #14243d;
                    font-family: 'Inter', sans-serif;
                    transition: background 0.25s ease, color 0.25s ease;
                }

                /* NAVBAR */

                .home-navbar {
                    position: sticky;
                    top: 0;
                    z-index: 1000;
                    min-height: 85px;
                    padding: 12px 7%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 25px;
                    background: #ffffff;
                    border-bottom: 1px solid #edf0f5;
                    box-shadow: 0 3px 15px rgba(15, 23, 42, 0.04);
                    transition: background 0.25s ease, border-color 0.25s ease;
                }

                .home-brand {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                }

                .home-brand img {
                    width: 65px;
                    height: 60px;
                    object-fit: contain;
                }

                .home-brand div,
                .home-footer-brand div {
                    display: flex;
                    flex-direction: column;
                    gap: 3px;
                }

                .home-brand strong {
                    color: #102b4e;
                    font-size: 18px;
                    font-weight: 800;
                }

                .home-brand span {
                    color: #a98539;
                    font-size: 9px;
                    font-weight: 750;
                    letter-spacing: 1.6px;
                }

                .home-nav-links,
                .home-nav-actions {
                    display: flex;
                    align-items: center;
                    gap: 32px;
                }

                .home-nav-links a,
                .home-footer-links a {
                    color: #526176;
                    font-size: 13px;
                    font-weight: 600;
                    text-decoration: none;
                    transition: color 0.2s;
                }

                .home-nav-links a:hover,
                .home-footer-links a:hover {
                    color: #b18a32;
                }

                .home-nav-actions {
                    gap: 12px;
                }

                .home-login-btn,
                .home-signup-btn {
                    padding: 11px 23px;
                    border-radius: 7px;
                    font-size: 13px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .home-login-btn {
                    color: #17385f;
                    border: 1px solid #dce3ec;
                    background: white;
                }

                .home-signup-btn {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    color: white;
                    border: 1px solid #17385f;
                    background: #17385f;
                }

                /* THEME BUTTON */

                .home-theme-toggle {
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                    border: 1px solid #dce3ec;
                    border-radius: 50%;
                    background: #f7f9fc;
                    color: #17385f;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .home-theme-toggle:hover {
                    background: #edf1f7;
                    transform: rotate(15deg);
                }

                /* HERO */

                .home-hero {
                    min-height: 610px;
                    padding: 75px 9%;
                    display: grid;
                    grid-template-columns: 1.1fr 0.9fr;
                    align-items: center;
                    gap: 45px;
                    background:
                        radial-gradient(circle at 80% 40%, rgba(207, 173, 99, 0.13), transparent 30%),
                        linear-gradient(120deg, #f7f9fc, #ffffff);
                }

                .home-hero-content {
                    max-width: 640px;
                }

                .home-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 9px 14px;
                    border-radius: 30px;
                    background: #f1ebdc;
                    color: #967126;
                    font-size: 10px;
                    font-weight: 800;
                    letter-spacing: 1.1px;
                }

                .home-hero h1 {
                    margin: 25px 0 20px;
                    color: #102744;
                    font-size: clamp(36px, 4.2vw, 57px);
                    line-height: 1.16;
                    font-weight: 800;
                    letter-spacing: -1.8px;
                }

                .home-hero h1 span {
                    color: #b18a32;
                }

                .home-hero-content > p {
                    max-width: 550px;
                    color: #69778b;
                    font-size: 15px;
                    line-height: 1.9;
                }

                .home-hero-actions {
                    display: flex;
                    align-items: center;
                    gap: 25px;
                    margin-top: 32px;
                    flex-wrap: wrap;
                }

                .home-primary-btn {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 15px 25px;
                    color: white;
                    background: #17385f;
                    border: none;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .home-primary-btn:hover {
                    background: #285582;
                    transform: translateY(-2px);
                }

                .home-secondary-btn {
                    color: #17385f;
                    font-size: 13px;
                    font-weight: 700;
                    text-decoration: none;
                }

                .home-hero-note {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    margin-top: 35px;
                    color: #8490a1;
                    font-size: 12px;
                }

                .home-hero-note svg {
                    color: #b18a32;
                }

                /* HERO LOGO AND FLOATING CARDS */

                .home-hero-visual {
                    min-height: 480px;
                    position: relative;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    isolation: isolate;
                }

                .home-logo-card {
                    position: relative;
                    z-index: 1;
                    width: 100%;
                    max-width: 440px;
                    min-height: 350px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 25px;
                    background: linear-gradient(145deg, #102b4e, #071a35);
                    border: 1px solid rgba(211, 179, 104, 0.55);
                    border-radius: 22px;
                    box-shadow: 0 30px 70px rgba(16, 43, 78, 0.22);
                }

                .home-logo-card img {
                    width: 100%;
                    height: 270px;
                    object-fit: contain;
                }

                .home-logo-caption {
                    text-align: center;
                }

                .home-logo-caption span {
                    color: #e4c46b;
                    font-size: 11px;
                    font-weight: 800;
                    letter-spacing: 2px;
                }

                .home-logo-caption p {
                    margin: 8px 0 0;
                    color: rgba(255,255,255,0.72);
                    font-size: 12px;
                }

                .home-floating-card {
                    position: absolute;
                    z-index: 2;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 15px 18px;
                    border-radius: 12px;
                    background: white;
                    box-shadow: 0 12px 35px rgba(15, 23, 42, 0.12);
                    transition: background 0.25s ease;
                }

                .home-floating-card svg {
                    color: #b18a32;
                    flex-shrink: 0;
                }

                .home-floating-card div {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }

                .home-floating-card strong {
                    color: #17385f;
                    font-size: 12px;
                }

                .home-floating-card span {
                    color: #8994a4;
                    font-size: 10px;
                }

                .home-floating-top {
                    top: 0;
                    right: -25px;
                }

                .home-floating-bottom {
                    bottom: 0;
                    left: -25px;
                }

                /* COMMON SECTIONS */

                .home-about,
                .home-features {
                    padding: 90px 9%;
                }

                .home-section-heading {
                    max-width: 650px;
                    margin: 0 auto 55px;
                    text-align: center;
                }

                .home-section-heading > span,
                .home-cta > div > span {
                    color: #b18a32;
                    font-size: 11px;
                    font-weight: 800;
                    letter-spacing: 2px;
                }

                .home-section-heading h2 {
                    margin: 15px 0;
                    color: #102744;
                    font-size: clamp(27px, 3vw, 37px);
                    font-weight: 800;
                    line-height: 1.3;
                }

                .home-section-heading p {
                    color: #788598;
                    font-size: 14px;
                    line-height: 1.8;
                }

                /* ABOUT */

                .home-about {
                    background: #ffffff;
                }

                .home-about-content {
                    max-width: 1000px;
                    margin: auto;
                    display: grid;
                    grid-template-columns: 0.9fr 1.1fr;
                    align-items: center;
                    gap: 65px;
                }

                .home-about-logo {
                    min-height: 280px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 25px;
                    background: #f7f8fa;
                    border: 1px solid #edf0f5;
                    border-radius: 18px;
                }

                .home-about-logo img {
                    width: 100%;
                    max-width: 300px;
                    height: 240px;
                    object-fit: contain;
                }

                .home-about-text h3 {
                    margin-bottom: 20px;
                    color: #17385f;
                    font-size: 25px;
                    font-weight: 800;
                }

                .home-about-text p {
                    color: #718096;
                    font-size: 13px;
                    line-height: 1.9;
                }

                .home-text-link {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    margin-top: 22px;
                    padding: 0;
                    color: #a47d2c;
                    border: none;
                    background: transparent;
                    font-size: 13px;
                    font-weight: 750;
                    cursor: pointer;
                }

                /* FEATURES */

                .home-features {
                    background: #f7f9fc;
                }

                .home-feature-grid {
                    max-width: 1100px;
                    margin: auto;
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 22px;
                }

                .home-feature-card {
                    padding: 30px 25px;
                    background: white;
                    border: 1px solid #edf0f5;
                    border-radius: 13px;
                    transition: all 0.25s ease;
                }

                .home-feature-card:hover {
                    transform: translateY(-5px);
                    border-color: #d7bd7b;
                    box-shadow: 0 15px 35px rgba(15, 23, 42, 0.07);
                }

                .home-feature-icon {
                    width: 52px;
                    height: 52px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 22px;
                    color: #a78336;
                    background: #f4eedf;
                    border-radius: 12px;
                }

                .home-feature-card h3 {
                    margin-bottom: 12px;
                    color: #17385f;
                    font-size: 16px;
                    font-weight: 750;
                }

                .home-feature-card p {
                    margin: 0;
                    color: #788598;
                    font-size: 12px;
                    line-height: 1.8;
                }

                /* CTA */

                .home-cta {
                    margin: 70px 9%;
                    padding: 45px 50px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 30px;
                    border-radius: 17px;
                    background: linear-gradient(115deg, #102b4e, #173e69);
                    color: white;
                }

                .home-cta h2 {
                    margin: 12px 0;
                    color: white;
                    font-size: 27px;
                    font-weight: 800;
                }

                .home-cta p {
                    margin: 0;
                    color: rgba(255,255,255,0.72);
                    font-size: 13px;
                    line-height: 1.8;
                }

                .home-cta button {
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 15px 22px;
                    color: #17385f;
                    background: #e4c46b;
                    border: none;
                    border-radius: 8px;
                    font-size: 13px;
                    font-weight: 800;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .home-cta button:hover {
                    color: white;
                    background: #285582;
                    transform: translateY(-2px);
                }

                /* FOOTER */

                .home-footer {
                    padding: 40px 9% 25px;
                    background: #091b32;
                    color: white;
                }

                .home-footer-brand {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }

                .home-footer-brand img {
                    width: 65px;
                    height: 60px;
                    object-fit: contain;
                }

                .home-footer-brand strong {
                    color: white;
                    font-size: 14px;
                }

                .home-footer-brand span {
                    color: #d1b36a;
                    font-size: 11px;
                }

                .home-footer-links {
                    display: flex;
                    gap: 25px;
                    flex-wrap: wrap;
                    margin: 30px 0;
                }

                .home-footer-links a,
                .home-footer-links button {
                    padding: 0;
                    border: none;
                    background: transparent;
                    color: #b6c1d0;
                    font-size: 12px;
                    font-weight: 600;
                    text-decoration: none;
                    cursor: pointer;
                }

                .home-footer > p {
                    margin: 0;
                    padding-top: 20px;
                    border-top: 1px solid rgba(255,255,255,0.12);
                    color: #8290a4;
                    font-size: 11px;
                }

                /* DARK THEME */

                .home-dark {
                    background: #0b1423;
                    color: #e5eaf2;
                }

                .home-dark .home-navbar {
                    background: #111e30;
                    border-color: #26364b;
                    box-shadow: 0 3px 15px rgba(0, 0, 0, 0.2);
                }

                .home-dark .home-brand strong {
                    color: #f1f5f9;
                }

                .home-dark .home-nav-links a {
                    color: #b6c3d3;
                }

                .home-dark .home-nav-links a:hover {
                    color: #e4c46b;
                }

                .home-dark .home-login-btn {
                    background: #17263a;
                    border-color: #34445a;
                    color: #e5eaf2;
                }

                .home-dark .home-login-btn:hover {
                    background: #243750;
                }

                .home-dark .home-theme-toggle {
                    background: #1c2c42;
                    border-color: #3a4b61;
                    color: #f2cc70;
                }

                .home-dark .home-theme-toggle:hover {
                    background: #293d57;
                }

                .home-dark .home-hero {
                    background:
                        radial-gradient(circle at 80% 40%, rgba(207, 173, 99, 0.08), transparent 30%),
                        linear-gradient(120deg, #0b1423, #13243a);
                }

                .home-dark .home-hero h1 {
                    color: #f1f5f9;
                }

                .home-dark .home-hero-content > p {
                    color: #aab7c8;
                }

                .home-dark .home-secondary-btn {
                    color: #e4c46b;
                }

                .home-dark .home-hero-note {
                    color: #aab7c8;
                }

                .home-dark .home-about {
                    background: #0b1423;
                }

                .home-dark .home-section-heading h2 {
                    color: #f1f5f9;
                }

                .home-dark .home-section-heading p {
                    color: #aab7c8;
                }

                .home-dark .home-about-logo {
                    background: #17263a;
                    border-color: #293c54;
                }

                .home-dark .home-about-text h3 {
                    color: #f1f5f9;
                }

                .home-dark .home-about-text p {
                    color: #aab7c8;
                }

                .home-dark .home-features {
                    background: #111e30;
                }

                .home-dark .home-feature-card {
                    background: #17263a;
                    border-color: #293c54;
                }

                .home-dark .home-feature-card:hover {
                    border-color: #a78336;
                }

                .home-dark .home-feature-card h3 {
                    color: #f1f5f9;
                }

                .home-dark .home-feature-card p {
                    color: #aab7c8;
                }

                .home-dark .home-floating-card {
                    background: #1a2b41;
                    border: 1px solid #34445a;
                }

                .home-dark .home-floating-card strong {
                    color: #f1f5f9;
                }

                .home-dark .home-floating-card span {
                    color: #aab7c8;
                }

                .home-dark .home-cta {
                    border: 1px solid #34445a;
                }

                .home-dark .home-footer {
                    background: #060d18;
                }

                /* SMOOTH TRANSITIONS */

                .home-page,
                .home-navbar,
                .home-hero,
                .home-about,
                .home-features,
                .home-feature-card,
                .home-about-logo,
                .home-floating-card,
                .home-login-btn,
                .home-theme-toggle {
                    transition:
                        background-color 0.25s ease,
                        color 0.25s ease,
                        border-color 0.25s ease;
                }

                /* RESPONSIVE */

                @media (max-width: 900px) {

                    .home-navbar {
                        padding: 12px 4%;
                    }

                    .home-nav-links {
                        gap: 17px;
                    }

                    .home-hero {
                        padding: 60px 6%;
                        gap: 20px;
                    }

                    .home-hero-visual {
                        min-height: 480px;
                    }

                    .home-floating-top {
                        right: -5px;
                    }

                    .home-floating-bottom {
                        left: -5px;
                    }

                    .home-feature-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }

                }

                @media (max-width: 650px) {

                    .home-navbar {
                        min-height: 75px;
                        flex-wrap: wrap;
                        padding: 10px 18px;
                    }

                    .home-brand img {
                        width: 48px;
                        height: 48px;
                    }

                    .home-brand strong {
                        font-size: 15px;
                    }

                    .home-brand span {
                        font-size: 8px;
                    }

                    .home-nav-links {
                        display: none;
                    }

                    .home-nav-actions {
                        gap: 7px;
                    }

                    .home-theme-toggle {
                        width: 35px;
                        height: 35px;
                    }

                    .home-login-btn,
                    .home-signup-btn {
                        padding: 9px 12px;
                        font-size: 11px;
                    }

                    .home-hero {
                        grid-template-columns: 1fr;
                        padding: 55px 23px 65px;
                    }

                    .home-hero h1 {
                        font-size: 38px;
                        letter-spacing: -1px;
                    }

                    .home-hero-content > p {
                        font-size: 13px;
                    }

                    .home-hero-visual {
                        min-height: 390px;
                        margin-top: 15px;
                    }

                    .home-logo-card {
                        max-width: 340px;
                        min-height: 290px;
                    }

                    .home-logo-card img {
                        height: 205px;
                    }

                    .home-floating-card {
                        padding: 12px 14px;
                    }

                    .home-floating-top {
                        top: -5px;
                        right: 0;
                    }

                    .home-floating-bottom {
                        bottom: -5px;
                        left: 0;
                    }

                    .home-about,
                    .home-features {
                        padding: 65px 22px;
                    }

                    .home-about-content {
                        grid-template-columns: 1fr;
                        gap: 30px;
                    }

                    .home-about-logo {
                        min-height: 220px;
                    }

                    .home-about-logo img {
                        height: 190px;
                    }

                    .home-feature-grid {
                        grid-template-columns: 1fr;
                        gap: 15px;
                    }

                    .home-cta {
                        margin: 45px 18px;
                        padding: 30px 23px;
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .home-cta h2 {
                        font-size: 23px;
                    }

                    .home-footer {
                        padding: 35px 22px 22px;
                    }

                    .home-footer-links {
                        gap: 17px;
                    }

                }

            `}</style>

        </div>
    );
}

export default Home;
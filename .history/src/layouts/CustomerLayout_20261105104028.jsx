
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    Sun,
    Moon,
    LayoutDashboard,
    BedDouble,
    CalendarDays,
    CreditCard,
    LogOut,
    Menu,
    UserRound
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";

function CustomerLayout({ children }) {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const { theme, toggleTheme } = useTheme();

    const location = useLocation();

    const name = localStorage.getItem("name") || "Customer";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("name");
        localStorage.removeItem("email");

        window.location.href = "/login";
    };

    const navigationItems = [
        {
            title: "Dashboard",
            path: "/customer",
            icon: LayoutDashboard
        },
        {
            title: "Available Rooms",
            path: "/customer/rooms",
            icon: BedDouble
        },
        {
            title: "My Bookings",
            path: "/customer/bookings",
            icon: CalendarDays
        },
        {
            title: "Payments",
            path: "/customer/payments",
            icon: CreditCard
        }
    ];

    return (

        <div className="d-flex min-vh-100">

            {/* Mobile Menu Button */}
            <button
                className="mobile-menu-button"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle navigation"
            >
                <Menu size={21} />
            </button>

            {/* Sidebar */}
            <aside
                className={`admin-sidebar p-3 ${
                    sidebarOpen ? "mobile-sidebar-open" : ""
                }`}
            >

                <div className="d-flex align-items-center gap-2 mb-5 mt-2">
                    <div
                        className="rounded-3 d-flex align-items-center justify-content-center"
                        style={{
                            width: "40px",
                            height: "40px",
                            background: "var(--primary)"
                        }}
                    >
                        <BedDouble size={23} color="#FFFFFF" />
                    </div>

                    <div>
                        <h5 className="text-white mb-0">
                            Hotel Management
                        </h5>
                        <small style={{ color: "#94A3B8" }}>
                            Customer Portal
                        </small>
                    </div>
                </div>

                <small
                    className="text-uppercase fw-semibold d-block mb-3"
                    style={{
                        color: "#94A3B8",
                        letterSpacing: "1px"
                    }}
                >
                    Main Menu
                </small>

                <nav>
                    <ul className="nav flex-column">

                        {navigationItems.map((item) => {

                            const Icon = item.icon;

                            const isActive =
                                location.pathname === item.path;

                            return (
                                <li
                                    className="nav-item mb-2"
                                    key={item.path}
                                >
                                    <Link
                                        to={item.path}
                                        className={`nav-link d-flex align-items-center gap-3 ${
                                            isActive ? "active" : ""
                                        }`}
                                        onClick={() =>
                                            setSidebarOpen(false)
                                        }
                                    >
                                        <Icon size={19} />
                                        {item.title}
                                    </Link>
                                </li>
                            );
                        })}

                    </ul>
                </nav>

                <div className="mt-auto pt-4">

                    <hr style={{ borderColor: "#475569" }} />

                    <button
                        className="btn btn-outline-light w-100 d-flex align-items-center justify-content-center gap-2"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="admin-main flex-grow-1">

                {/* Header */}
                <header className="border-bottom px-4 py-3 d-flex justify-content-between align-items-center">

                    <div>
                        <h5 className="mb-0">
                            Customer Portal
                        </h5>

                        <small className="text-muted">
                            Welcome to your hotel account
                        </small>
                    </div>

                    <div className="d-flex align-items-center gap-3">

                        {/* Theme Toggle */}
                        <button
                            type="button"
                            className="btn btn-outline-secondary d-flex align-items-center justify-content-center"
                            onClick={toggleTheme}
                            title="Toggle theme"
                            aria-label="Toggle theme"
                        >
                            {theme === "light" ? (
                                <Moon size={19} />
                            ) : (
                                <Sun size={19} />
                            )}
                        </button>

                        {/* Customer Information */}
                        <div className="d-flex align-items-center gap-2">

                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center"
                                style={{
                                    width: "38px",
                                    height: "38px",
                                    background: "var(--primary-light)",
                                    color: "var(--primary)"
                                }}
                            >
                                <UserRound size={20} />
                            </div>

                            <div>
                                <strong>{name}</strong>

                                <br />

                                <small className="text-muted">
                                    Customer
                                </small>
                            </div>

                        </div>

                    </div>

                </header>

                {/* Page Content */}
                <div className="p-4">
                    {children}
                </div>

            </main>

        </div>
    );
}

export default CustomerLayout;
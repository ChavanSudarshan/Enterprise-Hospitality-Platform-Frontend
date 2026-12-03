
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

    const isActive = (path) => {
        if (path === "/customer") {
            return location.pathname === "/customer";
        }

        return location.pathname.startsWith(path);
    };

    return (
        <div className="d-flex min-vh-100">

            {/* Mobile Menu Button */}
            <button
                type="button"
                className="mobile-menu-button"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle navigation"
            >
                <Menu size={21} />
            </button>

            {/* Sidebar */}
            <aside
                className={`admin-sidebar p-3 d-flex flex-column ${
                    sidebarOpen ? "mobile-sidebar-open" : ""
                }`}
                style={{ width: "250px" }}
            >

                {/* Hotel Logo */}
                <div className="d-flex justify-content-center align-items-center mb-4 px-2">
                    <img
                        src="/hotel-logo.png"
                        alt="Enterprise Hospitality Platform"
                        style={{
                            width: "100%",
                            maxWidth: "200px",
                            height: "125px",
                            objectFit: "contain"
                        }}
                    />
                </div>

                <small className="text-muted fw-semibold px-3 mb-2">
                    CUSTOMER MENU
                </small>

                {/* Navigation */}
                <nav className="d-flex flex-column gap-1">

                    {navigationItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path);

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setSidebarOpen(false)}
                                className="d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none"
                                style={{
                                    color: active
                                        ? "var(--primary)"
                                        : "var(--text-secondary)",
                                    background: active
                                        ? "var(--primary-light)"
                                        : "transparent",
                                    fontWeight: active ? "600" : "500"
                                }}
                            >
                                <Icon size={19} />
                                <span>{item.title}</span>
                            </Link>
                        );
                    })}

                </nav>

                {/* Logout */}
                <div className="mt-auto pt-4">

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>

                    <div className="text-center mt-3">
                        <small className="text-muted">
                            StayEase Customer Portal
                        </small>
                    </div>

                </div>

            </aside>

            {/* Main Content */}
            <main className="admin-main flex-grow-1">

                {/* Header */}
                <header className="border-bottom px-4 py-3 d-flex justify-content-between align-items-center">

                    <div>
                        <h5 className="mb-0">Customer Portal</h5>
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
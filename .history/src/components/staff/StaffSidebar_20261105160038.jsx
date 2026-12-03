
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    CalendarDays,
    ClipboardList,
    Receipt,
    LogOut
} from "lucide-react";

import ConfirmDialog from "../common/ConfirmDialog";

function StaffSidebar({ sidebarOpen, setSidebarOpen }) {

    const location = useLocation();

    const [showLogoutDialog, setShowLogoutDialog] = useState(false);

    const navigationItems = [
        {
            name: "Dashboard",
            path: "/staff",
            icon: LayoutDashboard
        },
        {
            name: "Bookings",
            path: "/staff/bookings",
            icon: CalendarDays
        },
        {
            name: "Food Orders",
            path: "/staff/food-orders",
            icon: ClipboardList
        },
        {
            name: "Billing",
            path: "/staff/billing",
            icon: Receipt
        }
    ];

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("name");
        localStorage.removeItem("email");

        window.location.href = "/login";
    };

    // ACTIVE NAVIGATION
    const isActive = (path) => {
        if (path === "/staff") {
            return location.pathname === "/staff";
        }

        return location.pathname.startsWith(path);
    };

    return (
        <>
            <aside
                className={`admin-sidebar p-3 d-flex flex-column ${
                    sidebarOpen ? "mobile-sidebar-open" : ""
                }`}
                style={{ width: "250px" }}
            >

                {/* LOGO */}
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
                    STAFF MENU
                </small>

                {/* NAVIGATION */}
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
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}

                </nav>

                {/* LOGOUT */}
                <div className="mt-auto pt-4">

                    <button
                        type="button"
                        onClick={() => setShowLogoutDialog(true)}
                        className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>

                    <div className="text-center mt-3">
                        <small className="text-muted">
                            StayEase Staff Panel
                        </small>
                    </div>

                </div>

            </aside>

            {/* LOGOUT CONFIRMATION */}
            <ConfirmDialog
                show={showLogoutDialog}
                title="Confirm Logout"
                message="Are you sure you want to logout from your staff account?"
                confirmText="Logout"
                cancelText="Cancel"
                variant="danger"
                onCancel={() => setShowLogoutDialog(false)}
                onConfirm={handleLogout}
            />
        </>
    );
}

export default StaffSidebar;
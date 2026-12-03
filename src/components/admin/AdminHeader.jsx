
import { Sun, Moon, ShieldCheck } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useLocation } from "react-router-dom";

function AdminHeader() {
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();

    const name = localStorage.getItem("name") || "Admin User";

    const pageDetails = {
        "/admin": {
            title: "Admin Dashboard",
            subtitle: "Manage your hotel operations"
        },
        "/admin/rooms": {
            title: "Room Management",
            subtitle: "Manage hotel rooms, availability and pricing"
        },
        "/admin/customers": {
            title: "Customer Management",
            subtitle: "Manage your registered hotel customers"
        },
        "/admin/food-items": {
            title: "Food Items",
            subtitle: "Manage your restaurant menu and food items"
        },
        "/admin/users": {
            title: "User Management",
            subtitle: "Manage staff accounts and user roles"
        },
        "/admin/bookings": {
            title: "Booking Management",
            subtitle: "Manage reservations, check-ins and check-outs"
        },
        "/admin/food-orders": {
            title: "Food Orders",
            subtitle: "Manage guest food orders"
        },
        "/admin/billing": {
            title: "Billing Management",
            subtitle: "Manage invoices, payments and outstanding balances"
        }
    };

    const currentPage = pageDetails[location.pathname] || {
        title: "Admin Panel",
        subtitle: "Manage your hotel operations"
    };

    return (
        <header className="border-bottom px-4 py-3 d-flex justify-content-between align-items-center">

            {/* Dynamic Page Title */}
            <div>
                <h5 className="mb-0 fw-bold">
                    {currentPage.title}
                </h5>

                <small className="text-muted">
                    {currentPage.subtitle}
                </small>
            </div>

            {/* Right Section */}
            <div className="d-flex align-items-center gap-3">

                {/* Theme Toggle */}
                <button
                    type="button"
                    className="btn btn-outline-secondary d-flex align-items-center justify-content-center"
                    onClick={toggleTheme}
                    title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                    aria-label="Toggle theme"
                >
                    {theme === "light" ? (
                        <Moon size={19} />
                    ) : (
                        <Sun size={19} />
                    )}
                </button>

                {/* Admin Information */}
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
                        <ShieldCheck size={20} />
                    </div>

                    <div>
                        <strong>{name}</strong>
                        <br />
                        <small className="text-muted">
                            Administrator
                        </small>
                    </div>

                </div>

            </div>

        </header>
    );
}

export default AdminHeader;
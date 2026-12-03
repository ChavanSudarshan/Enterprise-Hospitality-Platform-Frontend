
import { Sun, Moon, ShieldCheck } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

function AdminHeader() {

    const { theme, toggleTheme } = useTheme();

    const name = localStorage.getItem("name") || "Admin User";

    return (
        <header className="border-bottom px-4 py-3 d-flex justify-content-between align-items-center">

            {/* Page Title */}
            <div>
                <h5 className="mb-0">
                    Admin Dashboard
                </h5>
                <small className="text-muted">
                    Manage your hotel operations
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
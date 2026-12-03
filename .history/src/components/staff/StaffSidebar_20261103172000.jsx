import { Link } from "react-router-dom";

function StaffSidebar({ sidebarOpen, setSidebarOpen }) {

    const handleLogout = () => {
        localStorage.removeItem("token");
        window.location.href = "/login";
    };

    return (
        <aside
            className={`admin-sidebar bg-dark text-white p-3 ${
                sidebarOpen ? "mobile-sidebar-open" : ""
            }`}
            style={{ width: "250px" }}
        >

            <h4 className="mb-4">
                Hotel Management
            </h4>

            <nav>
                <ul className="nav flex-column">

                    {/* Dashboard */}
                    <li className="nav-item mb-2">
                        <Link
                            to="/staff"
                            className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}
                        >
                            Dashboard
                        </Link>
                    </li>

                    {/* Bookings */}
                    <li className="nav-item mb-2">
                        <Link
                            to="/staff/bookings"
                            className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}
                        >
                            Bookings
                        </Link>
                    </li>

                    {/* Food Orders */}
                    <li className="nav-item mb-2">
                        <Link
                            to="/staff/food-orders"
                            className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}
                        >
                            Food Orders
                        </Link>
                    </li>

                    {/* Billing */}
                    <li className="nav-item mb-2">
                        <Link
                            to="/staff/billing"
                            className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}
                        >
                            Billing
                        </Link>
                    </li>

                </ul>
            </nav>

            <hr />

            <button
                className="btn btn-outline-light w-100"
                onClick={handleLogout}
            >
                Logout
            </button>

        </aside>
    );
}

export default StaffSidebar;
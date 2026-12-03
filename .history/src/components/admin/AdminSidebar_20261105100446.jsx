
import { Link } from "react-router-dom";

function AdminSidebar({ sidebarOpen, setSidebarOpen }) {

    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("name");
        localStorage.removeItem("email");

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

                    <li className="nav-item mb-2">
                        <Link to="/admin" className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}>
                            Dashboard
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/admin/rooms" className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}>
                            Rooms
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/admin/customers" className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}>
                            Customers
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/admin/food-items" className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}>
                            Food Items
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/admin/users" className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}>
                            Users
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/admin/bookings" className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}>
                            Bookings
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/admin/food-orders" className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}>
                            Food Orders
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/admin/billing" className="nav-link text-white"
                            onClick={() => setSidebarOpen(false)}>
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

export default AdminSidebar;

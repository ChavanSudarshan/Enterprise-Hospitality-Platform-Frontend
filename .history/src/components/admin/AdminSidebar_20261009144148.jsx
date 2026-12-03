import { Link } from "react-router-dom";

function AdminSidebar({ sidebarOpen, setSidebarOpen }) {
    return (
        <aside
    className={`admin-sidebar bg-dark text-white p-3 ${
        sidebarOpen ? "mobile-sidebar-open" : ""
    }`}
    style={{ width: "250px" }}
>

            <h4 className="mb-4">
                🏨 Hotel Management
            </h4>

            <nav>
                <ul className="nav flex-column">

                    <li className="nav-item mb-2">
                        <Link
                            to="/admin"
                            className="nav-link text-white"
                        >
                            Dashboard
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link
                            to="/admin/rooms"
                            className="nav-link text-white"
                        >
                            Rooms
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link
                            to="/admin/customers"
                            className="nav-link text-white"
                        >
                            Customers
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link
                            to="/admin/food-items"
                            className="nav-link text-white"
                        >
                            Food Items
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link
                            to="/admin/users"
                            className="nav-link text-white"
                        >
                            Users
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link
                            to="/admin/bookings"
                            className="nav-link text-white"
                        >
                            Bookings
                        </Link>
                    </li>

                </ul>
            </nav>

            <hr />

            <button className="btn btn-outline-light w-100">
                Logout
            </button>

        </aside>
    );
}

export default AdminSidebar;
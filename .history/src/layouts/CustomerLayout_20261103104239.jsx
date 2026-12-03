import { useState } from "react";
import { Link } from "react-router-dom";

function CustomerLayout({ children }) {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("token");
        window.location.href = "/login";
    };

    return (

        <div className="d-flex min-vh-100">

            {/* Mobile Menu Button */}

            <button
                className="mobile-menu-button"
                onClick={() => setSidebarOpen(!sidebarOpen)}
            >
                ☰
            </button>


            {/* Sidebar */}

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
                                to="/customer"
                                className="nav-link text-white"
                                onClick={() => setSidebarOpen(false)}
                            >
                                Dashboard
                            </Link>

                        </li>


                        <li className="nav-item mb-2">

                            <Link
                                to="/customer/rooms"
                                className="nav-link text-white"
                                onClick={() => setSidebarOpen(false)}
                            >
                                Available Rooms
                            </Link>

                        </li>


                        <li className="nav-item mb-2">

                            <Link
                                to="/customer/bookings"
                                className="nav-link text-white"
                                onClick={() => setSidebarOpen(false)}
                            >
                                My Bookings
                            </Link>

                        </li>


                        <li className="nav-item mb-2">

                            <Link
                                to="/customer/payments"
                                className="nav-link text-white"
                                onClick={() => setSidebarOpen(false)}
                            >
                                Payments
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


            {/* Main Content */}

            <main className="admin-main flex-grow-1">

                {/* Header */}

                <header className="border-bottom px-4 py-3 d-flex justify-content-between align-items-center">

                    <div>

                        <h5 className="mb-0">
                            Customer Portal
                        </h5>

                    </div>


                    <div>

                        <strong>
                            Customer
                        </strong>

                        <br />

                        <small className="text-muted">
                            Guest
                        </small>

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
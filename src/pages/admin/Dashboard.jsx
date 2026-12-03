
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    BedDouble,
    Users,
    CalendarDays,
    Utensils,
    ArrowUpRight,
    RefreshCw,
    LayoutDashboard,
    ClipboardList,
    UserCog,
    Plus
} from "lucide-react";

function Dashboard() {

    const [roomCount, setRoomCount] = useState(0);
    const [customerCount, setCustomerCount] = useState(0);
    const [bookingCount, setBookingCount] = useState(0);
    const [foodItemCount, setFoodItemCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const adminName = localStorage.getItem("name") || "Admin";

    // Fetch Dashboard Statistics
    const fetchDashboardData = async () => {

        try {

            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const headers = {
                Authorization: `Bearer ${token}`
            };

            const endpoints = [
                "http://localhost:8080/api/rooms",
                "http://localhost:8080/api/customers",
                "http://localhost:8080/api/bookings",
                "http://localhost:8080/api/food-items"
            ];

            const responses = await Promise.all(
                endpoints.map(url =>
                    fetch(url, {
                        method: "GET",
                        headers
                    })
                )
            );

            if (responses.some(response => !response.ok)) {
                throw new Error("Failed to load dashboard statistics.");
            }

            const [
                rooms,
                customers,
                bookings,
                foodItems
            ] = await Promise.all(
                responses.map(response => response.json())
            );

            setRoomCount(rooms.length);
            setCustomerCount(customers.length);
            setBookingCount(bookings.length);
            setFoodItemCount(foodItems.length);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Dashboard Statistics
    const statistics = [
        {
            title: "Total Rooms",
            count: roomCount,
            description: "Rooms in your hotel",
            icon: BedDouble,
            path: "/admin/rooms"
        },
        {
            title: "Total Customers",
            count: customerCount,
            description: "Registered customers",
            icon: Users,
            path: "/admin/customers"
        },
        {
            title: "Total Bookings",
            count: bookingCount,
            description: "Hotel reservations",
            icon: CalendarDays,
            path: "/admin/bookings"
        },
        {
            title: "Food Items",
            count: foodItemCount,
            description: "Items in food menu",
            icon: Utensils,
            path: "/admin/food-items"
        }
    ];

    // Quick Actions
    const quickActions = [
        {
            title: "Manage Rooms",
            description: "Add, update and manage hotel rooms.",
            icon: BedDouble,
            path: "/admin/rooms"
        },
        {
            title: "Manage Bookings",
            description: "View and manage guest reservations.",
            icon: ClipboardList,
            path: "/admin/bookings"
        },
        {
            title: "Manage Customers",
            description: "View registered customer details.",
            icon: UserCog,
            path: "/admin/customers"
        },
        {
            title: "Manage Food Items",
            description: "Manage your hotel's food menu.",
            icon: Utensils,
            path: "/admin/food-items"
        }
    ];

    return (
        <div>

            {/* Welcome Header */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>

                    <div className="d-flex align-items-center gap-2 mb-2">

                        <LayoutDashboard
                            size={20}
                            color="var(--primary)"
                        />

                        <span className="text-muted fw-semibold">
                            ADMINISTRATION
                        </span>

                    </div>

                    <h2 className="fw-bold mb-2">
                        Welcome back, {adminName}!
                    </h2>

                    <p className="text-muted mb-0">
                        Here's what's happening with your hotel today.
                    </p>

                </div>

                <button
                    className="btn btn-outline-primary d-flex align-items-center gap-2"
                    onClick={fetchDashboardData}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </div>

            {/* Welcome Banner */}
            <div
                className="rounded-4 p-4 p-md-5 mb-4"
                style={{
                    background: "linear-gradient(120deg, #172554, #2563EB)",
                    color: "#FFFFFF"
                }}
            >

                <div className="row align-items-center">

                    <div className="col-lg-8">

                        <span
                            className="badge rounded-pill px-3 py-2 mb-3"
                            style={{
                                background: "rgba(255,255,255,0.15)",
                                color: "#FFFFFF"
                            }}
                        >
                            Hotel Management Overview
                        </span>

                        <h2
                            className="fw-bold mb-3"
                            style={{ color: "#FFFFFF" }}
                        >
                            Manage Your Hotel with Confidence
                        </h2>

                        <p
                            className="mb-0"
                            style={{ color: "#DBEAFE" }}
                        >
                            Manage rooms, customers, bookings and food
                            services from one centralized dashboard.
                        </p>

                    </div>

                    <div className="col-lg-4 text-center d-none d-lg-block">

                        <LayoutDashboard
                            size={105}
                            strokeWidth={1.2}
                            color="#BFDBFE"
                        />

                    </div>

                </div>

            </div>

            {/* Error Message */}
            {error && (

                <div className="alert alert-danger d-flex justify-content-between align-items-center">

                    <span>{error}</span>

                    <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={fetchDashboardData}
                    >
                        Retry
                    </button>

                </div>

            )}

            {/* Statistics */}
            <div className="d-flex justify-content-between align-items-center mb-3">

                <div>
                    <h4 className="fw-bold mb-1">
                        Hotel Overview
                    </h4>

                    <p className="text-muted mb-0">
                        Your hotel's key statistics.
                    </p>
                </div>

            </div>

            <div className="row g-4 mb-4">

                {statistics.map((item) => {

                    const Icon = item.icon;

                    return (

                        <div
                            className="col-12 col-sm-6 col-xl-3"
                            key={item.title}
                        >

                            <Link
                                to={item.path}
                                className="text-decoration-none"
                                style={{ color: "inherit" }}
                            >

                                <div className="card border-0 rounded-4 h-100">

                                    <div className="card-body p-4">

                                        <div className="d-flex justify-content-between align-items-center mb-4">

                                            <div
                                                className="rounded-3 d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: "48px",
                                                    height: "48px",
                                                    background: "var(--primary-light)",
                                                    color: "var(--primary)"
                                                }}
                                            >
                                                <Icon size={24} />
                                            </div>

                                            <ArrowUpRight
                                                size={19}
                                                className="text-muted"
                                            />

                                        </div>

                                        <p className="text-muted fw-semibold mb-1">
                                            {item.title}
                                        </p>

                                        <h2 className="fw-bold mb-2">

                                            {loading
                                                ? "—"
                                                : error
                                                    ? "—"
                                                    : item.count
                                            }

                                        </h2>

                                        <small className="text-muted">
                                            {item.description}
                                        </small>

                                    </div>

                                </div>

                            </Link>

                        </div>

                    );

                })}

            </div>

            {/* Quick Actions */}
            <div className="mb-3">

                <h4 className="fw-bold mb-1">
                    Quick Actions
                </h4>

                <p className="text-muted">
                    Quickly access your important hotel operations.
                </p>

            </div>

            <div className="row g-4">

                {quickActions.map((item) => {

                    const Icon = item.icon;

                    return (

                        <div
                            className="col-12 col-md-6 col-xl-3"
                            key={item.title}
                        >

                            <Link
                                to={item.path}
                                className="text-decoration-none"
                                style={{ color: "inherit" }}
                            >

                                <div className="card border-0 rounded-4 h-100">

                                    <div className="card-body p-4">

                                        <div
                                            className="rounded-3 d-flex align-items-center justify-content-center mb-3"
                                            style={{
                                                width: "45px",
                                                height: "45px",
                                                background: "var(--primary-light)",
                                                color: "var(--primary)"
                                            }}
                                        >
                                            <Icon size={22} />
                                        </div>

                                        <h6 className="fw-bold mb-2">
                                            {item.title}
                                        </h6>

                                        <p className="text-muted small mb-3">
                                            {item.description}
                                        </p>

                                        <span
                                            className="d-inline-flex align-items-center gap-2 fw-semibold small"
                                            style={{ color: "var(--primary)" }}
                                        >
                                            Open Module
                                            <ArrowUpRight size={16} />
                                        </span>

                                    </div>

                                </div>

                            </Link>

                        </div>

                    );

                })}

            </div>

        </div>
    );
}

export default Dashboard;
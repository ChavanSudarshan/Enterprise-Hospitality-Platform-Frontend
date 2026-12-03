
import { Link } from "react-router-dom";
import {
    BedDouble,
    CalendarDays,
    CreditCard,
    ArrowRight,
    Sparkles,
    ConciergeBell
} from "lucide-react";

function CustomerDashboard() {

    const name = localStorage.getItem("name") || "Guest";

    const dashboardItems = [
        {
            title: "Available Rooms",
            description: "Explore our comfortable rooms and find the perfect stay for you.",
            icon: BedDouble,
            path: "/customer/rooms",
            button: "Explore Rooms",
            color: "#2563EB",
            background: "#EFF6FF"
        },
        {
            title: "My Bookings",
            description: "View your reservations and keep track of your upcoming stays.",
            icon: CalendarDays,
            path: "/customer/bookings",
            button: "View Bookings",
            color: "#0D9488",
            background: "#F0FDFA"
        },
        {
            title: "Payments",
            description: "Check your payment and billing information in one place.",
            icon: CreditCard,
            path: "/customer/payments",
            button: "View Payments",
            color: "#7C3AED",
            background: "#F5F3FF"
        }
    ];

    return (
        <div className="customer-dashboard">

            {/* Welcome Section */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <Sparkles size={20} color="var(--primary)" />
                        <span className="text-muted fw-semibold">
                            CUSTOMER OVERVIEW
                        </span>
                    </div>

                    <h2 className="fw-bold mb-2">
                        Welcome back, {name}!
                    </h2>

                    <p className="text-muted mb-0">
                        Manage your stay and explore everything we offer.
                    </p>
                </div>

                <Link
                    to="/customer/rooms"
                    className="btn btn-primary d-flex align-items-center gap-2"
                >
                    <BedDouble size={18} />
                    Book a Room
                </Link>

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
                            className="badge rounded-pill mb-3 px-3 py-2"
                            style={{
                                background: "rgba(255,255,255,0.15)",
                                color: "#FFFFFF"
                            }}
                        >
                            Your Comfort, Our Priority
                        </span>

                        <h2 className="fw-bold mb-3">
                            Experience a Stay Worth Remembering
                        </h2>

                        <p
                            className="mb-4"
                            style={{
                                color: "#DBEAFE",
                                maxWidth: "520px"
                            }}
                        >
                            Discover comfortable rooms, convenient bookings
                            and a seamless hotel experience.
                        </p>

                        <Link
                            to="/customer/rooms"
                            className="btn btn-light fw-semibold d-inline-flex align-items-center gap-2"
                        >
                            Explore Our Rooms
                            <ArrowRight size={18} />
                        </Link>

                    </div>

                    <div className="col-lg-4 text-center d-none d-lg-block">
                        <ConciergeBell
                            size={115}
                            strokeWidth={1.2}
                            color="#BFDBFE"
                        />
                    </div>

                </div>
            </div>

            {/* Dashboard Cards */}
            <div className="mb-3">

                <h4 className="fw-bold mb-1">
                    Quick Access
                </h4>

                <p className="text-muted">
                    Everything you need, just one click away.
                </p>

            </div>

            <div className="row g-4">

                {dashboardItems.map((item) => {

                    const Icon = item.icon;

                    return (
                        <div className="col-12 col-md-6 col-xl-4" key={item.title}>

                            <div
                                className="card border-0 shadow-sm rounded-4 h-100"
                                style={{
                                    transition: "transform 0.2s ease, box-shadow 0.2s ease"
                                }}
                            >

                                <div className="card-body p-4 d-flex flex-column">

                                    <div
                                        className="rounded-3 d-flex align-items-center justify-content-center mb-4"
                                        style={{
                                            width: "55px",
                                            height: "55px",
                                            background: item.background,
                                            color: item.color
                                        }}
                                    >
                                        <Icon size={27} />
                                    </div>

                                    <h5 className="fw-bold mb-2">
                                        {item.title}
                                    </h5>

                                    <p className="text-muted mb-4">
                                        {item.description}
                                    </p>

                                    <div className="mt-auto">

                                        <Link
                                            to={item.path}
                                            className="text-decoration-none fw-semibold d-inline-flex align-items-center gap-2"
                                            style={{ color: "var(--primary)" }}
                                        >
                                            {item.button}
                                            <ArrowRight size={17} />
                                        </Link>

                                    </div>

                                </div>

                            </div>

                        </div>
                    );
                })}

            </div>

        </div>
    );
}

export default CustomerDashboard;
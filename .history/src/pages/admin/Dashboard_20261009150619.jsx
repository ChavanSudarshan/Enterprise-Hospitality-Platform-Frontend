import { useEffect, useState } from "react";

function Dashboard() {

    const [roomCount, setRoomCount] = useState(0);
    const [customerCount, setCustomerCount] = useState(0);
    const [bookingCount, setBookingCount] = useState(0);
    const [foodItemCount, setFoodItemCount] = useState(0);

    useEffect(() => {

        const token = localStorage.getItem("token");

        // Fetch Rooms
        fetch("http://localhost:8080/api/rooms", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
            .then(response => response.json())
            .then(data => {
                setRoomCount(data.length);
            });


        // Fetch Customers
        fetch("http://localhost:8080/api/customers", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
            .then(response => response.json())
            .then(data => {
                setCustomerCount(data.length);
            });


        // Fetch Bookings
        fetch("http://localhost:8080/api/bookings", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
            .then(response => response.json())
            .then(data => {
                setBookingCount(data.length);
            });


        // Fetch Food Items
        fetch("http://localhost:8080/api/food-items", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
            .then(response => response.json())
            .then(data => {
                setFoodItemCount(data.length);
            });

    }, []);


    return (
        <div>

            {/* Dashboard Heading */}
            <div className="mb-4">
                <h1>Dashboard</h1>

                <p className="text-muted">
                    Overview of your hotel management system
                </p>
            </div>


            {/* Dashboard Cards */}
            <div className="row g-4">

                {/* Rooms */}
                <div className="col-md-6 col-lg-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">

                            <h6 className="text-muted">
                                Rooms
                            </h6>

                            <h2>
                                {roomCount}
                            </h2>

                            <p className="mb-0 text-muted">
                                Total rooms
                            </p>

                        </div>
                    </div>
                </div>


                {/* Customers */}
                <div className="col-md-6 col-lg-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">

                            <h6 className="text-muted">
                                Customers
                            </h6>

                            <h2>
                                {customerCount}
                            </h2>

                            <p className="mb-0 text-muted">
                                Registered customers
                            </p>

                        </div>
                    </div>
                </div>


                {/* Bookings */}
                <div className="col-md-6 col-lg-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">

                            <h6 className="text-muted">
                                Bookings
                            </h6>

                            <h2>
                                {bookingCount}
                            </h2>

                            <p className="mb-0 text-muted">
                                Total bookings
                            </p>

                        </div>
                    </div>
                </div>


                {/* Food Items */}
                <div className="col-md-6 col-lg-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">

                            <h6 className="text-muted">
                                Food Items
                            </h6>

                            <h2>
                                {foodItemCount}
                            </h2>

                            <p className="mb-0 text-muted">
                                Available items
                            </p>

                        </div>
                    </div>
                </div>

            </div>

        </div>
    );
}

export default Dashboard;
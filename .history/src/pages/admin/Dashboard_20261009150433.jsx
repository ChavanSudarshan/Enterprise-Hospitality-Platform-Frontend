import { useEffect, useState } from "react";

function Dashboard() {

    const [roomCount, setRoomCount] = useState(0);

    useEffect(() => {

    const token = localStorage.getItem("token");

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

}, []);

    return (
        <div>

            <div className="mb-4">
                <h1>Dashboard</h1>
                <p className="text-muted">
                    Overview of your hotel management system
                </p>
            </div>

            <div className="row g-4">

                <div className="col-md-6 col-lg-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">
                            <h6 className="text-muted">Rooms</h6>
                            <h2>{roomCount}</h2>
                            <p className="mb-0 text-muted">
                                Total rooms
                            </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-6 col-lg-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">
                            <h6 className="text-muted">Customers</h6>
                            <h2>35</h2>
                            <p className="mb-0 text-muted">
                                Registered customers
                            </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-6 col-lg-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">
                            <h6 className="text-muted">Bookings</h6>
                            <h2>12</h2>
                            <p className="mb-0 text-muted">
                                Total bookings
                            </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-6 col-lg-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">
                            <h6 className="text-muted">Food Items</h6>
                            <h2>18</h2>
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
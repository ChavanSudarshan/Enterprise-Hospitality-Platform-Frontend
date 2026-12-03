function CustomerDashboard() {

    return (
        <div>

            <div className="mb-4">

                <h1>Welcome 👋</h1>

                <p className="text-muted">
                    Welcome to your hotel customer portal.
                </p>

            </div>


            <div className="row g-4">

                <div className="col-md-4">

                    <div className="card shadow-sm border-0 h-100">

                        <div className="card-body">

                            <h5>
                                🏨 Available Rooms
                            </h5>

                            <p className="text-muted">
                                Browse available rooms and make a booking.
                            </p>

                            <a
                                href="/customer/rooms"
                                className="btn btn-primary"
                            >
                                View Rooms
                            </a>

                        </div>

                    </div>

                </div>


                <div className="col-md-4">

                    <div className="card shadow-sm border-0 h-100">

                        <div className="card-body">

                            <h5>
                                📅 My Bookings
                            </h5>

                            <p className="text-muted">
                                View and manage your hotel bookings.
                            </p>

                            <a
                                href="/customer/bookings"
                                className="btn btn-primary"
                            >
                                My Bookings
                            </a>

                        </div>

                    </div>

                </div>


                <div className="col-md-4">

                    <div className="card shadow-sm border-0 h-100">

                        <div className="card-body">

                            <h5>
                                💳 Payments
                            </h5>

                            <p className="text-muted">
                                View your payment and billing information.
                            </p>

                            <a
                                href="/customer/payments"
                                className="btn btn-primary"
                            >
                                View Payments
                            </a>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default CustomerDashboard;
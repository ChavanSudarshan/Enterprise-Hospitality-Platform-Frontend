function StaffHeader() {
    return (
        <header className="border-bottom px-4 py-3 d-flex justify-content-between align-items-center">

            <div>
                <h5 className="mb-0">
                    Staff Dashboard
                </h5>
            </div>

            <div className="text-end">
                <strong>Staff</strong>
                <br />
                <small className="text-muted">
                    Hotel Staff
                </small>
            </div>

        </header>
    );
}

export default StaffHeader;
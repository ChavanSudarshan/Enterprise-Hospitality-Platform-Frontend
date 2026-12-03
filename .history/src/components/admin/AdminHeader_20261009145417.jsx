function AdminHeader() {
    return (
        <header className="border-bottom px-4 py-3 d-flex justify-content-between align-items-center">
            <div>
                <h5 className="mb-0">Admin Dashboard</h5>
            </div>

            <div>
                <button className="btn btn-outline-secondary">
                    ☀️
                </button>
            </div>
        </header>
    );
}

export default AdminHeader;
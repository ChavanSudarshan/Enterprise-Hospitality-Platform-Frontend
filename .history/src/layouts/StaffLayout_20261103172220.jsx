import { useState } from "react";
import StaffSidebar from "../components/staff/StaffSidebar";
import StaffHeader from "../components/staff/StaffHeader";

function StaffLayout({ children }) {

    const [sidebarOpen, setSidebarOpen] = useState(false);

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
            <StaffSidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            {/* Main Content */}
            <main className="admin-main flex-grow-1">

                {/* Header */}
                <StaffHeader />

                {/* Page Content */}
                <div className="p-4">
                    {children}
                </div>

            </main>

        </div>
    );
}

export default StaffLayout;
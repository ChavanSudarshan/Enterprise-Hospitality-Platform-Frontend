
import { useState } from "react";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

function AdminLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="d-flex min-vh-100">

            <button
                type="button"
                className="mobile-menu-button"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle navigation"
            >
                ☰
            </button>

            {sidebarOpen && (
                <div
                    className="mobile-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <AdminSidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            <main className="admin-main flex-grow-1">
                <AdminHeader />

                <div className="p-4">
                    {children}
                </div>
            </main>

        </div>
    );
}

export default AdminLayout;
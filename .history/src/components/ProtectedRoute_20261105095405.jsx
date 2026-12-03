
import { Navigate } from "react-router-dom";

function ProtectedRoute({ allowedRoles, children }) {

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    // User is not logged in
    if (!token || !role) {
        return <Navigate to="/login" replace />;
    }

    // Determine the correct dashboard
    const roleHome = {
        ADMIN: "/admin",
        STAFF: "/staff",
        CUSTOMER: "/customer"
    };

    // User does not have permission
    if (!allowedRoles.includes(role)) {
        return (
            <Navigate
                to={roleHome[role] || "/login"}
                replace
            />
        );
    }

    return children;
}

export default ProtectedRoute;

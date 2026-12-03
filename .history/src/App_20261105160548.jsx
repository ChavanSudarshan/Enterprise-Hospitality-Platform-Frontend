
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";

// Admin Pages
import Dashboard from "./pages/admin/Dashboard";
import Rooms from "./pages/admin/Rooms";
import Customers from "./pages/admin/Customers";
import FoodItems from "./pages/admin/FoodItems";
import Users from "./pages/admin/Users";
import Bookings from "./pages/admin/Bookings";
import FoodOrders from "./pages/admin/FoodOrders";
import Billing from "./pages/admin/Billing";
import AdminLayout from "./layouts/AdminLayout";

// Customer Pages
import CustomerDashboard from "./pages/customer/Dashboard";
import CustomerRooms from "./pages/customer/Rooms";
import CustomerBookings from "./pages/customer/Bookings";
import BookingForm from "./pages/customer/BookingForm";
import CustomerLayout from "./layouts/CustomerLayout";

// Staff Pages
import StaffDashboard from "./pages/staff/Dashboard";
import StaffBookings from "./pages/staff/Bookings";
import StaffFoodOrders from "./pages/staff/FoodOrders";
import StaffBilling from "./pages/staff/Billing";
import StaffLayout from "./layouts/StaffLayout";

// Redirect user based on login status and role
function RootRedirect() {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    switch (role) {
        case "ADMIN":
            return <Navigate to="/admin" replace />;

        case "STAFF":
            return <Navigate to="/staff" replace />;

        case "CUSTOMER":
            return <Navigate to="/customer" replace />;

        default:
            return <Navigate to="/login" replace />;
    }
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Root URL */}
                <Route path="/" element={<RootRedirect />} />

                {/* Public Login Route */}
                <Route path="/login" element={<Login />} />

                {/* ================= ADMIN ROUTES ================= */}

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminLayout>
                                <Dashboard />
                            </AdminLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/rooms"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminLayout>
                                <Rooms />
                            </AdminLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/customers"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminLayout>
                                <Customers />
                            </AdminLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/food-items"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminLayout>
                                <FoodItems />
                            </AdminLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/users"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminLayout>
                                <Users />
                            </AdminLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/bookings"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminLayout>
                                <Bookings />
                            </AdminLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/food-orders"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminLayout>
                                <FoodOrders />
                            </AdminLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/billing"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminLayout>
                                <Billing />
                            </AdminLayout>
                        </ProtectedRoute>
                    }
                />

                {/* ================= STAFF ROUTES ================= */}

                <Route
                    path="/staff"
                    element={
                        <ProtectedRoute allowedRoles={["STAFF"]}>
                            <StaffLayout>
                                <StaffDashboard />
                            </StaffLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/staff/bookings"
                    element={
                        <ProtectedRoute allowedRoles={["STAFF"]}>
                            <StaffLayout>
                                <StaffBookings />
                            </StaffLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/staff/food-orders"
                    element={
                        <ProtectedRoute allowedRoles={["STAFF"]}>
                            <StaffLayout>
                                <StaffFoodOrders />
                            </StaffLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/staff/billing"
                    element={
                        <ProtectedRoute allowedRoles={["STAFF"]}>
                            <StaffLayout>
                                <StaffBilling />
                            </StaffLayout>
                        </ProtectedRoute>
                    }
                />

                {/* ================= CUSTOMER ROUTES ================= */}

                <Route
                    path="/customer"
                    element={
                        <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                            <CustomerLayout>
                                <CustomerDashboard />
                            </CustomerLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/customer/rooms"
                    element={
                        <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                            <CustomerLayout>
                                <CustomerRooms />
                            </CustomerLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/customer/bookings"
                    element={
                        <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                            <CustomerLayout>
                                <CustomerBookings />
                            </CustomerLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/customer/book"
                    element={
                        <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                            <CustomerLayout>
                                <BookingForm />
                            </CustomerLayout>
                        </ProtectedRoute>
                    }
                />

                {/* Unknown URLs */}
                <Route path="*" element={<Navigate to="/" replace />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
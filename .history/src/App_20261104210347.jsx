import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/admin/Dashboard";
import Rooms from "./pages/admin/Rooms";
import Customers from "./pages/admin/Customers";
import FoodItems from "./pages/admin/FoodItems";
import Users from "./pages/admin/Users";
import Bookings from "./pages/admin/Bookings";
import AdminLayout from "./layouts/AdminLayout";
import CustomerDashboard from "./pages/customer/Dashboard";
import CustomerLayout from "./layouts/CustomerLayout";
import CustomerRooms from "./pages/customer/Rooms";
import CustomerBookings from "./pages/customer/Bookings";
import BookingForm from "./pages/customer/BookingForm";
import FoodOrders from "./pages/admin/FoodOrders";
import Billing from "./pages/admin/Billing";
import StaffLayout from "./layouts/StaffLayout";
import StaffDashboard from "./pages/staff/Dashboard";
import StaffBookings from "./pages/staff/Bookings";
import StaffFoodOrders from "./pages/staff/FoodOrders";
import StaffBilling from "./pages/staff/Billing";

function App() {
    return (
        <BrowserRouter>

            <Routes>

                <Route
    path="/admin"
    element={
        <AdminLayout>
            <Dashboard />
        </AdminLayout>
    }
/>

<Route
    path="/admin/rooms"
    element={
        <AdminLayout>
            <Rooms />
        </AdminLayout>
    }
/>

<Route
    path="/admin/customers"
    element={
        <AdminLayout>
            <Customers />
        </AdminLayout>
    }
/>

<Route
    path="/admin/food-items"
    element={
        <AdminLayout>
            <FoodItems />
        </AdminLayout>
    }
/>

<Route
    path="/admin/users"
    element={
        <AdminLayout>
            <Users />
        </AdminLayout>
    }
/>
<Route
    path="/customer"
    element={
        <CustomerLayout>
            <CustomerDashboard />
        </CustomerLayout>
    }
/>
<Route
    path="/admin/bookings"
    element={
        <AdminLayout>
            <Bookings />
        </AdminLayout>
    }
/>
<Route
    path="/customer/rooms"
    element={
        <CustomerLayout>
            <CustomerRooms />
        </CustomerLayout>
    }
/>
<Route
    path="/customer/bookings"
    element={
        <CustomerLayout>
            <CustomerBookings />
        </CustomerLayout>
    }
/>
<Route
    path="/customer/book"
    element={
        <CustomerLayout>
            <BookingForm />
        </CustomerLayout>
    }
/>
<Route
    path="/admin/food-orders"
    element={
        <AdminLayout>
            <FoodOrders />
        </AdminLayout>
    }
/>
<Route
    path="/admin/billing"
    element={
        <AdminLayout>
            <Billing />
        </AdminLayout>
    }
/>
<Route
    path="/staff"
    element={
        <StaffLayout>
            <StaffDashboard />
        </StaffLayout>
    }
/>
<Route
    path="/staff/bookings"
    element={
        <StaffLayout>
            <StaffBookings />
        </StaffLayout>
    }
/>
<Route
    path="/staff/food-orders"
    element={
        <StaffLayout>
            <StaffFoodOrders />
        </StaffLayout>
    }
/>
<Route
    path="/staff/billing"
    element={
        <StaffLayout>
            <StaffBilling />
        </StaffLayout>
    }
/>
<Route path="/login" element={<Login />} />
            </Routes>

        </BrowserRouter>
    );
}

export default App;
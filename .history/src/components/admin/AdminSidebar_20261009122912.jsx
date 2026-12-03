import { Link } from "react-router-dom";

function AdminSidebar() {
    return (
        <div>
            <h2>Hotel Management</h2>

            <ul>
                <li>
                    <Link to="/admin">Dashboard</Link>
                </li>

                <li>
                    <Link to="/admin/rooms">Rooms</Link>
                </li>

                <li>
    <Link to="/admin/customers">Customers</Link>
</li>
                <li>
    <Link to="/admin/food-items">Food Items</Link>
</li>
                <li>
    <Link to="/admin/users">Users</Link>
</li>
                <li>
    <Link to="/admin/bookings">Bookings</Link>
</li>
            </ul>

            <button>Logout</button>
        </div>
    );
}

export default AdminSidebar;
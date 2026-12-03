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

                <li>Customers</li>
                <li>Food Items</li>
                <li>Users</li>
                <li>Bookings</li>
            </ul>

            <button>Logout</button>
        </div>
    );
}

export default AdminSidebar;
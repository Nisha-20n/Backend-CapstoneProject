import { NavLink } from 'react-router-dom';

export default function AdminNav() {
  return (
    <div className="admin-nav">
      <NavLink to="/admin" end>
        Dashboard
      </NavLink>
      <NavLink to="/admin/products">Products</NavLink>
      <NavLink to="/admin/categories">Categories</NavLink>
      <NavLink to="/admin/orders">Orders</NavLink>
      <NavLink to="/admin/users">Users</NavLink>
    </div>
  );
}

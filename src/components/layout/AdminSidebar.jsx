import { NavLink } from 'react-router-dom';
import { FiBarChart2, FiBox, FiSettings, FiShoppingBag } from 'react-icons/fi';

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <NavLink end to="/admin"><FiBarChart2 /> Dashboard</NavLink>
      <NavLink to="/admin/products"><FiBox /> Products</NavLink>
      <NavLink to="/admin/orders"><FiShoppingBag /> Orders</NavLink>
      <NavLink to="/admin/settings"><FiSettings /> Settings</NavLink>
    </aside>
  );
}

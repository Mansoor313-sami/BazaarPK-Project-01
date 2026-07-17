import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

export default function AdminLayout() {
  return (
    <main className="admin-shell">
      <AdminSidebar />
      <section className="admin-content">
        <Outlet />
      </section>
    </main>
  );
}

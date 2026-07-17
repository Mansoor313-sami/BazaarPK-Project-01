import { useEffect, useMemo, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend } from 'chart.js';
import { Link } from 'react-router-dom';
import { getAllOrders } from '../../services/orderService';
import { getProducts } from '../../services/productService';
import { getCustomerCount } from '../../services/userService';
import { formatPrice } from '../../utils/formatPrice';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend);

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState(0);
  useEffect(() => {
    getAllOrders().then(setOrders);
    getProducts({ includeInactive: true, limit: 300 }).then(setProducts);
    getCustomerCount().then(setCustomers).catch(() => setCustomers(0));
  }, []);
  const deliveredRevenue = orders.filter((o) => o.orderStatus === 'delivered').reduce((sum, o) => sum + (o.total || 0), 0);
  const lowStock = products.filter((p) => p.stock < 5);
  const labels = useMemo(() => [...Array(14)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - i));
    return date.toLocaleDateString('en-PK', { day: '2-digit', month: 'short' });
  }), []);
  const lineData = useMemo(() => ({ labels, datasets: [{ label: 'Orders', data: labels.map((label) => orders.filter((o) => o.createdAt?.toDate?.().toLocaleDateString('en-PK', { day: '2-digit', month: 'short' }) === label).length), borderColor: '#00A86B', backgroundColor: '#00A86B' }] }), [orders, labels]);
  const barData = { labels: ['Revenue'], datasets: [{ label: 'PKR', data: [deliveredRevenue], backgroundColor: '#FF6B35' }] };

  return (
    <div className="stack">
      <h1>Admin Dashboard</h1>
      <div className="stat-grid">
        <Stat label="Total Orders" value={orders.length} />
        <Stat label="Total Revenue" value={formatPrice(deliveredRevenue)} />
        <Stat label="Pending Orders" value={orders.filter((o) => o.orderStatus === 'pending').length} />
        <Stat label="Total Products" value={products.length} />
        <Stat label="Low Stock" value={lowStock.length} />
        <Stat label="Total Customers" value={customers} />
      </div>
      <div className="chart-grid"><section className="panel"><Line data={lineData} /></section><section className="panel"><Bar data={barData} /></section></div>
      <section className="panel"><h2>Recent Orders</h2>{orders.slice(0, 10).map((order) => <Link className="compact-row" to={`/admin/orders/${order.id}`} key={order.id}><span>{order.orderNumber}</span><strong>{formatPrice(order.total)}</strong><span>{order.orderStatus}</span></Link>)}</section>
      <section className="panel"><h2>Low Stock Products</h2>{lowStock.slice(0, 10).map((p) => <Link className="compact-row" to={`/admin/products/edit/${p.id}`} key={p.id}><span>{p.title}</span><strong>{p.stock}</strong></Link>)}</section>
    </div>
  );
}

function Stat({ label, value }) {
  return <article className="stat"><span>{label}</span><strong>{value}</strong></article>;
}

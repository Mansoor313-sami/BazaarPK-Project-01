import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import OrderStatusBadge from '../../components/order/OrderStatusBadge';
import { getAllOrders, updateOrderStatus } from '../../services/orderService';
import { ORDER_STATUSES } from '../../utils/constants';
import { formatDate, formatPrice } from '../../utils/formatPrice';
import { getOrderSubtitle, getOrderTitle } from '../../utils/orderDisplay';
import { useToast } from '../../components/ui/Toast';
import { useConfirm } from '../../hooks/useConfirm';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loadingId, setLoadingId] = useState('');
  const toast = useToast();
  const { askConfirm, ConfirmModal } = useConfirm();

  const load = useCallback(async function load() {
    setOrders(await getAllOrders(status));
  }, [status]);

  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => {
    const needle = search.toLowerCase().trim();
    if (!needle) return orders;
    return orders.filter((order) => [
      order.orderNumber,
      order.userName,
      order.userEmail,
      order.shippingAddress?.phone,
      order.shippingAddress?.city,
    ].join(' ').toLowerCase().includes(needle));
  }, [orders, search]);

  const counts = useMemo(() => ORDER_STATUSES.reduce((acc, item) => {
    acc[item] = orders.filter((order) => order.orderStatus === item).length;
    return acc;
  }, { all: orders.length }), [orders]);

  const stats = useMemo(() => ({
    orders: visible.length,
    revenue: visible.reduce((sum, order) => sum + (order.total || 0), 0),
    pending: visible.filter((order) => order.orderStatus === 'pending').length,
    codDue: visible.filter((order) => order.paymentStatus !== 'paid' && order.orderStatus !== 'cancelled').reduce((sum, order) => sum + (order.total || 0), 0),
  }), [visible]);

  async function changeStatus(order, nextStatus) {
    if (order.orderStatus === nextStatus) return;
    if (nextStatus === 'cancelled' && !(await askConfirm({ title: 'Cancel order?', message: 'This order will be cancelled and available stock will be restored.', confirmText: 'Cancel order' }))) return;
    setLoadingId(order.id);
    try {
      await updateOrderStatus(order, nextStatus);
      toast.show(`Order marked ${nextStatus}`);
      await load();
    } catch (error) {
      toast.show(error.message, 'error');
    } finally {
      setLoadingId('');
    }
  }

  return (
    <div className="stack">
      <div className="row between">
        <div>
          <h1>Order Management</h1>
          <p className="muted">Manage every customer order, COD payment, delivery status, and cancellation.</p>
        </div>
        <Button className="btn ghost" onClick={load}>Refresh</Button>
      </div>

      <div className="stat-grid">
        <Stat label="Visible Orders" value={stats.orders} />
        <Stat label="Visible Value" value={formatPrice(stats.revenue)} />
        <Stat label="Pending Action" value={stats.pending} />
        <Stat label="COD Due" value={formatPrice(stats.codDue)} />
      </div>

      <div className="tabs">
        <button className={status === 'all' ? 'active' : ''} onClick={() => setStatus('all')}>All <span>{counts.all}</span></button>
        {ORDER_STATUSES.map((s) => <button className={status === s ? 'active' : ''} key={s} onClick={() => setStatus(s)}>{s} <span>{counts[s] || 0}</span></button>)}
      </div>

      <input placeholder="Search by order number, customer, email, phone, or city" value={search} onChange={(e) => setSearch(e.target.value)} />

      <section className="panel table admin-orders-table">
        <div className="admin-order-head">
          <span>Order</span><span>Customer</span><span>Date</span><span>Total</span><span>Payment</span><span>Status</span><span>Update</span><span>Action</span>
        </div>
        {visible.length ? visible.map((order) => (
          <article className="admin-order-row" key={order.id}>
            <div><strong>{getOrderTitle(order)}</strong><small>{getOrderSubtitle(order)}</small><small>{order.trackingId ? `Tracking: ${order.trackingId}` : `${order.items?.length || 0} items`}</small></div>
            <div><strong>{order.userName || 'Customer'}</strong><small>{order.userEmail}</small><small>{order.shippingAddress?.phone}</small></div>
            <span>{formatDate(order.createdAt)}</span>
            <strong>{formatPrice(order.total)}</strong>
            <span className={`status ${order.paymentStatus === 'paid' ? 'delivered' : 'pending'}`}>{order.paymentStatus}</span>
            <OrderStatusBadge status={order.orderStatus} />
            <select value={order.orderStatus} disabled={loadingId === order.id} onChange={(event) => changeStatus(order, event.target.value)}>
              {ORDER_STATUSES.map((item) => <option key={item}>{item}</option>)}
            </select>
            <Link className="btn small ghost" to={`/admin/orders/${order.id}`}>Manage</Link>
          </article>
        )) : <p className="muted">No orders match this view.</p>}
      </section>
      {ConfirmModal}
    </div>
  );
}

function Stat({ label, value }) {
  return <article className="stat"><span>{label}</span><strong>{value}</strong></article>;
}

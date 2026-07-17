import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import OrderTimeline from '../../components/order/OrderTimeline';
import OrderStatusBadge from '../../components/order/OrderStatusBadge';
import { getOrder, updateOrderStatus } from '../../services/orderService';
import { ORDER_STATUSES } from '../../utils/constants';
import { formatDate, formatPrice } from '../../utils/formatPrice';
import { getOrderSubtitle, getOrderTitle } from '../../utils/orderDisplay';
import { useToast } from '../../components/ui/Toast';
import { useConfirm } from '../../hooks/useConfirm';

export default function AdminOrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const { askConfirm, ConfirmModal } = useConfirm();
  useEffect(() => { getOrder(orderId).then((data) => { setOrder(data); setStatus(data?.orderStatus || 'pending'); }); }, [orderId]);
  if (!order) return <Loader />;

  async function update() {
    if (status === 'cancelled' && !(await askConfirm({ title: 'Cancel order?', message: 'This order will be cancelled and available stock will be restored.', confirmText: 'Cancel order' }))) return;
    setSaving(true);
    try {
      await updateOrderStatus(order, status);
      setOrder(await getOrder(order.id));
      toast.show('Status updated');
    } catch (error) {
      toast.show(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <div className="row between">
        <div>
          <Link to="/admin/orders" className="muted">Back to orders</Link>
          <h1>{getOrderTitle(order)}</h1>
          <p className="order-meta">{getOrderSubtitle(order)}</p>
        </div>
        <OrderStatusBadge status={order.orderStatus} />
      </div>
      <OrderTimeline order={order} />
      <div className="admin-order-detail-grid">
        <section className="panel"><h2>Customer</h2><p>{order.userName} - {order.userEmail}</p><p>{order.shippingAddress.phone}</p><p>{order.shippingAddress.addressLine}, {order.shippingAddress.city}, {order.shippingAddress.province}</p></section>
        <section className="panel"><h2>Payment</h2><p>Method: {order.paymentLabel || 'Cash on Delivery'}</p><p>Status: <strong>{order.paymentStatus}</strong></p>{order.paymentDetails?.last4 ? <p>Test card: **** {order.paymentDetails.last4}</p> : null}<p>Amount due: <strong>{order.paymentStatus === 'paid' ? formatPrice(0) : formatPrice(order.total)}</strong></p></section>
      </div>
      {order.trackingId ? <section className="panel tracking-panel"><h2>Shipment Tracking</h2><p><strong>{order.trackingId}</strong></p><p>{order.courierName || 'BazaarPK Express'}</p></section> : null}
      <section className="panel"><h2>Products</h2>{order.items.map((item) => <p key={item.productId}><strong>{item.title}</strong> <span className="muted">x {item.quantity}</span> - {formatPrice(item.subtotal)} <small className="muted">Product ID: {item.productId}</small></p>)}<h3>Total: {formatPrice(order.total)}</h3></section>
      <section className="panel"><h2>Status History</h2>{(order.statusHistory || []).map((item, index) => <p key={`${item.status}-${index}`}><strong>{item.status}</strong> - {formatDate(item.timestamp)} {item.note ? `- ${item.note}` : ''}</p>)}</section>
      <section className="panel row"><select value={status} onChange={(e) => setStatus(e.target.value)}>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select><Button loading={saving} onClick={update}>Update Status</Button><Button className="btn ghost" onClick={() => window.print()}>Print Invoice</Button></section>
      {ConfirmModal}
    </div>
  );
}

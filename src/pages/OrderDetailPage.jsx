import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import OrderTimeline from '../components/order/OrderTimeline';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import { addToCart } from '../services/cartService';
import { cancelOrder, getOrder } from '../services/orderService';
import { getProduct } from '../services/productService';
import { formatPrice } from '../utils/formatPrice';
import { getOrderSubtitle, getOrderTitle } from '../utils/orderDisplay';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';
import { useConfirm } from '../hooks/useConfirm';

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const { askConfirm, ConfirmModal } = useConfirm();
  useEffect(() => { getOrder(orderId).then(setOrder); }, [orderId]);
  if (!order) return <Loader />;
  if (!isAdmin && order.userId !== user.uid) return <main className="section"><h1>Access denied</h1></main>;

  async function reorder() {
    for (const item of order.items) {
      const product = await getProduct(item.productId);
      if (product?.stock) await addToCart(user.uid, product, Math.min(item.quantity, product.stock));
    }
    toast.show('Available items added to cart');
  }

  async function cancel() {
    if (!(await askConfirm({ title: 'Cancel order?', message: 'This pending order will be cancelled and stock will be restored.', confirmText: 'Cancel order' }))) return;
    await cancelOrder(order);
    setOrder(await getOrder(order.id));
    toast.show('Order cancelled');
  }

  return (
    <main className="section stack">
      <div className="row between">
        <div>
          <h1>{getOrderTitle(order)}</h1>
          <p className="order-meta">{getOrderSubtitle(order)}</p>
        </div>
        <OrderStatusBadge status={order.orderStatus} />
      </div>
      <OrderTimeline order={order} />
      <section className="panel"><h2>Items</h2>{order.items.map((item) => <p key={item.productId}>{item.quantity} x <Link to={`/products/${item.productId}`}>{item.title}</Link> - {formatPrice(item.subtotal)}</p>)}</section>
      <section className="panel"><h2>Shipping Address</h2><p>{order.shippingAddress.fullName}, {order.shippingAddress.phone}</p><p>{order.shippingAddress.addressLine}, {order.shippingAddress.city}, {order.shippingAddress.province}</p></section>
      {order.trackingId ? <section className="panel tracking-panel"><h2>Tracking</h2><p><strong>{order.trackingId}</strong></p><p>{order.courierName || 'BazaarPK Express'}</p><p className="muted">Use this tracking ID when contacting support about delivery.</p></section> : null}
      <section className="panel"><h2>Payment</h2><p>{order.paymentLabel || 'Cash on Delivery'} - {order.paymentStatus === 'paid' ? 'Paid' : `${formatPrice(order.total)} due`}</p>{order.paymentDetails?.last4 ? <p className="muted">Test card ending {order.paymentDetails.last4}</p> : null}</section>
      <div className="row"><Button onClick={reorder}>Reorder</Button>{order.orderStatus === 'pending' ? <Button className="btn danger" onClick={cancel}>Cancel Order</Button> : null}</div>
      {ConfirmModal}
    </main>
  );
}

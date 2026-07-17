import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Loader from '../components/ui/Loader';
import { getOrder } from '../services/orderService';
import { formatPrice } from '../utils/formatPrice';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  useEffect(() => { getOrder(orderId).then(setOrder); }, [orderId]);
  if (!order) return <Loader />;
  const isPaid = order.paymentStatus === 'paid';

  return (
    <main className="success-page">
      <div className="checkmark">✓</div>
      <h1>Order Placed Successfully!</h1>
      <h2>{order.orderNumber}</h2>
      <p>{isPaid ? `Payment completed via ${order.paymentLabel || 'MockPay'}.` : `You will pay ${formatPrice(order.total)} in cash upon delivery.`}</p>
      <p>Estimated delivery: 3-5 business days.</p>
      <div className="row center"><Link className="btn" to="/orders">View My Orders</Link><Link className="btn ghost" to="/products">Continue Shopping</Link></div>
    </main>
  );
}

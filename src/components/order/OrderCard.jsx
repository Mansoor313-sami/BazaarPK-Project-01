import { Link } from 'react-router-dom';
import OrderStatusBadge from './OrderStatusBadge';
import { formatDate, formatPrice } from '../../utils/formatPrice';
import { getOrderSubtitle, getOrderTitle } from '../../utils/orderDisplay';

export default function OrderCard({ order }) {
  return (
    <Link className="order-card" to={`/orders/${order.id}`}>
      <div>
        <strong>{getOrderTitle(order)}</strong>
        <p>{getOrderSubtitle(order)}</p>
        <p>{formatDate(order.createdAt)} - {order.items?.length || 0} items</p>
      </div>
      <strong>{formatPrice(order.total)}</strong>
      <OrderStatusBadge status={order.orderStatus} />
    </Link>
  );
}

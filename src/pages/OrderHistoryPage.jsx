import EmptyState from '../components/ui/EmptyState';
import Loader from '../components/ui/Loader';
import OrderCard from '../components/order/OrderCard';
import { useOrders } from '../hooks/useOrders';

export default function OrderHistoryPage() {
  const { orders, loading } = useOrders();
  if (loading) return <Loader />;
  if (!orders.length) return <main className="section"><EmptyState title="No orders yet" action="Start Shopping" /></main>;
  return <main className="section stack"><h1>My Orders</h1>{orders.map((order) => <OrderCard order={order} key={order.id} />)}</main>;
}

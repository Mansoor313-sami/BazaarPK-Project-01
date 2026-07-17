import { useEffect } from 'react';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import EmptyState from '../components/ui/EmptyState';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { syncCartStock } from '../services/cartService';

export default function CartPage() {
  const { items, totals } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (!user || !items.length) return undefined;
    let active = true;
    Promise.all(items.map((item) => syncCartStock(user.uid, item))).catch(() => {
      if (!active) return;
    });
    return () => {
      active = false;
    };
  }, [user, items]);

  if (!items.length) return <main className="section"><EmptyState title="Your cart is empty" action="Continue Shopping" /></main>;
  return (
    <main className="section split-layout">
      <section className="stack">{items.map((item) => <CartItem item={item} key={item.productId} />)}</section>
      <CartSummary totals={totals} />
    </main>
  );
}

import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/formatPrice';

export default function CartSummary({ totals, checkout = true }) {
  const needed = Math.max(0, (totals.threshold || 5000) - totals.subtotal);
  return (
    <aside className="summary">
      <h3>Order Summary</h3>
      <p><span>Subtotal</span><strong>{formatPrice(totals.subtotal)}</strong></p>
      <p><span>Shipping</span><strong>{totals.shippingFee ? formatPrice(totals.shippingFee) : 'FREE'}</strong></p>
      {needed ? <small>Add {formatPrice(needed)} more for FREE delivery.</small> : <small className="success">Free delivery unlocked.</small>}
      <p className="total"><span>Total</span><strong>{formatPrice(totals.total)}</strong></p>
      {checkout ? <Link className="btn wide" to="/checkout">Proceed to Checkout</Link> : null}
    </aside>
  );
}

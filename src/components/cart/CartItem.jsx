import { Link } from 'react-router-dom';
import QuantitySelector from './QuantitySelector';
import Button from '../ui/Button';
import { formatPrice } from '../../utils/formatPrice';
import { removeFromCart, updateCartQuantity } from '../../services/cartService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../ui/Toast';
import Modal from '../ui/Modal';
import { useState } from 'react';

export default function CartItem({ item }) {
  const { user } = useAuth();
  const toast = useToast();
  const [confirmRemove, setConfirmRemove] = useState(false);

  async function remove() {
    try {
      await removeFromCart(user.uid, item.productId);
      toast.show('Item removed');
    } catch (error) {
      toast.show(error.message || 'Unable to remove item.', 'error');
    } finally {
      setConfirmRemove(false);
    }
  }

  async function changeQuantity(qty) {
    try {
      await updateCartQuantity(user.uid, item.productId, qty);
    } catch (error) {
      toast.show(error.message || 'Unable to update quantity.', 'error');
    }
  }

  return (
    <>
      <article className="cart-item">
        <img src={item.thumbnail} alt={item.title} loading="lazy" />
        <div>
          <Link to={`/products/${item.productId}`}><h3>{item.title}</h3></Link>
          <p>{formatPrice(item.pricePKR)}</p>
          {item.quantity > item.stock ? <small className="error">Quantity capped by current stock.</small> : null}
        </div>
        <QuantitySelector value={item.quantity} max={Math.max(Number(item.stock || 1), 1)} onChange={changeQuantity} />
        <strong>{formatPrice(item.pricePKR * item.quantity)}</strong>
        <Button className="btn ghost" onClick={() => setConfirmRemove(true)}>Remove</Button>
      </article>
      <Modal
        open={confirmRemove}
        title="Remove item?"
        confirmText="Remove"
        onClose={() => setConfirmRemove(false)}
        onConfirm={remove}
      >
        <p>{item.title} will be removed from your cart.</p>
      </Modal>
    </>
  );
}

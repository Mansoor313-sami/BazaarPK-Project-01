import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { addToCart } from '../services/cartService';
import { getProduct } from '../services/productService';
import { removeWishlist, subscribeWishlist } from '../services/wishlistService';
import { formatPrice } from '../utils/formatPrice';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';

export default function WishlistPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const toast = useToast();
  useEffect(() => subscribeWishlist(user.uid, setItems), [user]);
  if (!items.length) return <main className="section"><EmptyState title="Your wishlist is empty" action="Browse Products" /></main>;

  async function move(item) {
    try {
      const product = await getProduct(item.productId);
      if (!product) return toast.show('Product is no longer available', 'error');
      if (Number(product.stock || 0) <= 0) return toast.show(`${product.title} is out of stock`, 'error');
      await addToCart(user.uid, product, 1);
      toast.show('Added to cart');
    } catch (error) {
      toast.show(error.message, 'error');
    }
  }

  return (
    <main className="section stack">
      <div>
        <h1>My Wishlist</h1>
        <p className="muted">{items.length} saved product{items.length > 1 ? 's' : ''}</p>
      </div>
      <div className="grid products">
        {items.map((item) => (
          <article className="product-card wishlist-card" key={item.productId}>
            <Link to={`/products/${item.productId}`} className="product-image">
              <img src={item.thumbnail} alt={item.title || 'Wishlist product'} loading="lazy" />
            </Link>
            <div className="product-body">
              <Link to={`/products/${item.productId}`}><h3>{item.title || 'Product unavailable'}</h3></Link>
              <p>{item.brand || item.category || 'BazaarPK'}</p>
              <strong className="wishlist-price">{formatPrice(item.pricePKR)}</strong>
              {Number(item.stock) === 0 ? <small className="danger-text">Out of stock</small> : null}
              <div className="card-actions">
                <Button disabled={Number(item.stock) === 0} onClick={() => move(item)}><FiShoppingCart /> {Number(item.stock) === 0 ? 'Out of Stock' : 'Add to Cart'}</Button>
                <Button className="btn icon ghost" aria-label="Remove from wishlist" onClick={() => removeWishlist(user.uid, item.productId)}><FiTrash2 /></Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

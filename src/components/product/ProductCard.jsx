import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi';
import Button from '../ui/Button';
import { formatPrice } from '../../utils/formatPrice';
import { addToCart } from '../../services/cartService';
import { addWishlist } from '../../services/wishlistService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../ui/Toast';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleCart() {
    if (!user) return navigate('/login', { state: { from: location.pathname + location.search } });
    await addToCart(user.uid, product, 1);
    toast.show('Added to cart');
  }

  async function handleWishlist() {
    if (!user) return navigate('/login', { state: { from: location.pathname + location.search } });
    await addWishlist(user.uid, product);
    toast.show('Saved to wishlist');
  }

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-image">
        {product.discountPercentage ? <span className="discount">-{Math.round(product.discountPercentage)}%</span> : null}
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
      </Link>
      <div className="product-body">
        <Link to={`/products/${product.id}`}><h3>{product.title}</h3></Link>
        <p>{product.brand || product.category}</p>
        <div className="rating"><FiStar /> {Number(product.rating || 0).toFixed(1)}</div>
        <div className="price-line">
          <strong>{formatPrice(product.pricePKR)}</strong>
          {product.originalPricePKR > product.pricePKR ? <del>{formatPrice(product.originalPricePKR)}</del> : null}
        </div>
        <div className="card-actions">
          <Button onClick={handleCart} disabled={!product.stock}><FiShoppingCart /> Add</Button>
          <Button className="btn icon ghost" onClick={handleWishlist} aria-label="Wishlist"><FiHeart /></Button>
        </div>
      </div>
    </article>
  );
}

import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import ImageGallery from '../components/product/ImageGallery';
import ProductGrid from '../components/product/ProductGrid';
import QuantitySelector from '../components/cart/QuantitySelector';
import ReviewList from '../components/product/ReviewList';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import { formatPrice } from '../utils/formatPrice';
import { getProduct, getProducts } from '../services/productService';
import { addToCart } from '../services/cartService';
import { addWishlist } from '../services/wishlistService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';

export default function ProductDetail() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  useEffect(() => {
    getProduct(productId).then(async (item) => {
      setProduct(item);
      if (item) setRelated((await getProducts({ category: item.category, limit: 5 })).filter((p) => p.id !== item.id).slice(0, 4));
    });
  }, [productId]);

  if (!product) return <Loader />;

  async function addThen(next) {
    if (!user) return navigate('/login', { state: { from: location.pathname } });
    await addToCart(user.uid, product, qty);
    toast.show('Added to cart');
    if (next) navigate(next);
  }

  const stockClass = product.stock === 0 ? 'danger-text' : product.stock <= 3 ? 'warning-text' : 'success-text';

  return (
    <main className="section">
      <div className="detail-layout">
        <ImageGallery product={product} />
        <section className="detail-info">
          <p className="muted">{product.brand}</p>
          <h1>{product.title}</h1>
          <p>Rating {Number(product.rating || 0).toFixed(1)} - {product.reviews?.length || 0} reviews</p>
          <div className="price-hero">
            <strong>{formatPrice(product.pricePKR)}</strong>
            {product.originalPricePKR > product.pricePKR ? <del>{formatPrice(product.originalPricePKR)}</del> : null}
            <span className="discount">-{Math.round(product.discountPercentage || 0)}%</span>
          </div>
          <p className={stockClass}>{product.stock > 3 ? `In Stock (${product.stock} available)` : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}</p>
          <QuantitySelector value={qty} max={product.stock || 1} onChange={setQty} />
          <div className="row">
            <Button disabled={!product.stock} onClick={() => addThen()}>Add to Cart</Button>
            <Button disabled={!product.stock} className="btn accent" onClick={() => addThen('/checkout')}>Buy Now</Button>
            <Button className="btn ghost" onClick={async () => { if (!user) return navigate('/login'); await addWishlist(user.uid, product); toast.show('Saved to wishlist'); }}>Wishlist</Button>
          </div>
          <h2>Description</h2>
          <p>{product.description}</p>
          <p><strong>SKU:</strong> {product.sku}</p>
          <p><strong>Tags:</strong> {(product.tags || []).join(', ')}</p>
        </section>
      </div>
      <ReviewList reviews={product.reviews} />
      <section><h2>Related Products</h2><ProductGrid products={related} loading={false} /></section>
    </main>
  );
}

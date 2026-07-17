import ProductCard from './ProductCard';
import EmptyState from '../ui/EmptyState';

export default function ProductGrid({ products, loading, error }) {
  if (loading) return <div className="grid products skeleton-wrap">{Array.from({ length: 8 }).map((_, i) => <div className="skeleton-card" key={i} />)}</div>;
  if (error) return <EmptyState title={error} action="Refresh Products" />;
  if (!products.length) return <EmptyState title="No products found" action="Continue Shopping" />;
  return <div className="grid products">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}

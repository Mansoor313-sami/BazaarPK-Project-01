import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ProductGrid from '../components/product/ProductGrid';
import Button from '../components/ui/Button';
import { CATEGORIES } from '../utils/constants';
import { useProducts } from '../hooks/useProducts';
import { seedDatabase } from '../services/seedService';
import { useToast } from '../components/ui/Toast';

const HERO_SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1800&q=80',
    title: 'BazaarPK',
    text: 'Shop trusted products in PKR with Cash on Delivery across Pakistan.',
  },
  {
    image: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=1800&q=80',
    title: 'Fresh Deals Every Day',
    text: 'Discover electronics, groceries, beauty, home essentials, and more in one connected store.',
  },
  {
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=80',
    title: 'Shop Categories Faster',
    text: 'Search, filter, sort, wishlist, and checkout with a smooth Firestore-backed shopping flow.',
  },
  {
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1800&q=80',
    title: 'Secure Checkout',
    text: 'Choose Cash on Delivery or MockPay test-card payment for a complete checkout experience.',
  },
  {
    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1800&q=80',
    title: 'Track Every Order',
    text: 'View order history, payment status, delivery timeline, and product details from your account.',
  },
  {
    image: 'https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?auto=format&fit=crop&w=1800&q=80',
    title: 'Nationwide Delivery',
    text: 'Checkout supports Pakistani cities, provinces, local phone validation, and delivery details.',
  },
  {
    image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1800&q=80',
    title: 'Style Meets Value',
    text: 'Browse curated products with clear discounts, ratings, and PKR prices.',
  },
  {
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1800&q=80',
    title: 'Daily Essentials',
    text: 'From groceries to home needs, BazaarPK keeps everyday shopping simple.',
  },
  {
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1800&q=80',
    title: 'Admin Managed Store',
    text: 'Products, stock, orders, delivery, and payment status are managed through the admin panel.',
  },
  {
    image: 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?auto=format&fit=crop&w=1800&q=80',
    title: 'Built For Pakistan',
    text: 'A complete e-commerce project with local context, responsive UI, and real database workflows.',
  },
];

const BANNER_MESSAGES = [
  'Enjoy FREE delivery on all BazaarPK orders above Rs. 5,000 across Pakistan',
  'Your order will be carefully processed and delivered within 3 to 5 working business days',
  'Cash on Delivery is available nationwide, and our rider will call before delivery',
  'Track every order from your account with live status updates from pending to delivered',
];

export default function Home() {
  const [seeding, setSeeding] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [catalogVersion, setCatalogVersion] = useState(0);
  const featured = useProducts({ featured: true, limit: 8, catalogVersion });
  const best = useProducts({ sort: 'best', limit: 8, catalogVersion });
  const newest = useProducts({ sort: 'newest', limit: 8, catalogVersion });
  const toast = useToast();
  const loading = featured.loading || best.loading || newest.loading;
  const hasProducts = featured.products.length || best.products.length || newest.products.length;
  const loadError = featured.error || best.error || newest.error;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);


  async function seedNow() {
    setSeeding(true);
    try {
      const result = await seedDatabase();
      toast.show(result.skipped ? `Database already has ${result.count} products` : `Seeded ${result.count} products. Catalog refreshed.`);
      setCatalogVersion((value) => value + 1);
    } catch (error) {
      toast.show(error.code === 'permission-denied'
        ? 'Firestore blocked seeding. Make your user role admin or keep Firestore in test mode, then try again.'
        : error.message, 'error');
    } finally {
      setSeeding(false);
    }
  }

  return (
    <main>
      <section className="hero hero-slider">
        {HERO_SLIDES.map((slide, index) => (
          <div
            className={`hero-slide ${index === activeSlide ? 'active' : ''}`}
            style={{ backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.66), rgba(0,0,0,.2)), url("${slide.image}")` }}
            key={slide.image}
          />
        ))}
        <div className="hero-content">
          <h1>{HERO_SLIDES[activeSlide].title}</h1>
          <p>{HERO_SLIDES[activeSlide].text}</p>
          <Link className="btn" to="/products">Start Shopping</Link>
        </div>
        <div className="hero-dots" aria-label="Hero slider controls">
          {HERO_SLIDES.map((slide, index) => (
            <button
              className={index === activeSlide ? 'active' : ''}
              aria-label={`Show slide ${index + 1}`}
              key={slide.title}
              onClick={() => setActiveSlide(index)}
              type="button"
            />
          ))}
        </div>
      </section>
      <section className="shipping-banner info-ticker" aria-label="Store updates">
        <div className="ticker-track">
          {[...BANNER_MESSAGES, ...BANNER_MESSAGES].map((message, index) => <span key={`${message}-${index}`}>{message}</span>)}
        </div>
      </section>
      <section className="section">
        <h2>Shop By Category</h2>
        <div className="category-grid">{CATEGORIES.map((cat) => <Link key={cat} to={`/products?category=${cat}`}>{cat}</Link>)}</div>
      </section>
      {!loading && !hasProducts ? (
        <section className="section">
          <div className="first-run panel">
            <h2>{loadError ? 'Products could not load' : 'No products in Firestore yet'}</h2>
            <p>{loadError || 'Seed the catalog once from DummyJSON. Products will be converted to PKR and saved to Firestore, then the store will read from Firestore only.'}</p>
            <Button loading={seeding} onClick={seedNow}>Seed Database</Button>
            <small>If this says permission denied, make your user document role `admin` in Firestore or temporarily use Firestore test mode.</small>
          </div>
        </section>
      ) : (
        <>
          <section className="section"><h2>Featured Products</h2><ProductGrid {...featured} /></section>
          <section className="section"><h2>Best Sellers</h2><ProductGrid {...best} /></section>
          <section className="section"><h2>New Arrivals</h2><ProductGrid {...newest} /></section>
        </>
      )}
    </main>
  );
}

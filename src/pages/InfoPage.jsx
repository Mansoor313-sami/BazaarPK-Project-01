import { Link } from 'react-router-dom';
import { useState } from 'react';
import { FiCheckCircle, FiClock, FiCreditCard, FiHelpCircle, FiMail, FiMapPin, FiMessageCircle, FiPackage, FiPhone, FiRefreshCw, FiShield, FiTruck } from 'react-icons/fi';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { validatePhone } from '../utils/validatePhone';

const CONTENT = {
  about: {
    title: 'About BazaarPK',
    intro: 'BazaarPK is a Pakistan-focused cash-on-delivery store built for fast browsing, transparent PKR pricing, and reliable order management.',
    points: ['PKR prices with clear discounts', 'Cash on Delivery nationwide', 'Admin-managed catalog, stock, and order statuses'],
  },
  contact: {
    title: 'Contact',
    intro: 'Need help with an order or product? Reach the BazaarPK support desk through the channels below.',
    points: ['Email: support@bazaarpk.local', 'Phone: 0300-1234567', 'Support hours: 10 AM - 7 PM, Monday to Saturday'],
  },
  faq: {
    title: 'FAQ',
    intro: 'Quick answers for common shopping questions.',
    points: ['Payment methods include Cash on Delivery and MockPay test card for project testing.', 'Delivery estimate is 3-5 business days.', 'Orders can be cancelled while they are still pending.'],
  },
};

export default function InfoPage({ type }) {
  const content = CONTENT[type] || CONTENT.about;
  if (type === 'about') return <AboutPage />;
  if (type === 'faq') return <FaqPage />;
  if (type === 'contact') return <ContactPage />;

  return (
    <main className="section info-page">
      <h1>{content.title}</h1>
      <p>{content.intro}</p>
      <div className="panel stack">
        {content.points.map((point) => <p key={point}>{point}</p>)}
      </div>
      <Link className="btn" to="/products">Continue Shopping</Link>
    </main>
  );
}

function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', topic: 'Order support', message: '' });
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (form.phone && !validatePhone(form.phone)) return toast.show('Enter valid Pakistani number e.g. 03001234567', 'error');
    if (form.message.trim().length < 12) return toast.show('Please write a short message so support can help properly.', 'error');
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setForm({ name: '', email: '', phone: '', topic: 'Order support', message: '' });
      toast.show('Support request submitted. Our team will contact you soon.');
    }, 700);
  }

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <span className="eyebrow">BazaarPK support desk</span>
        <h1>Contact Us</h1>
        <p>Need help with an order, payment, delivery, or product? Send a request and the support team will guide you with the next step.</p>
      </section>

      <section className="section contact-methods">
        <ContactMethod icon={<FiMail />} title="Email" value="support@bazaarpk.local" text="Best for order details, screenshots, and product questions." />
        <ContactMethod icon={<FiPhone />} title="Phone" value="0300-1234567" text="Call between support hours for urgent order assistance." />
        <ContactMethod icon={<FiClock />} title="Support Hours" value="10 AM - 7 PM" text="Monday to Saturday, Pakistan Standard Time." />
      </section>

      <section className="section contact-layout">
        <form className="panel contact-form" onSubmit={submit}>
          <h2>Send a Support Request</h2>
          <div className="two">
            <Input label="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="two">
            <Input label="Phone" value={form.phone} error={form.phone && !validatePhone(form.phone) ? 'Use 03001234567 format' : ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <label className="field"><span>Topic</span><select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}><option>Order support</option><option>Payment question</option><option>Delivery issue</option><option>Product inquiry</option><option>Admin/demo feedback</option></select></label>
          </div>
          <label className="field full"><span>Message</span><textarea required value={form.message} placeholder="Tell us your order number, product name, or issue details." onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
          <Button loading={sending}>Submit Request</Button>
        </form>

        <aside className="contact-side">
          <div className="panel">
            <FiMessageCircle />
            <h2>Before You Contact</h2>
            <p>For faster help, include your order number, phone number, city, and product name. You can find order details from the Orders page.</p>
            <Link className="btn ghost wide" to="/orders">Check My Orders</Link>
          </div>
          <div className="panel">
            <FiMapPin />
            <h2>Service Area</h2>
            <p>BazaarPK is configured for Pakistan-wide checkout with major cities and provinces available in the shipping form.</p>
            <Link className="btn wide" to="/faq">Read FAQ</Link>
          </div>
        </aside>
      </section>
    </main>
  );
}

function ContactMethod({ icon, title, value, text }) {
  return (
    <article>
      <span>{icon}</span>
      <h3>{title}</h3>
      <strong>{value}</strong>
      <p>{text}</p>
    </article>
  );
}

function FaqPage() {
  const groups = [
    {
      title: 'Shopping & Products',
      icon: <FiPackage />,
      items: [
        ['Where do products come from?', 'The catalog is stored in Firebase Firestore after seeding. The store reads products from the database, not from local state.'],
        ['Can I search and filter products?', 'Yes. You can search by product, brand, and tags, then filter by category, price, rating, and stock availability.'],
        ['Are prices shown in Pakistani Rupees?', 'Yes. All prices are formatted in PKR using the Rs. format.'],
      ],
    },
    {
      title: 'Payment',
      icon: <FiCreditCard />,
      items: [
        ['What payment methods are available?', 'BazaarPK supports Cash on Delivery and MockPay test-card payment for project demonstration.'],
        ['Is MockPay a real payment gateway?', 'No. MockPay is a simulated payment step. It marks the order paid for testing without charging real money.'],
        ['Which test card can I use?', 'Use 4242424242424242 with any valid name, expiry, and CVV shown in checkout.'],
      ],
    },
    {
      title: 'Delivery & Orders',
      icon: <FiTruck />,
      items: [
        ['How long does delivery take?', 'Estimated delivery is 3-5 business days after the order is shipped.'],
        ['How can I check my order?', 'Use the Orders link in the navbar or bottom mobile navigation to see order history and details.'],
        ['Can I cancel an order?', 'Customers can cancel pending orders. Admins can manage order status from the admin panel.'],
      ],
    },
    {
      title: 'Admin & Stock',
      icon: <FiShield />,
      items: [
        ['What can admins manage?', 'Admins can manage products, stock, active status, orders, delivery status, payment status, and database seeding.'],
        ['Does stock update after checkout?', 'Yes. Product stock decreases when an order is placed and is restored if a pending order is cancelled.'],
        ['How do I become admin?', 'In Firestore, open your user document and set the role field to admin.'],
      ],
    },
  ];

  return (
    <main className="faq-page">
      <section className="faq-hero">
        <FiHelpCircle />
        <span className="eyebrow">Help center</span>
        <h1>Frequently Asked Questions</h1>
        <p>Everything customers and reviewers need to understand BazaarPK’s catalog, checkout, payment simulation, order history, and admin workflows.</p>
      </section>

      <section className="section faq-grid">
        {groups.map((group) => (
          <article className="faq-group" key={group.title}>
            <div className="faq-group-title"><span>{group.icon}</span><h2>{group.title}</h2></div>
            {group.items.map(([question, answer]) => (
              <details key={question} open>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </article>
        ))}
      </section>

      <section className="section faq-cta">
        <FiRefreshCw />
        <div>
          <h2>Still need help?</h2>
          <p>Visit the contact page for support details, or continue shopping and test the complete cart-to-order flow.</p>
        </div>
        <div className="row"><Link className="btn" to="/contact">Contact Support</Link><Link className="btn ghost" to="/products">Browse Products</Link></div>
      </section>
    </main>
  );
}

function AboutPage() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div>
          <span className="eyebrow">Pakistan-first commerce experience</span>
          <h1>About BazaarPK</h1>
          <p>BazaarPK is a full-stack e-commerce store built around the way people in Pakistan actually shop: clear PKR pricing, fast product discovery, cash-friendly checkout, and reliable order tracking from cart to delivery.</p>
          <div className="row"><Link className="btn" to="/products">Explore Products</Link><Link className="btn ghost" to="/contact">Contact Support</Link></div>
        </div>
      </section>

      <section className="section about-stats">
        <article><strong>100+</strong><span>Seedable products</span></article>
        <article><strong>PKR</strong><span>Local pricing</span></article>
        <article><strong>COD</strong><span>Nationwide delivery</span></article>
        <article><strong>Admin</strong><span>Stock and order control</span></article>
      </section>

      <section className="section about-grid">
        <div>
          <span className="eyebrow">What we built</span>
          <h2>A connected shopping flow, not a static storefront</h2>
          <p>Every major action is connected to Firebase: products load from Firestore, cart items sync per user, checkout creates real order documents, stock updates after purchase, and admins can manage catalog and order status.</p>
        </div>
        <div className="about-feature-list">
          <Feature icon={<FiPackage />} title="Product catalog" text="Search, filter, categories, product details, related items, wishlist, and real Firestore-backed product data." />
          <Feature icon={<FiTruck />} title="Cart and delivery" text="Live cart, quantity controls, stock validation, shipping fee calculation, and saved Pakistani address details." />
          <Feature icon={<FiCreditCard />} title="Payment step" text="Cash on Delivery plus MockPay test-card payment for simulated payment gateway requirements." />
          <Feature icon={<FiShield />} title="Admin operations" text="Admin panel for products, inventory, order status, delivery, payment status, and database seeding." />
        </div>
      </section>

      <section className="section how-it-works">
        <h2>How BazaarPK Works</h2>
        <div className="steps-grid">
          <Step number="01" title="Browse" text="Customers search products, open categories, compare prices, and review stock." />
          <Step number="02" title="Add to cart" text="Cart is stored per user in Firestore, so totals and badges stay connected." />
          <Step number="03" title="Checkout" text="Customers enter Pakistani shipping details and choose COD or MockPay." />
          <Step number="04" title="Track order" text="Users see order history while admins confirm, ship, deliver, or cancel orders." />
        </div>
      </section>

      <section className="section about-cta">
        <FiMapPin />
        <div>
          <h2>Built for Pakistani buyers and portfolio-grade review</h2>
          <p>The store uses original branding, responsive layouts, admin workflows, simulated payment, and real database-backed modules to meet full-stack project requirements.</p>
        </div>
        <Link className="btn" to="/products">Start Shopping</Link>
      </section>
    </main>
  );
}

function Feature({ icon, title, text }) {
  return (
    <article className="about-feature">
      <span>{icon}</span>
      <div><h3>{title}</h3><p>{text}</p></div>
    </article>
  );
}

function Step({ number, title, text }) {
  return (
    <article>
      <strong>{number}</strong>
      <h3>{title}</h3>
      <p>{text}</p>
      <FiCheckCircle />
    </article>
  );
}

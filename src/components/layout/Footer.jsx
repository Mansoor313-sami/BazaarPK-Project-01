import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <strong>Cash on Delivery Available Nationwide</strong>
      <nav>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/faq">FAQ</Link>
      </nav>
      <span>Free delivery above Rs. 5,000.</span>
    </footer>
  );
}

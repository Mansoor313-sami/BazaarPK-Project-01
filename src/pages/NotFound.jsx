import { Link } from 'react-router-dom';

export default function NotFound() {
  return <main className="section empty"><h1>Page not found</h1><Link className="btn" to="/">Go Home</Link></main>;
}

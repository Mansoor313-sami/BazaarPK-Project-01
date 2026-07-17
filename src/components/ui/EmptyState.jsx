import { FiPackage } from 'react-icons/fi';
import { Link } from 'react-router-dom';

export default function EmptyState({ title = 'Nothing here yet', action, to = '/products' }) {
  return (
    <div className="empty">
      <FiPackage />
      <h3>{title}</h3>
      {action ? <Link className="btn" to={to}>{action}</Link> : null}
    </div>
  );
}

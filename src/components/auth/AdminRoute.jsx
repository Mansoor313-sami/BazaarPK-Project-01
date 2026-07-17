import { Navigate } from 'react-router-dom';
import Loader from '../ui/Loader';
import { useAuth } from '../../hooks/useAuth';

export default function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user || !isAdmin) return <Navigate to="/" replace />;
  return children;
}

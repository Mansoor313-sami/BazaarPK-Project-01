import { useEffect, useState } from 'react';
import { getUserOrders } from '../services/orderService';
import { useAuth } from './useAuth';

export function useOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    setLoading(true);
    getUserOrders(user.uid).then((items) => active && setOrders(items)).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [user]);

  return { orders, loading };
}

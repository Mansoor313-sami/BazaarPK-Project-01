/* eslint-disable react/only-export-components */
import { createContext, useEffect, useMemo, useState } from 'react';
import { subscribeCart } from '../services/cartService';
import { totalsFor } from '../services/orderService';
import { getShippingSettings } from '../services/settingsService';
import { useAuth } from '../hooks/useAuth';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [shipping, setShipping] = useState({ fee: 200, threshold: 5000 });

  useEffect(() => {
    getShippingSettings().then(setShipping).catch(() => {});
    if (!user) {
      setItems([]);
      return undefined;
    }
    return subscribeCart(user.uid, setItems);
  }, [user]);

  const totals = useMemo(() => totalsFor(items, shipping.fee, shipping.threshold), [items, shipping]);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return <CartContext.Provider value={{ items, count, totals }}>{children}</CartContext.Provider>;
}

import { useEffect, useState } from 'react';
import { getProducts } from '../services/productService';

export function useProducts(filters) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const filterKey = JSON.stringify(filters);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getProducts(JSON.parse(filterKey))
      .then((items) => active && setProducts(items))
      .catch((err) => active && setError(err.message || 'Could not load products'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [filterKey]);

  return { products, loading, error };
}

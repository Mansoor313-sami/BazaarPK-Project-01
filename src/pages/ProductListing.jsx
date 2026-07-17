import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterSidebar from '../components/product/FilterSidebar';
import ProductGrid from '../components/product/ProductGrid';
import SortDropdown from '../components/product/SortDropdown';
import Pagination from '../components/ui/Pagination';
import { PAGE_SIZE } from '../utils/constants';
import { getCategories } from '../services/productService';
import { useProducts } from '../hooks/useProducts';

export default function ProductListing() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const filters = Object.fromEntries(params.entries());
  const paramsKey = params.toString();
  const { products, loading } = useProducts({ ...filters, limit: 200 });
  const paged = useMemo(() => products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [products, page]);

  useEffect(() => { getCategories().then(setCategories); }, []);
  useEffect(() => { setPage(1); }, [paramsKey]);

  function update(next) {
    const data = { ...filters, ...next };
    Object.keys(data).forEach((key) => !data[key] && delete data[key]);
    setParams(data);
  }

  return (
    <main className="section catalog-layout">
      <FilterSidebar filters={filters} categories={categories} onChange={update} onClear={() => setParams({})} />
      <section>
        <div className="toolbar">
          <input placeholder="Search title, brand, tags" value={filters.search || ''} onChange={(event) => update({ search: event.target.value })} />
          <SortDropdown value={filters.sort} onChange={(sort) => update({ sort })} />
        </div>
        <ProductGrid products={paged} loading={loading} />
        <Pagination page={page} total={products.length} perPage={PAGE_SIZE} onPage={setPage} />
      </section>
    </main>
  );
}

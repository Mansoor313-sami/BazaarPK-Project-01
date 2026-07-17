import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { deleteProduct, getProducts, updateProduct } from '../../services/productService';
import { formatPrice } from '../../utils/formatPrice';
import { useToast } from '../../components/ui/Toast';
import { useConfirm } from '../../hooks/useConfirm';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const toast = useToast();
  const { askConfirm, ConfirmModal } = useConfirm();
  async function load() { setProducts(await getProducts({ includeInactive: true, limit: 300 })); }
  useEffect(() => { load(); }, []);
  const visible = useMemo(() => products.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()) || p.category?.includes(search)), [products, search]);

  async function remove(id) {
    if (!(await askConfirm({ title: 'Delete product?', message: 'This product will be permanently removed from the catalog.', confirmText: 'Delete' }))) return;
    await deleteProduct(id);
    toast.show('Product deleted');
    load();
  }

  return (
    <div className="stack">
      <div className="row between"><h1>Products</h1><Link className="btn" to="/admin/products/new">Add Product</Link></div>
      <input placeholder="Search products or category" value={search} onChange={(e) => setSearch(e.target.value)} />
      <section className="panel table">
        {visible.map((p) => <div className="table-row" key={p.id}><img src={p.thumbnail} alt="" /><span>{p.title}</span><span>{p.category}</span><strong>{formatPrice(p.pricePKR)}</strong><span className={p.stock < 5 ? 'danger-text' : ''}>{p.stock}</span><span>{p.soldCount || 0}</span><label className="switch"><input type="checkbox" checked={!!p.isActive} onChange={async (e) => { await updateProduct(p.id, { isActive: e.target.checked }); load(); }} /></label><Link to={`/admin/products/edit/${p.id}`}>Edit</Link><Button className="btn danger" onClick={() => remove(p.id)}>Delete</Button></div>)}
      </section>
      {ConfirmModal}
    </div>
  );
}

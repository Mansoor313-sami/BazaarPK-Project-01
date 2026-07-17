import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { getProduct, saveProduct } from '../../services/productService';
import { CATEGORIES } from '../../utils/constants';
import { useToast } from '../../components/ui/Toast';

const empty = { title: '', description: '', category: 'smartphones', pricePKR: '', originalPricePKR: '', discountPercentage: 0, stock: 0, brand: '', thumbnail: '', images: '', tags: '', isFeatured: false, isActive: true };

export default function AdminProductForm() {
  const { id } = useParams();
  const [form, setForm] = useState(empty);
  const navigate = useNavigate();
  const toast = useToast();
  useEffect(() => { if (id) getProduct(id).then((p) => setForm({ ...p, images: (p.images || []).join('\n'), tags: (p.tags || []).join(', ') })); }, [id]);

  async function submit(event) {
    event.preventDefault();
    if (!form.title || !form.pricePKR || Number(form.stock) < 0) return toast.show('Please complete required fields', 'error');
    await saveProduct(id, form);
    toast.show('Product saved');
    navigate('/admin/products');
  }

  return (
    <form className="stack" onSubmit={submit}>
      <h1>{id ? 'Edit Product' : 'Add Product'}</h1>
      <section className="panel form-grid">
        <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <label className="field"><span>Category</span><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <Input label="Price PKR" type="number" required value={form.pricePKR} onChange={(e) => setForm({ ...form, pricePKR: e.target.value })} />
        <Input label="Original Price PKR" type="number" value={form.originalPricePKR} onChange={(e) => setForm({ ...form, originalPricePKR: e.target.value })} />
        <Input label="Discount %" type="number" value={form.discountPercentage} onChange={(e) => setForm({ ...form, discountPercentage: e.target.value })} />
        <Input label="Stock" type="number" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
        <Input label="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
        <Input label="Thumbnail URL" required value={form.thumbnail} onChange={(e) => setForm({ ...form, thumbnail: e.target.value })} />
        <label className="field full"><span>Description</span><textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <label className="field full"><span>Image URLs, one per line</span><textarea value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} /></label>
        <Input label="Tags, comma separated" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
        <label className="checkbox"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured</label>
        <label className="checkbox"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
      </section>
      {form.thumbnail ? <img className="preview" src={form.thumbnail} alt="Preview" /> : null}
      <Button>Save Product</Button>
    </form>
  );
}

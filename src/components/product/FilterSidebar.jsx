import Button from '../ui/Button';

export default function FilterSidebar({ filters, categories, onChange, onClear }) {
  return (
    <aside className="filters">
      <h3>Filters</h3>
      <label>Category
        <select value={filters.category || ''} onChange={(e) => onChange({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </label>
      <div className="two">
        <label>Min<input type="number" value={filters.minPrice || ''} onChange={(e) => onChange({ minPrice: e.target.value })} /></label>
        <label>Max<input type="number" value={filters.maxPrice || ''} onChange={(e) => onChange({ maxPrice: e.target.value })} /></label>
      </div>
      <label>Rating
        <select value={filters.rating || ''} onChange={(e) => onChange({ rating: e.target.value })}>
          <option value="">Any</option>
          <option value="4">4 stars and up</option>
          <option value="3">3 stars and up</option>
        </select>
      </label>
      <label className="checkbox"><input type="checkbox" checked={!!filters.inStock} onChange={(e) => onChange({ inStock: e.target.checked ? '1' : '' })} /> In stock only</label>
      <Button className="btn ghost" onClick={onClear}>Clear All Filters</Button>
    </aside>
  );
}

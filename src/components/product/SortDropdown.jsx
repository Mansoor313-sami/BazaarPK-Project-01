export default function SortDropdown({ value, onChange }) {
  return (
    <select value={value || 'newest'} onChange={(event) => onChange(event.target.value)} aria-label="Sort products">
      <option value="newest">Newest</option>
      <option value="priceAsc">Price Low to High</option>
      <option value="priceDesc">Price High to Low</option>
      <option value="best">Best Selling</option>
      <option value="rated">Top Rated</option>
    </select>
  );
}

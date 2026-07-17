import Button from '../ui/Button';

export default function QuantitySelector({ value, min = 1, max = 99, onChange }) {
  return (
    <div className="qty">
      <Button className="btn icon ghost" disabled={value <= min} onClick={() => onChange(value - 1)}>-</Button>
      <input value={value} onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || min)))} />
      <Button className="btn icon ghost" disabled={value >= max} onClick={() => onChange(value + 1)}>+</Button>
    </div>
  );
}

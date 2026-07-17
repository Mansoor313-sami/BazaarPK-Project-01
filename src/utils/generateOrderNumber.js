export function generateOrderNumber(sequence = Math.floor(Math.random() * 9999) + 1) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `BPK-${y}${m}${d}-${String(sequence).padStart(4, '0')}`;
}

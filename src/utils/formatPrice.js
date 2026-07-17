export function formatPrice(value = 0) {
  return `Rs. ${Math.round(Number(value) || 0).toLocaleString('en-PK')}`;
}

export function formatDate(value) {
  const date = value?.toDate ? value.toDate() : new Date(value || Date.now());
  return date.toLocaleString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

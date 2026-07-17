export function getOrderTitle(order) {
  const firstItem = order?.items?.[0];
  if (!firstItem) return 'Order';
  const remaining = Math.max(0, (order.items?.length || 1) - 1);
  return remaining ? `${firstItem.title} + ${remaining} more` : firstItem.title;
}

export function getOrderSubtitle(order) {
  return `${order?.orderNumber || 'Order'} · ID: ${order?.id || 'pending'}`;
}

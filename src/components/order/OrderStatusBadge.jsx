export default function OrderStatusBadge({ status }) {
  return <span className={`status ${status}`}>{status}</span>;
}

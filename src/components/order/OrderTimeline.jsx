import { ORDER_STATUSES } from '../../utils/constants';
import { formatDate } from '../../utils/formatPrice';

export default function OrderTimeline({ order }) {
  const active = ORDER_STATUSES.indexOf(order.orderStatus);
  return (
    <div className="timeline">
      {ORDER_STATUSES.filter((status) => status !== 'cancelled').map((status, index) => {
        const entry = order.statusHistory?.find((item) => item.status === status);
        return (
          <div className={index <= active ? 'active' : ''} key={status}>
            <span />
            <strong>{status}</strong>
            {entry?.timestamp ? <small>{formatDate(entry.timestamp)}</small> : null}
          </div>
        );
      })}
    </div>
  );
}

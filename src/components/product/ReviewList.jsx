import { formatDate } from '../../utils/formatPrice';

export default function ReviewList({ reviews = [] }) {
  return (
    <section>
      <h2>Customer Reviews</h2>
      <div className="stack">
        {reviews.length ? reviews.map((review, index) => (
          <article className="panel" key={`${review.reviewerName}-${index}`}>
            <strong>{review.reviewerName || 'Customer'} - {review.rating}/5</strong>
            <p>{review.comment}</p>
            {review.date ? <small>{formatDate(review.date)}</small> : null}
          </article>
        )) : <p className="muted">No reviews yet.</p>}
      </div>
    </section>
  );
}

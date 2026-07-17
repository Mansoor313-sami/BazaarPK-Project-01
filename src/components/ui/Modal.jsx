import Button from './Button';

export default function Modal({ open, title, children, onClose, onConfirm, confirmText = 'Confirm' }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal" role="dialog" aria-modal="true">
        <h3>{title}</h3>
        <div>{children}</div>
        <div className="row end">
          <Button className="btn ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={onConfirm}>{confirmText}</Button>
        </div>
      </section>
    </div>
  );
}

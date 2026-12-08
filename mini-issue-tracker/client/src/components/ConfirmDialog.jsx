import { AlertTriangle, X } from 'lucide-react';
export default function ConfirmDialog({ issue, onCancel, onConfirm, busy }) {
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}><div className="modal confirm-modal">
    <button className="icon-btn modal-close" onClick={onCancel}><X/></button><div className="confirm-icon"><AlertTriangle/></div>
    <h2>Delete this issue?</h2><p>“{issue.title}” will be permanently removed. This action cannot be undone.</p>
    <div className="modal-actions"><button className="btn btn-ghost" onClick={onCancel}>Keep issue</button><button className="btn btn-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete issue'}</button></div>
  </div></div>;
}

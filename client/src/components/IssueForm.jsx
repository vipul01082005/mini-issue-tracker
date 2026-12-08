import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
const blank = { title: '', description: '', priority: 'medium', status: 'open' };
export default function IssueForm({ initial, onClose, onSave, saving }) {
  const [form, setForm] = useState(initial || blank);
  const [error, setError] = useState('');
  useEffect(() => setForm(initial || blank), [initial]);
  const change = (e) => setForm((v) => ({ ...v, [e.target.name]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) return setError('Title must be at least 3 characters.');
    setError('');
    try { await onSave({ ...form, title: form.title.trim(), description: form.description.trim() }); }
    catch (err) { setError(err.response?.data?.message || 'Could not save issue.'); }
  };
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <form className="modal" onSubmit={submit}>
      <div className="modal-head"><div><p className="eyebrow">{initial ? 'UPDATE RECORD' : 'NEW RECORD'}</p><h2>{initial ? 'Edit issue' : 'Create an issue'}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
      <label>Title<input name="title" autoFocus maxLength="100" value={form.title} onChange={change} placeholder="What needs to be fixed?" required/></label>
      <label>Description<textarea name="description" maxLength="1000" rows="4" value={form.description} onChange={change} placeholder="Add context, steps, or details..."/></label>
      <div className="form-grid"><label>Priority<select name="priority" value={form.priority} onChange={change}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
      <label>Status<select name="status" value={form.status} onChange={change}><option value="open">Open</option><option value="in-progress">In progress</option><option value="resolved">Resolved</option></select></label></div>
      {error && <p className="form-error">{error}</p>}
      <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : initial ? 'Save changes' : 'Create issue'}</button></div>
    </form>
  </div>;
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, ListTodo, CircleCheck, Clock3, SearchX, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import IssueCard from '../components/IssueCard.jsx';
import IssueForm from '../components/IssueForm.jsx';
import IssueFilters from '../components/IssueFilters.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { issuesApi } from '../api/issues.api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Dashboard() {
  const { user } = useAuth(); const { toast } = useToast();
  const [issues, setIssues] = useState([]); const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', status: '', priority: '' });
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [modal, setModal] = useState(null); const [saving, setSaving] = useState(false); const [deleting, setDeleting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const query = useMemo(() => filters, [filters]);
  const load = useCallback(async (page = 1) => {
    setLoading(true); setError('');
    try {
      const params = Object.fromEntries(Object.entries({ ...query, page, limit: 9 }).filter(([, v]) => v !== ''));
      const { data } = await issuesApi.list(params);
      setIssues(data.data.issues); setPagination(data.data.pagination);
    } catch (err) { setError(err.response?.data?.message || 'Could not load issues.'); }
    finally { setLoading(false); }
  }, [query]);
  useEffect(() => { const timer = setTimeout(() => load(1), 300); return () => clearTimeout(timer); }, [load]);
  const save = async (payload) => {
    setSaving(true);
    try {
      if (modal?.issue) { await issuesApi.update(modal.issue._id, payload); toast('Issue updated'); }
      else { await issuesApi.create(payload); toast('Issue created'); }
      setModal(null); await load(1);
    } finally { setSaving(false); }
  };
  const remove = async () => {
    setDeleting(true);
    try { await issuesApi.remove(pendingDelete._id); toast('Issue deleted'); setPendingDelete(null); await load(Math.min(pagination.page, Math.max(1, pagination.pages))); }
    catch (err) { toast(err.response?.data?.message || 'Could not delete issue', 'error'); }
    finally { setDeleting(false); }
  };
  const openCount = issues.filter((x) => x.status === 'open').length;
  const activeCount = issues.filter((x) => x.status === 'in-progress').length;
  const resolvedCount = issues.filter((x) => x.status === 'resolved').length;
  return <div className="app-shell"><Navbar/><main className="dashboard">
    <div className="welcome-row"><div><p className="eyebrow">WORKSPACE / OVERVIEW</p><h1>Good to see you, {user?.name?.split(' ')[0]}.</h1><p className="muted">A little progress adds up. Here's what's on your plate.</p></div><button className="btn btn-primary" onClick={() => setModal({})}><Plus size={18}/> New issue</button></div>
    <section className="stats-grid"><div className="stat-card"><span className="stat-icon indigo"><ListTodo/></span><div><small>Open on this page</small><strong>{openCount}</strong></div><span className="stat-caption">Needs attention</span></div><div className="stat-card"><span className="stat-icon amber"><Clock3/></span><div><small>In progress</small><strong>{activeCount}</strong></div><span className="stat-caption">Moving forward</span></div><div className="stat-card"><span className="stat-icon green"><CircleCheck/></span><div><small>Resolved</small><strong>{resolvedCount}</strong></div><span className="stat-caption">Nicely done</span></div></section>
    <section className="issues-section"><div className="section-heading"><div><p className="eyebrow">YOUR WORK QUEUE</p><h2>All issues <span>{pagination.total}</span></h2></div></div>
      <IssueFilters filters={filters} setFilters={setFilters} total={pagination.total}/>
      {loading ? <div className="loading-state"><div className="spinner"/><p>Gathering your issues…</p></div> : error ? <div className="empty-state"><p>{error}</p><button className="btn btn-ghost" onClick={() => load(pagination.page)}>Try again</button></div> :
      issues.length ? <div className="issue-grid">{issues.map((issue) => <IssueCard key={issue._id} issue={issue} onEdit={(item) => setModal({ issue: item })} onDelete={setPendingDelete}/>)}</div> :
      <div className="empty-state"><span className="empty-icon"><SearchX/></span><h3>{filters.search || filters.status || filters.priority ? 'No matching issues' : 'Your board is clear'}</h3><p>{filters.search || filters.status || filters.priority ? 'Try adjusting your search or filters.' : 'Create your first issue and give that task a home.'}</p>{!filters.search && !filters.status && !filters.priority && <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={17}/> Create first issue</button>}</div>}
      {!loading && pagination.pages > 1 && <div className="pagination"><span>Page {pagination.page} of {pagination.pages}</span><div><button className="icon-btn" disabled={pagination.page <= 1} onClick={() => load(pagination.page - 1)}><ChevronLeft/></button><button className="icon-btn" disabled={pagination.page >= pagination.pages} onClick={() => load(pagination.page + 1)}><ChevronRight/></button></div></div>}
    </section><footer className="footer-note">IssueFlow <span>·</span> Keep moving, one issue at a time.</footer>
  </main>
  {modal && <IssueForm initial={modal.issue} onClose={() => setModal(null)} onSave={save} saving={saving}/>}
  {pendingDelete && <ConfirmDialog issue={pendingDelete} onCancel={() => setPendingDelete(null)} onConfirm={remove} busy={deleting}/>}
  </div>;
}

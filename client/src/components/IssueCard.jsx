import { CalendarDays, Pencil, Trash2 } from 'lucide-react';
export default function IssueCard({ issue, onEdit, onDelete }) {
  return <article className="issue-card">
    <div className="issue-top"><span className={`priority priority-${issue.priority}`}><i/> {issue.priority}</span><span className={`status status-${issue.status}`}>{issue.status === 'in-progress' ? 'In progress' : issue.status}</span></div>
    <h3>{issue.title}</h3><p className="issue-description">{issue.description || 'No description provided.'}</p>
    <div className="issue-foot"><span><CalendarDays size={14}/> {new Date(issue.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
      <div><button className="icon-btn" title="Edit issue" onClick={() => onEdit(issue)}><Pencil size={16}/></button><button className="icon-btn danger-hover" title="Delete issue" onClick={() => onDelete(issue)}><Trash2 size={16}/></button></div>
    </div>
  </article>;
}

export default function IssueFilters({ filters, setFilters, total }) {
  return <div className="filters"><div className="search-wrap"><span>⌕</span><input value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))} placeholder="Search issues by title…"/></div>
    <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}><option value="">All statuses</option><option value="open">Open</option><option value="in-progress">In progress</option><option value="resolved">Resolved</option></select>
    <select value={filters.priority} onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}><option value="">All priorities</option><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option></select>
    <span className="result-count">{total} {total === 1 ? 'issue' : 'issues'}</span>
  </div>;
}

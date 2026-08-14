import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { incidentsApi } from '../api/client';
import { StatusBadge, PriorityBadge, formatDate } from '../utils/badges';

export default function IncidentList() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });

  useEffect(() => {
    loadIncidents();
  }, [filters.status, filters.priority]);

  async function loadIncidents() {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.search) params.search = filters.search;

      const res = await incidentsApi.getAll(params);
      setIncidents(res.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    loadIncidents();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">🎫 Incidents</h2>
          <p className="text-gray-500 mt-1">{incidents.length} ticket(s) found</p>
        </div>
        <Link to="/incidents/new" className="btn-primary text-center">
          ➕ New Ticket
        </Link>
      </div>

      <div className="card">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="🔍 Search incidents..."
            className="input-field flex-1"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select
            className="input-field sm:w-40"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="open">🔴 Open</option>
            <option value="in_progress">🟡 In Progress</option>
            <option value="resolved">🟢 Resolved</option>
            <option value="closed">⚫ Closed</option>
          </select>
          <select
            className="input-field sm:w-40"
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          >
            <option value="">All Priority</option>
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🟠 High</option>
            <option value="critical">🔴 Critical</option>
          </select>
          <button type="submit" className="btn-primary">
            🔍 Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <span className="text-4xl animate-pulse">⏳</span>
        </div>
      ) : incidents.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">📭</div>
          <p className="text-gray-500">No incidents found</p>
          <Link to="/incidents/new" className="btn-primary inline-block mt-4">
            ➕ Create First Ticket
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <Link
              key={inc._id}
              to={`/incidents/${inc._id}`}
              className="card block hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900 truncate">{inc.title}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{inc.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    <span>👤 {inc.reporter}</span>
                    <span>📁 {inc.category}</span>
                    <span>🕐 {formatDate(inc.createdAt)}</span>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <StatusBadge status={inc.status} />
                  <PriorityBadge priority={inc.priority} />
                  {inc.aiAnalysis?.summary && <span className="badge bg-purple-100 text-purple-800">🤖 AI</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

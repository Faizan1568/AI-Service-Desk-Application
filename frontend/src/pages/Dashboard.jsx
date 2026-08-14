import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { incidentsApi } from '../api/client';
import { StatusBadge, PriorityBadge, formatDate } from '../utils/badges';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentIncidents, setRecentIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, incidentsRes] = await Promise.all([
          incidentsApi.getStats(),
          incidentsApi.getAll({}),
        ]);
        setStats(statsRes.data.data);
        setRecentIncidents(incidentsRes.data.data.slice(0, 5));
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-4xl animate-pulse">⏳</div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Tickets', value: stats?.total || 0, emoji: '🎫', color: 'bg-blue-50 text-blue-700' },
    { label: 'Open', value: stats?.open || 0, emoji: '🔴', color: 'bg-red-50 text-red-700' },
    { label: 'In Progress', value: stats?.inProgress || 0, emoji: '🟡', color: 'bg-yellow-50 text-yellow-700' },
    { label: 'Resolved', value: stats?.resolved || 0, emoji: '🟢', color: 'bg-green-50 text-green-700' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">📊 Dashboard</h2>
        <p className="text-gray-500 mt-1">Overview of your service desk operations</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className={`card ${card.color}`}>
            <div className="text-3xl mb-2">{card.emoji}</div>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="text-sm opacity-80">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">🕐 Recent Incidents</h3>
            <Link to="/incidents" className="text-sm text-primary-600 hover:underline">
              View all →
            </Link>
          </div>

          {recentIncidents.length === 0 ? (
            <p className="text-gray-500 text-center py-8">📭 No incidents yet</p>
          ) : (
            <div className="space-y-3">
              {recentIncidents.map((inc) => (
                <Link
                  key={inc._id}
                  to={`/incidents/${inc._id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 border border-gray-100 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">{inc.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{formatDate(inc.createdAt)}</p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <StatusBadge status={inc.status} />
                      <PriorityBadge priority={inc.priority} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">🚀 Quick Actions</h3>
          <div className="grid gap-3">
            <Link
              to="/incidents/new"
              className="flex items-center gap-3 p-4 rounded-lg bg-primary-50 hover:bg-primary-100 transition"
            >
              <span className="text-2xl">➕</span>
              <div>
                <p className="font-medium text-primary-900">Create New Ticket</p>
                <p className="text-sm text-primary-700">Submit a new support incident</p>
              </div>
            </Link>
            <Link
              to="/incidents"
              className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition"
            >
              <span className="text-2xl">🎫</span>
              <div>
                <p className="font-medium text-gray-900">Manage Incidents</p>
                <p className="text-sm text-gray-600">View and update existing tickets</p>
              </div>
            </Link>
            <Link
              to="/knowledge"
              className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition"
            >
              <span className="text-2xl">📚</span>
              <div>
                <p className="font-medium text-gray-900">Knowledge Base</p>
                <p className="text-sm text-gray-600">Browse support articles</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { incidentsApi } from '../api/client';
import { StatusBadge, PriorityBadge, formatDate } from '../utils/badges';

export default function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [showResolve, setShowResolve] = useState(false);
  const [resolution, setResolution] = useState({ summary: '', steps: [''], resolvedBy: '' });
  const [suggesting, setSuggesting] = useState(false);

  useEffect(() => {
    loadIncident();
  }, [id]);

  async function loadIncident() {
    setLoading(true);
    try {
      const res = await incidentsApi.getById(id);
      setIncident(res.data.data);
    } catch (err) {
      toast.error(err.message);
      navigate('/incidents');
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    try {
      const res = await incidentsApi.analyze(id);
      setIncident(res.data.data);
      toast.success('🤖 AI analysis complete!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleFindSimilar() {
    try {
      const res = await incidentsApi.findSimilar(id);
      setSimilar(res.data.data);
      if (res.data.data.length === 0) toast('🔍 No similar incidents found');
      else toast.success(`🔍 Found ${res.data.data.length} similar incident(s)`);
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleSuggestResolution() {
    setSuggesting(true);
    try {
      const res = await incidentsApi.suggestResolution(id);
      const data = res.data.data;
      setResolution({
        summary: data.summary,
        steps: data.steps.length ? data.steps : [''],
        resolvedBy: 'Support Engineer',
      });
      setShowResolve(true);
      toast.success('💡 AI resolution suggestion loaded!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSuggesting(false);
    }
  }

  async function handleResolve(e) {
    e.preventDefault();
    try {
      const res = await incidentsApi.resolve(id, {
        summary: resolution.summary,
        steps: resolution.steps.filter(Boolean),
        resolvedBy: resolution.resolvedBy || 'Support Engineer',
      });
      setIncident(res.data.data);
      setShowResolve(false);
      toast.success('🎉 Incident resolved!');
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleStatusChange(status) {
    try {
      const res = await incidentsApi.update(id, { status });
      setIncident(res.data.data);
      toast.success(`✅ Status updated to ${status}`);
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete() {
    if (!confirm('🗑️ Delete this incident?')) return;
    try {
      await incidentsApi.delete(id);
      toast.success('🗑️ Incident deleted');
      navigate('/incidents');
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="text-4xl animate-pulse">⏳</span>
      </div>
    );
  }

  if (!incident) return null;

  const ai = incident.aiAnalysis;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <Link to="/incidents" className="text-sm text-primary-600 hover:underline">
            ← Back to incidents
          </Link>
          <h2 className="text-2xl font-bold text-gray-900 mt-2">{incident.title}</h2>
          <div className="flex flex-wrap gap-2 mt-3">
            <StatusBadge status={incident.status} />
            <PriorityBadge priority={incident.priority} />
            <span className="badge bg-blue-100 text-blue-800">📁 {incident.category}</span>
            {incident.tags?.map((tag) => (
              <span key={tag} className="badge bg-gray-100 text-gray-700">
                🏷️ {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={handleAnalyze} disabled={analyzing} className="btn-primary">
            {analyzing ? '⏳ Analyzing...' : '🤖 AI Analyze'}
          </button>
          <button onClick={handleFindSimilar} className="btn-secondary">
            🔍 Find Similar
          </button>
          {incident.status !== 'resolved' && (
            <button onClick={() => setShowResolve(!showResolve)} className="btn-secondary">
              ✅ Resolve
            </button>
          )}
          <button onClick={handleDelete} className="btn-danger">
            🗑️
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h3 className="font-semibold text-lg mb-3">📋 Description</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{incident.description}</p>
            <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t text-sm text-gray-500">
              <span>👤 {incident.reporter}</span>
              <span>🕐 Created: {formatDate(incident.createdAt)}</span>
              <span>🔄 Updated: {formatDate(incident.updatedAt)}</span>
            </div>
          </div>

          {ai?.summary && (
            <div className="card border-l-4 border-purple-500">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                🤖 AI Analysis
                {ai.provider && (
                  <span className="text-xs font-normal text-gray-400">via {ai.provider}</span>
                )}
              </h3>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">📝 Summary</p>
                  <p className="text-gray-800 mt-1">{ai.summary}</p>
                </div>

                {ai.rootCauseHypothesis && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">🔍 Root Cause Hypothesis</p>
                    <p className="text-gray-800 mt-1">{ai.rootCauseHypothesis}</p>
                  </div>
                )}

                {ai.investigationSteps?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">🕵️ Investigation Steps</p>
                    <ol className="list-decimal list-inside mt-1 space-y-1">
                      {ai.investigationSteps.map((step, i) => (
                        <li key={i} className="text-gray-800">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {ai.recommendedActions?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">💡 Recommended Actions</p>
                    <ul className="list-disc list-inside mt-1 space-y-1">
                      {ai.recommendedActions.map((action, i) => (
                        <li key={i} className="text-gray-800">
                          {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {ai.relatedArticleIds?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">📚 Related Knowledge Articles</p>
                    <div className="space-y-2">
                      {ai.relatedArticleIds.map((article) => (
                        <div key={article._id} className="p-3 bg-blue-50 rounded-lg">
                          <p className="font-medium text-blue-900">{article.title}</p>
                          <p className="text-sm text-blue-700 mt-1 line-clamp-2">{article.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {incident.resolution?.summary && (
            <div className="card border-l-4 border-green-500">
              <h3 className="font-semibold text-lg mb-3">✅ Resolution</h3>
              <p className="text-gray-800">{incident.resolution.summary}</p>
              {incident.resolution.steps?.length > 0 && (
                <ol className="list-decimal list-inside mt-3 space-y-1">
                  {incident.resolution.steps.map((step, i) => (
                    <li key={i} className="text-gray-700">
                      {step}
                    </li>
                  ))}
                </ol>
              )}
              <p className="text-sm text-gray-500 mt-3">
                👤 {incident.resolution.resolvedBy} • 🕐 {formatDate(incident.resolution.resolvedAt)}
              </p>
            </div>
          )}

          {similar.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-lg mb-3">🔗 Similar Incidents</h3>
              <div className="space-y-2">
                {similar.map((s) => (
                  <div key={s.id} className="p-3 bg-yellow-50 rounded-lg">
                    <div className="flex justify-between">
                      <Link to={`/incidents/${s.id}`} className="font-medium text-yellow-900 hover:underline">
                        View Incident
                      </Link>
                      <span className="text-sm text-yellow-700">
                        {Math.round(s.similarityScore * 100)}% match
                      </span>
                    </div>
                    <p className="text-sm text-yellow-800 mt-1">{s.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold mb-3">⚙️ Actions</h3>
            <div className="space-y-2">
              <label className="text-sm text-gray-500">Update Status</label>
              <select
                className="input-field"
                value={incident.status}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                <option value="open">🔴 Open</option>
                <option value="in_progress">🟡 In Progress</option>
                <option value="resolved">🟢 Resolved</option>
                <option value="closed">⚫ Closed</option>
              </select>
            </div>
          </div>

          {showResolve && incident.status !== 'resolved' && (
            <div className="card">
              <h3 className="font-semibold mb-3">✅ Record Resolution</h3>
              <form onSubmit={handleResolve} className="space-y-3">
                <button
                  type="button"
                  onClick={handleSuggestResolution}
                  disabled={suggesting}
                  className="btn-secondary w-full text-sm"
                >
                  {suggesting ? '⏳ Suggesting...' : '🤖 AI Suggest Resolution'}
                </button>
                <textarea
                  required
                  rows={3}
                  className="input-field resize-none"
                  placeholder="Resolution summary..."
                  value={resolution.summary}
                  onChange={(e) => setResolution({ ...resolution, summary: e.target.value })}
                />
                <input
                  type="text"
                  className="input-field"
                  placeholder="Resolved by..."
                  value={resolution.resolvedBy}
                  onChange={(e) => setResolution({ ...resolution, resolvedBy: e.target.value })}
                />
                <button type="submit" className="btn-primary w-full">
                  🎉 Mark as Resolved
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

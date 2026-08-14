import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { incidentsApi } from '../api/client';

export default function IncidentForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    reporter: '',
    priority: 'medium',
    category: '',
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await incidentsApi.create(form);
      toast.success('✅ Ticket created! Running AI analysis...');

      try {
        await incidentsApi.analyze(res.data.data._id);
        toast.success('🤖 AI analysis complete!');
      } catch {
        toast.error('⚠️ Ticket created but AI analysis failed. Check API key.');
      }

      navigate(`/incidents/${res.data.data._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">➕ New Support Ticket</h2>
        <p className="text-gray-500 mt-1">Describe your issue — AI will analyze it automatically 🤖</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">📝 Title *</label>
          <input
            type="text"
            required
            maxLength={200}
            className="input-field"
            placeholder="Brief summary of the issue"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">📋 Description *</label>
          <textarea
            required
            rows={5}
            maxLength={5000}
            className="input-field resize-none"
            placeholder="Detailed description: what happened, when, error messages, steps to reproduce..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">👤 Reporter</label>
            <input
              type="text"
              className="input-field"
              placeholder="Your name"
              value={form.reporter}
              onChange={(e) => setForm({ ...form, reporter: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">⚡ Priority</label>
            <select
              className="input-field"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🟠 High</option>
              <option value="critical">🔴 Critical</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">📁 Category</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. Network, Email, Hardware (AI will suggest if blank)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? '⏳ Creating...' : '🚀 Submit & Analyze with AI'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

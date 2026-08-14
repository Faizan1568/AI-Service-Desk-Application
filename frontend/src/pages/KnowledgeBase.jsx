import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { knowledgeApi } from '../api/client';
import { formatDate } from '../utils/badges';

export default function KnowledgeBase() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', category: '', tags: '' });

  useEffect(() => {
    loadArticles();
  }, []);

  async function loadArticles(searchTerm = '') {
    setLoading(true);
    try {
      const params = searchTerm ? { search: searchTerm } : {};
      const res = await knowledgeApi.getAll(params);
      setArticles(res.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    loadArticles(search);
  }

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await knowledgeApi.create({
        ...form,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      toast.success('✅ Article created!');
      setForm({ title: '', content: '', category: '', tags: '' });
      setShowForm(false);
      loadArticles();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('🗑️ Delete this article?')) return;
    try {
      await knowledgeApi.delete(id);
      toast.success('🗑️ Article deleted');
      loadArticles();
    } catch (err) {
      toast.error(err.message);
    }
  }

  const categories = [...new Set(articles.map((a) => a.category))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">📚 Knowledge Base</h2>
          <p className="text-gray-500 mt-1">{articles.length} article(s) • AI uses these for incident matching</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? '✖️ Cancel' : '➕ Add Article'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card space-y-4">
          <h3 className="font-semibold">📝 New Knowledge Article</h3>
          <input
            type="text"
            required
            className="input-field"
            placeholder="📚 Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            required
            rows={4}
            className="input-field resize-none"
            placeholder="📄 Content (resolution steps, procedures...)"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              className="input-field"
              placeholder="📁 Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <input
              type="text"
              className="input-field"
              placeholder="🏷️ Tags (comma separated)"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary">
            ✅ Save Article
          </button>
        </form>
      )}

      <div className="card">
        <form onSubmit={handleSearch} className="flex gap-3">
          <input
            type="text"
            className="input-field flex-1"
            placeholder="🔍 Search knowledge base..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            🔍 Search
          </button>
        </form>
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => loadArticles()}
            className="badge bg-primary-100 text-primary-800 cursor-pointer hover:bg-primary-200"
          >
            📂 All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setArticles(articles.filter((a) => a.category === cat));
              }}
              className="badge bg-gray-100 text-gray-700 cursor-pointer hover:bg-gray-200"
            >
              📁 {cat}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <span className="text-4xl animate-pulse">⏳</span>
        </div>
      ) : articles.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">📭</div>
          <p className="text-gray-500">No articles found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article) => (
            <div key={article._id} className="card">
              <div
                className="flex items-start justify-between cursor-pointer"
                onClick={() => setExpanded(expanded === article._id ? null : article._id)}
              >
                <div>
                  <h3 className="font-semibold text-gray-900">{article.title}</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="badge bg-blue-100 text-blue-800">📁 {article.category}</span>
                    {article.tags?.map((tag) => (
                      <span key={tag} className="badge bg-gray-100 text-gray-600">
                        🏷️ {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-sm">{formatDate(article.createdAt)}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(article._id);
                    }}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    🗑️
                  </button>
                  <span className="text-gray-400">{expanded === article._id ? '▲' : '▼'}</span>
                </div>
              </div>
              {expanded === article._id && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-gray-700 whitespace-pre-wrap">{article.content}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

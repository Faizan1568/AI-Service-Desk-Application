import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', label: '📊 Dashboard', emoji: '📊' },
  { path: '/incidents', label: '🎫 Incidents', emoji: '🎫' },
  { path: '/incidents/new', label: '➕ New Ticket', emoji: '➕' },
  { path: '/knowledge', label: '📚 Knowledge Base', emoji: '📚' },
];

export default function Header() {
  const location = useLocation();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            <div>
              <h1 className="text-lg font-bold text-gray-900">AI Service Desk</h1>
              <p className="text-xs text-gray-500">Powered by AI ✨</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path) && item.path !== '/';

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <nav className="md:hidden flex gap-1 pb-3 overflow-x-auto">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

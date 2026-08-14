const statusConfig = {
  open: { emoji: '🔴', label: 'Open', class: 'bg-red-100 text-red-800' },
  in_progress: { emoji: '🟡', label: 'In Progress', class: 'bg-yellow-100 text-yellow-800' },
  resolved: { emoji: '🟢', label: 'Resolved', class: 'bg-green-100 text-green-800' },
  closed: { emoji: '⚫', label: 'Closed', class: 'bg-gray-100 text-gray-800' },
};

const priorityConfig = {
  low: { emoji: '🟢', label: 'Low', class: 'bg-green-100 text-green-800' },
  medium: { emoji: '🟡', label: 'Medium', class: 'bg-yellow-100 text-yellow-800' },
  high: { emoji: '🟠', label: 'High', class: 'bg-orange-100 text-orange-800' },
  critical: { emoji: '🔴', label: 'Critical', class: 'bg-red-100 text-red-800' },
};

export function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.open;
  return (
    <span className={`badge ${config.class}`}>
      {config.emoji} {config.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const config = priorityConfig[priority] || priorityConfig.medium;
  return (
    <span className={`badge ${config.class}`}>
      {config.emoji} {config.label}
    </span>
  );
}

export function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STYLES = {
  Available: 'bg-leaf-50 text-leaf-700 border-leaf-200',
  'Out of Stock': 'bg-ink-100 text-ink-500 border-ink-200',
  'Coming Soon': 'bg-brand-50 text-brand-700 border-brand-200',
  active: 'bg-leaf-50 text-leaf-700 border-leaf-200',
  upcoming: 'bg-brand-50 text-brand-700 border-brand-200',
  expired: 'bg-ink-100 text-ink-500 border-ink-200',
};

const LABELS = {
  active: 'Active',
  upcoming: 'Upcoming',
  expired: 'Expired',
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || 'bg-ink-100 text-ink-500 border-ink-200';
  const label = LABELS[status] || status;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'Available' || status === 'active' ? 'bg-leaf-500' : 'bg-current opacity-60'
        }`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
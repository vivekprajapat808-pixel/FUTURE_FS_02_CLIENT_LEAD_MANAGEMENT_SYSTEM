const STATUS_STYLES = {
  New: 'bg-lavender-200/80 text-lavender-800 border border-lavender-300/60 dark:bg-lavender-500/20 dark:text-lavender-200 dark:border-lavender-400/30',
  Contacted: 'bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-400/30',
  Converted: 'bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-400/30',
  Lost: 'bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-400/30',
};

export default function StatusBadge({ status, size = 'sm' }) {
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'} ${STATUS_STYLES[status] || 'bg-lavender-100 text-lavender-800'}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${status === 'New' ? 'bg-lavender-400' : status === 'Contacted' ? 'bg-amber-400' : status === 'Converted' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
      {status}
    </span>
  );
}

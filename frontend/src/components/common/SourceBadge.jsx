import { Globe, Users, Tag } from 'lucide-react';

export function SourceIcon({ source, size = 14 }) {
  switch (source) {
    case 'Instagram':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="flex-shrink-0 text-pink-500">
          <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
          <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'Facebook':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className="flex-shrink-0 text-blue-500">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      );
    case 'Google Ads':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
          <path d="M12.2 3L4 17.5a3 3 0 0 0 5.2 3L17.4 6A3 3 0 0 0 12.2 3z" fill="#FBBC04" />
          <path d="M20 17.5L14.8 8.4a3 3 0 0 0-5.2 3l5.2 9.1a3 3 0 0 0 5.2-3z" fill="#4285F4" />
          <circle cx="6.6" cy="18.9" r="3" fill="#34A853" />
        </svg>
      );
    case 'Justdial':
      return (
        <span
          className="inline-flex items-center justify-center rounded bg-orange-500 text-white font-bold leading-none flex-shrink-0"
          style={{ width: size + 2, height: size + 2, fontSize: Math.max(8, size - 5) }}
        >
          JD
        </span>
      );
    case 'Website':
      return <Globe size={size} className="flex-shrink-0 text-lavender-400" />;
    case 'Referral':
      return <Users size={size} className="flex-shrink-0 text-emerald-400" />;
    default:
      return <Tag size={size} className="flex-shrink-0 text-lavender-300" />;
  }
}

export default function SourceBadge({ source }) {
  const label = source || 'Other';
  return (
    <span className="inline-flex items-center gap-1.5 text-lavender-800 dark:text-lavender-200 bg-lavender-200/80 dark:bg-lavender-800 px-2.5 py-1 rounded-full text-xs font-medium border border-lavender-300/40 dark:border-lavender-700/60">
      <SourceIcon source={label} size={13} />
      <span>{label}</span>
    </span>
  );
}

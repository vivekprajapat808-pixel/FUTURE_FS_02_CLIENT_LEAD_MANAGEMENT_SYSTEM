import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const STATUS_DOTS = {
  New: 'bg-lavender-400',
  Contacted: 'bg-amber-400',
  Converted: 'bg-emerald-400',
  Lost: 'bg-rose-400',
};

export default function StatusSelect({ value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="input-field flex items-center justify-between gap-2 text-left"
      >
        <span className="flex items-center gap-2 truncate">
          {value !== 'All' && (
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_DOTS[value] || 'bg-lavender-400'}`} />
          )}
          <span>{value}</span>
        </span>
        <ChevronDown
          size={16}
          className={`text-lavender-400 flex-shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul className="absolute left-0 right-0 mt-1.5 max-h-60 overflow-y-auto rounded-xl bg-white dark:bg-lavender-850 border border-lavender-200 dark:border-lavender-700 shadow-xl z-30 py-1">
          {options.map((opt) => {
            const selected = opt === value;
            return (
              <li key={opt}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-sm flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? 'bg-lavender-200/80 dark:bg-lavender-600/40 text-lavender-950 dark:text-white font-medium'
                      : 'text-lavender-900 dark:text-lavender-200 hover:bg-lavender-100 dark:hover:bg-lavender-300/20'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {opt !== 'All' ? (
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_DOTS[opt] || 'bg-lavender-400'}`} />
                    ) : (
                      <span className="w-2" />
                    )}
                    <span>{opt}</span>
                  </span>
                  {selected && <Check size={14} className="text-rose-400 flex-shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

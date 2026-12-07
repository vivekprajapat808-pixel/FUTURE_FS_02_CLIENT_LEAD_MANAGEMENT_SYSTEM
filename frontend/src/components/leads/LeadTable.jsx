import { Eye, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import SourceBadge from '../common/SourceBadge';
import { useNavigate } from 'react-router-dom';

export default function LeadTable({ leads, pagination, onEdit, onDelete, onPageChange, loading }) {
  const navigate = useNavigate();
  const { page, pages, total, limit } = pagination || {};

  if (loading) {
    return (
      <div className="card overflow-hidden">
        <div className="animate-pulse p-6 space-y-4">
          {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-lavender-200 dark:bg-lavender-800 rounded-lg" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-lavender-200 dark:border-lavender-700 bg-lavender-50/90 dark:bg-lavender-800/70">
              <th className="text-left px-4 py-3 text-xs font-semibold text-lavender-700 dark:text-lavender-300 uppercase tracking-wider">Lead</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-lavender-700 dark:text-lavender-300 uppercase tracking-wider hidden md:table-cell">Company</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-lavender-700 dark:text-lavender-300 uppercase tracking-wider hidden lg:table-cell">Source</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-lavender-700 dark:text-lavender-300 uppercase tracking-wider">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-lavender-700 dark:text-lavender-300 uppercase tracking-wider hidden lg:table-cell">Date</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-lavender-700 dark:text-lavender-300 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lavender-200 dark:divide-lavender-700/60">
            {leads.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-lavender-600 dark:text-lavender-300">No leads found</td></tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead._id} className="hover:bg-lavender-50/80 dark:hover:bg-lavender-300/15 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-lavender-200 dark:bg-lavender-500/30 text-lavender-700 dark:text-lavender-200 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                        {lead.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-lavender-950 dark:text-lavender-50">{lead.name}</p>
                        <p className="text-xs text-lavender-700 dark:text-lavender-300">{lead.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <span className="text-sm text-lavender-900 dark:text-lavender-200">{lead.company || '—'}</span>
                  </td>
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    <SourceBadge source={lead.source} />
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={lead.status} /></td>
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    <span className="text-sm text-lavender-700 dark:text-lavender-300">{new Date(lead.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => navigate(`/leads/${lead._id}`)} className="p-1.5 hover:bg-lavender-200 dark:hover:bg-lavender-300/20 text-lavender-500 dark:text-lavender-300 hover:text-lavender-700 dark:hover:text-lavender-100 rounded-lg transition-colors" title="View">
                        <Eye size={16} />
                      </button>
                      <button onClick={() => onEdit(lead)} className="p-1.5 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 text-gray-400 hover:text-yellow-600 rounded-lg transition-colors" title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => onDelete(lead)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-600 rounded-lg transition-colors" title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-lavender-200 dark:border-lavender-700">
          <p className="text-sm text-lavender-700 dark:text-lavender-300">
            Showing {((page - 1) * limit) + 1}–{Math.min(page * limit, total)} of {total} leads
          </p>
          <div className="flex gap-2">
            <button onClick={() => onPageChange(page - 1)} disabled={page === 1} className="p-2 rounded-lg border border-lavender-200 dark:border-lavender-700 hover:bg-lavender-200 dark:hover:bg-lavender-300/20 disabled:opacity-40 disabled:cursor-not-allowed text-lavender-800 dark:text-lavender-200 transition-colors">
              <ChevronLeft size={16} />
            </button>
            {[...Array(pages)].map((_, i) => (
              <button key={i} onClick={() => onPageChange(i + 1)} className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === i + 1 ? 'bg-lavender-600 text-white' : 'border border-lavender-200 dark:border-lavender-700 hover:bg-lavender-200 dark:hover:bg-lavender-300/20 text-lavender-800 dark:text-lavender-200'}`}>
                {i + 1}
              </button>
            ))}
            <button onClick={() => onPageChange(page + 1)} disabled={page === pages} className="p-2 rounded-lg border border-lavender-200 dark:border-lavender-700 hover:bg-lavender-200 dark:hover:bg-lavender-300/20 disabled:opacity-40 disabled:cursor-not-allowed text-lavender-800 dark:text-lavender-200 transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

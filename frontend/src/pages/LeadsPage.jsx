import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Filter, X } from 'lucide-react';
import SourceSelect from '../components/common/SourceSelect';
import StatusSelect from '../components/common/StatusSelect';
import LeadTable from '../components/leads/LeadTable';
import LeadModal from '../components/leads/LeadModal';
import DeleteModal from '../components/common/DeleteModal';
import { getLeads, createLead, updateLead, deleteLead } from '../utils/api';
import toast from 'react-hot-toast';

const STATUSES = ['All', 'New', 'Contacted', 'Converted', 'Lost'];
const SOURCES = ['All', 'Website', 'Instagram', 'Facebook', 'Justdial', 'Google Ads', 'Referral', 'Other'];

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, lead: null });
  const [editLead, setEditLead] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  const activeFilterCount =
    (statusFilter !== 'All' ? 1 : 0) +
    (sourceFilter !== 'All' ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter !== 'All') params.status = statusFilter;
      if (sourceFilter !== 'All') params.source = sourceFilter;
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const res = await getLeads(params);
      setLeads(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, sourceFilter, dateFrom, dateTo]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  // Debounce search
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, sourceFilter, dateFrom, dateTo]);

  const handleSubmit = async (form) => {
    setSaving(true);
    try {
      if (editLead) {
        await updateLead(editLead._id, form);
        toast.success('Lead updated');
      } else {
        await createLead(form);
        toast.success('Lead created');
      }
      setModalOpen(false);
      setEditLead(null);
      fetchLeads();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save lead');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteLead(deleteModal.lead._id);
      toast.success('Lead deleted');
      setDeleteModal({ open: false, lead: null });
      fetchLeads();
    } catch {
      toast.error('Failed to delete lead');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-lavender-950 dark:text-lavender-50">All Leads</h2>
          <p className="text-sm text-lavender-700 dark:text-lavender-300">{pagination.total} total leads</p>
        </div>
        <button onClick={() => { setEditLead(null); setModalOpen(true); }} className="btn-primary">
          <Plus size={18} /> Add Lead
        </button>
      </div>

      {/* Search & Filter Button */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, company..."
            className="input-field pl-9"
          />
        </div>
        <div className="flex items-center flex-shrink-0">
          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 border ${
              filterOpen || activeFilterCount > 0
                ? 'bg-gradient-to-r from-lavender-600 to-rose-600 text-white border-transparent shadow-sm'
                : 'bg-lavender-100 dark:bg-lavender-800 border-lavender-200 dark:border-lavender-700 text-lavender-800 dark:text-lavender-200 hover:bg-lavender-200 dark:hover:bg-lavender-300/20'
            }`}
          >
            <Filter size={16} />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 bg-white/20 rounded-full text-xs leading-none">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Filter Panel (Status, Source & Date) */}
      {filterOpen && (
        <div className="card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end relative z-20">
          <div>
            <label className="label">Status</label>
            <StatusSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUSES}
            />
          </div>
          <div>
            <label className="label">Source</label>
            <SourceSelect
              value={sourceFilter}
              onChange={setSourceFilter}
              options={SOURCES}
            />
          </div>
          <div>
            <label className="label">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="flex justify-end sm:justify-start">
            <button
              type="button"
              onClick={() => { setStatusFilter('All'); setSourceFilter('All'); setDateFrom(''); setDateTo(''); }}
              disabled={activeFilterCount === 0}
              className="btn-secondary w-full justify-center disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <X size={15} /> Clear Filters
            </button>
          </div>
        </div>
      )}

      <LeadTable
        leads={leads}
        pagination={{ ...pagination, page }}
        loading={loading}
        onEdit={(lead) => { setEditLead(lead); setModalOpen(true); }}
        onDelete={(lead) => setDeleteModal({ open: true, lead })}
        onPageChange={setPage}
      />

      <LeadModal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditLead(null); }} onSubmit={handleSubmit} lead={editLead} loading={saving} />
      <DeleteModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, lead: null })}
        onConfirm={handleDelete}
        title="Delete Lead"
        message={`Are you sure you want to delete "${deleteModal.lead?.name}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
}

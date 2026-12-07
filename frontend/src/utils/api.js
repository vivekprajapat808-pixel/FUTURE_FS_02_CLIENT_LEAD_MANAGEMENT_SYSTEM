// API service: Leads are stored in the PHP + MySQL backend.
// Authentication/profile are kept local for now because the current PHP backend
// does not yet contain auth endpoints.

const API_BASE_URL = '/api';

const createHttpError = (status, message, data = {}) => {
  const err = new Error(message || 'Request failed');
  err.response = { status, data: { success: false, message, ...data } };
  return err;
};

const readUsers = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem('crm_users') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};
const writeUsers = (users) => localStorage.setItem('crm_users', JSON.stringify(users));
const sanitizeUser = ({ password, ...rest }) => rest;
const getCurrentStoredUser = () => {
  try { return JSON.parse(localStorage.getItem('crm_user') || 'null'); }
  catch { return null; }
};

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      Accept: 'application/json',
      ...options.headers,
    },
  });

  let payload = {};
  const raw = await response.text();
  try { payload = raw ? JSON.parse(raw) : {}; }
  catch { payload = { message: raw || 'Invalid server response' }; }

  if (!response.ok) {
    throw createHttpError(response.status, payload.message || `HTTP ${response.status}`, payload);
  }
  return payload;
}

const asArray = (value) => Array.isArray(value) ? value : [];

const mapNote = (note = {}) => ({
  _id: String(note.id ?? note._id ?? ''),
  content: note.content ?? note.note ?? '',
  adminName: note.admin_name ?? note.adminName ?? 'Admin',
  followUpDate: note.follow_up_date ?? note.followUpDate ?? null,
  createdAt: note.created_at ?? note.createdAt ?? new Date().toISOString(),
});

const mapLead = (lead = {}) => ({
  _id: String(lead.id ?? lead._id ?? ''),
  name: lead.name ?? '',
  email: lead.email ?? '',
  phone: lead.phone ?? '',
  company: lead.company ?? '',
  source: lead.source ?? 'Website',
  status: lead.status ?? 'New',
  value: Number(lead.value ?? 0),
  createdAt: lead.created_at ?? lead.createdAt ?? new Date().toISOString(),
  updatedAt: lead.updated_at ?? lead.updatedAt ?? lead.created_at ?? lead.createdAt ?? new Date().toISOString(),
  notes: asArray(lead.notes).map(mapNote),
});

const toLeadPayload = (data = {}) => ({
  name: data.name,
  email: data.email,
  phone: data.phone || '',
  company: data.company || '',
  source: data.source || 'Website',
  status: data.status || 'New',
  value: Number(data.value) || 0,
});

// Auth remains local until PHP auth APIs are added.
export const loginUser = async ({ email, password }) => {
  const match = readUsers().find((u) => u.email === email && u.password === password);
  if (!match) throw createHttpError(401, 'Invalid email or password. If this is your first time, create an account.');
  const user = { ...sanitizeUser(match), lastLogin: new Date().toISOString() };
  return { data: { success: true, token: `local-token-${match.id}`, user } };
};

export const registerUser = async ({ name, email, password, role = 'admin' }) => {
  const users = readUsers();
  if (users.some((u) => u.email === email)) throw createHttpError(400, 'User already exists with this email');
  const newUser = { id: `user-${Date.now()}`, name, email, password, role };
  users.push(newUser);
  writeUsers(users);
  return { data: { success: true, token: `local-token-${newUser.id}`, user: sanitizeUser(newUser) } };
};

export const getMe = async () => {
  const token = localStorage.getItem('crm_token');
  const user = getCurrentStoredUser();
  if (!token || !user) throw createHttpError(401, 'Not authorized');
  return { data: { success: true, user } };
};

export const updateProfile = async ({ name, email }) => {
  const current = getCurrentStoredUser();
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === current?.id);
  if (idx < 0) throw createHttpError(404, 'User not found');
  users[idx] = { ...users[idx], name, email };
  writeUsers(users);
  return { data: { success: true, user: sanitizeUser(users[idx]) } };
};

export const updatePassword = async ({ currentPassword, newPassword }) => {
  const current = getCurrentStoredUser();
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === current?.id);
  if (idx < 0) throw createHttpError(404, 'User not found');
  if (users[idx].password !== currentPassword) throw createHttpError(400, 'Current password is incorrect');
  users[idx] = { ...users[idx], password: newPassword };
  writeUsers(users);
  return { data: { success: true, message: 'Password updated successfully' } };
};

// Leads: PHP endpoint returns { items, total } for list and { lead } for detail.
export const getLeads = async (params = {}) => {
  const payload = await request('/leads');
  let leads = asArray(payload.items).map(mapLead);
  const { search, status, source, dateFrom, dateTo, page = 1, limit = 10 } = params;

  if (search) {
    const q = String(search).toLowerCase();
    leads = leads.filter((lead) =>
      [lead.name, lead.email, lead.company, lead.phone].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }
  if (status && status !== 'All') leads = leads.filter((lead) => lead.status === status);
  if (source && source !== 'All') leads = leads.filter((lead) => lead.source === source);
  if (dateFrom) leads = leads.filter((lead) => new Date(lead.createdAt) >= new Date(`${dateFrom}T00:00:00`));
  if (dateTo) leads = leads.filter((lead) => new Date(lead.createdAt) <= new Date(`${dateTo}T23:59:59.999`));

  leads.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const pageNumber = Math.max(1, Number(page) || 1);
  const limitNumber = Math.max(1, Number(limit) || 10);
  const total = leads.length;
  const start = (pageNumber - 1) * limitNumber;
  return {
    data: {
      success: true,
      data: leads.slice(start, start + limitNumber),
      pagination: { total, page: pageNumber, limit: limitNumber, pages: Math.ceil(total / limitNumber) || 1 },
    },
  };
};

export const getLead = async (id) => {
  const payload = await request(`/leads/${encodeURIComponent(id)}`);
  return { data: { success: true, data: mapLead(payload.lead ?? payload) } };
};

export const createLead = async (data) => {
  const payload = await request('/leads', { method: 'POST', body: JSON.stringify(toLeadPayload(data)) });
  return { data: { success: true, data: mapLead(payload.lead ?? payload) } };
};

export const updateLead = async (id, data) => {
  const payload = await request(`/leads/${encodeURIComponent(id)}`, {
    method: 'PUT', body: JSON.stringify(toLeadPayload(data)),
  });
  return { data: { success: true, data: mapLead(payload.lead ?? payload) } };
};

export const deleteLead = async (id) => {
  const payload = await request(`/leads/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return { data: { success: true, ...payload } };
};

export const updateLeadStatus = async (id, status) => {
  const payload = await request(`/leads/${encodeURIComponent(id)}/status`, {
    method: 'PATCH', body: JSON.stringify({ status }),
  });
  return { data: { success: true, data: mapLead(payload.lead ?? payload) } };
};

export const addNote = async (id, { content, followUpDate }) => {
  await request(`/leads/${encodeURIComponent(id)}/notes`, {
    method: 'POST',
    body: JSON.stringify({ note: content, content, follow_up_date: followUpDate || null }),
  });
  // Reload lead so the UI receives the latest notes array from MySQL.
  return getLead(id);
};

// The current PHP backend has no DELETE-note route yet.
export const deleteNote = async () => {
  throw createHttpError(501, 'Delete note is not available in the current PHP backend yet.');
};

// Analytics are calculated from the real MySQL leads list.
export const getAnalytics = async () => {
  const payload = await request('/leads');
  const leads = asArray(payload.items).map(mapLead);
  const totalLeads = leads.length;
  const statusMap = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});
  const sourceMap = leads.reduce((acc, lead) => {
    const source = lead.source || 'Other';
    acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {});
  const newLeads = statusMap.New || 0;
  const contacted = statusMap.Contacted || 0;
  const converted = statusMap.Converted || 0;
  const lost = statusMap.Lost || 0;
  const statusCounts = ['New', 'Contacted', 'Converted', 'Lost'].map((name) => ({ name, value: statusMap[name] || 0 }));
  const sourceCounts = Object.entries(sourceMap).map(([name, value]) => ({ name, value }));
  const monthStart = new Date();
  monthStart.setMonth(monthStart.getMonth() - 5, 1);
  monthStart.setHours(0, 0, 0, 0);
  const monthlyLeads = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(monthStart);
    date.setMonth(monthStart.getMonth() + i);
    return { _id: { year: date.getFullYear(), month: date.getMonth() + 1 }, count: 0 };
  });
  leads.forEach((lead) => {
    const created = new Date(lead.createdAt);
    const month = monthlyLeads.find((m) => m._id.year === created.getFullYear() && m._id.month === created.getMonth() + 1);
    if (month) month.count += 1;
  });
  const recentLeads = [...leads]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map(({ _id, name, email, status, createdAt }) => ({ _id, name, email, status, createdAt }));

  return { data: { success: true, data: {
    totalLeads, newLeads, contacted, converted, lost,
    conversionRate: totalLeads ? Number(((converted / totalLeads) * 100).toFixed(1)) : 0,
    statusCounts, sourceCounts, monthlyLeads, recentLeads,
  } } };
};

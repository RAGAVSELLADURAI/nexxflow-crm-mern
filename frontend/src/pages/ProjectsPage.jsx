import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../api/client';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { formatMoney } from '../utils/format';

const emptyForm = {
  customerId: '',
  name: '',
  description: '',
  projectCost: '',
  currency: 'USD',
  status: 'Proposed',
};

// Notice: No Kanban Board and no Task Tracking — pure Customer + Project Cost portfolio view
export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const load = async () => {
    const [pRes, cRes] = await Promise.all([api.get('/projects'), api.get('/customers')]);
    setProjects(pRes.data.data);
    setCustomers(cRes.data.data);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, customerId: customers[0]?._id || '' });
    setError('');
    setIsOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      customerId: p.customerId?._id || p.customerId,
      name: p.name,
      description: p.description || '',
      projectCost: p.projectCost,
      currency: p.currency || 'USD',
      status: p.status,
    });
    setError('');
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, projectCost: Number(form.projectCost) };
      if (editingId) {
        await api.put(`/projects/${editingId}`, payload);
      } else {
        await api.post('/projects', payload);
      }
      setIsOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save project.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project and its linked quotations?')) return;
    await api.delete(`/projects/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500">
            Track multiple projects per customer with clear, executive project cost visibility.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <th className="px-6 py-3.5">Code</th>
              <th className="px-6 py-3.5">Project Name</th>
              <th className="px-6 py-3.5">Customer</th>
              <th className="px-6 py-3.5">Project Cost</th>
              <th className="px-6 py-3.5">Linked Quotes</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {projects.map((p) => (
              <tr key={p._id} className="hover:bg-slate-50/70">
                <td className="px-6 py-4 font-mono text-xs font-semibold text-indigo-600">{p.projectCode}</td>
                <td className="px-6 py-4">
                  <div className="font-semibold text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-500 truncate max-w-xs">{p.description}</div>
                </td>
                <td className="px-6 py-4 text-slate-700">{p.customerId?.companyName || '—'}</td>
                <td className="px-6 py-4 font-bold text-slate-900">{formatMoney(p.projectCost, p.currency)}</td>
                <td className="px-6 py-4 text-slate-600">
                  {p.quotationCount || 0} quote(s)
                  {p.approvedQuotationValue > 0 && (
                    <div className="text-xs text-emerald-600 font-medium">
                      Approved: {formatMoney(p.approvedQuotationValue, p.currency)}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <button onClick={() => openEdit(p)} className="p-1.5 text-slate-500 hover:text-indigo-600">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(p._id)} className="p-1.5 text-slate-500 hover:text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr>
                <td colSpan="7" className="px-6 py-10 text-center text-slate-500">
                  No projects yet. Click “New Project” to assign a project and cost to a customer.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isOpen}
        title={editingId ? 'Edit Project' : 'New Project'}
        onClose={() => setIsOpen(false)}
      >
        {error && <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Customer</label>
            <select
              required
              value={form.customerId}
              onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            >
              <option value="">Select customer...</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.companyName} ({c.country})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Project Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              placeholder="AI Customer Intelligence Platform"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Project Cost</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.projectCost}
                onChange={(e) => setForm({ ...form, projectCost: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="INR">INR</option>
                <option value="AED">AED</option>
                <option value="SGD">SGD</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              >
                <option>Proposed</option>
                <option>Approved</option>
                <option>Active</option>
                <option>Completed</option>
                <option>On Hold</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Scope Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 rounded-xl border text-sm">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium">
              {editingId ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

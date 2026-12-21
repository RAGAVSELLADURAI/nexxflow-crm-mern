import React, { useEffect, useState, useMemo } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../api/client';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { formatMoney } from '../utils/format';

// Streamlined Global B2B Quotation Form:
// - Project selector filtered by chosen Customer (supports multiple projects per customer)
// - NO Monthly Subscriptions / One-Time toggle
// - NO Quantity column
// - NO GST field
const emptyForm = {
  customerId: '',
  projectId: '',
  title: '',
  currency: 'USD',
  status: 'Draft',
  terms: 'All deliverables will commence upon written approval and project kickoff.',
  items: [{ title: '', description: '', cost: '' }],
};

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const load = async () => {
    const [qRes, cRes, pRes] = await Promise.all([
      api.get('/quotations'),
      api.get('/customers'),
      api.get('/projects'),
    ]);
    setQuotations(qRes.data.data);
    setCustomers(cRes.data.data);
    setProjects(pRes.data.data);
  };

  useEffect(() => {
    load();
  }, []);

  const customerProjects = useMemo(() => {
    return projects.filter((p) => String(p.customerId?._id || p.customerId) === String(form.customerId));
  }, [projects, form.customerId]);

  const selectedProject = useMemo(() => {
    return projects.find((p) => String(p._id) === String(form.projectId));
  }, [projects, form.projectId]);

  const totalCost = useMemo(() => {
    return form.items.reduce((sum, item) => sum + Number(item.cost || 0), 0);
  }, [form.items]);

  const openCreate = () => {
    const firstCustomer = customers[0]?._id || '';
    const firstProject = projects.find((p) => String(p.customerId?._id || p.customerId) === String(firstCustomer));
    setEditingId(null);
    setForm({
      ...emptyForm,
      customerId: firstCustomer,
      projectId: firstProject?._id || '',
      currency: firstProject?.currency || 'USD',
      title: firstProject ? `Proposal: ${firstProject.name}` : '',
    });
    setError('');
    setIsOpen(true);
  };

  const openEdit = (q) => {
    setEditingId(q._id);
    setForm({
      customerId: q.customerId?._id || q.customerId,
      projectId: q.projectId?._id || q.projectId,
      title: q.title,
      currency: q.currency || 'USD',
      status: q.status,
      terms: q.terms || '',
      items: q.items.map((i) => ({ title: i.title, description: i.description || '', cost: i.cost })),
    });
    setError('');
    setIsOpen(true);
  };

  const handleCustomerChange = (customerId) => {
    const matching = projects.filter((p) => String(p.customerId?._id || p.customerId) === String(customerId));
    const firstProject = matching[0];
    setForm({
      ...form,
      customerId,
      projectId: firstProject?._id || '',
      currency: firstProject?.currency || form.currency,
    });
  };

  const handleProjectChange = (projectId) => {
    const proj = projects.find((p) => String(p._id) === String(projectId));
    setForm({
      ...form,
      projectId,
      currency: proj?.currency || form.currency,
      title: form.title || (proj ? `Proposal: ${proj.name}` : ''),
    });
  };

  const updateItem = (idx, key, value) => {
    const updated = form.items.map((item, i) => (i === idx ? { ...item, [key]: value } : item));
    setForm({ ...form, items: updated });
  };

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { title: '', description: '', cost: '' }] });
  };

  const removeItem = (idx) => {
    if (form.items.length === 1) return;
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        items: form.items.map((i) => ({ ...i, cost: Number(i.cost) })),
      };
      if (editingId) {
        await api.put(`/quotations/${editingId}`, payload);
      } else {
        await api.post('/quotations', payload);
      }
      setIsOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save quotation.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quotation?')) return;
    await api.delete(`/quotations/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quotations</h1>
          <p className="text-sm text-slate-500">
            Project-linked B2B proposals with direct line-item costs. Net pricing only (no GST, no Quantity, no Subscriptions).
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition"
        >
          <Plus className="w-4 h-4" />
          New Quotation
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <th className="px-6 py-3.5">Quote #</th>
              <th className="px-6 py-3.5">Customer & Project</th>
              <th className="px-6 py-3.5">Project Cost</th>
              <th className="px-6 py-3.5">Quoted Total</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {quotations.map((q) => (
              <tr key={q._id} className="hover:bg-slate-50/70">
                <td className="px-6 py-4 font-mono text-xs font-semibold text-indigo-600">{q.quotationNumber}</td>
                <td className="px-6 py-4">
                  <div className="font-semibold text-slate-900">{q.title}</div>
                  <div className="text-xs text-slate-500">
                    {q.customerId?.companyName} · <span className="font-medium text-slate-700">{q.projectId?.name}</span> ({q.projectId?.projectCode})
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {formatMoney(q.projectId?.projectCost || 0, q.projectId?.currency || q.currency)}
                </td>
                <td className="px-6 py-4 font-bold text-slate-900">{formatMoney(q.totalCost, q.currency)}</td>
                <td className="px-6 py-4">
                  <StatusBadge status={q.status} />
                </td>
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <button onClick={() => openEdit(q)} className="p-1.5 text-slate-500 hover:text-indigo-600">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(q._id)} className="p-1.5 text-slate-500 hover:text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {quotations.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-10 text-center text-slate-500">
                  No quotations yet. Create your first project-linked proposal.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isOpen}
        title={editingId ? 'Edit Quotation' : 'Build Project Quotation'}
        onClose={() => setIsOpen(false)}
        maxWidth="max-w-3xl"
      >
        {error && <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Customer</label>
              <select
                required
                value={form.customerId}
                onChange={(e) => handleCustomerChange(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              >
                <option value="">Select customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.companyName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Project</label>
              <select
                required
                value={form.projectId}
                onChange={(e) => handleProjectChange(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              >
                <option value="">Select project...</option>
                {customerProjects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.projectCode} — {p.name} ({formatMoney(p.projectCost, p.currency)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedProject && (
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-800 flex items-center justify-between">
              <span>
                Linked Project: <strong>{selectedProject.name}</strong> ({selectedProject.projectCode})
              </span>
              <span>
                Baseline Project Cost: <strong>{formatMoney(selectedProject.projectCost, selectedProject.currency)}</strong>
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Quotation Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              >
                <option>Draft</option>
                <option>Sent</option>
                <option>Approved</option>
                <option>Rejected</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                Deliverables & Direct Cost (No Quantity · No GST)
              </label>
              <button
                type="button"
                onClick={addItem}
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                + Add Deliverable
              </button>
            </div>

            {form.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-start bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="col-span-12 md:col-span-5">
                  <input
                    required
                    placeholder="Deliverable title"
                    value={item.title}
                    onChange={(e) => updateItem(idx, 'title', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
                <div className="col-span-12 md:col-span-4">
                  <input
                    placeholder="Brief description (optional)"
                    value={item.description}
                    onChange={(e) => updateItem(idx, 'description', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
                <div className="col-span-10 md:col-span-2">
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Cost"
                    value={item.cost}
                    onChange={(e) => updateItem(idx, 'cost', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
                <div className="col-span-2 md:col-span-1 text-right">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    disabled={form.items.length === 1}
                    className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 text-white">
            <span className="text-sm font-medium text-slate-300">Total Proposal Cost (Net — No GST)</span>
            <span className="text-xl font-bold">{formatMoney(totalCost, form.currency)}</span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 rounded-xl border text-sm">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium">
              {editingId ? 'Save Quotation' : 'Create Quotation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

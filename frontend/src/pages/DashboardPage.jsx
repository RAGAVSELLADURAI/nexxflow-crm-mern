import React, { useEffect, useState } from 'react';
import { Building2, FolderKanban, FileText, DollarSign } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatMoney } from '../utils/format';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading executive dashboard...</div>;
  }

  const m = data?.metrics || {};
  const cards = [
    { label: 'Total Customers', value: m.totalCustomers || 0, icon: Building2, color: 'text-indigo-600 bg-indigo-50' },
    {
      label: 'Active Projects Cost',
      value: formatMoney(m.totalProjectPortfolioCost || 0),
      sub: `${m.totalProjects || 0} Projects`,
      icon: FolderKanban,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Quoted Pipeline (Net)',
      value: formatMoney(m.totalQuotedValue || 0),
      sub: `${m.totalQuotations || 0} Quotations · No GST`,
      icon: FileText,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Approved Revenue',
      value: formatMoney(m.approvedRevenue || 0),
      sub: 'Signed Proposals',
      icon: DollarSign,
      color: 'text-emerald-600 bg-emerald-50',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Executive Overview</h1>
        <p className="text-sm text-slate-500 mt-1">
          Real-time snapshot of global customers, project portfolio costs, and net B2B quotations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{c.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900">{c.value}</div>
              {c.sub && <div className="text-xs text-slate-500 mt-1">{c.sub}</div>}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Recent Projects & Costs</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {(data?.recentProjects || []).length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No projects created yet.</p>
            ) : (
              data.recentProjects.map((p) => (
                <div key={p._id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      {p.projectCode} · {p.customerId?.companyName || 'Customer'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-slate-900">{formatMoney(p.projectCost, p.currency)}</p>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Recent Quotations</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {(data?.recentQuotations || []).length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No quotations created yet.</p>
            ) : (
              data.recentQuotations.map((q) => (
                <div key={q._id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{q.quotationNumber} — {q.title}</p>
                    <p className="text-xs text-slate-500">
                      {q.customerId?.companyName} · Project: {q.projectId?.name}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-slate-900">{formatMoney(q.totalCost, q.currency)}</p>
                    <StatusBadge status={q.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

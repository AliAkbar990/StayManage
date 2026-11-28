import React from 'react';
import { ArrowDown, ArrowUp, TrendingDown, TrendingUp } from 'lucide-react';

export function formatMoney(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = new Date(checkIn + 'T00:00:00');
  const b = new Date(checkOut + 'T00:00:00');
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / 86400000));
}

export function initials(name: string): string {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [headers, ...rows].map((r) => r.map(esc).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const badgeBase = 'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap';

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { cls: string; label: string }> = {
    available: { cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', label: 'Available' },
    occupied: { cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200', label: 'Occupied' },
    reserved: { cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200', label: 'Reserved' },
    cleaning: { cls: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200', label: 'Cleaning' },
    maintenance: { cls: 'bg-slate-200/70 text-slate-700 ring-1 ring-slate-300', label: 'Maintenance' },
    confirmed: { cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200', label: 'Confirmed' },
    checked_in: { cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', label: 'Checked In' },
    checked_out: { cls: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200', label: 'Checked Out' },
    cancelled: { cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200', label: 'Cancelled' },
    no_show: { cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200', label: 'No Show' },
    paid: { cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', label: 'Paid' },
    pending: { cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200', label: 'Pending' },
    partial: { cls: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200', label: 'Partial' },
    refunded: { cls: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200', label: 'Refunded' },
    overdue: { cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200', label: 'Overdue' },
    draft: { cls: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200', label: 'Draft' },
    approved: { cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', label: 'Approved' },
    rejected: { cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200', label: 'Rejected' },
    completed: { cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', label: 'Completed' },
    in_progress: { cls: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200', label: 'In Progress' },
    active: { cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', label: 'Active' },
    on_leave: { cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200', label: 'On Leave' },
    inactive: { cls: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200', label: 'Inactive' },
    high: { cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200', label: 'High' },
    normal: { cls: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200', label: 'Normal' },
    low: { cls: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200', label: 'Low' },
  };
  const entry = map[status] ?? { cls: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200', label: status };
  return <span className={`${badgeBase} ${entry.cls}`}>{entry.label}</span>;
}

export function Avatar({ name, className = '' }: { name: string; className?: string }) {
  const palette = ['bg-primary-600', 'bg-emerald-600', 'bg-amber-600', 'bg-rose-500', 'bg-sky-600', 'bg-teal-600'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 997;
  return (
    <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${palette[hash % palette.length]} ${className}`}>
      {initials(name)}
    </span>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  accent?: string;
  trend?: number;
}

export function StatCard({ label, value, sub, icon, accent = 'bg-primary-50 text-primary-700', trend }: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card transition hover:shadow-pop sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accent}`}>{icon}</div>
        {typeof trend === 'number' && (
          <span className={`inline-flex items-center gap-0.5 text-xs font-semibold ${trend >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {trend >= 0 ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-0.5 text-xl font-bold text-slate-800 sm:text-2xl">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

export function SectionCard({ title, action, children, className = '' }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white shadow-card ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-100 ${className}`}>
      <div
        className="h-full rounded-full bg-primary-600 transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function EmptyState({ icon, title, hint }: { icon: React.ReactNode; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">{icon}</div>
      <p className="text-sm font-semibold text-slate-600">{title}</p>
      {hint && <p className="max-w-sm text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export function TrendPill({ value }: { value: number }) {
  const Icon = value >= 0 ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${value >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
      <Icon size={13} /> {value >= 0 ? '+' : ''}{value}%
    </span>
  );
}

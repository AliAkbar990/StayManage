import { useMemo, useState } from 'react';
import { Building2, CircleDollarSign, Download, Percent, TrendingUp } from 'lucide-react';
import { BarChart, DonutChart, LineChart } from '@/components/charts';
import { Avatar, SectionCard, StatCard, downloadCsv, formatMoney } from '@/components/ui';
import { useStore } from '@/store';

type Range = '7d' | '30d' | '90d';

export default function Reports() {
  const s = useStore();
  const [range, setRange] = useState<Range>('7d');

  const revenueByDay = useMemo(() => {
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const out: { label: string; value: number }[] = [];
    const base = new Date('2026-11-28T00:00:00');
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      out.push({
        label: `${d.getDate()}/${d.getMonth() + 1}`,
        value: s.payments.filter((p) => p.status === 'paid' && p.date === key).reduce((sum, p) => sum + p.amount, 0),
      });
    }
    return out;
  }, [s.payments, range]);

  const revenueBySource = useMemo(() => {
    const map: Record<string, number> = {};
    for (const b of s.bookings) {
      map[b.source] = (map[b.source] ?? 0) + b.paidAmount;
    }
    const colors = ['#225470', '#0d9488', '#f59e0b', '#38bdf8', '#94a3b8', '#34d399'];
    return Object.entries(map)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value], i) => ({ label, value, color: colors[i % colors.length] }));
  }, [s.bookings]);

  const expensesByCategory = useMemo(() => {
    const colors = ['#225470', '#0d9488', '#f59e0b', '#38bdf8', '#94a3b8', '#fb7185'];
    const map: Record<string, number> = {};
    for (const e of s.expenses.filter((x) => x.status === 'approved')) {
      map[e.category] = (map[e.category] ?? 0) + e.amount;
    }
    return Object.entries(map).map(([label, value], i) => ({ label, value, color: colors[i % colors.length] }));
  }, [s.expenses]);

  const kpis = useMemo(() => {
    const paid = s.payments.filter((p) => p.status === 'paid');
    const revenue = paid.reduce((sum, p) => sum + p.amount, 0);
    const expenses = s.expenses.filter((e) => e.status === 'approved').reduce((sum, e) => sum + e.amount, 0);
    const occupied = s.rooms.filter((r) => r.status === 'occupied').length;
    const occupancy = s.rooms.length ? Math.round((occupied / s.rooms.length) * 100) : 0;
    const adr = s.bookings.length
      ? Math.round(s.bookings.reduce((sum, b) => sum + b.totalAmount, 0) / s.bookings.reduce((sum, b) => sum + Math.max(1, Math.round((new Date(b.checkOut).getTime() - new Date(b.checkIn).getTime()) / 86400000)), 0))
      : 0;
    const revpar = s.rooms.length ? Math.round((revenue * 0.12) / s.rooms.length) : 0;
    return { revenue, expenses, profit: revenue - expenses, occupancy, adr, revpar };
  }, [s.payments, s.expenses, s.rooms, s.bookings]);

  const topGuests = useMemo(() => {
    const map: Record<string, { stays: number; spend: number }> = {};
    for (const b of s.bookings) {
      if (['cancelled', 'no_show'].includes(b.status)) continue;
      map[b.guestId] ??= { stays: 0, spend: 0 };
      map[b.guestId].stays += 1;
      map[b.guestId].spend += b.totalAmount;
    }
    return Object.entries(map)
      .sort((a, b) => b[1].spend - a[1].spend)
      .slice(0, 5)
      .map(([guestId, v]) => ({ guest: s.guests.find((g) => g.id === guestId), ...v }))
      .filter((x) => x.guest);
  }, [s.bookings, s.guests]);

  const occupancyByFloor = useMemo(() => {
    const floors = [...new Set(s.rooms.map((r) => r.floor))].sort();
    return floors.map((f) => {
      const fr = s.rooms.filter((r) => r.floor === f);
      return {
        label: `Fl ${f}`,
        value: Math.round((fr.filter((r) => r.status === 'occupied').length / fr.length) * 100),
      };
    });
  }, [s.rooms]);

  const exportCsv = () => {
    downloadCsv('revenue-report.csv', ['Date', 'Revenue'],
      revenueByDay.map((d) => [d.label, d.value]));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-card">
          {([['7d', 'Last 7 days'], ['30d', 'Last 30 days'], ['90d', 'Last 90 days']] as [Range, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setRange(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${range === id ? 'bg-primary-700 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <button onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary-300 hover:text-primary-700">
          <Download size={15} /> Export Report
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total Revenue" value={formatMoney(kpis.revenue)} icon={<CircleDollarSign size={20} />} accent="bg-emerald-50 text-emerald-600" trend={12} />
        <StatCard label="Expenses" value={formatMoney(kpis.expenses)} icon={<Building2 size={20} />} accent="bg-rose-50 text-rose-600" trend={-4} />
        <StatCard label="Net Profit" value={formatMoney(kpis.profit)} icon={<TrendingUp size={20} />} accent="bg-primary-50 text-primary-700" trend={9} />
        <StatCard label="Occupancy / ADR" value={`${kpis.occupancy}%`} icon={<Percent size={20} />} accent="bg-sky-50 text-sky-600" sub={`Avg daily rate ${formatMoney(kpis.adr)}`} />
      </div>

      <SectionCard title="Revenue Trend" action={<span className="text-[11px] font-medium text-slate-400">Paid transactions per day</span>}>
        <div className="p-4 pt-5 sm:p-5">
          <LineChart data={revenueByDay} height={220} format={(v) => formatMoney(v)} />
        </div>
      </SectionCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Revenue by Booking Source">
          <div className="p-4 sm:p-5">
            {revenueBySource.length > 0
              ? <DonutChart data={revenueBySource} size={160} thickness={24} centerLabel="Collected" centerValue={formatMoney(revenueBySource.reduce((sum, x) => sum + x.value, 0))} />
              : <p className="py-8 text-center text-xs text-slate-400">No revenue recorded yet.</p>}
          </div>
        </SectionCard>
        <SectionCard title="Expenses by Category">
          <div className="p-4 sm:p-5">
            {expensesByCategory.length > 0
              ? <DonutChart data={expensesByCategory} size={160} thickness={24} centerLabel="Spend" centerValue={formatMoney(expensesByCategory.reduce((sum, x) => sum + x.value, 0))} />
              : <p className="py-8 text-center text-xs text-slate-400">No approved expenses yet.</p>}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Occupancy by Floor (%)">
          <div className="p-4 pt-5 sm:p-5">
            <BarChart data={occupancyByFloor} color="#0d9488" format={(v) => `${v}%`} />
          </div>
        </SectionCard>

        <SectionCard title="Top Guests by Spend">
          <ul className="divide-y divide-slate-100">
            {topGuests.map(({ guest, stays, spend }) => (
              <li key={guest!.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <Avatar name={guest!.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-700">{guest!.name}</p>
                  <p className="text-[11px] text-slate-400">{stays} stay{stays === 1 ? '' : 's'}</p>
                </div>
                <span className="text-xs font-bold text-slate-800">{formatMoney(spend)}</span>
              </li>
            ))}
            {topGuests.length === 0 && <li className="px-5 py-8 text-center text-xs text-slate-400">No guest history yet.</li>}
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="Performance Summary">
        <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-4 sm:p-5">
          {[
            ['Average Daily Rate', formatMoney(kpis.adr)],
            ['RevPAR (est.)', formatMoney(kpis.revpar)],
            ['Occupancy Rate', `${kpis.occupancy}%`],
            ['Profit Margin', `${kpis.revenue > 0 ? Math.round((kpis.profit / kpis.revenue) * 100) : 0}%`],
            ['Active Bookings', String(s.bookings.filter((b) => ['confirmed', 'checked_in'].includes(b.status)).length)],
            ['Total Guests', String(s.guests.length)],
            ['Open Invoices', String(s.invoices.filter((i) => ['pending', 'overdue'].includes(i.status)).length)],
            ['Housekeeping Done Today', String(s.tasks.filter((t) => t.status === 'completed').length)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{k}</p>
              <p className="mt-0.5 text-lg font-bold text-slate-800">{v}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

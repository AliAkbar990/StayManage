import { useMemo, useState } from 'react';
import { CalendarDays, ClipboardList, PlayCircle, Plus, Search, Trash2, Wrench } from 'lucide-react';
import Modal from '@/components/Modal';
import { EmptyState, SectionCard, StatCard, StatusBadge } from '@/components/ui';
import { useStore } from '@/store';
import type { HousekeepingTask, TaskPriority } from '@/types';

const TASK_TYPES: HousekeepingTask['taskType'][] = ['Cleaning', 'Inspection', 'Maintenance', 'Turndown'];
const PRIORITY_STYLES: Record<TaskPriority, string> = {
  high: 'bg-rose-600 text-white',
  normal: 'bg-primary-700 text-white',
  low: 'bg-slate-500 text-white',
};

export default function Housekeeping() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ roomId: '', taskType: 'Cleaning' as HousekeepingTask['taskType'], assignee: '', priority: 'normal' as TaskPriority, notes: '', scheduled: s.today });

  const filtered = useMemo(() => s.tasks.filter((t) => {
    const q = search.toLowerCase();
    const room = s.rooms.find((r) => r.id === t.roomId)?.number ?? '';
    const matchSearch = t.assignee.toLowerCase().includes(q) || room.includes(q) || t.taskType.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchSearch && matchStatus;
  }), [s.tasks, s.rooms, search, statusFilter]);

  const grouped = useMemo(() => ({
    pending: filtered.filter((t) => t.status === 'pending'),
    in_progress: filtered.filter((t) => t.status === 'in_progress'),
    completed: filtered.filter((t) => t.status === 'completed'),
  }), [filtered]);

  const totals = useMemo(() => ({
    today: s.tasks.filter((t) => t.scheduled === s.today).length,
    pending: s.tasks.filter((t) => t.status === 'pending').length,
    progress: s.tasks.filter((t) => t.status === 'in_progress').length,
    done: s.tasks.filter((t) => t.status === 'completed').length,
  }), [s.tasks, s.today]);

  const openAdd = () => {
    setForm({ roomId: s.rooms[0]?.id ?? '', taskType: 'Cleaning', assignee: s.staff.find((x) => x.role === 'Housekeeper')?.name ?? '', priority: 'normal', notes: '', scheduled: s.today });
    setModalOpen(true);
  };

  const save = () => {
    if (!form.roomId || !form.assignee.trim()) return;
    s.addTask({ status: 'pending', ...form, assignee: form.assignee.trim(), notes: form.notes || undefined });
    if (form.taskType === 'Cleaning' && form.priority === 'high') s.updateRoom(form.roomId, { status: 'cleaning' });
    setModalOpen(false);
  };

  const advance = (t: HousekeepingTask) => {
    if (t.status === 'pending') s.updateTask(t.id, { status: 'in_progress' });
    else {
      s.updateTask(t.id, { status: 'completed' });
      s.updateRoom(t.roomId, { status: 'available', housekeepingNotes: undefined });
    }
  };

  const columns: { key: keyof typeof grouped; title: string; accent: string }[] = [
    { key: 'pending', title: 'Pending', accent: 'bg-amber-400' },
    { key: 'in_progress', title: 'In Progress', accent: 'bg-sky-400' },
    { key: 'completed', title: 'Completed', accent: 'bg-emerald-400' },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Tasks Today" value={String(totals.today)} icon={<CalendarDays size={20} />} />
        <StatCard label="Pending" value={String(totals.pending)} icon={<ClipboardList size={20} />} accent="bg-amber-50 text-amber-600" />
        <StatCard label="In Progress" value={String(totals.progress)} icon={<PlayCircle size={20} />} accent="bg-sky-50 text-sky-600" />
        <StatCard label="Completed" value={String(totals.done)} icon={<ClipboardList size={20} />} accent="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search room, staff, task..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input sm:w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            {['pending', 'in_progress', 'completed'].map((st) => <option key={st} value={st}>{st.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
          </select>
        </div>
        <button onClick={openAdd} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
          <Plus size={16} /> Assign Task
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {columns.map((col) => (
          <SectionCard key={col.key} title={<span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${col.accent}`} /> {col.title} <span className="rounded-full bg-slate-100 px-2 text-[11px] font-bold text-slate-500">{grouped[col.key].length}</span></span>}>
            <ul className="divide-y divide-slate-100">
              {grouped[col.key].map((t) => {
                const room = s.rooms.find((r) => r.id === t.roomId);
                return (
                  <li key={t.id} className="group px-4 py-3 sm:px-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
                        Room {room?.number ?? '—'}
                        <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${PRIORITY_STYLES[t.priority]}`}>{t.priority}</span>
                      </p>
                      <StatusBadge status={t.taskType === 'Maintenance' ? 'maintenance' : t.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{t.taskType} · {t.assignee}</p>
                    <p className="text-[11px] text-slate-400">Scheduled {t.scheduled}{t.notes ? ` · ${t.notes}` : ''}</p>
                    <div className="mt-2 flex gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:transition">
                      {t.status !== 'completed' && (
                        <button onClick={() => advance(t)} className="rounded-lg bg-primary-50 px-3 py-1.5 text-[11px] font-bold text-primary-700 transition hover:bg-primary-100">
                          {t.status === 'pending' ? 'Start' : 'Mark Done'}
                        </button>
                      )}
                      <button onClick={() => window.confirm('Delete this task?') && s.deleteTask(t.id)} className="rounded-lg p-1.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500" aria-label="Delete task"><Trash2 size={13} /></button>
                    </div>
                  </li>
                );
              })}
              {grouped[col.key].length === 0 && (
                <li className="px-5 py-8 text-center text-xs text-slate-400">Nothing here right now</li>
              )}
            </ul>
          </SectionCard>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Assign Housekeeping Task">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Room</label>
              <select className="input" value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}>
                {s.rooms.map((r) => <option key={r.id} value={r.id}>Room {r.number} ({r.status})</option>)}
              </select>
            </div>
            <div>
              <label className="label">Task Type</label>
              <select className="input" value={form.taskType} onChange={(e) => setForm({ ...form, taskType: e.target.value as HousekeepingTask['taskType'] })}>
                {TASK_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Assignee</label>
              <select className="input" value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
                <option value="">Select staff...</option>
                {s.staff.filter((x) => ['Housekeeper', 'Maintenance', 'Manager'].includes(x.role)).map((x) => <option key={x.id} value={x.name}>{x.name} ({x.role})</option>)}
              </select>
            </div>
            <div>
              <label className="label">Scheduled Date</label>
              <input className="input" type="date" value={form.scheduled} onChange={(e) => setForm({ ...form, scheduled: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Priority</label>
            <div className="flex gap-2">
              {(['low', 'normal', 'high'] as TaskPriority[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setForm({ ...form, priority: p })}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${form.priority === p ? 'bg-primary-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="e.g. guest requested extra towels" />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Cancel</button>
            <button onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800"><Wrench size={14} /> Assign Task</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

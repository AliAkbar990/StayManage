import { useMemo, useState } from 'react';
import { Bath, BedDouble, Building2, Coffee, Maximize, Pencil, Plus, Search, Trash2, Users, Wifi } from 'lucide-react';
import Modal from '@/components/Modal';
import { EmptyState, SectionCard, StatusBadge, formatMoney } from '@/components/ui';
import { useStore } from '@/store';
import type { Room, RoomStatus } from '@/types';

const STATUSES: RoomStatus[] = ['available', 'occupied', 'reserved', 'cleaning', 'maintenance'];

const STATUS_STYLES: Record<RoomStatus, string> = {
  available: 'border-emerald-200 hover:border-emerald-400',
  occupied: 'border-rose-200 hover:border-rose-400',
  reserved: 'border-amber-200 hover:border-amber-400',
  cleaning: 'border-sky-200 hover:border-sky-400',
  maintenance: 'border-slate-300 hover:border-slate-400',
};

const STATUS_BG: Record<RoomStatus, string> = {
  available: 'bg-emerald-50 text-emerald-700',
  occupied: 'bg-rose-50 text-rose-700',
  reserved: 'bg-amber-50 text-amber-700',
  cleaning: 'bg-sky-50 text-sky-700',
  maintenance: 'bg-slate-200/70 text-slate-700',
};

export default function RoomManagement() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Room | null>(null);
  const [form, setForm] = useState({ number: '', floor: 1, categoryId: '', status: 'available' as RoomStatus, notes: '' });

  const floors = useMemo(() => [...new Set(s.rooms.map((r) => r.floor))].sort(), [s.rooms]);

  const filtered = useMemo(() => s.rooms.filter((r) => {
    const cat = s.categories.find((c) => c.id === r.categoryId);
    const q = search.toLowerCase();
    const matchSearch = r.number.toLowerCase().includes(q) || (cat?.name ?? '').toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchFloor = floorFilter === 'all' || r.floor === Number(floorFilter);
    return matchSearch && matchStatus && matchFloor;
  }), [s.rooms, s.categories, search, statusFilter, floorFilter]);

  const groupedByFloor = useMemo(() => {
    const map = new Map<number, Room[]>();
    for (const r of filtered) {
      if (!map.has(r.floor)) map.set(r.floor, []);
      map.get(r.floor)!.push(r);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  const openAdd = () => {
    setEditing(null);
    setForm({ number: '', floor: floors[floors.length - 1] ?? 1, categoryId: s.categories[0]?.id ?? '', status: 'available', notes: '' });
    setModalOpen(true);
  };

  const openEdit = (room: Room) => {
    setEditing(room);
    setForm({ number: room.number, floor: room.floor, categoryId: room.categoryId, status: room.status, notes: room.housekeepingNotes ?? '' });
    setModalOpen(true);
  };

  const save = () => {
    if (!form.number.trim() || !form.categoryId) return;
    const payload = { number: form.number.trim(), floor: Number(form.floor), categoryId: form.categoryId, status: form.status, housekeepingNotes: form.notes || undefined };
    if (editing) s.updateRoom(editing.id, payload);
    else s.addRoom(payload);
    setModalOpen(false);
  };

  const remove = (room: Room) => {
    if (window.confirm(`Delete room ${room.number}? This cannot be undone.`)) s.deleteRoom(room.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search rooms..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input sm:w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            {STATUSES.map((st) => <option key={st} value={st}>{st[0].toUpperCase() + st.slice(1)}</option>)}
          </select>
          <select className="input sm:w-36" value={floorFilter} onChange={(e) => setFloorFilter(e.target.value)}>
            <option value="all">All floors</option>
            {floors.map((f) => <option key={f} value={f}>Floor {f}</option>)}
          </select>
        </div>
        <button onClick={openAdd} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
          <Plus size={16} /> Add Room
        </button>
      </div>

      {groupedByFloor.length === 0 ? (
        <SectionCard><EmptyState icon={<BedDouble size={20} />} title="No rooms found" hint="Try adjusting your search or filters, or add a new room." /></SectionCard>
      ) : (
        groupedByFloor.map(([floor, floorRooms]) => (
          <SectionCard key={floor} title={<span className="flex items-center gap-2"><Building2 size={15} className="text-primary-600" /> Floor {floor}</span>}>
            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {floorRooms.map((room) => {
                const cat = s.categories.find((c) => c.id === room.categoryId);
                return (
                  <div key={room.id} className={`group rounded-xl border-2 bg-white p-3 transition shadow-sm ${STATUS_STYLES[room.status]}`}>
                    <div className="flex items-start justify-between">
                      <span className="text-lg font-bold text-slate-800">{room.number}</span>
                      <div className="flex opacity-0 transition group-hover:opacity-100">
                        <button onClick={() => openEdit(room)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-primary-700" aria-label={`Edit room ${room.number}`}><Pencil size={13} /></button>
                        <button onClick={() => remove(room)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete room ${room.number}`}><Trash2 size={13} /></button>
                      </div>
                    </div>
                    <p className="mb-2 truncate text-[11px] text-slate-400">{cat?.name}</p>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_BG[room.status]}`}>{room.status}</span>
                    <p className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                      <span className="flex items-center gap-0.5"><Users size={11} /> {cat?.capacity}</span>
                      <span className="flex items-center gap-0.5"><Maximize size={11} /> {formatMoney(cat?.basePrice ?? 0)}/n</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        ))
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Room ${editing.number}` : 'Add New Room'}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Room Number</label>
              <input className="input" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} placeholder="e.g. 105" />
            </div>
            <div>
              <label className="label">Floor</label>
              <input className="input" type="number" min={1} value={form.floor} onChange={(e) => setForm({ ...form, floor: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {s.categories.map((c) => <option key={c.id} value={c.id}>{c.name} — {formatMoney(c.basePrice)}/night</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((st) => (
                <button
                  key={st}
                  onClick={() => setForm({ ...form, status: st })}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${form.status === st ? 'bg-primary-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Housekeeping Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes for staff..." />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Cancel</button>
            <button onClick={save} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800">{editing ? 'Save Changes' : 'Add Room'}</button>
          </div>
        </div>
      </Modal>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 shadow-card">
        <span className="font-semibold text-slate-600">Legend:</span>
        {STATUSES.map((st) => (
          <span key={st} className="flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-full ${STATUS_BG[st].split(' ')[0].replace('bg-', 'bg-')}`} style={{ backgroundColor: { available: '#34d399', occupied: '#fb7185', reserved: '#fbbf24', cleaning: '#38bdf8', maintenance: '#94a3b8' }[st] }} /> <span className="capitalize">{st}</span></span>
        ))}
        <span className="ml-auto flex items-center gap-3 text-slate-400"><span className="flex items-center gap-1"><Wifi size={12} /> Wi-Fi</span><span className="flex items-center gap-1"><Bath size={12} /> En-suite</span><span className="flex items-center gap-1"><Coffee size={12} /> Breakfast</span></span>
      </div>
    </div>
  );
}

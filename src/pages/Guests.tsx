import { useMemo, useState } from 'react';
import { Crown, Mail, MapPin, Pencil, Phone, Plus, Search, Trash2, Users } from 'lucide-react';
import Modal from '@/components/Modal';
import { Avatar, EmptyState, SectionCard } from '@/components/ui';
import { useStore } from '@/store';
import type { Guest } from '@/types';

interface FormState {
  name: string; email: string; phone: string; nationality: string; idNumber: string; address: string; vip: boolean; notes: string;
}

const EMPTY: FormState = { name: '', email: '', phone: '', nationality: '', idNumber: '', address: '', vip: false, notes: '' };

export default function Guests() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [vipOnly, setVipOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);

  const staysByGuest = useMemo(() => {
    const map: Record<string, number> = {};
    for (const b of s.bookings) {
      if (['cancelled', 'no_show'].includes(b.status)) continue;
      map[b.guestId] = (map[b.guestId] ?? 0) + 1;
    }
    return map;
  }, [s.bookings]);

  const filtered = useMemo(() => s.guests.filter((g) => {
    const q = search.toLowerCase();
    const match = g.name.toLowerCase().includes(q) || g.email.toLowerCase().includes(q) || g.phone.includes(q) || g.nationality.toLowerCase().includes(q);
    return match && (!vipOnly || g.vip);
  }), [s.guests, search, vipOnly]);

  const openAdd = () => { setEditingId(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (g: Guest) => {
    setEditingId(g.id);
    setForm({ name: g.name, email: g.email, phone: g.phone, nationality: g.nationality, idNumber: g.idNumber, address: g.address, vip: g.vip, notes: g.notes ?? '' });
    setModalOpen(true);
  };

  const save = () => {
    if (!form.name.trim() || !form.email.trim()) return;
    const payload = { ...form, name: form.name.trim(), email: form.email.trim() };
    if (editingId) s.updateGuest(editingId, payload);
    else s.addGuest(payload);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search by name, email, phone..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <label className="flex cursor-pointer select-none items-center gap-2 text-xs font-semibold text-slate-600">
            <input type="checkbox" checked={vipOnly} onChange={(e) => setVipOnly(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-primary-700 accent-primary-700" />
            VIP guests only
          </label>
        </div>
        <button onClick={openAdd} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
          <Plus size={16} /> Add Guest
        </button>
      </div>

      {filtered.length === 0 ? (
        <SectionCard><EmptyState icon={<Users size={20} />} title="No guests found" hint="Try a different search or add a new guest." /></SectionCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((g) => (
            <div key={g.id} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-card transition hover:shadow-pop">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={g.name} className="h-11 w-11 text-sm" />
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                      {g.name}
                      {g.vip && <Crown size={13} className="text-amber-500" aria-label="VIP guest" />}
                    </p>
                    <p className="text-[11px] text-slate-400">{g.nationality} · {staysByGuest[g.id] ?? 0} stay{(staysByGuest[g.id] ?? 0) === 1 ? '' : 's'}</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                  <button onClick={() => openEdit(g)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-primary-700" aria-label={`Edit ${g.name}`}><Pencil size={14} /></button>
                  <button onClick={() => window.confirm(`Delete guest ${g.name}?`) && s.deleteGuest(g.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${g.name}`}><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                <p className="flex items-center gap-2"><Mail size={13} className="shrink-0 text-slate-400" /><span className="truncate">{g.email}</span></p>
                <p className="flex items-center gap-2"><Phone size={13} className="shrink-0 text-slate-400" />{g.phone}</p>
                <p className="flex items-center gap-2"><MapPin size={13} className="shrink-0 text-slate-400" /><span className="truncate">{g.address}</span></p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">ID: {g.idNumber}</span>
                <span className="text-[11px] text-slate-400">Guest since {g.createdAt.slice(0, 4)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Guest' : 'Add Guest'} wide>
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Full Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sarah Johnson" />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="guest@example.com" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 000 0000" />
            </div>
            <div>
              <label className="label">Nationality</label>
              <input className="input" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} placeholder="e.g. American" />
            </div>
            <div>
              <label className="label">ID / Passport Number</label>
              <input className="input" value={form.idNumber} onChange={(e) => setForm({ ...form, idNumber: e.target.value })} placeholder="e.g. PPT-123456" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address</label>
              <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street, City, Country" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Notes</label>
              <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Preferences, allergies, remarks..." />
            </div>
          </div>
          <label className="flex cursor-pointer select-none items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={form.vip} onChange={(e) => setForm({ ...form, vip: e.target.checked })} className="h-4 w-4 rounded accent-primary-700" />
            Mark as VIP guest
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Cancel</button>
            <button onClick={save} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800">{editingId ? 'Save Changes' : 'Add Guest'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

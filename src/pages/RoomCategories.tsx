import { useMemo, useState } from 'react';
import { BedDouble, BedSingle, Crown, Pencil, Plus, Search, Sparkles, Trash2, Users } from 'lucide-react';
import Modal from '@/components/Modal';
import { EmptyState, formatMoney } from '@/components/ui';
import { useStore } from '@/store';

const AMENITY_OPTIONS = ['Wi-Fi', 'TV', 'Smart TV', 'AC', 'Fan', 'En-suite Bath', 'Shared Bath', 'Mini Bar', 'Work Desk', 'Living Area', 'Bathtub', 'Kitchenette', 'Sofa Bed', 'Balcony', 'Breakfast'];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Standard Room': <BedDouble size={20} />,
  'Deluxe Room': <Sparkles size={20} />,
  'Executive Suite': <Crown size={20} />,
  'Family Room': <Users size={20} />,
  'Single Room': <BedSingle size={20} />,
};

export default function RoomCategories() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', basePrice: 100, capacity: 2, amenities: [] as string[], description: '' });

  const filtered = useMemo(() => s.categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase())
  ), [s.categories, search]);

  const roomsInCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of s.rooms) map[r.categoryId] = (map[r.categoryId] ?? 0) + 1;
    return map;
  }, [s.rooms]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: '', basePrice: 100, capacity: 2, amenities: [], description: '' });
    setModalOpen(true);
  };

  const openEdit = (id: string) => {
    const c = s.categories.find((x) => x.id === id);
    if (!c) return;
    setEditingId(id);
    setForm({ name: c.name, basePrice: c.basePrice, capacity: c.capacity, amenities: [...c.amenities], description: c.description });
    setModalOpen(true);
  };

  const toggleAmenity = (a: string) => {
    setForm((f) => ({ ...f, amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a] }));
  };

  const save = () => {
    if (!form.name.trim()) return;
    if (editingId) s.updateCategory(editingId, { ...form, name: form.name.trim() });
    else s.addCategory({ ...form, name: form.name.trim() });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button onClick={openAdd} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
          <Plus size={16} /> Add Category
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-card"><EmptyState icon={<BedDouble size={20} />} title="No categories found" /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((cat) => {
            const roomCount = roomsInCategory[cat.id] ?? 0;
            return (
              <div key={cat.id} className="group flex flex-col rounded-xl border border-slate-200 bg-white shadow-card transition hover:shadow-pop">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                    {CATEGORY_ICONS[cat.name] ?? <BedDouble size={20} />}
                  </div>
                  <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                    <button onClick={() => openEdit(cat.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-primary-700" aria-label={`Edit ${cat.name}`}><Pencil size={14} /></button>
                    <button onClick={() => window.confirm(`Delete category "${cat.name}"?`) && s.deleteCategory(cat.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${cat.name}`}><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-sm font-bold text-slate-800">{cat.name}</h3>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-400">{cat.description}</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-primary-700">{formatMoney(cat.basePrice)}</span>
                    <span className="text-xs text-slate-400">/ night</span>
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Users size={13} /> Up to {cat.capacity}</span>
                    <span className="text-slate-300">·</span>
                    <span>{roomCount} room{roomCount === 1 ? '' : 's'}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cat.amenities.map((a) => (
                      <span key={a} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">{a}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Category' : 'Add Category'} wide>
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className="label">Category Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Deluxe Room" />
            </div>
            <div>
              <label className="label">Price per Night ($)</label>
              <input className="input" type="number" min={0} value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Max Capacity</label>
              <input className="input" type="number" min={1} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description shown to guests and staff..." />
          </div>
          <div>
            <label className="label">Amenities</label>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((a) => (
                <button
                  key={a}
                  onClick={() => toggleAmenity(a)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${form.amenities.includes(a) ? 'bg-primary-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Cancel</button>
            <button onClick={save} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800">{editingId ? 'Save Changes' : 'Add Category'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

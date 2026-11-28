import { useState } from 'react';
import { Bell, Building2, Check, CreditCard, Globe, Lock, Save, Shield, Users } from 'lucide-react';
import { SectionCard } from '@/components/ui';

type Tab = 'general' | 'booking' | 'notifications' | 'taxes' | 'security';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'general', label: 'General', icon: <Building2 size={15} /> },
  { id: 'booking', label: 'Booking Rules', icon: <Globe size={15} /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell size={15} /> },
  { id: 'taxes', label: 'Taxes & Charges', icon: <CreditCard size={15} /> },
  { id: 'security', label: 'Security', icon: <Shield size={15} /> },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-primary-700' : 'bg-slate-300'}`}
      role="switch"
      aria-checked={checked}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}

export default function Settings() {
  const [tab, setTab] = useState<Tab>('general');
  const [saved, setSaved] = useState(false);

  const [hotel, setHotel] = useState({ name: 'StayManage Grand Hotel', email: 'frontdesk@staymanage.io', phone: '+1 555 010 2000', address: '12 Harbor View Avenue, Seaside District', checkIn: '14:00', checkOut: '11:00', currency: 'USD ($)' });
  const [rules, setRules] = useState({ instantBooking: true, autoAssignRooms: true, overbookingAllowed: false, requireDeposit: true, depositPercent: 20, maxNights: 30 });
  const [notifications, setNotifications] = useState({ emailBooking: true, emailCancellation: true, emailDaily: false, pushArrivals: true, pushPayments: true, housekeepingUpdates: false });
  const [taxes, setTaxes] = useState({ vatPercent: 10, cityTaxPerNight: 3, serviceChargePercent: 5, taxIncluded: false });
  const [security, setSecurity] = useState({ twoFactor: false, sessionTimeout: '30', auditLog: true });

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-card">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${tab === t.id ? 'bg-primary-700 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <SectionCard title="Hotel Information">
          <div className="space-y-4 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Hotel Name</label>
                <input className="input" value={hotel.name} onChange={(e) => setHotel({ ...hotel, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Front Desk Email</label>
                <input className="input" value={hotel.email} onChange={(e) => setHotel({ ...hotel, email: e.target.value })} />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={hotel.phone} onChange={(e) => setHotel({ ...hotel, phone: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Address</label>
                <input className="input" value={hotel.address} onChange={(e) => setHotel({ ...hotel, address: e.target.value })} />
              </div>
              <div>
                <label className="label">Standard Check-in Time</label>
                <input className="input" type="time" value={hotel.checkIn} onChange={(e) => setHotel({ ...hotel, checkIn: e.target.value })} />
              </div>
              <div>
                <label className="label">Standard Check-out Time</label>
                <input className="input" type="time" value={hotel.checkOut} onChange={(e) => setHotel({ ...hotel, checkOut: e.target.value })} />
              </div>
              <div>
                <label className="label">Currency</label>
                <select className="input" value={hotel.currency} onChange={(e) => setHotel({ ...hotel, currency: e.target.value })}>
                  {['USD ($)', 'EUR (€)', 'GBP (£)', 'AED (د.إ)', 'INR (₹)'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
        </SectionCard>
      )}

      {tab === 'booking' && (
        <SectionCard title="Booking Rules">
          <div className="space-y-4 p-4 sm:p-5">
            {([
              ['instantBooking', 'Instant booking confirmation', 'Confirm online bookings without manual review'],
              ['autoAssignRooms', 'Auto-assign rooms', 'Automatically assign the best available room on arrival'],
              ['overbookingAllowed', 'Allow slight overbooking', 'Accept up to 5% over capacity to offset no-shows'],
              ['requireDeposit', 'Require deposit', 'Collect a deposit before a booking is confirmed'],
            ] as [keyof typeof rules, string, string][]).map(([key, title, desc]) => key !== 'requireDeposit' ? (
              <div key={key} className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{title}</p>
                  <p className="text-xs text-slate-400">{desc}</p>
                </div>
                <Toggle checked={rules[key] as boolean} onChange={(v) => setRules({ ...rules, [key]: v })} />
              </div>
            ) : null)}
            {rules.requireDeposit && (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-700">Required deposit</p>
                  <p className="text-xs text-slate-400">Percentage of the booking total collected upfront</p>
                </div>
                <div className="flex items-center gap-2">
                  <input className="input w-20 text-center" type="number" min={0} max={100} value={rules.depositPercent} onChange={(e) => setRules({ ...rules, depositPercent: Number(e.target.value) })} />
                  <span className="text-sm font-bold text-slate-600">%</span>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3">
              <div>
                <p className="text-sm font-semibold text-slate-700">Maximum stay length</p>
                <p className="text-xs text-slate-400">Longest single booking accepted online (nights)</p>
              </div>
              <input className="input w-24 text-center" type="number" min={1} value={rules.maxNights} onChange={(e) => setRules({ ...rules, maxNights: Number(e.target.value) })} />
            </div>
          </div>
        </SectionCard>
      )}

      {tab === 'notifications' && (
        <SectionCard title="Notification Preferences">
          <div className="space-y-4 p-4 sm:p-5">
            {([
              ['emailBooking', 'New booking emails', 'Get notified when a booking is created'],
              ['emailCancellation', 'Cancellation emails', 'Get notified when a booking is cancelled'],
              ['emailDaily', 'Daily summary', 'Receive an end-of-day performance summary'],
              ['pushArrivals', 'Arrival alerts', 'Push alert when guests arrive at reception'],
              ['pushPayments', 'Payment alerts', 'Push alert for every payment received'],
              ['housekeepingUpdates', 'Housekeeping updates', 'Alerts when rooms are marked cleaned'],
            ] as [keyof typeof notifications, string, string][]).map(([key, title, desc]) => (
              <div key={key} className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{title}</p>
                  <p className="text-xs text-slate-400">{desc}</p>
                </div>
                <Toggle checked={notifications[key]} onChange={(v) => setNotifications({ ...notifications, [key]: v })} />
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {tab === 'taxes' && (
        <SectionCard title="Taxes & Charges">
          <div className="space-y-4 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label">VAT / GST (%)</label>
                <input className="input" type="number" min={0} value={taxes.vatPercent} onChange={(e) => setTaxes({ ...taxes, vatPercent: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">City Tax per Night ($)</label>
                <input className="input" type="number" min={0} value={taxes.cityTaxPerNight} onChange={(e) => setTaxes({ ...taxes, cityTaxPerNight: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">Service Charge (%)</label>
                <input className="input" type="number" min={0} value={taxes.serviceChargePercent} onChange={(e) => setTaxes({ ...taxes, serviceChargePercent: Number(e.target.value) })} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3">
              <div>
                <p className="text-sm font-semibold text-slate-700">Prices include tax</p>
                <p className="text-xs text-slate-400">Show tax-inclusive prices to guests instead of adding tax at checkout</p>
              </div>
              <Toggle checked={taxes.taxIncluded} onChange={(v) => setTaxes({ ...taxes, taxIncluded: v })} />
            </div>
            <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
              Example: a <span className="font-bold text-slate-700">$100</span> room would be billed{' '}
              <span className="font-bold text-primary-700">
                ${taxes.taxIncluded
                  ? 100
                  : Math.round((100 * (1 + (taxes.vatPercent + taxes.serviceChargePercent) / 100)) + taxes.cityTaxPerNight)}
              </span>{' '}
              per night under current settings.
            </div>
          </div>
        </SectionCard>
      )}

      {tab === 'security' && (
        <SectionCard title="Security">
          <div className="space-y-4 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3">
              <div>
                <p className="text-sm font-semibold text-slate-700">Two-factor authentication</p>
                <p className="text-xs text-slate-400">Require a verification code at sign-in for all admins</p>
              </div>
              <Toggle checked={security.twoFactor} onChange={(v) => setSecurity({ ...security, twoFactor: v })} />
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3">
              <div>
                <p className="text-sm font-semibold text-slate-700">Activity audit log</p>
                <p className="text-xs text-slate-400">Record every change made by staff members</p>
              </div>
              <Toggle checked={security.auditLog} onChange={(v) => setSecurity({ ...security, auditLog: v })} />
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3">
              <div>
                <p className="text-sm font-semibold text-slate-700">Session timeout</p>
                <p className="text-xs text-slate-400">Automatically sign out idle staff after this many minutes</p>
              </div>
              <input className="input w-24 text-center" type="number" min={5} value={security.sessionTimeout} onChange={(e) => setSecurity({ ...security, sessionTimeout: e.target.value })} />
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-primary-100 bg-primary-50/60 p-4">
              <Users size={18} className="shrink-0 text-primary-700" />
              <p className="text-xs text-slate-600">Staff accounts and their roles are managed in <span className="font-semibold text-primary-700">Staff Management</span>.</p>
            </div>
          </div>
        </SectionCard>
      )}

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 animate-fade-in">
            <Check size={14} /> Settings saved
          </span>
        )}
        <button onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
          <Save size={15} /> Save Changes
        </button>
      </div>
    </div>
  );
}

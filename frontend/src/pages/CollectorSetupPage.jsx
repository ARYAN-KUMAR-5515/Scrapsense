import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Loader2, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { getCollectorProfile, upsertCollectorProfile } from '../api/apiService';
import { useAuth } from '../context/AuthContext';
import DamageScoreGauge from '../components/ui/DamageScoreGauge';

const INDIAN_CITIES = [
  'mumbai','delhi','bangalore','hyderabad','ahmedabad','chennai',
  'kolkata','surat','pune','jaipur','lucknow','kanpur','nagpur',
  'indore','thane','bhopal','visakhapatnam','patna','vadodara',
  'ghaziabad','ludhiana','agra','nashik','faridabad','meerut',
];

export default function CollectorSetupPage() {
  const { refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    businessName: '', city: '', address: '', phone: '',
    minDamageScore: 20, maxDamageScore: 70,
  });

  useEffect(() => {
    getCollectorProfile()
      .then(({ data }) => {
        const c = data.collector;
        setForm({
          businessName: c.businessName || '',
          city: c.city || '',
          address: c.address || '',
          phone: c.phone || '',
          minDamageScore: c.minDamageScore ?? 20,
          maxDamageScore: c.maxDamageScore ?? 70,
        });
      })
      .catch(() => {}) // New collector — no profile yet
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.minDamageScore > form.maxDamageScore)
      return toast.error('Min score cannot exceed max score.');
    setSaving(true);
    try {
      const res = await upsertCollectorProfile(form);
      console.log("Profile saved:", res.data);
      await refreshProfile();
      toast.success('Profile saved!');
      navigate('/collector');
    } catch (err) {
      console.error("Save error:", err);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const midScore = Math.round((form.minDamageScore + form.maxDamageScore) / 2);

  if (loading) return <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-16 rounded-2xl" />)}</div>;

  return (
    <div className="space-y-5 max-w-md mx-auto">
      <div>
        <h1 className="text-lg font-bold text-gray-900">Collector Profile</h1>
        <p className="text-sm text-gray-500">Define your preferences to receive matched requests.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Business info */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Settings size={15} className="text-brand-600" />
            <h2 className="text-sm font-semibold text-gray-700">Business Details</h2>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Business Name</label>
            <input className="input" required placeholder="e.g. Raj Electronics Scrap"
              value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Service City</label>
            <select className="input" required value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}>
              <option value="">— Select city —</option>
              {INDIAN_CITIES.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input className="input" type="tel" placeholder="+91 98765 43210"
              value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <input className="input" placeholder="Shop / office address"
              value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
        </div>

        {/* Damage score range */}
        <div className="card space-y-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-brand-600" />
            <h2 className="text-sm font-semibold text-gray-700">Damage Score Preference</h2>
          </div>
          <p className="text-xs text-gray-400 -mt-3">
            You will only receive requests whose AI damage score falls within your defined range.
          </p>

          {/* Live preview gauge */}
          <div className="flex justify-center">
            <DamageScoreGauge score={midScore} size="md" />
          </div>

          {/* Range display */}
          <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-500">{form.minDamageScore}</p>
              <p className="text-xs text-gray-400">Min Score</p>
            </div>
            <div className="flex-1 mx-4 h-2 bg-gray-200 rounded-full relative">
              <div className="absolute h-full bg-brand-400 rounded-full"
                style={{
                  left: `${form.minDamageScore}%`,
                  right: `${100 - form.maxDamageScore}%`,
                }} />
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-500">{form.maxDamageScore}</p>
              <p className="text-xs text-gray-400">Max Score</p>
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="flex justify-between text-xs font-medium text-gray-600">
                <span>Minimum Score</span><span className="text-orange-500">{form.minDamageScore}</span>
              </label>
              <input type="range" min={0} max={99} className="w-full accent-orange-500"
                value={form.minDamageScore}
                onChange={(e) => setForm({ ...form, minDamageScore: Math.min(Number(e.target.value), form.maxDamageScore - 1) })} />
            </div>
            <div className="space-y-1">
              <label className="flex justify-between text-xs font-medium text-gray-600">
                <span>Maximum Score</span><span className="text-red-500">{form.maxDamageScore}</span>
              </label>
              <input type="range" min={1} max={100} className="w-full accent-red-500"
                value={form.maxDamageScore}
                onChange={(e) => setForm({ ...form, maxDamageScore: Math.max(Number(e.target.value), form.minDamageScore + 1) })} />
            </div>
          </div>

          <p className="text-xs text-gray-400 text-center">
            You'll receive requests scored <strong>{form.minDamageScore}–{form.maxDamageScore}</strong> in{' '}
            <strong className="capitalize">{form.city || 'your city'}</strong>.
          </p>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={saving}>
          {saving ? <><Loader2 size={15} className="animate-spin" /> Saving…</> : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCollectorMatchedRequests, getCollectorProfile } from '../api/apiService';
import { ChevronRight, PackageSearch, Settings, SlidersHorizontal } from 'lucide-react';
import DamageScoreGauge from '../components/ui/DamageScoreGauge';
import StatusBadge from '../components/ui/StatusBadge';
import { formatCurrency, getScoreBand } from '../hooks/useScoreUtils';
import { useAuth } from '../context/AuthContext';

export default function CollectorDashboardPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getCollectorProfile();
        console.log("Profile API:", res.data);
      } catch (err) {
        console.error("Profile error:", err);
      }
    };

    Promise.all([getCollectorMatchedRequests(), getCollectorProfile()])
      .then(([rRes, pRes]) => {
        setRequests(rRes.data.requests);
        setProfile(pRes.data.collector);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
      
    fetchProfile();
  }, []);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Collector Dashboard</h1>
          <p className="text-sm text-gray-500">Hello, {user?.fullName || 'there'} 👋</p>
        </div>
        <Link to="/collector/setup" className="btn-secondary text-xs">
          <Settings size={13} /> Edit Profile
        </Link>
      </div>

      {/* Profile summary */}
      {profile && (
        <div className="card bg-gradient-to-br from-blue-50 to-white border-blue-100 space-y-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-blue-600" />
            <h2 className="text-sm font-semibold text-gray-700">{profile.businessName}</h2>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xl font-bold text-blue-600 capitalize">{profile.city}</p>
              <p className="text-xs text-gray-400">Service City</p>
            </div>
            <div>
              <p className="text-xl font-bold text-orange-500">{profile.minDamageScore}</p>
              <p className="text-xs text-gray-400">Min Score</p>
            </div>
            <div>
              <p className="text-xl font-bold text-red-500">{profile.maxDamageScore}</p>
              <p className="text-xs text-gray-400">Max Score</p>
            </div>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full"
              style={{ marginLeft: `${profile.minDamageScore}%`, width: `${profile.maxDamageScore - profile.minDamageScore}%` }} />
          </div>
          <p className="text-xs text-gray-400 text-center">
            Accepted score range: <strong>{profile.minDamageScore} – {profile.maxDamageScore}</strong>
          </p>
        </div>
      )}

      {/* Stats */}
      {profile && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Matched Requests', val: requests.length },
            { label: 'Acceptance Rate', val: `${profile.acceptanceRate ?? 0}%` },
          ].map(({ label, val }) => (
            <div key={label} className="card text-center py-3">
              <p className="text-2xl font-bold text-brand-600">{val}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Matched request list */}
      <h2 className="text-sm font-semibold text-gray-700">Matched Requests</h2>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}
        </div>
      ) : !profile ? (
        <div className="card flex flex-col items-center py-12 text-center">
          <Settings size={36} className="text-gray-300 mb-3" />
          <h3 className="font-semibold text-gray-700">Complete your profile first</h3>
          <p className="text-sm text-gray-400 mt-1">Set your city and damage score preferences to start receiving requests.</p>
          <Link to="/collector/setup" className="btn-primary mt-4 text-sm">
            Set Up Profile
          </Link>
        </div>
      ) : requests.length === 0 ? (
        <div className="card flex flex-col items-center py-12 text-center">
          <PackageSearch size={36} className="text-gray-300 mb-3" />
          <h3 className="font-semibold text-gray-700">No matched requests yet</h3>
          <p className="text-sm text-gray-400 mt-1 max-w-xs">
            You'll appear here when a user in <strong className="capitalize">{profile?.city}</strong>{' '}
            submits a device with score <strong>{profile?.minDamageScore}–{profile?.maxDamageScore}</strong>.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => {
            const band = req.damageScore != null ? getScoreBand(req.damageScore) : null;
            return (
              <Link key={req._id} to={`/requests/${req._id}`}
                className="card flex items-center gap-4 hover:shadow-md transition-shadow">
                {req.damageScore != null ? (
                  <DamageScoreGauge score={req.damageScore} size="sm" showLabel={false} />
                ) : (
                  <div className="w-[72px] h-[72px] rounded-full bg-gray-100" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{req.brand} {req.model}</p>
                  <p className="text-xs text-gray-400 capitalize mt-0.5">{req.city}</p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <StatusBadge status={req.status} />
                    {req.estimatedPrice && (
                      <span className="text-xs" style={{ color: band?.hex }}>
                        Score {req.damageScore} · ~{formatCurrency(req.estimatedPrice)}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

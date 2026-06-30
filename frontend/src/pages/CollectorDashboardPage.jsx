import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCollectorMatchedRequests, getCollectorProfile } from '../api/apiService';
import { ChevronRight, PackageSearch, Settings, SlidersHorizontal } from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import { formatCurrency, getScoreBand } from '../hooks/useScoreUtils';
import { useAuth } from '../context/AuthContext';

const getStatusLabel = (status) => {
  switch (status) {
    case "PENDING_OFFERS":
      return "Open for Offers";
    case "ACCEPTED":
      return "Offer Accepted";
    case "COMPLETED":
      return "Completed";
    default:
      return status;
  }
};

function groupByPincode(requests) {
  const map = {};

  requests.forEach((req) => {
    const key = req.pincode;

    if (!map[key]) {
      map[key] = {
        pincode: req.pincode,
        requests: [],
        totalEstimated: 0
      };
    }

    map[key].requests.push(req);
    map[key].totalEstimated += req.estimatedPrice || 0;
  });

  return Object.values(map);
}

export default function CollectorDashboardPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const pools = groupByPincode(requests);
  const [purchasedPools, setPurchasedPools] = useState([]);

  function handleBuyPool(poolKey) {
    setPurchasedPools((prev) => [...prev, poolKey]);
  }

  useEffect(() => {
    // TODO: replace with getPools() later
    Promise.all([getCollectorMatchedRequests(), getCollectorProfile()])
      .then(([rRes, pRes]) => {
        setRequests(rRes.data.requests);
        setProfile(pRes.data.collector);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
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
          <div className="grid grid-cols-1 gap-3">
            <div>
              <p className="text-xl font-bold text-blue-600 capitalize">{profile.city}</p>
              <p className="text-xs text-gray-400">Service City</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Preferred Categories</p>
              <div className="flex gap-2 flex-wrap">
                {profile.categories && profile.categories.length > 0 ? (
                  profile.categories.map((cat) => (
                    <span key={cat} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                      {cat}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-400">No categories selected</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      {profile && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Available Pools', val: requests.length },
            { label: 'Acceptance Rate', val: `${profile.acceptanceRate ?? 0}%` },
          ].map(({ label, val }) => (
            <div key={label} className="card text-center py-3">
              <p className="text-2xl font-bold text-brand-600">{val}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Available pools list */}
      <h2 className="text-sm font-semibold text-gray-700">Available Pools</h2>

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
            submits a device in one of your selected categories.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pools.map((pool, index) => {
            const poolKey = pool.pincode;
            return (
              <div key={index} className="card space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-gray-900">
                    📍 {pool.pincode}
                  </p>
                  <p className="text-xs text-gray-400">
                    {pool.requests.length} device{pool.requests.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
                  Pool Ready
                </span>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                {pool.requests.slice(0, 3).map((r) => (
                  <div key={r._id}>
                    • {r.brand} {r.model} – Score: {r.damageScore}
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center mt-2">
                <div>
                  <p className="text-sm text-gray-400">Estimated Total</p>
                  <p className="text-lg font-semibold text-green-600">
                    ₹{pool.totalEstimated}
                  </p>
                </div>
                {purchasedPools.includes(poolKey) ? (
                  <button className="btn-secondary text-sm" disabled>
                    Purchased
                  </button>
                ) : (
                  <button
                    className="btn-primary text-sm"
                    onClick={() => handleBuyPool(poolKey)}
                  >
                    Buy Pool
                  </button>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

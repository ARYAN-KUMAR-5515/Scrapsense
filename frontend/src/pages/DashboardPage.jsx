import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Smartphone, ChevronRight, PackageSearch, LogIn } from 'lucide-react';
import { getUserRequests } from '../api/apiService';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/ui/StatusBadge';
import DamageScoreGauge from '../components/ui/DamageScoreGauge';
import { formatCurrency } from '../hooks/useScoreUtils';
import { supabase } from '../api/supabaseClient';

export default function DashboardPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserRequests()
      .then(({ data }) => setRequests(data.requests))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">My Requests</h1>
          {user ? (
            <p className="text-sm text-gray-500">Hello, {user.fullName || user.email} 👋</p>
          ) : (
            <div className="flex items-center gap-3 mt-2">
              <p className="text-sm text-gray-500">Sign in to get started</p>
              <button
                onClick={async () => {
                  try {
                    const { error } = await supabase.auth.signInWithOAuth({
                      provider: 'google',
                      options: {
                        redirectTo: `${window.location.origin}/dashboard`
                      }
                    });
                    if (error) throw error;
                  } catch (err) {
                    console.error('Google sign-in failed:', err);
                  }
                }}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                <LogIn size={14} />
                Sign in with Google
              </button>
            </div>
          )}
        </div>
        {user && (
          <Link to="/requests/new" className="btn-primary">
            <PlusCircle size={15} />
            New Request
          </Link>
        )}
      </div>

      {/* Stats strip */}
      {!loading && requests.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total',    val: requests.length },
            { label: 'Active',   val: requests.filter(r => !['COMPLETED','CANCELLED'].includes(r.status)).length },
            { label: 'Done',     val: requests.filter(r => r.status === 'COMPLETED').length },
          ].map(({ label, val }) => (
            <div key={label} className="card text-center py-3">
              <p className="text-2xl font-bold text-brand-600">{val}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Request list */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}
        </div>
      ) : requests.length === 0 ? (
        <div className="card flex flex-col items-center py-16 text-center">
          <PackageSearch size={40} className="text-gray-300 mb-3" />
          <h3 className="font-semibold text-gray-700">No requests yet</h3>
          <p className="text-sm text-gray-400 mt-1 max-w-xs">
            Upload a photo of your damaged phone to get an AI damage score and connect with collectors.
          </p>
          <Link to="/requests/new" className="btn-primary mt-5">
            <PlusCircle size={15} /> Create First Request
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <Link
              key={req._id}
              to={`/requests/${req._id}`}
              className="card flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              {/* Gauge */}
              {req.damageScore != null ? (
                <DamageScoreGauge score={req.damageScore} size="sm" showLabel={false} />
              ) : (
                <div className="w-[72px] h-[72px] rounded-full bg-gray-100 flex items-center justify-center">
                  <Smartphone size={22} className="text-gray-400" />
                </div>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">
                  {req.brand} {req.model}
                </p>
                <p className="text-xs text-gray-400 capitalize mt-0.5">{req.city}</p>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <StatusBadge status={req.status} />
                  {req.estimatedPrice && (
                    <span className="text-xs text-gray-500">
                      ~{formatCurrency(req.estimatedPrice)}
                    </span>
                  )}
                </div>
              </div>

              <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

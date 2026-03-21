import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRequestById, acceptOffer, schedulePickup, submitOffer } from '../api/apiService';
import { useAuth } from '../context/AuthContext';
import DamageScoreGauge from '../components/ui/DamageScoreGauge';
import PriceRangeCard from '../components/ui/PriceRangeCard';
import StatusBadge from '../components/ui/StatusBadge';
import { formatCurrency, getScoreBand } from '../hooks/useScoreUtils';
import { ArrowLeft, Calendar, CheckCircle2, IndianRupee, Loader2, MapPin, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';

const TIME_SLOTS = ['09:00-12:00','12:00-15:00','15:00-18:00','18:00-21:00'];

export default function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isCollector, user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Collector offer form
  const [offerPrice, setOfferPrice] = useState('');
  const [offerNotes, setOfferNotes] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);

  // Pickup form
  const [pickupDate, setPickupDate] = useState('');
  const [pickupSlot, setPickupSlot] = useState('');
  const [pickupAddr, setPickupAddr] = useState('');
  const [scheduling, setScheduling] = useState(false);

  const [accepting, setAccepting] = useState(null);

  const load = () => {
    setLoading(true);
    getRequestById(id)
      .then(({ data: d }) => setData(d))
      .catch(() => toast.error('Could not load request.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleAcceptOffer = async (offerId) => {
    setAccepting(offerId);
    try {
      await acceptOffer(id, offerId);
      toast.success('Offer accepted!');
      load();
    } catch (err) { toast.error(err.message); }
    finally { setAccepting(null); }
  };

  const handleSubmitOffer = async (e) => {
    e.preventDefault();
    if (!offerPrice || Number(offerPrice) <= 0) return toast.error('Enter a valid price.');
    setSubmittingOffer(true);
    try {
      await submitOffer(id, { offeredPrice: Number(offerPrice), notes: offerNotes });
      toast.success('Offer submitted!');
      setOfferPrice(''); setOfferNotes('');
      load();
    } catch (err) { toast.error(err.message); }
    finally { setSubmittingOffer(false); }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    if (!pickupDate || !pickupSlot || !pickupAddr) return toast.error('Fill all pickup fields.');
    setScheduling(true);
    try {
      await schedulePickup(id, { scheduledDate: pickupDate, scheduledTimeSlot: pickupSlot, pickupAddress: pickupAddr });
      toast.success('Pickup scheduled!');
      load();
    } catch (err) { toast.error(err.message); }
    finally { setScheduling(false); }
  };

  if (loading) return (
    <div className="flex flex-col gap-3">
      {[1,2,3].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)}
    </div>
  );

  if (!data) return <p className="text-center text-gray-500 py-20">Request not found.</p>;

  const { request, offers } = data;
  const band = request.damageScore != null ? getScoreBand(request.damageScore) : null;

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div className="space-y-5 max-w-md mx-auto">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
        <ArrowLeft size={15} /> Back
      </button>

      {/* Header card */}
      <div className="card space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-gray-900">{request.brand} {request.model}</h1>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-400">
              <MapPin size={11} /> <span className="capitalize">{request.city}</span>
            </div>
          </div>
          <StatusBadge status={request.status} />
        </div>

        {request.damageScore != null && (
          <div className="flex items-center gap-6">
            <DamageScoreGauge score={request.damageScore} size="md" />
            <div className="flex-1 space-y-2">
              {/* Score bar */}
              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Damage Level</span><span style={{ color: band?.hex }}>{band?.label}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${request.damageScore}%`, background: band?.hex }} />
                </div>
              </div>
              {request.estimatedPrice && (
                <div className="text-sm">
                  <span className="text-gray-400 text-xs">Est. Price </span>
                  <span className="font-bold text-brand-600">{formatCurrency(request.estimatedPrice)}</span>
                  <span className="text-gray-400 text-xs"> (±20%)</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* IMEI */}
        <div className="flex justify-between text-xs bg-gray-50 rounded-lg px-3 py-2">
          <span className="text-gray-400">IMEI</span>
          <span className="font-mono font-medium text-gray-700">{request.imei}</span>
        </div>
      </div>

      {/* Price range card */}
      {request.estimatedPrice && (
        <PriceRangeCard
          estimatedPrice={request.estimatedPrice}
          lower={request.estimatedPriceLower}
          upper={request.estimatedPriceUpper}
          basePrice={request.basePrice}
          damageScore={request.damageScore}
        />
      )}

      {/* ── OFFERS SECTION (User view) ── */}
      {!isCollector && offers?.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-700">
            Collector Offers <span className="text-gray-400 font-normal">({offers.length})</span>
          </h2>
          {offers.map((offer) => {
            const isAccepted = request.selectedOfferId?._id === offer._id || request.selectedOfferId === offer._id;
            return (
              <div key={offer._id} className={`card flex items-center gap-4 ${isAccepted ? 'border-green-200 bg-green-50' : ''}`}>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-brand-700 text-base">{formatCurrency(offer.offeredPrice)}</p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {offer.collectorId?.userId?.fullName || 'Collector'}
                  </p>
                  {offer.notes && <p className="text-xs text-gray-400 mt-1 italic">"{offer.notes}"</p>}
                  {/* Matched range info */}
                  {offer.collectorId?.minDamageScore != null && (
                    <p className="text-xs text-gray-400 mt-1">
                      Accepts score range: <strong>{offer.collectorId.minDamageScore}–{offer.collectorId.maxDamageScore}</strong>
                      {' · '}Your score: <strong style={{ color: band?.hex }}>{request.damageScore}</strong>
                    </p>
                  )}
                </div>
                {isAccepted ? (
                  <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                    <CheckCircle2 size={15} /> Accepted
                  </span>
                ) : request.status === 'OFFERS_RECEIVED' ? (
                  <button
                    className="btn-primary text-xs px-3 py-1.5"
                    onClick={() => handleAcceptOffer(offer._id)}
                    disabled={!!accepting}
                  >
                    {accepting === offer._id
                      ? <Loader2 size={13} className="animate-spin" />
                      : 'Accept'}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {!isCollector && offers?.length === 0 && request.status === 'PENDING_OFFERS' && (
        <div className="card text-center py-8">
          <Smartphone size={30} className="text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500">Waiting for collector offers…</p>
          <p className="text-xs text-gray-400 mt-1">
            {request.matchedCollectorIds?.length || 0} collector(s) were notified.
          </p>
        </div>
      )}

      {/* ── PICKUP SCHEDULING (User view) ── */}
      {!isCollector && request.status === 'OFFER_ACCEPTED' && (
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-brand-600" />
            <h2 className="text-sm font-semibold text-gray-700">Schedule Pickup</h2>
          </div>
          <form onSubmit={handleSchedule} className="space-y-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">Date</label>
              <input type="date" className="input" min={minDateStr} value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">Time Slot</label>
              <select className="input" value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)} required>
                <option value="">— Choose slot —</option>
                {TIME_SLOTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">Pickup Address</label>
              <input type="text" className="input" placeholder="Full address for pickup"
                value={pickupAddr} onChange={(e) => setPickupAddr(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={scheduling}>
              {scheduling ? <><Loader2 size={14} className="animate-spin" /> Scheduling…</> : <><Calendar size={14} /> Confirm Pickup</>}
            </button>
          </form>
        </div>
      )}

      {/* ── COLLECTOR: Submit Offer ── */}
      {isCollector && ['PENDING_OFFERS','OFFERS_RECEIVED'].includes(request.status) && (
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <IndianRupee size={16} className="text-brand-600" />
            <h2 className="text-sm font-semibold text-gray-700">Submit Your Offer</h2>
          </div>
          <form onSubmit={handleSubmitOffer} className="space-y-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">Offer Price (₹)</label>
              <input type="number" min="1" className="input" placeholder="e.g. 4500"
                value={offerPrice} onChange={(e) => setOfferPrice(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">Notes (optional)</label>
              <textarea rows={2} className="input resize-none" placeholder="Any remarks…"
                value={offerNotes} onChange={(e) => setOfferNotes(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={submittingOffer}>
              {submittingOffer ? <><Loader2 size={14} className="animate-spin" /> Submitting…</> : 'Submit Offer'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

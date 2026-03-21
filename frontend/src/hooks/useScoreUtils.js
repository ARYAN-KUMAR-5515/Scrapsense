export const SCORE_BANDS = [
  { label: 'Minimal',  min: 0,  max: 20, colorClass: 'score-low',      hex: '#16a34a' },
  { label: 'Mild',     min: 21, max: 40, colorClass: 'score-mild',     hex: '#65a30d' },
  { label: 'Moderate', min: 41, max: 60, colorClass: 'score-moderate', hex: '#ca8a04' },
  { label: 'Severe',   min: 61, max: 80, colorClass: 'score-severe',   hex: '#ea580c' },
  { label: 'Critical', min: 81, max: 100,colorClass: 'score-critical', hex: '#dc2626' },
];

export const getScoreBand = (score) =>
  SCORE_BANDS.find((b) => score >= b.min && score <= b.max) ?? SCORE_BANDS[0];

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export const REQUEST_STATUS_LABELS = {
  PENDING_ANALYSIS: { label: 'Pending Analysis', color: 'bg-gray-100 text-gray-600' },
  PENDING_OFFERS:   { label: 'Awaiting Offers',  color: 'bg-blue-100 text-blue-700' },
  OFFERS_RECEIVED:  { label: 'Offers Received',  color: 'bg-yellow-100 text-yellow-700' },
  OFFER_ACCEPTED:   { label: 'Offer Accepted',   color: 'bg-green-100 text-green-700' },
  PICKUP_SCHEDULED: { label: 'Pickup Scheduled', color: 'bg-purple-100 text-purple-700' },
  COMPLETED:        { label: 'Completed',         color: 'bg-green-100 text-green-800' },
  CANCELLED:        { label: 'Cancelled',         color: 'bg-red-100 text-red-700' },
};

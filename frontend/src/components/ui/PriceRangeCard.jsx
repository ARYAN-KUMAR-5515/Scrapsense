import { TrendingDown, IndianRupee } from 'lucide-react';
import { formatCurrency } from '../../hooks/useScoreUtils';

export default function PriceRangeCard({ estimatedPrice, lower, upper, basePrice, damageScore }) {
  const depreciationPct = basePrice ? Math.round((1 - estimatedPrice / basePrice) * 100) : null;

  return (
    <div className="card border-brand-100 bg-gradient-to-br from-brand-50 to-white">
      <div className="flex items-center gap-2 mb-3">
        <IndianRupee size={16} className="text-brand-600" />
        <h3 className="text-sm font-semibold text-gray-700">Estimated Price Range</h3>
      </div>

      <div className="text-center py-2">
        <p className="text-3xl font-bold text-brand-700">{formatCurrency(estimatedPrice)}</p>
        <p className="text-sm text-gray-500 mt-1">
          {formatCurrency(lower)} — {formatCurrency(upper)}
        </p>
      </div>

      {depreciationPct != null && (
        <div className="flex items-center justify-center gap-1.5 mt-3 pt-3 border-t border-brand-100">
          <TrendingDown size={13} className="text-orange-500" />
          <p className="text-xs text-gray-500">
            <span className="font-medium text-orange-600">{depreciationPct}%</span> depreciation from base price{' '}
            <span className="font-mono text-gray-400">{formatCurrency(basePrice)}</span>
          </p>
        </div>
      )}

      <p className="text-xs text-gray-400 text-center mt-2">
        Based on damage score <strong>{damageScore}/100</strong> · ±20% variance
      </p>
    </div>
  );
}

import { getScoreBand } from '../../hooks/useScoreUtils';

/**
 * Circular gauge that visualises the 0–100 damage score.
 * size: 'sm' | 'md' | 'lg'
 */
export default function DamageScoreGauge({ score, size = 'md', showLabel = true }) {
  const band = getScoreBand(score);

  const dims = { sm: 72, md: 110, lg: 150 };
  const strokes = { sm: 6, md: 9, lg: 12 };
  const dim = dims[size];
  const stroke = strokes[size];
  const r = (dim - stroke * 2) / 2;
  const cx = dim / 2;
  const cy = dim / 2;
  const circumference = 2 * Math.PI * r;
  const progress = (score / 100) * circumference;

  const fontSize = { sm: 'text-lg', md: 'text-3xl', lg: 'text-5xl' };
  const labelSize = { sm: 'text-xs', md: 'text-xs', lg: 'text-sm' };

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="-rotate-90">
          {/* Track */}
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e5e7eb" strokeWidth={stroke} />
          {/* Progress */}
          <circle
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke={band.hex}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        {/* Score number */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`${fontSize[size]} font-bold leading-none`} style={{ color: band.hex }}>
            {score}
          </span>
          <span className="text-gray-400 text-xs leading-none mt-0.5">/100</span>
        </div>
      </div>
      {showLabel && (
        <span className={`font-medium ${labelSize[size]}`} style={{ color: band.hex }}>
          {band.label}
        </span>
      )}
    </div>
  );
}

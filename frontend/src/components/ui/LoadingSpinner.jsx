/**
 * LoadingSpinner
 * Sizes: 'sm' | 'md' | 'lg' | 'page'
 * 'page' renders a full-screen centred spinner (used during auth checks).
 */
export default function LoadingSpinner({ size = 'md', label }) {
  const ring = {
    sm:   'w-4 h-4 border-2',
    md:   'w-6 h-6 border-2',
    lg:   'w-8 h-8 border-2',
    page: 'w-10 h-10 border-2',
  }[size];

  const spinner = (
    <div className="flex flex-col items-center gap-2">
      <div className={`${ring} border-brand-600 border-t-transparent rounded-full animate-spin`} />
      {label && <p className="text-xs text-gray-400">{label}</p>}
    </div>
  );

  if (size === 'page') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}

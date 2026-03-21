import { REQUEST_STATUS_LABELS } from '../../hooks/useScoreUtils';

export default function StatusBadge({ status }) {
  const meta = REQUEST_STATUS_LABELS[status] ?? { label: status, color: 'bg-gray-100 text-gray-600' };
  return (
    <span className={`badge font-medium ${meta.color}`}>
      {meta.label}
    </span>
  );
}

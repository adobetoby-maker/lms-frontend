import { EnrollmentStatus } from '../types';

interface StatusBadgeProps {
  status: EnrollmentStatus;
}

const statusConfig: Record<EnrollmentStatus, { label: string; className: string }> = {
  [EnrollmentStatus.Invited]: {
    label: 'Invited',
    className: 'bg-gray-700 text-gray-300 border border-gray-600',
  },
  [EnrollmentStatus.InProgress]: {
    label: 'In Progress',
    className: 'bg-blue-900/50 text-blue-300 border border-blue-700',
  },
  [EnrollmentStatus.Passed]: {
    label: 'Passed',
    className: 'bg-green-900/50 text-green-300 border border-green-700',
  },
  [EnrollmentStatus.Failed]: {
    label: 'Failed',
    className: 'bg-red-900/50 text-red-300 border border-red-700',
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

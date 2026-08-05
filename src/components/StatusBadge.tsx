import type { ApplicationStatus } from '../types/application';

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; className: string }> = {
  PENDING: { label: 'Pending', className: 'badge--pending' },
  NEEDS_INFO: { label: 'Needs info', className: 'badge--needs-info' },
  APPROVED: { label: 'Approved', className: 'badge--approved' },
  REJECTED: { label: 'Rejected', className: 'badge--rejected' },
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const config = STATUS_CONFIG[status] ?? { label: status, className: '' };
  return <span className={`badge ${config.className}`}>{config.label}</span>;
}

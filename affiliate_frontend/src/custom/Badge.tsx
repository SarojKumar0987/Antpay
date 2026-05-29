import React from 'react';

interface BadgeProps {
  status: number | string | null | undefined;
  type:
    | 'eligibility'
    | 'application'
    | 'status'
    | 'service_allocation'
    | 'other';
}

const STATUS_MAP: Record<
  BadgeProps['type'],
  Record<string | number, { text: string; classes: string }>
> = {
  eligibility: {
    1: { text: 'Eligible', classes: 'bg-green-100 text-green-700' },
    2: { text: 'Not Eligible', classes: 'bg-red-100 text-red-700' },
  },
  application: {
    1: { text: 'New', classes: 'bg-blue-100 text-blue-700' },
    2: { text: 'In Process', classes: 'bg-yellow-100 text-yellow-700' },
    3: { text: 'Submitted', classes: 'bg-purple-100 text-purple-700' },
    4: { text: 'Progress', classes: 'bg-indigo-100 text-indigo-700' },
    5: { text: 'Closed', classes: 'bg-green-100 text-green-700' },
    6: { text: 'Rejected', classes: 'bg-red-100 text-red-700' },
  },
  status: {
    1: { text: 'Active', classes: 'bg-green-100 text-green-700' },
    0: { text: 'Inactive', classes: 'bg-red-100 text-red-700' },
    active: { text: 'Active', classes: 'bg-green-100 text-green-700' },
    inactive: { text: 'Inactive', classes: 'bg-red-100 text-red-700' },
    suspended: { text: 'Suspended', classes: 'bg-yellow-100 text-yellow-700' },
    open: { text: 'Open', classes: 'bg-blue-100 text-blue-700' },
    in_progress: {
      text: 'In Progress',
      classes: 'bg-indigo-100 text-indigo-700',
    },
    Pending: { text: 'Pending', classes: 'bg-yellow-100 text-yellow-700' },
    'In Process': { text: 'In Process', classes: 'bg-blue-100 text-blue-700' },
    resolved: { text: 'Resolved', classes: 'bg-purple-100 text-purple-700' },
    Successfully: {
      text: 'Successfully',
      classes: 'bg-green-100 text-green-700',
    },
    Rejected: { text: 'Rejected', classes: 'bg-red-100 text-red-700' },
    closed: { text: 'Closed', classes: 'bg-gray-300 text-gray-800' },
    Credit: { text: 'Credit', classes: 'bg-green-100 text-gray-800' },
    Debit: { text: 'Debit', classes: 'bg-red-100 text-gray-800' },
    Eligible: { text: 'Eligible', classes: 'bg-green-100 text-gray-800' },
    'Not Required': {
      text: 'Not Required',
      classes: 'bg-blue-100 text-gray-800',
    },
    Applied: { text: 'Applied', classes: 'bg-green-100 text-gray-800' },
    'Not Applied': { text: 'Not Applied', classes: 'bg-red-100 text-gray-800' },
    allocated: { text: 'Allocated', classes: 'bg-green-100 text-green-700' },
    not_allocated: {
      text: 'Not Allocated',
      classes: 'bg-red-100 text-red-700',
    },
  },
  service_allocation: {
    allocated: { text: 'Allocated', classes: 'bg-green-100 text-green-700' },
    'not allocated': {
      text: 'Not Allocated',
      classes: 'bg-red-100 text-red-700',
    },
  },
  other: {},
};

const Badge: React.FC<BadgeProps> = ({ status, type }) => {
  const baseClasses = 'inline-block rounded-full px-3 py-1 text-sm font-medium';
  const key = String(status ?? ''); // Normalize key

  const entry = STATUS_MAP[type]?.[key];

  const finalClasses = `${baseClasses} ${
    entry?.classes || 'bg-gray-100 text-gray-500'
  }`;
  const label = entry?.text || 'N/A';

  return <span className={finalClasses}>{label}</span>;
};

export default Badge;

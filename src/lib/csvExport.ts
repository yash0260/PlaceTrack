import type { Application } from '@/types';

function escapeCsv(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportApplicationsToCSV(applications: Application[], filename = 'placetrack-applications.csv'): void {
  const headers = [
    'Company',
    'Role',
    'Status',
    'Source',
    'Location',
    'Compensation',
    'Match Score (%)',
    'Resume Version',
    'Deadline',
    'Applied At',
    'Next Step',
    'Skills Required',
    'JD URL',
  ];

  const rows = applications.map((app) => [
    app.company,
    app.role,
    app.status,
    app.source,
    app.location,
    app.compensation ?? '',
    app.match.score,
    app.match.resumeVersionLabel,
    app.deadline ?? '',
    app.appliedAt ?? '',
    app.nextStep,
    app.skillsRequired.join('; '),
    app.jdUrl ?? '',
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\r\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

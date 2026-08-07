import { Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import type { ApplicationResponse } from '../types/application';
import { StatusBadge } from './StatusBadge';

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

type ApplicationsTableProps = {
  applications: ApplicationResponse[];
  petNames: Record<number, string>;
  emptyMessage: string;
};

export function ApplicationsTable({ applications, petNames, emptyMessage }: ApplicationsTableProps) {
  if (applications.length === 0) {
    return <p className="status">{emptyMessage}</p>;
  }

  return (
    <div className="applicationsTableWrap">
      <table className="applicationsTable">
        <thead>
          <tr>
            <th scope="col">Applicant</th>
            <th scope="col">Contact</th>
            <th scope="col">Pet</th>
            <th scope="col">Status</th>
            <th scope="col">Submitted</th>
            <th scope="col">
              <span className="srOnly">Details</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr key={application.applicationId}>
              <td className="applicationsCellName">{application.applicantName}</td>
              <td>
                <a href={`mailto:${application.applicantEmail}`} className="applicationsLink">
                  {application.applicantEmail}
                </a>
                <span className="applicationsPhone">{application.applicantPhone}</span>
              </td>
              <td>{petNames[application.petId] ?? `Pet #${application.petId}`}</td>
              <td>
                <StatusBadge status={application.status} />
              </td>
              <td className="applicationsDate">{formatDate(application.createdAt)}</td>
              <td className="applicationsActions">
                <Link
                  to={`/applications/${application.applicationId}`}
                  className="applicationsViewLink"
                  aria-label={`View details of application ${application.applicationId}`}
                  title="View application details"
                >
                  <ClipboardList className="applicationsViewIcon" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

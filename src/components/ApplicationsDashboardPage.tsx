import { ClipboardList } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import { ApplicationsTable } from './ApplicationsTable';
import { Pagination } from './Pagination';
import { RequireRole } from './RequireRole';

function DashboardContent() {
  const { applications, petNames, page, totalPages, loading, error, goToPage } = useApplications();

  return (
    <div className="applicationsPage">
      <div className="applicationsHeader">
        <ClipboardList className="applicationsHeaderIcon" />
        <h1>Applications dashboard</h1>
        <p className="subtitle">Review all adoption applications submitted by users.</p>
      </div>

      {loading && <p className="status">Loading applications...</p>}
      {error && <p className="status error">{error}</p>}
      {!loading && !error && (
        <ApplicationsTable
          applications={applications}
          petNames={petNames}
          emptyMessage="No applications yet."
        />
      )}
      {!loading && !error && <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />}
    </div>
  );
}

export function ApplicationsDashboardPage() {
  return (
    <RequireRole userType="ORGANIZATION">
      <DashboardContent />
    </RequireRole>
  );
}

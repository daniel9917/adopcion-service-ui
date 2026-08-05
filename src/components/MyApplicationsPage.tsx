import { Inbox } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import { ApplicationsTable } from './ApplicationsTable';
import { Pagination } from './Pagination';
import { RequireRole } from './RequireRole';

function MyApplicationsContent() {
  const { applications, petNames, page, totalPages, loading, error, goToPage } = useApplications();

  return (
    <div className="applicationsPage">
      <div className="applicationsHeader">
        <Inbox className="applicationsHeaderIcon" />
        <h1>My applications</h1>
        <p className="subtitle">Track the adoption applications you have submitted.</p>
      </div>

      {loading && <p className="status">Loading applications...</p>}
      {error && <p className="status error">{error}</p>}
      {!loading && !error && (
        <ApplicationsTable
          applications={applications}
          petNames={petNames}
          emptyMessage="You haven't applied for any pets yet."
        />
      )}
      {!loading && !error && <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />}
    </div>
  );
}

export function MyApplicationsPage() {
  return (
    <RequireRole userType="REGULAR">
      <MyApplicationsContent />
    </RequireRole>
  );
}

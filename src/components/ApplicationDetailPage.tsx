import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Cat,
  Clock,
  Dog,
  FileText,
  FileUser,
  Info,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { useApplicationDetail } from '../hooks/useApplicationDetail';
import { useApplicationActions } from '../hooks/useApplicationActions';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from './StatusBadge';
import { ImageCarousel } from './ImageCarousel';
import { ConversationHistoryPanel } from './ConversationHistoryPanel';
import { ApplicationReviewPanel } from './ApplicationReviewPanel';
import type { ApplicationStatus } from '../types/application';

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatBreed(breed: string): string {
  return breed
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatSpecies(species: string): string {
  return species.charAt(0) + species.slice(1).toLowerCase();
}

export function ApplicationDetailPage() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const numericId = Number(applicationId);
  const { application, user, pet, imageUrls, notes, loading, error, refresh } =
    useApplicationDetail(numericId);
  const actions = useApplicationActions(numericId, refresh);
  const { session } = useAuth();

  if (loading) {
    return (
      <div className="petDetailLoading">
        <div className="spinner" />
        <p>Loading application details...</p>
      </div>
    );
  }

  if (error) return <p className="status error">{error}</p>;
  if (!application) return <p className="status">Application not found.</p>;

  const isOrganization = session?.userType === 'ORGANIZATION';
  const isOwner = application.userId === session?.userId;
  const canPostNote =
    isOrganization || (isOwner && (application.status === 'PENDING' || application.status === 'NEEDS_INFO'));
  const backTarget = isOrganization ? '/admin/applications' : '/my-applications';
  const backLabel = isOrganization
    ? 'Back to applications dashboard'
    : 'Back to my applications';

  return (
    <div className="applicationDetail">
      <Link to={backTarget} className="backLink">
        <ArrowLeft className="backLinkIcon" />
        {backLabel}
      </Link>

      <div className="applicationDetailLayout">
        <aside className="applicationDetailSidebar">
          <ConversationHistoryPanel
            notes={notes}
            currentUserName={session?.name}
            canPost={canPostNote}
            loading={actions.loading}
            error={actions.error}
            onSubmitNote={actions.postNote}
          />

          <ApplicationReviewPanel
            application={application}
            isOrganization={isOrganization}
            loading={actions.loading}
            error={actions.error}
            onSubmit={actions.submitReview}
          />
        </aside>

        <div className="applicationDetailMain">
          <section className="applicationCard">
            <h2 className="applicationCardTitle">
              <FileText className="applicationCardIcon" />
              Application #{application.applicationId}
              <StatusBadge status={application.status as ApplicationStatus} />
            </h2>
            {application.message ? (
              <div className="applicationCardBlock">
                <h3>Message</h3>
                <p className="applicationMessage">{application.message}</p>
              </div>
            ) : (
              <p className="applicationMessage applicationMessageEmpty">No message provided.</p>
            )}
            <div className="applicationMetaList">
              <div className="applicationMetaItem">
                <Calendar className="applicationMetaIcon" />
                <span>Submitted: {formatDateTime(application.createdAt)}</span>
              </div>
              <div className="applicationMetaItem">
                <Clock className="applicationMetaIcon" />
                <span>Last updated: {formatDateTime(application.updatedAt)}</span>
              </div>
            </div>
          </section>

          {pet && (
            <section className="applicationCard">
              <h2 className="applicationCardTitle">
                {pet.species === 'CANINE' ? (
                  <Dog className="applicationCardIcon" />
                ) : (
                  <Cat className="applicationCardIcon" />
                )}
                Animal
              </h2>
              <div className="applicationPet">
                <div className="applicationPetImages">
                  <ImageCarousel images={imageUrls} />
                </div>
                <div className="applicationPetInfo">
                  <Link to={`/pets/${pet.id}`} className="applicationPetLink">
                    <h3>{pet.name}</h3>
                  </Link>
                  <p className="applicationPetMeta">
                    {formatSpecies(pet.species)}
                    {pet.breed ? ` · ${formatBreed(pet.breed)}` : ''}
                  </p>
                  <p className="applicationPetMeta">
                    {pet.sex.charAt(0) + pet.sex.slice(1).toLowerCase()} ·{' '}
                    {pet.ageMonths != null ? `${pet.ageMonths} months` : 'Unknown'}
                  </p>
                  {pet.description && (
                    <p className="applicationPetDescription">{pet.description}</p>
                  )}
                </div>
              </div>
            </section>
          )}

          {user && (
            <section className="applicationCard">
              <h2 className="applicationCardTitle">
                <User className="applicationCardIcon" />
                Applicant
              </h2>
              <p className="applicationUserName">
                {/* {user.name} {user.lastName} */}
              </p>
              <div className="applicationMetaList">
                <div className="applicationMetaItem">
                  <FileUser className="applicationMetaIcon" />
                  <a>{application.applicantName}</a>
                </div>
                <div className="applicationMetaItem">
                  <Mail className="applicationMetaIcon" />
                  <a href={`mailto:${application.applicantEmail}`} className="applicationsLink">
                    {application.applicantEmail}
                  </a>
                </div>
                <div className="applicationMetaItem">
                  <Phone className="applicationMetaIcon" />
                  <span>{application.applicantPhone}</span>
                </div>
                {/* <div className="applicationMetaItem">
                  <MapPin className="applicationMetaIcon" />
                  <span>{user.city}</span>
                </div> */}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  FileText,
  Info,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { useApplicationDetail } from '../hooks/useApplicationDetail';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from './StatusBadge';
import { ImageCarousel } from './ImageCarousel';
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
  const { application, user, pet, imageUrls, loading, error } = useApplicationDetail(
    Number(applicationId),
  );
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

      <div className="applicationDetailHeader">
        <h1>Application #{application.applicationId}</h1>
        <StatusBadge status={application.status as ApplicationStatus} />
      </div>

      <div className="applicationDetailGrid">
        <section className="applicationCard">
          <h2 className="applicationCardTitle">
            <FileText className="applicationCardIcon" />
            Application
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
              <Info className="applicationCardIcon" />
              Pet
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
                {pet.description && <p className="applicationPetDescription">{pet.description}</p>}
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
              {user.name} {user.lastName}
            </p>
            <div className="applicationMetaList">
              <div className="applicationMetaItem">
                <Mail className="applicationMetaIcon" />
                <a href={`mailto:${user.email}`} className="applicationsLink">
                  {user.email}
                </a>
              </div>
              <div className="applicationMetaItem">
                <Phone className="applicationMetaIcon" />
                <span>{user.phoneNumber}</span>
              </div>
              <div className="applicationMetaItem">
                <MapPin className="applicationMetaIcon" />
                <span>{user.city}</span>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

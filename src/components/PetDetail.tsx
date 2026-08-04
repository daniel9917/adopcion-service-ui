import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePetDetail } from '../hooks/usePetDetail';
import { useAuth } from '../context/AuthContext';
import { ImageCarousel } from './ImageCarousel';
import {
  ArrowLeft,
  Cat,
  Dog,
  Mars,
  Venus,
  HelpCircle,
  Calendar,
  Info,
  Camera,
  Heart,
} from 'lucide-react';

function formatBreed(breed: string): string {
  return breed
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatSpecies(species: string): string {
  return species.charAt(0) + species.slice(1).toLowerCase();
}

function SpeciesIcon({ species }: { species: string }) {
  return species === 'FELINE' ? (
    <Cat className="petDetailIcon" />
  ) : (
    <Dog className="petDetailIcon" />
  );
}

function SexIcon({ sex }: { sex: string }) {
  switch (sex) {
    case 'MALE':
      return <Mars className="petDetailIcon sexMale" />;
    case 'FEMALE':
      return <Venus className="petDetailIcon sexFemale" />;
    default:
      return <HelpCircle className="petDetailIcon sexUnknown" />;
  }
}

function StatusBadge({ status }: { status: string }) {
  const statusClass = status.toLowerCase().replace(/\s+/g, '');
  return <span className={`badge badge--${statusClass}`}>{status}</span>;
}

export function PetDetail() {
  const { petId } = useParams<{ petId: string }>();
  const { pet, imageUrls, loading, error } = usePetDetail(Number(petId));
  const { isAuthenticated, openLoginModal } = useAuth();
  const navigate = useNavigate();

  if (loading)
    return (
      <div className="petDetailLoading">
        <div className="spinner" />
        <p>Loading pet details...</p>
      </div>
    );
  if (error) return <p className="status error">{error}</p>;
  if (!pet) return <p className="status">Pet not found.</p>;

  return (
    <div className="petDetail">
      <Link to="/" className="backLink">
        <ArrowLeft className="backLinkIcon" />
        Back to catalog
      </Link>

      <div className="petDetailContent">
        <div className="petDetailImages">
          <ImageCarousel images={imageUrls} />
        </div>

        <div className="petDetailInfo">
          <div className="petDetailHeader">
            <h1>{pet.name}</h1>
            <StatusBadge status={pet.status} />
          </div>

          <div className="petDetailMeta">
            <div className="petDetailMetaItem">
              <SpeciesIcon species={pet.species} />
              <span>{formatSpecies(pet.species)}</span>
            </div>
            {pet.breed && (
              <div className="petDetailMetaItem">
                <Info className="petDetailIcon" />
                <span>{formatBreed(pet.breed)}</span>
              </div>
            )}
            <div className="petDetailMetaItem">
              <SexIcon sex={pet.sex} />
              <span>{pet.sex.charAt(0) + pet.sex.slice(1).toLowerCase()}</span>
            </div>
            <div className="petDetailMetaItem">
              <Calendar className="petDetailIcon" />
              <span>{pet.ageMonths != null ? `${pet.ageMonths} months` : 'Unknown'}</span>
            </div>
          </div>

          {pet.description && (
            <div className="petDetailDescription">
              <h3>About</h3>
              <p>{pet.description}</p>
            </div>
          )}

          <div className="petDetailPictures">
            <Camera className="petDetailIcon" />
            <span>
              {pet.pictureCount === 0
                ? 'No pictures'
                : `${pet.pictureCount} picture${pet.pictureCount !== 1 ? 's' : ''}`}
            </span>
          </div>

          <button
            type="button"
            className="btnPrimary petDetailAdoptBtn"
            onClick={() => {
              if (isAuthenticated) {
                navigate(`/pets/${pet.id}/adopt`);
              } else {
                openLoginModal(`/pets/${pet.id}/adopt`);
              }
            }}
          >
            <Heart className="btnIcon" />
            Adopt me!
          </button>
        </div>
      </div>
    </div>
  );
}
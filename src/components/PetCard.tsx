import { Link } from 'react-router-dom';
import type { Pet, PetSex } from '../types/pet';

function formatBreed(breed: string): string {
  return breed
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatSpecies(species: string): string {
  return species.charAt(0) + species.slice(1).toLowerCase();
}

function MaleIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="14" r="5" />
      <line x1="14" y1="10" x2="21" y2="3" />
      <polyline points="15,3 21,3 21,9" />
    </svg>
  );
}

function FemaleIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="5" />
      <line x1="12" y1="13" x2="12" y2="21" />
      <line x1="9" y1="18" x2="15" y2="18" />
    </svg>
  );
}

function UnknownIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

const SEX_ICONS: Record<PetSex, { Icon: React.FC<{ className: string }>; className: string }> = {
  MALE: { Icon: MaleIcon, className: 'sexMale' },
  FEMALE: { Icon: FemaleIcon, className: 'sexFemale' },
  UNKNOWN: { Icon: UnknownIcon, className: 'sexUnknown' },
};

type PetCardProps = {
  pet: Pet;
  imageUrl: string | null;
};

export function PetCard({ pet, imageUrl }: PetCardProps) {
  return (
    <Link to={`/pets/${pet.id}`} className="cardLink">
      <article className="card">
        <div className="imageWrap">
          {imageUrl ? (
            <img src={imageUrl} alt={pet.name} className="petImage" loading="lazy" />
          ) : (
            <div className="imagePlaceholder">No image available</div>
          )}
        </div>
        <div className="cardBody">
          <div className="cardTop">
            <h2>{pet.name}</h2>
            {(() => {
              const { Icon, className } = SEX_ICONS[pet.sex];
              return <Icon className={`sexIcon ${className}`} />;
            })()}
            <span className="badge">{pet.status}</span>
          </div>
          <p className="meta">
            {formatSpecies(pet.species)}
            {pet.breed ? ` · ${formatBreed(pet.breed)}` : ''}
          </p>
          <p className="meta">Age: {pet.ageMonths ?? 'Unknown'} months</p>
          <p className="meta">Pictures: {pet.pictureCount}</p>
        </div>
      </article>
    </Link>
  );
}

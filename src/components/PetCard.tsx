import type { Pet } from '../types/pet';

function formatBreed(breed: string): string {
  return breed
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatSpecies(species: string): string {
  return species.charAt(0) + species.slice(1).toLowerCase();
}

type PetCardProps = {
  pet: Pet;
  imageUrl: string | null;
};

export function PetCard({ pet, imageUrl }: PetCardProps) {
  return (
    <article className="card">
      <div className="imageWrap">
        {imageUrl ? (
          <img src={imageUrl} alt={pet.name} className="petImage" />
        ) : (
          <div className="imagePlaceholder">No image available</div>
        )}
      </div>
      <div className="cardBody">
        <div className="cardTop">
          <h2>{pet.name}</h2>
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
  );
}

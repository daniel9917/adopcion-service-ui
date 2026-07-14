import type { Pet } from '../types/pet';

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
        <p className="meta">Age: {pet.ageMonths ?? 'Unknown'} months</p>
        <p className="meta">Pictures: {pet.pictureCount}</p>
      </div>
    </article>
  );
}

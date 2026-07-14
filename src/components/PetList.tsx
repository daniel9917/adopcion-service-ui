import { PetCard } from './PetCard';
import type { Pet } from '../types/pet';

type PetListProps = {
  pets: Pet[];
  images: Record<number, string | null>;
};

export function PetList({ pets, images }: PetListProps) {
  return (
    <section className="grid">
      {pets.map((pet) => (
        <PetCard key={pet.id} pet={pet} imageUrl={images[pet.id] ?? null} />
      ))}
    </section>
  );
}

import { useEffect, useState } from 'react';
import type { Pet } from '../types/pet';

const API_BASE = '/api';

export function usePets() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [images, setImages] = useState<Record<number, string | null>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPets() {
      try {
        const response = await fetch(`${API_BASE}/pets`);
        if (!response.ok) throw new Error('Unable to load pets');
        const data = (await response.json()) as Pet[];
        setPets(data);

        const imageMap: Record<number, string | null> = {};
        for (const pet of data) {
          try {
            const pictureIdsResponse = await fetch(`${API_BASE}/pets/${pet.id}/pictures`);
            if (!pictureIdsResponse.ok) {
              imageMap[pet.id] = null;
              continue;
            }
            const pictureIds = (await pictureIdsResponse.json()) as number[];
            if (pictureIds.length === 0) {
              imageMap[pet.id] = null;
              continue;
            }
            const pictureId = pictureIds[0];
            const pictureResponse = await fetch(`${API_BASE}/pets/${pet.id}/pictures/${pictureId}`);
            if (!pictureResponse.ok) {
              imageMap[pet.id] = null;
              continue;
            }
            const blob = await pictureResponse.blob();
            imageMap[pet.id] = URL.createObjectURL(blob);
          } catch {
            imageMap[pet.id] = null;
          }
        }

        setImages(imageMap);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unexpected error');
      } finally {
        setLoading(false);
      }
    }

    fetchPets();
  }, []);

  return { pets, images, loading, error };
}

import { useEffect, useRef, useState } from 'react';
import type { Pet, PetFilters } from '../types/pet';

const API_BASE = '/api';

function buildQueryString(filters: PetFilters): string {
  const params = new URLSearchParams();
  if (filters.species) params.set('species', filters.species);
  if (filters.breed) params.set('breed', filters.breed);
  if (filters.sex) params.set('sex', filters.sex);
  if (filters.minAgeMonths != null) params.set('minAgeMonths', String(filters.minAgeMonths));
  if (filters.maxAgeMonths != null) params.set('maxAgeMonths', String(filters.maxAgeMonths));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function usePets(filters: PetFilters) {
  const [pets, setPets] = useState<Pet[]>([]);
  const [images, setImages] = useState<Record<number, string | null>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const prevBlobUrls = useRef<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function fetchPets() {
      setLoading(true);
      setError(null);

      for (const url of prevBlobUrls.current) {
        URL.revokeObjectURL(url);
      }
      prevBlobUrls.current = [];

      try {
        const qs = buildQueryString(filters);
        const response = await fetch(`${API_BASE}/pets${qs}`);
        if (!response.ok) throw new Error('Unable to load pets');
        const data = (await response.json()) as Pet[];
        if (cancelled) return;
        setPets(data);

        const imageMap: Record<number, string | null> = {};
        const blobUrls: string[] = [];

        for (const pet of data) {
          if (cancelled) return;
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
            const blobUrl = URL.createObjectURL(blob);
            blobUrls.push(blobUrl);
            imageMap[pet.id] = blobUrl;
          } catch {
            imageMap[pet.id] = null;
          }
        }

        if (cancelled) {
          for (const url of blobUrls) URL.revokeObjectURL(url);
          return;
        }

        prevBlobUrls.current = blobUrls;
        setImages(imageMap);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unexpected error');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchPets();

    return () => {
      cancelled = true;
    };
  }, [filters.species, filters.breed, filters.sex, filters.minAgeMonths, filters.maxAgeMonths]);

  return { pets, images, loading, error };
}

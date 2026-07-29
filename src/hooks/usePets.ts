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

async function fetchFirstImage(
  petId: number,
  firstPictureId: number | null,
): Promise<string | null> {
  let pictureId = firstPictureId;

  if (pictureId == null) {
    const pictureIdsRes = await fetch(`${API_BASE}/pets/${petId}/pictures`);
    if (!pictureIdsRes.ok) return null;
    const pictureIds = (await pictureIdsRes.json()) as number[];
    if (pictureIds.length === 0) return null;
    pictureId = pictureIds[0];
  }

  const pictureRes = await fetch(`${API_BASE}/pets/${petId}/pictures/${pictureId}`);
  if (!pictureRes.ok) return null;
  const blob = await pictureRes.blob();
  return URL.createObjectURL(blob);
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

        const results = await Promise.allSettled(
          data.map((pet) =>
            pet.pictureCount > 0
              ? fetchFirstImage(pet.id, pet.firstPictureId)
              : Promise.resolve(null),
          ),
        );

        if (cancelled) return;

        const imageMap: Record<number, string | null> = {};
        const blobUrls: string[] = [];
        data.forEach((pet, i) => {
          const val = results[i].status === 'fulfilled' ? results[i].value : null;
          imageMap[pet.id] = val;
          if (val) blobUrls.push(val);
        });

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

import { useEffect, useRef, useState } from 'react';
import type { Pet } from '../types/pet';

const API_BASE = '/api';

export function usePetDetail(petId: number) {
  const [pet, setPet] = useState<Pet | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const prevBlobUrls = useRef<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function fetchPetDetail() {
      setLoading(true);
      setError(null);

      for (const url of prevBlobUrls.current) {
        URL.revokeObjectURL(url);
      }
      prevBlobUrls.current = [];

      try {
        const petRes = await fetch(`${API_BASE}/pets/${petId}`);
        if (!petRes.ok) throw new Error('Pet not found');
        const petData = (await petRes.json()) as Pet;
        if (cancelled) return;
        setPet(petData);

        if (petData.pictureCount === 0) {
          setImageUrls([]);
          return;
        }

        const pictureIdsRes = await fetch(`${API_BASE}/pets/${petId}/pictures`);
        if (!pictureIdsRes.ok) throw new Error('Unable to load pictures');
        const pictureIds = (await pictureIdsRes.json()) as number[];
        if (cancelled) return;

        const blobUrls = await Promise.all(
          pictureIds.map(async (pictureId) => {
            const res = await fetch(`${API_BASE}/pets/${petId}/pictures/${pictureId}`);
            if (!res.ok) return null;
            const blob = await res.blob();
            return URL.createObjectURL(blob);
          }),
        );

        if (cancelled) {
          blobUrls.filter((url): url is string => url != null).forEach(URL.revokeObjectURL);
          return;
        }

        const validUrls = blobUrls.filter((url): url is string => url != null);
        prevBlobUrls.current = validUrls;
        setImageUrls(validUrls);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unexpected error');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchPetDetail();

    return () => {
      cancelled = true;
    };
  }, [petId]);

  useEffect(() => {
    return () => {
      for (const url of prevBlobUrls.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  return { pet, imageUrls, loading, error };
}

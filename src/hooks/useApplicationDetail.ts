import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { ApplicationResponse } from '../types/application';
import type { UserResponse } from '../types/auth';
import type { Pet } from '../types/pet';

const API_BASE = '/api';

export function useApplicationDetail(applicationId: number) {
  const [application, setApplication] = useState<ApplicationResponse | null>(null);
  const [user, setUser] = useState<UserResponse | null>(null);
  const [pet, setPet] = useState<Pet | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const prevBlobUrls = useRef<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function fetchApplicationDetail() {
      setLoading(true);
      setError(null);

      for (const url of prevBlobUrls.current) {
        URL.revokeObjectURL(url);
      }
      prevBlobUrls.current = [];

      try {
        const applicationData = await apiFetch<ApplicationResponse>(
          `/applications/${applicationId}`,
        );
        if (cancelled) return;
        setApplication(applicationData);

        const [userData, petData] = await Promise.all([
          apiFetch<UserResponse>(`/users/${applicationData.userId}`),
          apiFetch<Pet>(`/pets/${applicationData.petId}`),
        ]);
        if (cancelled) return;
        setUser(userData);
        setPet(petData);

        if (petData.pictureCount === 0) {
          setImageUrls([]);
          return;
        }

        const pictureIds = await apiFetch<number[]>(`/pets/${petData.id}/pictures`);
        if (cancelled) return;

        const blobUrls = await Promise.all(
          pictureIds.map(async (pictureId) => {
            const res = await fetch(`${API_BASE}/pets/${petData.id}/pictures/${pictureId}`);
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

    fetchApplicationDetail();

    return () => {
      cancelled = true;
    };
  }, [applicationId]);

  useEffect(() => {
    return () => {
      for (const url of prevBlobUrls.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  return { application, user, pet, imageUrls, loading, error };
}

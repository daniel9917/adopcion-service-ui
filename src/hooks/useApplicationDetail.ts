import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../lib/api';
import type {
  AdoptionApplicationReviewNoteResponse,
  ApplicationResponse,
} from '../types/application';
import type { UserResponse } from '../types/auth';
import type { Pet } from '../types/pet';

const API_BASE = '/api';

export function useApplicationDetail(applicationId: number) {
  const [application, setApplication] = useState<ApplicationResponse | null>(null);
  const [user, setUser] = useState<UserResponse | null>(null);
  const [pet, setPet] = useState<Pet | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [notes, setNotes] = useState<AdoptionApplicationReviewNoteResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const prevBlobUrls = useRef<string[]>([]);
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const { signal } = controller;

    setLoading(true);
    setError(null);

    for (const url of prevBlobUrls.current) {
      URL.revokeObjectURL(url);
    }
    prevBlobUrls.current = [];

    try {
      const [applicationData, notesData] = await Promise.all([
        apiFetch<ApplicationResponse>(`/applications/${applicationId}`, { signal }),
        apiFetch<AdoptionApplicationReviewNoteResponse[]>(
          `/applications/${applicationId}/review-notes`,
          { signal },
        ),
      ]);
      if (signal.aborted) return;
      setApplication(applicationData);
      setNotes(notesData);

      const [userData, petData] = await Promise.all([
        apiFetch<UserResponse>(`/users/${applicationData.userId}`, { signal }),
        apiFetch<Pet>(`/pets/${applicationData.petId}`, { signal }),
      ]);
      if (signal.aborted) return;
      setUser(userData);
      setPet(petData);

      if (petData.pictureCount === 0) {
        setImageUrls([]);
        return;
      }

      const pictureIds = await apiFetch<number[]>(`/pets/${petData.id}/pictures`, { signal });
      if (signal.aborted) return;

      const blobUrls = await Promise.all(
        pictureIds.map(async (pictureId) => {
          const res = await fetch(`${API_BASE}/pets/${petData.id}/pictures/${pictureId}`, {
            signal,
          });
          if (!res.ok) return null;
          const blob = await res.blob();
          return URL.createObjectURL(blob);
        }),
      );

      if (signal.aborted) {
        blobUrls.filter((url): url is string => url != null).forEach(URL.revokeObjectURL);
        return;
      }

      const validUrls = blobUrls.filter((url): url is string => url != null);
      prevBlobUrls.current = validUrls;
      setImageUrls(validUrls);
    } catch (err) {
      if (!signal.aborted) {
        setError(err instanceof Error ? err.message : 'Unexpected error');
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [applicationId]);

  const refresh = useCallback(() => {
    load();
  }, [load]);

  useEffect(() => {
    load();
    return () => controllerRef.current?.abort();
  }, [load]);

  useEffect(() => {
    return () => {
      for (const url of prevBlobUrls.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  return { application, user, pet, imageUrls, notes, loading, error, refresh };
}

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { ApplicationPage } from '../types/application';
import type { Pet } from '../types/pet';

const PAGE_SIZE = 20;

export function useApplications() {
  const [page, setPage] = useState(0);
  const [applications, setApplications] = useState<ApplicationPage['content']>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [petNames, setPetNames] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const goToPage = useCallback((next: number) => {
    setPage(next);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchApplications() {
      setLoading(true);
      setError(null);

      try {
        const data = await apiFetch<ApplicationPage>(
          `/applications?page=${page}&size=${PAGE_SIZE}&sort=createdAt,desc`,
        );
        if (cancelled) return;
        setApplications(data.content);
        setTotalPages(data.totalPages);

        const petIds = Array.from(new Set(data.content.map((app) => app.petId)));
        const results = await Promise.allSettled(
          petIds.map(async (petId) => {
            const pet = await apiFetch<Pet>(`/pets/${petId}`);
            return [petId, pet.name] as const;
          }),
        );

        if (cancelled) return;

        const nameMap: Record<number, string> = {};
        results.forEach((result) => {
          if (result.status === 'fulfilled') nameMap[result.value[0]] = result.value[1];
        });
        setPetNames(nameMap);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unexpected error');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchApplications();

    return () => {
      cancelled = true;
    };
  }, [page]);

  return { applications, petNames, page, totalPages, loading, error, goToPage };
}

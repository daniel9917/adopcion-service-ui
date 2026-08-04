import { useState } from 'react';
import { apiFetch, ApiError } from '../lib/api';
import type { ApplicationCreateRequest, ApplicationResponse } from '../types/application';

export function useCreateApplication() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ApplicationResponse | null>(null);

  async function submit(payload: ApplicationCreateRequest) {
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await apiFetch<ApplicationResponse>('/applications', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setData(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected error';
      setError(message);
      throw err instanceof ApiError ? err : new Error(message);
    } finally {
      setLoading(false);
    }
  }

  return { submit, loading, error, data };
}

import { useState } from 'react';
import type { ApplicationCreateRequest, ApplicationResponse } from '../types/application';

const API_BASE = '/api';

export function useCreateApplication() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ApplicationResponse | null>(null);

  async function submit(payload: ApplicationCreateRequest) {
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch(`${API_BASE}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message ?? `Request failed (${res.status})`);
      }

      const result = (await res.json()) as ApplicationResponse;
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }

  return { submit, loading, error, data };
}

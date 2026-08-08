import { useState } from 'react';
import { apiFetch } from '../lib/api';
import type {
  AdoptionApplicationReviewNoteCreateRequest,
  AdoptionApplicationReviewNoteResponse,
  ApplicationPatchRequest,
  ApplicationResponse,
} from '../types/application';

export function useApplicationActions(applicationId: number, refresh: () => void) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function patchApplication(patch: ApplicationPatchRequest): Promise<ApplicationResponse> {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFetch<ApplicationResponse>(`/applications/${applicationId}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function postNote(note: string): Promise<AdoptionApplicationReviewNoteResponse> {
    setLoading(true);
    setError(null);
    try {
      const payload = { note } satisfies AdoptionApplicationReviewNoteCreateRequest;
      const result = await apiFetch<AdoptionApplicationReviewNoteResponse>(
        `/applications/${applicationId}/review-notes`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );
      refresh();
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function submitReview(patch: ApplicationPatchRequest, note: string): Promise<void> {
    setError(null);
    try {
      await patchApplication(patch);
      await postNote(note);
    } catch {
      refresh();
    }
  }

  return { loading, error, patchApplication, postNote, submitReview };
}

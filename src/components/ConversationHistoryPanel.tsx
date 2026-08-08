import { useState } from 'react';
import { MessageSquareText, Send } from 'lucide-react';
import type { AdoptionApplicationReviewNoteResponse } from '../types/application';

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

type ConversationHistoryPanelProps = {
  notes: AdoptionApplicationReviewNoteResponse[];
  currentUserName?: string;
  canPost: boolean;
  loading?: boolean;
  error?: string | null;
  onSubmitNote: (note: string) => Promise<unknown>;
};

export function ConversationHistoryPanel({
  notes,
  currentUserName,
  canPost,
  loading,
  error,
  onSubmitNote,
}: ConversationHistoryPanelProps) {
  const [note, setNote] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim() || loading) return;
    try {
      await onSubmitNote(note.trim());
      setNote('');
    } catch {
      // error surfaced via the actions hook error prop
    }
  }

  const orderedNotes = [...notes].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  return (
    <section className="applicationCard conversationCard">
      <h2 className="applicationCardTitle">
        <MessageSquareText className="applicationCardIcon" />
        Conversation History
      </h2>

      {error && <p className="status error">{error}</p>}

      {orderedNotes.length === 0 ? (
        <p className="conversationEmpty">No messages yet. Start the conversation below.</p>
      ) : (
        <ul className="conversationList">
          {orderedNotes.map((entry) => {
            const own = entry.createdBy === currentUserName;
            return (
              <li
                key={entry.id}
                className={`conversationBubble ${
                  own ? 'conversationBubbleOwn' : 'conversationBubbleOther'
                }`}
              >
                <div className="conversationAvatar" aria-hidden="true">
                  {initials(entry.createdBy)}
                </div>
                <div className="conversationContent">
                  <div className="conversationBubbleMeta">
                    <span className="conversationAuthor">{entry.createdBy}</span>
                    <span className="conversationDate" title={formatDateTime(entry.createdAt)}>
                      {formatTime(entry.createdAt)}
                    </span>
                  </div>
                  <p className="conversationText">{entry.note}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {canPost && (
        <form onSubmit={handleSubmit} className="conversationComposer">
          <label htmlFor="conversationNoteInput" className="formLabel">
            Write a message
          </label>
          <textarea
            id="conversationNoteInput"
            className="formTextarea conversationTextarea"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Leave a comment for the other party..."
          />
          <button
            type="submit"
            className="btnPrimary conversationSubmit"
            disabled={loading || !note.trim()}
          >
            <Send className="btnIcon" />
            {loading ? 'Sending...' : 'Send'}
          </button>
        </form>
      )}
    </section>
  );
}

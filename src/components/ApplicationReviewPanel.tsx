import { useEffect, useState } from 'react';
import { BadgeCheck, CircleCheckBig, CircleX, ClipboardCheck, Hourglass, Send, TriangleAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type {
  ApplicationPatchRequest,
  ApplicationResponse,
  ApplicationStatus,
} from '../types/application';

const ORG_TRANSITIONS: Partial<Record<ApplicationStatus, ApplicationStatus[]>> = {
  PENDING: ['NEEDS_INFO', 'APPROVED', 'REJECTED'],
  APPROVED: ['REJECTED', 'COMPLETED'],
};

const STATUS_OPTIONS: Record<
  ApplicationStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  PENDING: { label: 'Pending', icon: Hourglass, className: 'statusOptionPending' },
  NEEDS_INFO: { label: 'Needs info', icon: TriangleAlert, className: 'statusOptionNeedsInfo' },
  APPROVED: { label: 'Approved', icon: BadgeCheck, className: 'statusOptionApproved' },
  REJECTED: { label: 'Rejected', icon: CircleX, className: 'statusOptionRejected' },
  COMPLETED: { label: 'Completed', icon: CircleCheckBig, className: 'statusOptionCompleted' },
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = {
  applicantName?: string;
  applicantEmail?: string;
  applicantPhone?: string;
  message?: string;
};

type ApplicationReviewPanelProps = {
  application: ApplicationResponse;
  isOrganization: boolean;
  loading: boolean;
  error: string | null;
  onSubmit: (patch: ApplicationPatchRequest, note: string) => Promise<void>;
};

export function ApplicationReviewPanel({
  application,
  isOrganization,
  loading,
  error,
  onSubmit,
}: ApplicationReviewPanelProps) {
  const [applicantName, setApplicantName] = useState(application.applicantName);
  const [applicantEmail, setApplicantEmail] = useState(application.applicantEmail);
  const [applicantPhone, setApplicantPhone] = useState(application.applicantPhone);
  const [message, setMessage] = useState(application.message ?? '');
  const [note, setNote] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    setApplicantName(application.applicantName);
    setApplicantEmail(application.applicantEmail);
    setApplicantPhone(application.applicantPhone);
    setMessage(application.message ?? '');
    setFieldErrors({});
  }, [application]);

  const allowedTargets = isOrganization ? (ORG_TRANSITIONS[application.status] ?? []) : [];
  const isOrgReview = isOrganization && allowedTargets.length > 0;
  const isNeedsInfoEdit = !isOrganization && application.status === 'NEEDS_INFO';
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus | null>(
    allowedTargets[0] ?? null,
  );

  useEffect(() => {
    const targets = isOrganization ? (ORG_TRANSITIONS[application.status] ?? []) : [];
    setSelectedStatus(targets[0] ?? null);
  }, [application.status, isOrganization]);

  if (!isOrgReview && !isNeedsInfoEdit) return null;

  function validateEditableFields(): FieldErrors {
    const errors: FieldErrors = {};
    if (!applicantName.trim()) errors.applicantName = 'Applicant name is required.';
    if (!applicantEmail.trim()) {
      errors.applicantEmail = 'Email is required.';
    } else if (!EMAIL_REGEX.test(applicantEmail.trim())) {
      errors.applicantEmail = 'Please enter a valid email address.';
    }
    if (!applicantPhone.trim()) errors.applicantPhone = 'Phone number is required.';
    if (!message.trim()) {
      errors.message = 'Message is required.';
    } else if (message.length > 500) {
      errors.message = 'Message must not exceed 500 characters.';
    }
    return errors;
  }

  function buildPatch(): ApplicationPatchRequest | null {
    if (isNeedsInfoEdit) {
      const errors = validateEditableFields();
      setFieldErrors(errors);
      if (Object.keys(errors).length > 0) return null;

      const patch: ApplicationPatchRequest = { status: 'PENDING' };
      if (applicantName.trim() !== application.applicantName) patch.applicantName = applicantName.trim();
      if (applicantEmail.trim() !== application.applicantEmail) patch.applicantEmail = applicantEmail.trim();
      if (applicantPhone.trim() !== application.applicantPhone) patch.applicantPhone = applicantPhone.trim();
      const trimmedMessage = message.trim();
      if (trimmedMessage !== (application.message ?? '')) patch.message = trimmedMessage;
      return patch;
    }

    if (isOrgReview && selectedStatus) {
      return { status: selectedStatus };
    }

    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim() || loading) return;
    const patch = buildPatch();
    if (!patch) return;
    try {
      await onSubmit(patch, note.trim());
      setNote('');
    } catch {
      // error surfaced via the actions hook error prop
    }
  }

  const canSubmit = note.trim().length > 0 && !loading;

  return (
    <section className="applicationCard reviewPanel">
      <h2 className="applicationCardTitle">
        <ClipboardCheck className="applicationCardIcon" />
        {isNeedsInfoEdit ? 'Update Application' : 'Review Application'}
      </h2>

      {error && <p className="status error">{error}</p>}

      {isNeedsInfoEdit && (
        <form className="reviewEditFields" noValidate>
          <div className="formField">
            <label htmlFor="reviewApplicantName" className="formLabel">Applicant Name</label>
            <input
              id="reviewApplicantName"
              type="text"
              className={`formInput ${fieldErrors.applicantName ? 'formInputError' : ''}`}
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
            />
            {fieldErrors.applicantName && <span className="fieldError">{fieldErrors.applicantName}</span>}
          </div>

          <div className="formField">
            <label htmlFor="reviewApplicantEmail" className="formLabel">Applicant Email</label>
            <input
              id="reviewApplicantEmail"
              type="email"
              className={`formInput ${fieldErrors.applicantEmail ? 'formInputError' : ''}`}
              value={applicantEmail}
              onChange={(e) => setApplicantEmail(e.target.value)}
            />
            {fieldErrors.applicantEmail && <span className="fieldError">{fieldErrors.applicantEmail}</span>}
          </div>

          <div className="formField">
            <label htmlFor="reviewApplicantPhone" className="formLabel">Applicant Phone</label>
            <input
              id="reviewApplicantPhone"
              type="tel"
              className={`formInput ${fieldErrors.applicantPhone ? 'formInputError' : ''}`}
              value={applicantPhone}
              onChange={(e) => setApplicantPhone(e.target.value)}
            />
            {fieldErrors.applicantPhone && <span className="fieldError">{fieldErrors.applicantPhone}</span>}
          </div>

          <div className="formField">
            <label htmlFor="reviewMessage" className="formLabel">
              Message <span className="formLabelHint">({500 - message.length} characters remaining)</span>
            </label>
            <textarea
              id="reviewMessage"
              className={`formTextarea ${fieldErrors.message ? 'formInputError' : ''}`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
            {fieldErrors.message && <span className="fieldError">{fieldErrors.message}</span>}
          </div>
        </form>
      )}

      {isOrgReview && (
        <fieldset className="reviewStatusOptions">
          <legend className="formLabel">Decision</legend>
          {allowedTargets.map((target) => {
            const option = STATUS_OPTIONS[target];
            const Icon = option.icon;
            const selected = selectedStatus === target;
            return (
              <label
                key={target}
                className={`statusOptionCard ${option.className}${
                  selected ? ' statusOptionCard--selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="reviewStatus"
                  value={target}
                  checked={selected}
                  onChange={() => setSelectedStatus(target)}
                />
                <Icon className="statusOptionIcon" />
                <span className="statusOptionLabel">{option.label}</span>
                {selected && <span className="statusOptionCheck">Selected</span>}
              </label>
            );
          })}
        </fieldset>
      )}

      <form onSubmit={handleSubmit} className="reviewCommentForm">
        <label htmlFor="reviewComment" className="formLabel">
          Comment <span className="formLabelHint">(required to submit)</span>
        </label>
        <textarea
          id="reviewComment"
          className="formTextarea reviewCommentTextarea"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder={
            isNeedsInfoEdit
              ? 'Describe the changes you made...'
              : 'Explain the outcome of your review...'
          }
        />
        <button type="submit" className="btnPrimary reviewSubmitBtn" disabled={!canSubmit}>
          <Send className="btnIcon" />
          {loading ? 'Submitting...' : isNeedsInfoEdit ? 'Submit Changes' : 'Submit Review'}
        </button>
      </form>
    </section>
  );
}

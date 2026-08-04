import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, ArrowLeft, Heart } from 'lucide-react';
import { usePetDetail } from '../hooks/usePetDetail';
import { useCreateApplication } from '../hooks/useCreateApplication';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

function formatSpecies(species: string): string {
  return species.charAt(0) + species.slice(1).toLowerCase();
}

function formatBreed(breed: string): string {
  return breed.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = {
  applicantName?: string;
  applicantEmail?: string;
  applicantPhone?: string;
  message?: string;
};

export function AdoptionForm() {
  const { petId } = useParams<{ petId: string }>();
  const numericPetId = Number(petId);
  const { pet, loading: petLoading, error: petError } = usePetDetail(numericPetId);
  const { submit, loading, error, data } = useCreateApplication();
  const { openLoginModal } = useAuth();

  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function validate(): FieldErrors {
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await submit({
        petId: numericPetId,
        applicantName: applicantName.trim(),
        applicantEmail: applicantEmail.trim(),
        applicantPhone: applicantPhone.trim(),
        message: message.trim(),
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        openLoginModal();
      }
    }
  }

  if (petLoading) {
    return (
      <div className="petDetailLoading">
        <div className="spinner" />
        <p>Loading pet details...</p>
      </div>
    );
  }

  if (petError) return <p className="status error">{petError}</p>;
  if (!pet) return <p className="status">Pet not found.</p>;

  if (data) {
    return (
      <div className="successOverlay">
        <div className="successModal">
          <CheckCircle className="successIcon" />
          <h2>Adoption Application Successfully Submitted</h2>
          <p>Thank you for your interest in adopting {pet.name}!</p>
          <Link to={`/pets/${pet.id}`} className="btnPrimary">
            Back to {pet.name}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="adoptionFormPage">
      <Link to={`/pets/${petId}`} className="backLink">
        <ArrowLeft className="backLinkIcon" /> Back to {pet.name}
      </Link>

      <div className="adoptionFormCard">
        <div className="adoptionFormHeader">
          <Heart className="adoptionFormHeaderIcon" />
          <h1>Adopt {pet.name}</h1>
          <p className="adoptionFormSubtitle">
            {formatSpecies(pet.species)}{pet.breed ? ` · ${formatBreed(pet.breed)}` : ''}
          </p>
        </div>

        {error && <p className="status error">{error}</p>}

        <form onSubmit={handleSubmit} noValidate className="adoptionForm">
          <div className="formField">
            <label htmlFor="applicantName" className="formLabel">Applicant Name</label>
            <input
              id="applicantName"
              type="text"
              className={`formInput ${fieldErrors.applicantName ? 'formInputError' : ''}`}
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
              placeholder="Your full name"
            />
            {fieldErrors.applicantName && <span className="fieldError">{fieldErrors.applicantName}</span>}
          </div>

          <div className="formField">
            <label htmlFor="applicantEmail" className="formLabel">Applicant Email</label>
            <input
              id="applicantEmail"
              type="email"
              className={`formInput ${fieldErrors.applicantEmail ? 'formInputError' : ''}`}
              value={applicantEmail}
              onChange={(e) => setApplicantEmail(e.target.value)}
              placeholder="your@email.com"
            />
            {fieldErrors.applicantEmail && <span className="fieldError">{fieldErrors.applicantEmail}</span>}
          </div>

          <div className="formField">
            <label htmlFor="applicantPhone" className="formLabel">Applicant Phone</label>
            <input
              id="applicantPhone"
              type="tel"
              className={`formInput ${fieldErrors.applicantPhone ? 'formInputError' : ''}`}
              value={applicantPhone}
              onChange={(e) => setApplicantPhone(e.target.value)}
              placeholder="+57 300 123 4567"
            />
            {fieldErrors.applicantPhone && <span className="fieldError">{fieldErrors.applicantPhone}</span>}
          </div>

          <div className="formField">
            <label htmlFor="message" className="formLabel">
              Message <span className="formLabelHint">({500 - message.length} characters remaining)</span>
            </label>
            <textarea
              id="message"
              className={`formTextarea ${fieldErrors.message ? 'formInputError' : ''}`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="Tell us why you'd like to adopt this pet..."
            />
            {fieldErrors.message && <span className="fieldError">{fieldErrors.message}</span>}
          </div>

          <button type="submit" className="btnPrimary formSubmit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}

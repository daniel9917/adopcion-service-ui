import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AuthSession } from '../types/auth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: (session: AuthSession) => void;
};

type FieldErrors = {
  email?: string;
  password?: string;
};

export function LoginModal({ open, onClose, onSuccess }: LoginModalProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!email.trim()) {
      errors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) errors.password = 'Password is required.';
    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    setError(null);
    try {
      const session = await login(email.trim(), password);
      setEmail('');
      setPassword('');
      setFieldErrors({});
      onSuccess(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modalOverlay" role="dialog" aria-modal="true" aria-label="Sign in">
      <div className="modalCard">
        <button type="button" className="modalClose" onClick={onClose} aria-label="Close">
          <X className="modalCloseIcon" />
        </button>

        <div className="modalHeader">
          <LogIn className="modalHeaderIcon" />
          <h2>Sign in</h2>
          <p className="modalSubtitle">Sign in to submit an adoption application.</p>
        </div>

        {error && <p className="status error">{error}</p>}

        <form onSubmit={handleSubmit} noValidate className="adoptionForm">
          <div className="formField">
            <label htmlFor="loginEmail" className="formLabel">Email</label>
            <input
              id="loginEmail"
              type="email"
              autoComplete="email"
              className={`formInput ${fieldErrors.email ? 'formInputError' : ''}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
            />
            {fieldErrors.email && <span className="fieldError">{fieldErrors.email}</span>}
          </div>

          <div className="formField">
            <label htmlFor="loginPassword" className="formLabel">Password</label>
            <input
              id="loginPassword"
              type="password"
              autoComplete="current-password"
              className={`formInput ${fieldErrors.password ? 'formInputError' : ''}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />
            {fieldErrors.password && <span className="fieldError">{fieldErrors.password}</span>}
          </div>

          <button type="submit" className="btnPrimary formSubmit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="modalFooter">
          New here?{' '}
          <Link to="/register" onClick={onClose}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

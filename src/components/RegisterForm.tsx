import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { UserCreateRequest, UserResponse } from '../types/auth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = {
  name?: string;
  lastName?: string;
  email?: string;
  password?: string;
  city?: string;
  phoneNumber?: string;
};

export function RegisterForm() {
  const navigate = useNavigate();
  const { login, openLoginModal } = useAuth();

  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!name.trim()) errors.name = 'Name is required.';
    if (!lastName.trim()) errors.lastName = 'Last name is required.';
    if (!email.trim()) {
      errors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    if (!city.trim()) errors.city = 'City is required.';
    if (!phoneNumber.trim()) errors.phoneNumber = 'Phone number is required.';
    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const payload: UserCreateRequest = {
      userType: 'REGULAR',
      name: name.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
      city: city.trim(),
      phoneNumber: phoneNumber.trim(),
    };

    setLoading(true);
    setError(null);
    try {
      await apiFetch<UserResponse>('/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await login(payload.email, payload.password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="adoptionFormPage">
      <Link to="/" className="backLink">
        <ArrowLeft className="backLinkIcon" /> Back to catalog
      </Link>

      <div className="adoptionFormCard">
        <div className="adoptionFormHeader">
          <UserPlus className="adoptionFormHeaderIcon" />
          <h1>Create an account</h1>
          <p className="adoptionFormSubtitle">Register to adopt pets and track your applications.</p>
        </div>

        {error && <p className="status error">{error}</p>}

        <form onSubmit={handleSubmit} noValidate className="adoptionForm">
          <div className="formField">
            <label htmlFor="registerName" className="formLabel">Name</label>
            <input
              id="registerName"
              type="text"
              autoComplete="given-name"
              className={`formInput ${fieldErrors.name ? 'formInputError' : ''}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your first name"
            />
            {fieldErrors.name && <span className="fieldError">{fieldErrors.name}</span>}
          </div>

          <div className="formField">
            <label htmlFor="registerLastName" className="formLabel">Last name</label>
            <input
              id="registerLastName"
              type="text"
              autoComplete="family-name"
              className={`formInput ${fieldErrors.lastName ? 'formInputError' : ''}`}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Your last name"
            />
            {fieldErrors.lastName && <span className="fieldError">{fieldErrors.lastName}</span>}
          </div>

          <div className="formField">
            <label htmlFor="registerEmail" className="formLabel">Email</label>
            <input
              id="registerEmail"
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
            <label htmlFor="registerPassword" className="formLabel">Password</label>
            <input
              id="registerPassword"
              type="password"
              autoComplete="new-password"
              className={`formInput ${fieldErrors.password ? 'formInputError' : ''}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
            />
            {fieldErrors.password && <span className="fieldError">{fieldErrors.password}</span>}
          </div>

          <div className="formField">
            <label htmlFor="registerCity" className="formLabel">City</label>
            <input
              id="registerCity"
              type="text"
              autoComplete="address-level2"
              className={`formInput ${fieldErrors.city ? 'formInputError' : ''}`}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Bogotá"
            />
            {fieldErrors.city && <span className="fieldError">{fieldErrors.city}</span>}
          </div>

          <div className="formField">
            <label htmlFor="registerPhone" className="formLabel">Phone number</label>
            <input
              id="registerPhone"
              type="tel"
              autoComplete="tel"
              className={`formInput ${fieldErrors.phoneNumber ? 'formInputError' : ''}`}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+57 300 123 4567"
            />
            {fieldErrors.phoneNumber && <span className="fieldError">{fieldErrors.phoneNumber}</span>}
          </div>

          <button type="submit" className="btnPrimary formSubmit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="modalFooter">
          Already have an account?{' '}
          <button type="button" className="linkButton" onClick={() => openLoginModal()}>
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}

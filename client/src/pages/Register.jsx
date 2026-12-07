import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Bird, Cat, Cloud, LeafBranch, StoneWall } from '../components/Illustrations';
import { FormNotice } from '../components/ui';
import { fieldError } from '../lib/api';

function strengthOf(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export default function Register() {
  const { user, register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/dashboard';

  const [form, setForm] = useState({
    name: '',
    email: '',
    ward: '',
    password: '',
    confirm: '',
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState(null);
  const [localError, setLocalError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate(next, { replace: true });
  }, [user, navigate, next]);

  const strength = useMemo(() => strengthOf(form.password), [form.password]);
  const strengthLabels = ['Too short', 'Weak', 'Getting there', 'Good', 'Strong'];

  const update = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setLocalError('');

    if (form.password !== form.confirm) {
      setLocalError('The two passwords do not match.');
      return;
    }
    if (form.password.length < 8 || !/\d/.test(form.password) || !/[A-Za-z]/.test(form.password)) {
      setLocalError('Use at least 8 characters, including a letter and a number.');
      return;
    }

    setBusy(true);
    try {
      const result = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        ward: form.ward.trim(),
        password: form.password,
      });
      push(result.message, 'success');
      navigate(next, { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth auth--register">
      <div className="container auth__grid">
        <div className="auth__visual auth__visual--register">
          <div className="register-art">
            <div className="register-art__sky">
              <span className="register-art__sun" />
              <Cloud className="register-art__cloud register-art__cloud--one" />
              <Cloud className="register-art__cloud register-art__cloud--two" />
              <Cloud className="register-art__cloud register-art__cloud--three" />
              <Bird className="register-art__bird register-art__bird--one" />
              <Bird className="register-art__bird register-art__bird--two" />
            </div>
            <LeafBranch className="register-art__branch" />
            <StoneWall className="register-art__wall" height={90} />
            <Cat pose="sit" eyes className="register-art__cat" />
            <div className="register-art__note">
              <span className="hand">it starts here</span>
              <strong>Ten lakes.<br />One neighbour at a time.</strong>
            </div>
          </div>
          <ul className="register-points">
            <li>
              <Check size={15} /> File reports with photos and landmarks
            </li>
            <li>
              <Check size={15} /> Confirm issues your neighbours have seen
            </li>
            <li>
              <Check size={15} /> RSVP to cleanups and keep the trail public
            </li>
          </ul>
        </div>

        <div className="auth__panel">
          <Link to="/login" className="back-link">
            <ArrowLeft size={16} /> Back to sign in
          </Link>

          <div className="auth__head">
            <p className="eyebrow">
              <span className="eyebrow__dot" /> Join Namma Kere
            </p>
            <h1>Become a lake neighbour.</h1>
            <p>
              Citizen accounts are free and take a minute. Officials and admins are promoted by
              an administrator.
            </p>
          </div>

          <form className="form" onSubmit={submit} noValidate>
            <div className="form-grid form-grid--2">
              <label className="field field--icon">
                <span>Your name</span>
                <div className="field__control">
                  <UserRound size={17} />
                  <input
                    type="text"
                    value={form.name}
                    onChange={update('name')}
                    placeholder="Priya Rao"
                    autoComplete="name"
                    minLength={2}
                    required
                  />
                </div>
                {error && fieldError(error, 'name') && (
                  <small className="field-error">{fieldError(error, 'name')}</small>
                )}
              </label>

              <label className="field field--icon">
                <span>Ward (optional)</span>
                <div className="field__control">
                  <MapPin size={17} />
                  <input
                    type="text"
                    value={form.ward}
                    onChange={update('ward')}
                    placeholder="Ward 150 · Bellandur"
                    maxLength={80}
                  />
                </div>
              </label>
            </div>

            <label className="field field--icon">
              <span>Email</span>
              <div className="field__control">
                <Mail size={17} />
                <input
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  placeholder="you@example.in"
                  autoComplete="email"
                  required
                />
              </div>
              {error && fieldError(error, 'email') && (
                <small className="field-error">{fieldError(error, 'email')}</small>
              )}
            </label>

            <div className="form-grid form-grid--2">
              <label className="field field--icon">
                <span>Password</span>
                <div className="field__control">
                  <LockKeyhole size={17} />
                  <input
                    type={show ? 'text' : 'password'}
                    value={form.password}
                    onChange={update('password')}
                    placeholder="8+ characters"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="field__reveal"
                    onClick={() => setShow((value) => !value)}
                    aria-label={show ? 'Hide password' : 'Show password'}
                  >
                    {show ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>

              <label className="field field--icon">
                <span>Confirm password</span>
                <div className="field__control">
                  <LockKeyhole size={17} />
                  <input
                    type={show ? 'text' : 'password'}
                    value={form.confirm}
                    onChange={update('confirm')}
                    placeholder="Repeat it"
                    autoComplete="new-password"
                    required
                  />
                </div>
              </label>
            </div>

            {form.password && (
              <div className={`strength strength--${strength}`}>
                <div className="strength__bars">
                  {[1, 2, 3, 4].map((bar) => (
                    <span key={bar} className={strength >= bar ? 'is-on' : ''} />
                  ))}
                </div>
                <small>
                  {strengthLabels[strength]} · at least 8 characters with a letter and a number
                </small>
              </div>
            )}

            <FormNotice type="error">{localError || error?.message}</FormNotice>

            <button type="submit" className="btn btn--dark btn--lg btn--block" disabled={busy}>
              {busy ? 'Creating account…' : 'Create my account'} <ArrowRight size={18} />
            </button>
          </form>

          <p className="auth__legal">
            By joining you agree to keep reports factual and to treat officials, volunteers and
            neighbours with respect. No abusive content, no personal data about other people.
          </p>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Cat, LakeArt, PawTrail } from '../components/Illustrations';
import { FormNotice } from '../components/ui';
import { fieldError } from '../lib/api';

const DEMOS = [
  {
    role: 'Citizen',
    email: 'citizen@nammakere.in',
    password: 'Citizen@123',
    note: 'Report issues, confirm and RSVP.',
  },
  {
    role: 'Official',
    email: 'official@nammakere.in',
    password: 'Official@123',
    note: 'Verify and act on assigned lakes.',
  },
  {
    role: 'Admin',
    email: 'admin@nammakere.in',
    password: 'Admin@123',
    note: 'Assign lakes and read city analytics.',
  },
];

export default function Login() {
  const { user, login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate(next, { replace: true });
  }, [user, navigate, next]);

  const update = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await login(form.email.trim(), form.password);
      push(result.message, 'success');
      navigate(next, { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <div className="container auth__grid">
        <div className="auth__visual">
          <div className="auth__art">
            <LakeArt seed="hebbal-lake" cat />
            <div className="auth__art-caption">
              <span className="hand">a city is a set of habits</span>
              <strong>Start with the lake you walk past.</strong>
            </div>
            <PawTrail className="auth__paws" />
          </div>
          <div className="auth__quote">
            <Cat pose="peek" eyes />
            <div>
              <p>“You do not need to be an expert. You need to be a neighbour.”</p>
              <span className="hand">— Kari, lake cat</span>
            </div>
          </div>
        </div>

        <div className="auth__panel">
          <Link to="/" className="back-link">
            <ArrowLeft size={16} /> Home
          </Link>

          <div className="auth__head">
            <p className="eyebrow">
              <span className="eyebrow__dot" /> Welcome back
            </p>
            <h1>Sign in to your lake.</h1>
            <p>
              New here?{' '}
              <Link to={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="text-link">
                Create a citizen account
              </Link>
            </p>
          </div>

          <form className="form" onSubmit={submit} noValidate>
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

            <label className="field field--icon">
              <span>Password</span>
              <div className="field__control">
                <LockKeyhole size={17} />
                <input
                  type={show ? 'text' : 'password'}
                  value={form.password}
                  onChange={update('password')}
                  placeholder="Your password"
                  autoComplete="current-password"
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

            <FormNotice type="error">{error?.message}</FormNotice>

            <button type="submit" className="btn btn--dark btn--lg btn--block" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} />
            </button>
          </form>

          <div className="demo-box">
            <div className="demo-box__head">
              <span className="hand">for the demo</span>
              <p>Tap an account to fill the form. These are seeded, not real people.</p>
            </div>
            <div className="demo-box__grid">
              {DEMOS.map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  className={`demo-account demo-account--${demo.role.toLowerCase()}`}
                  onClick={() => setForm({ email: demo.email, password: demo.password })}
                >
                  <strong>{demo.role}</strong>
                  <span>{demo.email}</span>
                  <small>{demo.note}</small>
                </button>
              ))}
            </div>
          </div>

          <p className="auth__legal">
            Accounts are protected by an httpOnly JWT cookie. This is a student project, not an
            official BBMP service.
          </p>
        </div>
      </div>
    </section>
  );
}

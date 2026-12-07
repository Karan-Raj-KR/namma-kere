import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Crosshair,
  ImagePlus,
  Info,
  MapPin,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useFetch } from '../lib/useFetch';
import { api } from '../lib/api';
import { compressImage } from '../lib/image';
import { useToast } from '../context/ToastContext';
import { CategoryIcon, Cat, LeafBranch } from '../components/Illustrations';
import { ErrorState, FormNotice, HealthPill, PageLoader } from '../components/ui';
import { CATEGORY_LABELS, nearestLake } from '../lib/format';

const CATEGORIES = [
  { id: 'sewage', hint: 'Black water, grease, sewage smell' },
  { id: 'froth', hint: 'Foam, detergent suds, froth' },
  { id: 'garbage', hint: 'Dumping, plastic, construction waste' },
  { id: 'encroachment', hint: 'Sheds, debris, fencing on the boundary' },
  { id: 'fishkill', hint: 'Dead fish, algae, low oxygen' },
  { id: 'other', hint: 'Broken fences, oil, blocked inlets' },
];

const SEVERITIES = [
  { id: 'low', label: 'Low', hint: 'Annoying, contained' },
  { id: 'medium', label: 'Medium', hint: 'Needs attention soon' },
  { id: 'high', label: 'High', hint: 'Serious and ongoing' },
];

export default function ReportIssue() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { push } = useToast();
  const fileRef = useRef(null);
  const lakes = useFetch('/lakes?limit=50');

  const [form, setForm] = useState({
    lake: '',
    category: 'sewage',
    title: '',
    description: '',
    severity: 'high',
    landmark: '',
  });
  const [photo, setPhoto] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const lakeList = lakes.data?.items || [];
  const selectedLake = useMemo(
    () => lakeList.find((lake) => lake.id === form.lake),
    [lakeList, form.lake]
  );

  useEffect(() => {
    if (!lakeList.length) return;
    const fromQuery = params.get('lake');
    if (form.lake) return;
    const match = lakeList.find((lake) => lake.slug === fromQuery);
    setForm((current) => ({ ...current, lake: match?.id || lakeList[0].id }));
  }, [lakeList, params, form.lake]);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const handlePhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setPhotoBusy(true);
    try {
      const dataUrl = await compressImage(file);
      setPhoto(dataUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setPhotoBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const locate = () => {
    if (!navigator.geolocation) {
      push('This browser cannot share a location.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const near = nearestLake(lakeList, {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        if (near) {
          setForm((current) => ({ ...current, lake: near.lake.id }));
          push(`Nearest lake: ${near.lake.name} (${near.km.toFixed(1)} km away).`, 'success');
        } else {
          push('No mapped lake is close enough. Choose one manually.', 'info');
        }
        setLocating(false);
      },
      () => {
        push('Location was not shared. You can choose the lake manually.', 'info');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.lake) return setError('Choose the lake this issue is at.');
    if (form.title.trim().length < 8) return setError('Add a short, specific title (8+ characters).');
    if (form.description.trim().length < 20) {
      return setError('Add a little more detail — at least 20 characters.');
    }

    setBusy(true);
    try {
      const response = await api('/reports', {
        method: 'POST',
        body: {
          lake: form.lake,
          category: form.category,
          title: form.title.trim(),
          description: form.description.trim(),
          severity: form.severity,
          landmark: form.landmark.trim(),
          photo,
        },
      });
      push(response.message, 'success');
      navigate(`/reports/${response.report.id}`);
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusy(false);
    }
  };

  if (lakes.loading) return <PageLoader label="Opening the report book…" />;

  if (lakes.error) {
    return (
      <section className="section container">
        <ErrorState error={lakes.error} onRetry={lakes.reload} />
      </section>
    );
  }

  return (
    <>
      <section className="page-hero page-hero--report">
        <LeafBranch className="page-hero__branch" />
        <div className="container">
          <Link to="/lakes" className="back-link">
            <ArrowLeft size={16} /> Back
          </Link>
          <div className="report-hero__grid">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__dot" /> New report
              </p>
              <h1>
                Tell us what the lake
                <br />
                <span className="hand">is going through.</span>
              </h1>
              <p className="page-hero__lead">
                One clear sighting is worth a hundred forwards. Add a landmark, a photo if you
                have one, and the official will take it from there.
              </p>
            </div>
            <div className="report-hero__cat">
              <Cat pose="sit" eyes />
              <div className="report-hero__bubble">
                <span className="hand">psst.</span>
                <p>Photos are compressed in your browser. Nothing huge gets uploaded.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--flush">
        <div className="container report-form-grid">
          <form className="report-form" onSubmit={handleSubmit} noValidate>
            <div className="form-section">
              <div className="form-section__head">
                <span className="form-step">1</span>
                <div>
                  <h2>What kind of issue is it?</h2>
                  <p>Pick the closest category. You can explain the rest below.</p>
                </div>
              </div>

              <div className="category-picker" role="radiogroup" aria-label="Issue category">
                {CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    role="radio"
                    aria-checked={form.category === category.id}
                    className={`category-option category-option--${category.id} ${
                      form.category === category.id ? 'is-selected' : ''
                    }`}
                    onClick={() => setForm((current) => ({ ...current, category: category.id }))}
                  >
                    <span className="category-option__icon">
                      <CategoryIcon category={category.id} size={22} />
                    </span>
                    <span className="category-option__text">
                      <strong>{CATEGORY_LABELS[category.id]}</strong>
                      <small>{category.hint}</small>
                    </span>
                    <span className="category-option__check">
                      <Check size={14} />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-section">
              <div className="form-section__head">
                <span className="form-step">2</span>
                <div>
                  <h2>Where is it?</h2>
                  <p>Choose the lake and add a landmark the official can find.</p>
                </div>
              </div>

              <div className="form-grid form-grid--2">
                <label className="field">
                  <span>Lake</span>
                  <select value={form.lake} onChange={update('lake')} required>
                    {lakeList.map((lake) => (
                      <option key={lake.id} value={lake.id}>
                        {lake.name} — {lake.area}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Landmark</span>
                  <input
                    type="text"
                    value={form.landmark}
                    onChange={update('landmark')}
                    placeholder="e.g. stormwater drain under Ibblur bridge"
                    maxLength={140}
                  />
                  <small className="field__hint">Optional, but it helps a lot.</small>
                </label>
              </div>

              <div className="locate-row">
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={locate}
                  disabled={locating}
                >
                  <Crosshair size={15} /> {locating ? 'Finding you…' : 'Use my location'}
                </button>
                <span>We only use it to suggest the nearest lake. Nothing is stored.</span>
              </div>

              {selectedLake && (
                <div className="selected-lake">
                  <MapPin size={16} />
                  <div>
                    <strong>{selectedLake.name}</strong>
                    <span>
                      {selectedLake.area} · {selectedLake.official ? `Official: ${selectedLake.official.name}` : 'Awaiting official'}
                    </span>
                  </div>
                  <HealthPill status={selectedLake.health.status} score={selectedLake.health.score} />
                </div>
              )}
            </div>

            <div className="form-section">
              <div className="form-section__head">
                <span className="form-step">3</span>
                <div>
                  <h2>What did you see?</h2>
                  <p>Specific is better than dramatic. Time, direction, smell, flow.</p>
                </div>
              </div>

              <label className="field">
                <span>Title</span>
                <input
                  type="text"
                  value={form.title}
                  onChange={update('title')}
                  placeholder="Sewage inflow near the Ibblur bridge"
                  minLength={8}
                  maxLength={120}
                  required
                />
                <small className="field__hint">{form.title.length}/120</small>
              </label>

              <label className="field">
                <span>Description</span>
                <textarea
                  rows="5"
                  value={form.description}
                  onChange={update('description')}
                  placeholder="What does it look like? When did you notice it? Is it flowing, still, growing?"
                  minLength={20}
                  maxLength={2000}
                  required
                />
                <small className="field__hint">{form.description.length}/2000</small>
              </label>

              <div className="field">
                <span>How serious is it?</span>
                <div className="severity-picker" role="radiogroup" aria-label="Severity">
                  {SEVERITIES.map((severity) => (
                    <button
                      key={severity.id}
                      type="button"
                      role="radio"
                      aria-checked={form.severity === severity.id}
                      className={`severity-option severity-option--${severity.id} ${
                        form.severity === severity.id ? 'is-selected' : ''
                      }`}
                      onClick={() => setForm((current) => ({ ...current, severity: severity.id }))}
                    >
                      <strong>{severity.label}</strong>
                      <small>{severity.hint}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span>Photo (optional)</span>
                {photo ? (
                  <div className="photo-preview">
                    <img src={photo} alt="Selected issue preview" />
                    <div className="photo-preview__actions">
                      <span>
                        <Check size={14} /> Compressed and ready
                      </span>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setPhoto('')}
                      >
                        <Trash2 size={15} /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className={`photo-drop ${photoBusy ? 'is-busy' : ''}`}>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhoto}
                      disabled={photoBusy}
                    />
                    <ImagePlus size={26} />
                    <strong>{photoBusy ? 'Compressing…' : 'Add a photo'}</strong>
                    <span>JPG, PNG or WebP up to 7 MB · compressed to under 600 KB</span>
                  </label>
                )}
              </div>
            </div>

            <FormNotice type="error">{error}</FormNotice>

            <div className="report-form__submit">
              <div className="report-form__safety">
                <ShieldCheck size={16} />
                <span>
                  Your name is attached to the report. Officials can respond in public.
                </span>
              </div>
              <button type="submit" className="btn btn--dark btn--lg" disabled={busy}>
                {busy ? 'Filing report…' : 'File this report'} <ArrowRight size={18} />
              </button>
            </div>
          </form>

          <aside className="report-guide">
            <div className="report-guide__card">
              <span className="hand">a good report</span>
              <h3>What makes officials act faster?</h3>
              <ul className="check-list">
                <li>
                  <Check size={15} /> A landmark and a direction.
                </li>
                <li>
                  <Check size={15} /> What changed, and since when.
                </li>
                <li>
                  <Check size={15} /> A photo from the same spot.
                </li>
                <li>
                  <Check size={15} /> One issue per report.
                </li>
              </ul>
              <div className="report-guide__divider" />
              <p>
                Reports cannot be deleted by citizens, but you can ask an admin to correct one.
                The public timeline is the point.
              </p>
            </div>

            <div className="report-guide__card report-guide__card--warm">
              <Camera size={20} />
              <h3>Safety first</h3>
              <p>
                Do not enter the water, cross a barricade or confront anyone dumping waste.
                Report from a safe distance and let the ward handle it.
              </p>
            </div>

            <div className="report-guide__links">
              <Link to="/lakes" className="text-link">
                <Info size={15} /> Check the lake first
              </Link>
              <Link to="/events" className="text-link">
                <Check size={15} /> Join a cleanup instead
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

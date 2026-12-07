import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Megaphone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useFetch } from '../lib/useFetch';
import { useToast } from '../context/ToastContext';
import { Cat, LakeArt, LeafBranch, StoneWall } from '../components/Illustrations';
import ReportCard from '../components/ReportCard';
import EventCard from '../components/EventCard';
import Reveal from '../components/Reveal';
import {
  EmptyState,
  ErrorState,
  HealthPill,
  PageLoader,
  ScoreGauge,
  SectionHead,
} from '../components/ui';
import { formatDate, timeAgo } from '../lib/format';

export default function LakeDetail() {
  const { slug } = useParams();
  const { push } = useToast();
  const { data, loading, error, reload } = useFetch(`/lakes/${slug}`);
  const [filter, setFilter] = useState('active');

  const reports = useMemo(() => {
    const list = data?.reports || [];
    if (filter === 'all') return list;
    if (filter === 'resolved') return list.filter((report) => report.status === 'resolved');
    return list.filter((report) => ['open', 'verified', 'in_progress'].includes(report.status));
  }, [data, filter]);

  if (loading) return <PageLoader label="Finding the lake…" />;

  if (error) {
    return (
      <section className="section container">
        <ErrorState
          error={error}
          onRetry={reload}
          title="We could not open that lake."
        />
        <div className="center mt-24">
          <Link to="/lakes" className="btn btn--outline">
            <ArrowLeft size={17} /> Back to all lakes
          </Link>
        </div>
      </section>
    );
  }

  if (!data?.lake) return null;

  const { lake, events } = data;
  const openCount = lake.health.open;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      push('Lake link copied. Share it with your neighbours.', 'success');
    } catch {
      push('Could not copy the link on this browser.', 'error');
    }
  };

  return (
    <>
      <section className="lake-hero">
        <div className="container">
          <Link to="/lakes" className="back-link">
            <ArrowLeft size={16} /> All lakes
          </Link>

          <div className="lake-hero__grid">
            <div className="lake-hero__copy">
              <p className="eyebrow">
                <span className="eyebrow__dot" /> {lake.area}
                {lake.ward ? ` · ${lake.ward}` : ''}
              </p>
              <h1>{lake.name}</h1>
              <p className="lake-hero__description">{lake.description}</p>

              <div className="lake-hero__actions">
                <Link to={`/report?lake=${lake.slug}`} className="btn btn--dark btn--lg">
                  <Megaphone size={18} /> Report an issue here
                </Link>
                <button type="button" className="btn btn--outline btn--lg" onClick={copyLink}>
                  <Copy size={17} /> Share
                </button>
              </div>

              <div className="lake-hero__facts">
                <span>
                  <MapPin size={15} /> {lake.area}
                </span>
                <span>
                  <ShieldCheck size={15} />{' '}
                  {lake.official ? `Official: ${lake.official.name}` : 'No official assigned yet'}
                </span>
                <span>
                  <Clock size={15} />{' '}
                  {lake.health.lastReportAt
                    ? `Last report ${timeAgo(lake.health.lastReportAt)}`
                    : 'No reports yet'}
                </span>
              </div>
            </div>

            <div className="lake-hero__art">
              <LakeArt seed={lake.slug} cat />
              <div className="lake-hero__gauge">
                <ScoreGauge score={lake.health.score} size={118} onDark />
                <div>
                  <span className="mini-label">Kere Score</span>
                  <strong>{lake.health.score}/100</strong>
                  <HealthPill status={lake.health.status} />
                </div>
              </div>
              <div className="lake-hero__cat-note hand">mind the bund.</div>
            </div>
          </div>

          <div className="lake-metrics">
            <div className="lake-metric">
              <span className="lake-metric__value">{openCount}</span>
              <span className="lake-metric__label">Open issues</span>
              <small>active in the queue</small>
            </div>
            <div className="lake-metric">
              <span className="lake-metric__value">{lake.health.resolved}</span>
              <span className="lake-metric__label">Resolved</span>
              <small>closed with a public note</small>
            </div>
            <div className="lake-metric">
              <span className="lake-metric__value">{lake.health.total}</span>
              <span className="lake-metric__label">Total reports</span>
              <small>since the lake joined</small>
            </div>
            <div className="lake-metric lake-metric--wide">
              <span className="lake-metric__label">Health reading</span>
              <div className="lake-metric__bar">
                <span
                  className={`lake-metric__fill lake-metric__fill--${lake.health.status}`}
                  style={{ width: `${Math.max(4, lake.health.score)}%` }}
                />
              </div>
              <small>
                {lake.health.status === 'critical'
                  ? 'Multiple open issues need action.'
                  : lake.health.status === 'watch'
                    ? 'Some issues are open. Keep an eye on this lake.'
                    : 'Holding steady. Keep the reports coming.'}
              </small>
            </div>
          </div>
        </div>
        <div className="lake-hero__wall" aria-hidden="true">
          <StoneWall height={86} />
        </div>
      </section>

      <section className="section section--flush">
        <div className="container lake-detail-grid">
          <div className="lake-detail__main">
            <div className="lake-reports__head">
              <div>
                <p className="eyebrow">Report log</p>
                <h2>What people are seeing</h2>
              </div>
              <div className="filter-chips filter-chips--sm">
                {[
                  { id: 'active', label: 'Active' },
                  { id: 'resolved', label: 'Resolved' },
                  { id: 'all', label: 'All' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`filter-chip ${filter === item.id ? 'is-active' : ''}`}
                    onClick={() => setFilter(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="report-list">
              {reports.length === 0 && (
                <EmptyState
                  compact
                  pose="sleep"
                  title={
                    filter === 'active'
                      ? 'No active reports on this lake.'
                      : filter === 'resolved'
                        ? 'Nothing resolved yet.'
                        : 'No reports yet.'
                  }
                  text={
                    filter === 'active'
                      ? 'That is a good sign. If you see something, file a report and it will show up here.'
                      : 'Reports will appear here as neighbours file them.'
                  }
                  action={
                    <Link to={`/report?lake=${lake.slug}`} className="btn btn--outline btn--sm">
                      <Megaphone size={15} /> Report an issue
                    </Link>
                  }
                />
              )}

              {reports.map((report, index) => (
                <Reveal key={report.id} delay={index * 45}>
                  <ReportCard report={report} showLake={false} />
                </Reveal>
              ))}
            </div>
          </div>

          <aside className="lake-detail__side">
            <div className="official-card">
              <p className="mini-label">Lake official</p>
              {lake.official ? (
                <>
                  <div className="official-card__person">
                    <span className="official-card__avatar">
                      <UserRound size={22} />
                    </span>
                    <div>
                      <strong>{lake.official.name}</strong>
                      <span>Responsible for this lake</span>
                    </div>
                  </div>
                  <p className="official-card__note">
                    Reports filed here land in this official&apos;s queue. Every status change
                    needs a public note.
                  </p>
                </>
              ) : (
                <>
                  <h3>Not assigned yet</h3>
                  <p className="official-card__note">
                    An administrator needs to assign a lake official before reports can move
                    through the queue.
                  </p>
                </>
              )}
              <div className="official-card__rule">
                <ShieldCheck size={16} />
                <span>Only this official or an admin can update reports.</span>
              </div>
            </div>

            <div className="side-note">
              <div className="side-note__head">
                <Cat pose="peek" eyes />
                <div>
                  <span className="hand">from the field</span>
                  <strong>Report what you see, not what you heard.</strong>
                </div>
              </div>
              <p>
                A landmark, a direction and a rough time help the official find the issue on
                the first visit. Photos are compressed in your browser before they are sent.
              </p>
            </div>

            <div className="lake-side-events">
              <div className="lake-side-events__head">
                <h3>Cleanup drives</h3>
                <Link to="/events" className="text-link">
                  All <ArrowRight size={14} />
                </Link>
              </div>
              {events.length === 0 ? (
                <p className="muted small">
                  No upcoming cleanups here. Officials can publish one from their dashboard.
                </p>
              ) : (
                events.map((event) => (
                  <div className="mini-event mini-event--side" key={event.id}>
                    <div className="mini-event__date">
                      <strong>
                        {new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(
                          new Date(event.startsAt)
                        )}
                      </strong>
                      <span>
                        {new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(
                          new Date(event.startsAt)
                        )}
                      </span>
                    </div>
                    <div className="mini-event__body">
                      <strong>{event.title}</strong>
                      <span>
                        {formatDate(event.startsAt)} · {event.spotsLeft} spots left
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </section>

      {events.length > 0 && (
        <section className="section lake-events">
          <LeafBranch className="lake-events__branch" />
          <div className="container">
            <SectionHead
              eyebrow="Show up"
              title="A cleanup is a neighbourhood with a purpose."
              text="Bring a friend. Gloves and bags are arranged by the organiser."
              action={
                <Link to="/events" className="btn btn--outline">
                  All cleanups <ArrowRight size={16} />
                </Link>
              }
            />
            <div className="event-grid">
              {events.map((event, index) => (
                <Reveal key={event.id} delay={index * 60}>
                  <EventCard event={event} onUpdated={reload} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section lake-cta">
        <div className="container">
          <div className="lake-cta__panel">
            <div>
              <span className="hand">seen something?</span>
              <h2>Do not wait for it to become a headline.</h2>
              <p>
                A short report with a landmark is enough. It goes straight to the lake
                official&apos;s queue and stays on the public record.
              </p>
            </div>
            <Link to={`/report?lake=${lake.slug}`} className="btn btn--cream btn--lg">
              <Megaphone size={18} /> Report at {lake.name.replace(' Lake', '').replace(' Tank', '')}
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="lake-timeline-note">
            <CalendarDays size={18} />
            <p>
              Lake pages keep the last ten reports and the next four cleanups in view.
              Resolved reports stay readable so the history does not disappear.
            </p>
            <span className="lake-timeline-note__stat">
              <CheckCircle2 size={15} /> {lake.health.resolved} closed
            </span>
          </div>
        </div>
      </section>
    </>
  );
}

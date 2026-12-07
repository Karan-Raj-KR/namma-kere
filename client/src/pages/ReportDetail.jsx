import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  Hammer,
  MapPin,
  ShieldCheck,
  ThumbsUp,
  UserRound,
} from 'lucide-react';
import { useFetch } from '../lib/useFetch';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Cat, CategoryIcon } from '../components/Illustrations';
import ReportStatusModal from '../components/ReportStatusModal';
import Reveal from '../components/Reveal';
import {
  Avatar,
  ErrorState,
  PageLoader,
  SeverityBadge,
  StatusPill,
} from '../components/ui';
import {
  CATEGORY_LABELS,
  ROLE_LABELS,
  ageLabel,
  formatDateTime,
  nextStatuses,
  timeAgo,
} from '../lib/format';

export default function ReportDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { push } = useToast();
  const { data, loading, error, reload, setData } = useFetch(`/reports/${id}`);
  const [statusOpen, setStatusOpen] = useState(false);
  const [voting, setVoting] = useState(false);

  if (loading) return <PageLoader label="Opening the report…" />;

  if (error) {
    return (
      <section className="section container">
        <ErrorState error={error} onRetry={reload} title="That report could not be opened." />
        <div className="center mt-24">
          <Link to="/lakes" className="btn btn--outline">
            <ArrowLeft size={17} /> Back to the lakes
          </Link>
        </div>
      </section>
    );
  }

  const report = data?.report;
  if (!report) return null;

  const isOwner = user && report.reporter?.id === user.id;
  const canModerate =
    user &&
    (user.role === 'admin' ||
      (user.role === 'official' && report.assignedTo?.id === user.id));
  const canMove = user && (user.role === 'admin' || user.role === 'official');
  const closed = report.status === 'resolved' || report.status === 'rejected';

  const handleUpvote = async () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/reports/${report.id}`)}`);
      return;
    }
    setVoting(true);
    try {
      const result = await api(`/reports/${report.id}/upvote`, { method: 'POST' });
      setData((current) => ({
        ...current,
        report: {
          ...current.report,
          upvotes: result.upvotes,
          hasUpvoted: result.hasUpvoted,
        },
      }));
      push(result.message, 'success');
    } catch (err) {
      push(err.message, 'error');
    } finally {
      setVoting(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      push('Report link copied.', 'success');
    } catch {
      push('Could not copy on this browser.', 'error');
    }
  };

  const timeline = [...(report.updates || [])].sort(
    (a, b) => new Date(a.at) - new Date(b.at)
  );

  return (
    <>
      <section className="report-detail-hero">
        <div className="container">
          <Link to={`/lakes/${report.lake.slug}`} className="back-link">
            <ArrowLeft size={16} /> {report.lake.name}
          </Link>

          <div className="report-detail-hero__top">
            <span className={`category-chip category-chip--${report.category}`}>
              <CategoryIcon category={report.category} size={17} />
              {CATEGORY_LABELS[report.category]}
            </span>
            <StatusPill status={report.status} />
            <SeverityBadge severity={report.severity} />
            <span className="report-detail-hero__age">
              <Clock size={14} /> {ageLabel(report.ageDays)}
            </span>
          </div>

          <h1>{report.title}</h1>

          <div className="report-detail-hero__meta">
            <span>
              <MapPin size={15} /> {report.lake.name}
              {report.landmark ? ` · ${report.landmark}` : ''}
            </span>
            <span>
              <CalendarDays size={15} /> Filed {formatDateTime(report.createdAt)}
            </span>
            <span>
              <UserRound size={15} /> {report.reporter?.name || 'A neighbour'}
            </span>
          </div>

          <div className="report-detail-hero__actions">
            <button
              type="button"
              className={`btn ${report.hasUpvoted ? 'btn--solid-green' : 'btn--dark'}`}
              onClick={handleUpvote}
              disabled={voting || isOwner}
              title={isOwner ? 'You cannot confirm your own report' : 'Confirm you have seen this too'}
            >
              <ThumbsUp size={17} /> {report.hasUpvoted ? 'Confirmed' : 'I have seen this'} ·{' '}
              {report.upvotes}
            </button>
            {canMove && (
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setStatusOpen(true)}
              >
                <Hammer size={17} /> {canModerate ? 'Update status' : 'Admin action'}
              </button>
            )}
            <button type="button" className="btn btn--ghost" onClick={copy}>
              <Copy size={16} /> Share
            </button>
          </div>

          {isOwner && (
            <p className="report-detail-hero__hint">
              This is your report. Neighbours can confirm it; you cannot confirm your own.
            </p>
          )}
        </div>
      </section>

      <section className="section section--flush">
        <div className="container report-detail-grid">
          <div className="report-detail__main">
            <Reveal className="report-story">
              <h2>What was reported</h2>
              <p className="report-story__text">{report.description}</p>

              {report.landmark && (
                <div className="report-story__landmark">
                  <MapPin size={17} />
                  <div>
                    <span className="mini-label">Landmark</span>
                    <strong>{report.landmark}</strong>
                  </div>
                </div>
              )}

              {report.photo ? (
                <figure className="report-photo">
                  <img src={report.photo} alt={`Photo attached to ${report.title}`} />
                  <figcaption>
                    <Camera size={14} /> Photo attached by the reporter
                  </figcaption>
                </figure>
              ) : (
                <div className="report-photo report-photo--empty">
                  <Cat pose="peek" eyes />
                  <div>
                    <strong>No photo attached.</strong>
                    <span>The description and landmark are the record for now.</span>
                  </div>
                </div>
              )}
            </Reveal>

            <Reveal className="report-timeline" delay={80}>
              <div className="report-timeline__head">
                <div>
                  <p className="eyebrow">Public trail</p>
                  <h2>What happened next</h2>
                </div>
                <span className="report-timeline__count">
                  {timeline.length} update{timeline.length === 1 ? '' : 's'}
                </span>
              </div>

              <ol className="timeline">
                {timeline.map((update, index) => {
                  const isLast = index === timeline.length - 1;
                  return (
                    <li className={`timeline__item ${isLast ? 'is-last' : ''}`} key={`${update.status}-${update.at}`}>
                      <span className={`timeline__dot timeline__dot--${update.status}`} />
                      <div className="timeline__body">
                        <div className="timeline__top">
                          <StatusPill status={update.status} />
                          <span>{formatDateTime(update.at)}</span>
                        </div>
                        <p>{update.note}</p>
                        <div className="timeline__by">
                          <Avatar name={update.by?.name || 'Namma Kere'} size={26} />
                          <span>
                            {update.by?.name || 'Namma Kere'}
                            {update.by?.role ? ` · ${ROLE_LABELS[update.by.role]}` : ''}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {closed && (
                <div className="timeline-closed">
                  <CheckCircle2 size={17} />
                  <p>
                    This report is closed. The trail stays public so the lake&apos;s history is
                    not erased.
                  </p>
                </div>
              )}
            </Reveal>
          </div>

          <aside className="report-detail__side">
            <div className="detail-card">
              <p className="mini-label">Filed by</p>
              <div className="detail-person">
                <Avatar name={report.reporter?.name || 'Neighbour'} size={44} />
                <div>
                  <strong>{report.reporter?.name || 'A neighbour'}</strong>
                  <span>{ROLE_LABELS[report.reporter?.role] || 'Citizen'}</span>
                </div>
              </div>
              <div className="detail-card__rows">
                <div>
                  <span>Lake</span>
                  <Link to={`/lakes/${report.lake.slug}`}>
                    {report.lake.name} <ArrowRight size={13} />
                  </Link>
                </div>
                <div>
                  <span>Filed</span>
                  <strong>{timeAgo(report.createdAt)}</strong>
                </div>
                <div>
                  <span>Confirmations</span>
                  <strong>{report.upvotes}</strong>
                </div>
                <div>
                  <span>Assign to</span>
                  <strong>{report.assignedTo?.name || 'Unassigned'}</strong>
                </div>
              </div>
            </div>

            <div className="detail-card">
              <p className="mini-label">Status flow</p>
              <div className="status-flow">
                {['open', 'verified', 'in_progress', 'resolved'].map((step, index) => {
                  const order = ['open', 'verified', 'in_progress', 'resolved'];
                  const activeIndex = order.indexOf(report.status);
                  const done = activeIndex >= index && report.status !== 'rejected';
                  return (
                    <div
                      key={step}
                      className={`status-flow__step ${done ? 'is-done' : ''} ${
                        report.status === step ? 'is-current' : ''
                      }`}
                    >
                      <span className="status-flow__dot">{done ? <CheckCircle2 size={13} /> : index + 1}</span>
                      <span>{step.replace('_', ' ')}</span>
                    </div>
                  );
                })}
                {report.status === 'rejected' && (
                  <div className="status-flow__step is-current">
                    <span className="status-flow__dot">!</span>
                    <span>rejected</span>
                  </div>
                )}
              </div>
              {!canModerate && nextStatuses(report.status, 'official').length === 0 && (
                <p className="muted small">Admins can still reopen this report.</p>
              )}
            </div>

            <div className="detail-note">
              <ShieldCheck size={17} />
              <p>
                Only the assigned lake official or an admin can change this status. Every
                change requires a public note.
              </p>
            </div>

            <div className="detail-cta">
              <span className="hand">same issue?</span>
              <h3>Add your voice.</h3>
              <p>
                Confirming a report tells the ward that this is not a one-person complaint. It
                takes one click.
              </p>
              <button type="button" className="btn btn--dark btn--block" onClick={handleUpvote} disabled={voting || isOwner}>
                <ThumbsUp size={16} /> {report.hasUpvoted ? 'Remove confirmation' : 'Confirm this issue'}
              </button>
            </div>
          </aside>
        </div>
      </section>

      <ReportStatusModal
        report={report}
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        onUpdated={(updated) => {
          setData((current) => ({ ...current, report: updated }));
          reload();
        }}
      />
    </>
  );
}

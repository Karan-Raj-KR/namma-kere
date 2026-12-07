import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useEffect, useId } from 'react';
import { Cat } from './Illustrations';
import {
  HEALTH_LABELS,
  ROLE_LABELS,
  SEVERITY_LABELS,
  STATUS_LABELS,
  hashString,
  initials,
} from '../lib/format';

export function StatusPill({ status, children, className = '' }) {
  const key = String(status || '').replace(/_/g, '-');
  return (
    <span className={`status-pill status-pill--${key} ${className}`.trim()}>
      <span className="status-pill__dot" aria-hidden="true" />
      {children || STATUS_LABELS[status] || status}
    </span>
  );
}

export function HealthPill({ status, score, className = '' }) {
  return (
    <span className={`health-pill health-pill--${status} ${className}`.trim()}>
      {HEALTH_LABELS[status] || status}
      {typeof score === 'number' && <strong>{score}</strong>}
    </span>
  );
}

export function SeverityBadge({ severity, className = '' }) {
  return (
    <span className={`severity severity--${severity} ${className}`.trim()}>
      {SEVERITY_LABELS[severity] || severity} priority
    </span>
  );
}

export function RoleBadge({ role, className = '' }) {
  return (
    <span className={`role-badge role-badge--${role} ${className}`.trim()}>
      {ROLE_LABELS[role] || role}
    </span>
  );
}

export function Avatar({ name = '', size = 38, className = '' }) {
  const hue = hashString(name) % 360;
  return (
    <span
      className={`avatar ${className}`.trim()}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.34)),
        '--avatar-bg': `hsl(${hue} 52% 82%)`,
        '--avatar-ink': `hsl(${hue} 36% 25%)`,
      }}
      aria-hidden="true"
    >
      {initials(name) || 'NK'}
    </span>
  );
}

export function AvatarStack({ people = [], extra = 0, size = 34 }) {
  return (
    <span className="avatar-stack" aria-label={`${people.length + extra} people`}>
      {people.slice(0, 4).map((person) => (
        <Avatar key={person.id || person.name} name={person.name} size={size} />
      ))}
      {extra > 0 && (
        <span className="avatar-stack__extra" style={{ width: size, height: size }}>
          +{extra}
        </span>
      )}
    </span>
  );
}

export function ScoreGauge({ score = 0, size = 120, onDark = false, compact = false }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, score)) / 100);
  const status = score >= 70 ? 'healthy' : score >= 40 ? 'watch' : 'critical';

  return (
    <svg
      className={`gauge gauge--${status} ${onDark ? 'gauge--dark' : ''} ${compact ? 'gauge--compact' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 128 128"
      role="img"
      aria-label={`Kere Score ${score} out of 100, ${HEALTH_LABELS[status]}`}
    >
      <circle className="gauge__track" cx="64" cy="64" r={radius} />
      <circle
        className="gauge__value"
        cx="64"
        cy="64"
        r={radius}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 64 64)"
      />
      <text className="gauge__number" x="64" y="64" textAnchor="middle">
        {score}
      </text>
      {!compact && (
        <text className="gauge__label" x="64" y="82" textAnchor="middle">
          KERE SCORE
        </text>
      )}
    </svg>
  );
}

export function ScoreBar({ score = 0, className = '' }) {
  const status = score >= 70 ? 'healthy' : score >= 40 ? 'watch' : 'critical';
  return (
    <span className={`score-bar score-bar--${status} ${className}`.trim()}>
      <span className="score-bar__fill" style={{ width: `${Math.max(3, score)}%` }} />
    </span>
  );
}

export function SectionHead({ eyebrow, title, text, action, align = 'left', id }) {
  return (
    <div className={`section-head section-head--${align}`}>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="section-title" id={id}>
          {title}
        </h2>
        {text && <p className="section-copy">{text}</p>}
      </div>
      {action && <div className="section-head__action">{action}</div>}
    </div>
  );
}

export function EmptyState({ title, text, action, pose = 'sit', compact = false }) {
  return (
    <div className={`empty-state ${compact ? 'empty-state--compact' : ''}`}>
      <Cat pose={pose} className="empty-state__cat" eyes />
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'That did not load.' }) {
  return (
    <div className="error-state">
      <Cat pose="peek" className="error-state__cat" eyes />
      <div>
        <h3>{title}</h3>
        <p>{error?.message || 'The lake is a little foggy right now. Please try again.'}</p>
        {onRetry && (
          <button type="button" className="btn btn--outline btn--sm" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function PageLoader({ label = 'Getting the lake ready…' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader__cloud page-loader__cloud--one" />
      <div className="page-loader__cloud page-loader__cloud--two" />
      <Cat pose="sleep" className="page-loader__cat" eyes />
      <p>{label}</p>
      <span className="page-loader__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    </div>
  );
}

export function Skeleton({ className = '', style }) {
  return <span className={`skeleton ${className}`.trim()} style={style} aria-hidden="true" />;
}

export function InlineLoader({ label = 'Working…' }) {
  return (
    <span className="inline-loader" role="status">
      <span className="inline-loader__dot" />
      {label}
    </span>
  );
}

export function Modal({ open, onClose, title, eyebrow, children, size = 'md' }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`modal__panel modal__panel--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <button
          type="button"
          className="modal__close"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>
        <div className="modal__head">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 id={titleId}>{title}</h2>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function Tabs({ tabs, active, onChange, className = '' }) {
  return (
    <div className={`tabs ${className}`.trim()} role="tablist" aria-label="Dashboard sections">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={active === tab.id}
          aria-controls={`panel-${tab.id}`}
          className={`tab ${active === tab.id ? 'is-active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
          {tab.count !== undefined && <span className="tab__count">{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function FieldError({ children }) {
  if (!children) return null;
  return <p className="field-error">{children}</p>;
}

export function FormNotice({ type = 'error', children }) {
  if (!children) return null;
  return <div className={`form-notice form-notice--${type}`}>{children}</div>;
}

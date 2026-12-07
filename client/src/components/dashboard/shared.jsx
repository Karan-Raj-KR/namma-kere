import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export function StatCard({ label, value, note, tone = 'default', icon: Icon }) {
  return (
    <div className={`dash-stat dash-stat--${tone}`}>
      <div className="dash-stat__top">
        <span>{label}</span>
        {Icon && <Icon size={17} />}
      </div>
      <strong>{value ?? '—'}</strong>
      {note && <small>{note}</small>}
    </div>
  );
}

export function StatGrid({ children, className = '' }) {
  return <div className={`dash-stats ${className}`.trim()}>{children}</div>;
}

export function PanelHead({ eyebrow, title, text, action }) {
  return (
    <div className="panel-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {action && <div className="panel-head__action">{action}</div>}
    </div>
  );
}

export function QuickLinks({ items }) {
  return (
    <div className="quick-links">
      {items.map((item) => (
        <Link key={item.to} to={item.to} className="quick-link">
          <span className="quick-link__icon">
            <item.icon size={18} />
          </span>
          <div>
            <strong>{item.label}</strong>
            <small>{item.note}</small>
          </div>
          <ArrowUpRight size={16} />
        </Link>
      ))}
    </div>
  );
}

export function ResolutionNote({ rate, avgDays }) {
  if (!rate) return null;
  return (
    <div className="resolution-note">
      <CheckCircle2 size={18} />
      <div>
        <strong>{rate}% of reports have been closed</strong>
        <span>
          {avgDays ? `Average time to resolution: ${avgDays} days.` : 'Resolution time is still being measured.'}
        </span>
      </div>
      <Link to="/about" className="text-link">
        Method <ArrowRight size={14} />
      </Link>
    </div>
  );
}

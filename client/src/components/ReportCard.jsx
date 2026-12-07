import { Link } from 'react-router-dom';
import { Camera, Clock, MapPin, ThumbsUp } from 'lucide-react';
import { CategoryIcon } from './Illustrations';
import { SeverityBadge, StatusPill } from './ui';
import { CATEGORY_LABELS, ageLabel, timeAgo } from '../lib/format';

export default function ReportCard({ report, action, showLake = true, compact = false }) {
  return (
    <article className={`report-card ${compact ? 'report-card--compact' : ''}`}>
      <div className="report-card__top">
        <span className={`category-chip category-chip--${report.category}`}>
          <CategoryIcon category={report.category} size={17} />
          {CATEGORY_LABELS[report.category] || report.category}
        </span>
        <StatusPill status={report.status} />
      </div>

      <Link to={`/reports/${report.id}`} className="report-card__title-link">
        <h3>{report.title}</h3>
        <p>{report.description}</p>
      </Link>

      <div className="report-card__meta">
        {showLake && report.lake?.name && (
          <span>
            <MapPin size={14} /> {report.lake.name}
          </span>
        )}
        <span title={new Date(report.createdAt).toLocaleString()}>
          <Clock size={14} /> {timeAgo(report.createdAt)}
        </span>
        <span>
          <ThumbsUp size={14} /> {report.upvotes}
        </span>
        {report.hasPhoto && (
          <span title="Photo attached">
            <Camera size={14} />
          </span>
        )}
      </div>

      <div className="report-card__foot">
        <SeverityBadge severity={report.severity} />
        <span className="report-card__age">{ageLabel(report.ageDays)}</span>
        {action}
      </div>
    </article>
  );
}

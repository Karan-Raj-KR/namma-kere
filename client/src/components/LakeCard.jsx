import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { LakeArt } from './Illustrations';
import { HealthPill, ScoreBar } from './ui';

export default function LakeCard({ lake, index = 0 }) {
  return (
    <Link
      to={`/lakes/${lake.slug}`}
      className="lake-card"
      style={{ '--card-tilt': `${((index % 3) - 1) * 0.32}deg` }}
    >
      <div className="lake-card__art">
        <LakeArt seed={lake.slug} />
        <HealthPill
          status={lake.health.status}
          score={lake.health.score}
          className="lake-card__health"
        />
      </div>
      <div className="lake-card__body">
        <div className="lake-card__heading">
          <div>
            <h3>{lake.name}</h3>
            <p>
              <MapPin size={13} /> {lake.area}
              {lake.ward ? ` · ${lake.ward}` : ''}
            </p>
          </div>
          <span className="lake-card__arrow" aria-hidden="true">
            <ArrowUpRight size={19} />
          </span>
        </div>

        <ScoreBar score={lake.health.score} />

        <div className="lake-card__meta">
          <span>
            <strong>{lake.health.open}</strong> open
          </span>
          <span>
            <strong>{lake.health.resolved}</strong> resolved
          </span>
          <span className="lake-card__cta">Visit lake</span>
        </div>
      </div>
    </Link>
  );
}

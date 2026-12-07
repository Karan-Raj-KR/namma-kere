import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, MapPin, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime } from '../lib/format';
import { StatusPill } from './ui';

export default function EventCard({ event, onUpdated }) {
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const date = new Date(event.startsAt);
  const day = new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(date);
  const month = new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date);
  const fill = Math.min(100, Math.round((event.attending / event.capacity) * 100));
  const closed = event.isPast || event.status !== 'active';

  const handleRsvp = async () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent('/events')}`);
      return;
    }
    setBusy(true);
    try {
      const response = await api(`/events/${event.id}/rsvp`, { method: 'POST' });
      push(response.message, 'success');
      onUpdated?.(response.event);
    } catch (error) {
      push(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className={`event-card ${closed ? 'event-card--closed' : ''}`}>
      <div className="event-card__date">
        <span>{day}</span>
        <small>{month}</small>
        <em>{date.getFullYear()}</em>
      </div>

      <div className="event-card__body">
        <div className="event-card__top">
          <Link to={`/lakes/${event.lake.slug}`} className="event-card__lake">
            {event.lake.name}
          </Link>
          {event.status === 'cancelled' ? (
            <StatusPill status="cancelled" />
          ) : event.isPast ? (
            <span className="status-pill status-pill--rejected">
              <span className="status-pill__dot" /> Completed
            </span>
          ) : (
            <span className="event-card__tag">Cleanup drive</span>
          )}
        </div>

        <h3>{event.title}</h3>
        <p>{event.description}</p>

        <div className="event-card__meta">
          <span>
            <Clock size={14} /> {formatDateTime(event.startsAt)}
          </span>
          <span>
            <MapPin size={14} /> {event.meetingPoint}
          </span>
          <span>
            <Users size={14} /> {event.attending} going
          </span>
        </div>

        <div className="event-card__foot">
          <div className="event-capacity">
            <div className="event-capacity__bar" aria-hidden="true">
              <span style={{ width: `${fill}%` }} />
            </div>
            <small>
              {event.spotsLeft > 0
                ? `${event.spotsLeft} of ${event.capacity} spots left`
                : 'This cleanup is full'}
            </small>
          </div>

          {closed ? (
            <span className="btn btn--ghost btn--sm event-card__closed">
              {event.status === 'cancelled' ? 'Cancelled' : 'See you next time'}
            </span>
          ) : (
            <button
              type="button"
              className={`btn btn--sm ${event.isAttending ? 'btn--outline' : 'btn--dark'}`}
              onClick={handleRsvp}
              disabled={busy || (event.spotsLeft === 0 && !event.isAttending)}
            >
              {busy ? 'Saving…' : event.isAttending ? 'You’re going · leave' : 'Join cleanup'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

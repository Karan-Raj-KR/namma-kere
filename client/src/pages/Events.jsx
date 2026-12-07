import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarPlus, MapPin, Plus, Sparkles, Users } from 'lucide-react';
import { useFetch } from '../lib/useFetch';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';
import EventFormModal from '../components/EventFormModal';
import Reveal from '../components/Reveal';
import { Cat, Cloud, LeafBranch, PawTrail } from '../components/Illustrations';
import { EmptyState, ErrorState, InlineLoader, Skeleton } from '../components/ui';

export default function Events() {
  const { user } = useAuth();
  const [when, setWhen] = useState('upcoming');
  const [open, setOpen] = useState(false);

  const events = useFetch(`/events?when=${when}&limit=30`);
  const lakes = useFetch('/lakes?limit=50');

  const canHost = user && (user.role === 'official' || user.role === 'admin');
  const items = events.data?.items || [];

  const stats = useMemo(() => {
    const total = items.length;
    const going = items.reduce((sum, event) => sum + event.attending, 0);
    const spots = items.reduce((sum, event) => sum + event.spotsLeft, 0);
    return { total, going, spots };
  }, [items]);

  const handleUpdated = (updated) => {
    events.setData((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
    }));
  };

  return (
    <>
      <section className="page-hero page-hero--events">
        <Cloud className="page-hero__cloud page-hero__cloud--one" />
        <LeafBranch className="page-hero__branch page-hero__branch--right" />
        <div className="container">
          <div className="events-hero">
            <div className="events-hero__copy">
              <p className="eyebrow">
                <span className="eyebrow__dot" /> Cleanup drives
              </p>
              <h1>
                Show up for the lake.
                <br />
                <span className="hand">Meet the neighbours.</span>
              </h1>
              <p className="page-hero__lead">
                Officials publish cleanups with a meeting point and a capacity. RSVP, bring a
                friend, and let the lake page keep the record.
              </p>
              <div className="events-hero__actions">
                {canHost ? (
                  <button type="button" className="btn btn--dark btn--lg" onClick={() => setOpen(true)}>
                    <CalendarPlus size={18} /> Host a cleanup
                  </button>
                ) : (
                  <Link to={user ? '/dashboard' : '/register'} className="btn btn--dark btn--lg">
                    <Sparkles size={18} /> {user ? 'Go to dashboard' : 'Join Namma Kere'}
                  </Link>
                )}
                <a href="#cleanup-list" className="btn btn--outline btn--lg">
                  Browse cleanups <ArrowRight size={17} />
                </a>
              </div>
            </div>

            <div className="events-hero__art">
              <div className="events-poster">
                <div className="events-poster__sun" />
                <div className="events-poster__tree" />
                <div className="events-poster__litter">
                  <span />
                  <span />
                  <span />
                </div>
                <Cat pose="sit" eyes className="events-poster__cat" />
                <div className="events-poster__copy">
                  <span className="hand">next sunday</span>
                  <strong>Bags. Gloves.<br />Company.</strong>
                </div>
                <PawTrail className="events-poster__paws" />
              </div>
              <div className="events-hero__badge">
                <Users size={16} />
                <span>{stats.going} neighbours going this month</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--flush" id="cleanup-list">
        <div className="container">
          <div className="events-toolbar">
            <div className="tabs tabs--inline" role="tablist" aria-label="Cleanup timeline">
              <button
                type="button"
                role="tab"
                aria-selected={when === 'upcoming'}
                className={`tab ${when === 'upcoming' ? 'is-active' : ''}`}
                onClick={() => setWhen('upcoming')}
              >
                Upcoming
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={when === 'past'}
                className={`tab ${when === 'past' ? 'is-active' : ''}`}
                onClick={() => setWhen('past')}
              >
                Past cleanups
              </button>
            </div>

            <div className="events-toolbar__stats">
              <span>
                <strong>{stats.total}</strong> {when} cleanups
              </span>
              <span>
                <strong>{stats.going}</strong> people signed up
              </span>
              <span>
                <strong>{stats.spots}</strong> spots left
              </span>
            </div>
          </div>

          {events.error && <ErrorState error={events.error} onRetry={events.reload} />}
          {events.loading && (
            <>
              <div className="events-loading">
                <InlineLoader label="Finding the next cleanup…" />
              </div>
              <div className="event-grid">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div className="event-card event-card--skeleton" key={index}>
                    <Skeleton style={{ width: 72, height: 92, borderRadius: 16 }} />
                    <div className="event-card__body">
                      <Skeleton style={{ width: 120, height: 18 }} />
                      <Skeleton style={{ width: '70%', height: 22 }} />
                      <Skeleton style={{ width: '100%', height: 40 }} />
                      <Skeleton style={{ width: '60%', height: 14 }} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {!events.loading && !events.error && items.length === 0 && (
            <EmptyState
              pose="sleep"
              title={when === 'upcoming' ? 'No cleanups on the calendar yet.' : 'No past cleanups recorded.'}
              text={
                when === 'upcoming'
                  ? 'Lake officials can publish one from their dashboard. If your lake has no official, ask an admin to assign one.'
                  : 'Completed cleanups will collect here once organisers have hosted them.'
              }
              action={
                canHost ? (
                  <button type="button" className="btn btn--dark" onClick={() => setOpen(true)}>
                    <Plus size={16} /> Host the first one
                  </button>
                ) : (
                  <Link to="/lakes" className="btn btn--outline">
                    Explore the lakes
                  </Link>
                )
              }
            />
          )}

          {!events.loading && !events.error && items.length > 0 && (
            <div className="event-grid">
              {items.map((event, index) => (
                <Reveal key={event.id} delay={(index % 2) * 60}>
                  <EventCard event={event} onUpdated={handleUpdated} />
                </Reveal>
              ))}
            </div>
          )}

          <div className="events-note">
            <div className="events-note__icon">
              <MapPin size={18} />
            </div>
            <div>
              <strong>How a cleanup works here</strong>
              <p>
                The organiser sets a meeting point and capacity. RSVPs are counted in real
                time, and the event stays on the lake page so the work is visible afterwards.
              </p>
            </div>
            <Link to="/about" className="text-link">
              Read the sprint notes <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section events-cta">
        <div className="container">
          <div className="events-cta__panel">
            <div>
              <span className="hand">no cleanup near you?</span>
              <h2>Start with a report. The cleanup follows.</h2>
              <p>
                A documented issue gives an official something concrete to act on — and gives
                neighbours a reason to show up.
              </p>
            </div>
            <Link to="/report" className="btn btn--cream btn--lg">
              File a report <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <EventFormModal
        open={open}
        onClose={() => setOpen(false)}
        lakes={lakes.data?.items || []}
        onCreated={() => events.reload()}
      />
    </>
  );
}

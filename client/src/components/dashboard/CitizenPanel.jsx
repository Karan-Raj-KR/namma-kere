import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Megaphone,
  MessageSquare,
  Sparkles,
  ThumbsUp,
  Users,
} from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Cat } from '../Illustrations';
import ReportCard from '../ReportCard';
import EventCard from '../EventCard';
import Reveal from '../Reveal';
import {
  EmptyState,
  ErrorState,
  PageLoader,
  Skeleton,
  Tabs,
} from '../ui';
import { PanelHead, QuickLinks, StatCard, StatGrid } from './shared';

export default function CitizenPanel() {
  const { user } = useAuth();
  const stats = useFetch('/stats/me');
  const reports = useFetch('/reports?mine=1&limit=30');
  const events = useFetch('/events?when=upcoming&limit=30');
  const [tab, setTab] = useState('reports');

  const myReports = reports.data?.items || [];
  const allEvents = events.data?.items || [];
  const joined = useMemo(() => allEvents.filter((event) => event.isAttending), [allEvents]);
  const recommended = useMemo(() => allEvents.filter((event) => !event.isAttending), [allEvents]);

  const summary = stats.data?.reports;
  const loading = stats.loading || reports.loading || events.loading;
  const error = stats.error || reports.error || events.error;

  if (loading) return <PageLoader label="Getting your dashboard ready…" />;
  if (error) {
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          stats.reload();
          reports.reload();
          events.reload();
        }}
        title="Your dashboard did not load."
      />
    );
  }

  return (
    <>
      <StatGrid>
        <StatCard
          label="Reports filed"
          value={summary?.total ?? 0}
          note="every one stays public"
          tone="sky"
          icon={Megaphone}
        />
        <StatCard
          label="Active"
          value={summary?.active ?? 0}
          note="waiting on an official"
          tone="sun"
          icon={MessageSquare}
        />
        <StatCard
          label="Resolved"
          value={summary?.resolved ?? 0}
          note="closed with a note"
          tone="leaf"
          icon={Sparkles}
        />
        <StatCard
          label="Confirmations"
          value={summary?.upvotesReceived ?? 0}
          note="neighbours backing you"
          tone="teal"
          icon={ThumbsUp}
        />
        <StatCard
          label="Cleanups joined"
          value={stats.data?.eventsAttending ?? 0}
          note="upcoming RSVPs"
          tone="coral"
          icon={Users}
        />
      </StatGrid>

      <div className="dash-grid">
        <div className="dash-main">
          <Tabs
            tabs={[
              { id: 'reports', label: 'My reports', count: myReports.length },
              { id: 'cleanups', label: 'My cleanups', count: joined.length },
            ]}
            active={tab}
            onChange={setTab}
          />

          {tab === 'reports' && (
            <div id="panel-reports" role="tabpanel" aria-labelledby="tab-reports">
              <PanelHead
                eyebrow="Your record"
                title="Reports you have filed"
                text="Citizens cannot delete reports. That is deliberate — the trail is the point."
                action={
                  <Link to="/report" className="btn btn--dark btn--sm">
                    <Megaphone size={16} /> New report
                  </Link>
                }
              />

              {myReports.length === 0 ? (
                <EmptyState
                  title="No reports from you yet."
                  text="That is about to change. File your first issue and it will appear here with its full trail."
                  action={
                    <Link to="/report" className="btn btn--dark">
                      File a report
                    </Link>
                  }
                />
              ) : (
                <div className="report-list">
                  {myReports.map((report, index) => (
                    <Reveal key={report.id} delay={index * 40}>
                      <ReportCard report={report} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'cleanups' && (
            <div id="panel-cleanups" role="tabpanel" aria-labelledby="tab-cleanups">
              <PanelHead
                eyebrow="On the calendar"
                title="Cleanups you are part of"
                text="These are the upcoming drives you have RSVP'd to. Bring a friend."
                action={
                  <Link to="/events" className="btn btn--outline btn--sm">
                    <CalendarDays size={16} /> All cleanups
                  </Link>
                }
              />

              {joined.length === 0 ? (
                <>
                  <EmptyState
                    compact
                    pose="sleep"
                    title="No cleanups on your calendar."
                    text="A morning by the lake is a good way to meet the neighbourhood. Pick one below or browse all drives."
                    action={
                      <Link to="/events" className="btn btn--outline">
                        Browse cleanups
                      </Link>
                    }
                  />
                  {recommended.length > 0 && (
                    <div className="event-grid event-grid--stack">
                      {recommended.slice(0, 2).map((event) => (
                        <EventCard key={event.id} event={event} onUpdated={events.reload} />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="event-grid event-grid--stack">
                  {joined.map((event, index) => (
                    <Reveal key={event.id} delay={index * 50}>
                      <EventCard event={event} onUpdated={events.reload} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="dash-side">
          <div className="dash-profile">
            <div className="dash-profile__head">
              <span className="hand">signed in as</span>
              <strong>{user?.name}</strong>
              <small>{user?.ward || 'Bengaluru'}</small>
            </div>
            <div className="dash-profile__cat">
              <Cat pose="peek" eyes />
            </div>
            <p>
              Your reports are attached to your name. Neighbours can confirm them, officials
              respond in public.
            </p>
          </div>

          <div className="dash-side__block">
            <h3>Next steps</h3>
            <QuickLinks
              items={[
                {
                  to: '/report',
                  icon: Megaphone,
                  label: 'Report an issue',
                  note: 'One minute, one landmark',
                },
                {
                  to: '/events',
                  icon: CalendarDays,
                  label: 'Join a cleanup',
                  note: 'Meet your lake neighbours',
                },
                {
                  to: '/lakes',
                  icon: Sparkles,
                  label: 'Check a Kere Score',
                  note: 'See how your ward is doing',
                },
              ]}
            />
          </div>

          <div className="dash-tip">
            <span className="hand">field note</span>
            <p>
              Reports with a landmark and a photo are resolved faster. Officials can find the
              exact drain, gate or bund on the first visit.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

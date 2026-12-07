import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarPlus,
  ClipboardList,
  Droplets,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Cat } from '../Illustrations';
import ReportCard from '../ReportCard';
import EventCard from '../EventCard';
import ReportStatusModal from '../ReportStatusModal';
import EventFormModal from '../EventFormModal';
import Reveal from '../Reveal';
import {
  EmptyState,
  ErrorState,
  HealthPill,
  PageLoader,
  ScoreBar,
  Tabs,
} from '../ui';
import { PanelHead, QuickLinks, StatCard, StatGrid } from './shared';

export default function OfficialPanel() {
  const { user } = useAuth();
  const { push } = useToast();
  const queue = useFetch('/reports?assigned=1&status=active&sort=priority&limit=50');
  const lakes = useFetch('/lakes?limit=50');
  const events = useFetch('/events?when=upcoming&limit=30');
  const stats = useFetch('/stats/me');

  const [tab, setTab] = useState('queue');
  const [selected, setSelected] = useState(null);
  const [eventOpen, setEventOpen] = useState(false);

  const queueItems = queue.data?.items || [];
  const myLakes = useMemo(
    () => (lakes.data?.items || []).filter((lake) => lake.official?.id === user?.id),
    [lakes.data, user]
  );
  const myEvents = useMemo(
    () => (events.data?.items || []).filter((event) => event.createdBy?.id === user?.id),
    [events.data, user]
  );

  const highPriority = queueItems.filter((report) => report.severity === 'high').length;
  const loading = queue.loading || lakes.loading || events.loading || stats.loading;
  const error = queue.error || lakes.error || events.error || stats.error;

  if (loading) return <PageLoader label="Opening your ward queue…" />;
  if (error) {
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          queue.reload();
          lakes.reload();
          events.reload();
          stats.reload();
        }}
        title="The official dashboard did not load."
      />
    );
  }

  return (
    <>
      <StatGrid>
        <StatCard
          label="Assigned lakes"
          value={myLakes.length}
          note="you are the responsible official"
          tone="teal"
          icon={Droplets}
        />
        <StatCard
          label="Open queue"
          value={queueItems.length}
          note="reports waiting on you"
          tone="sky"
          icon={ClipboardList}
        />
        <StatCard
          label="High priority"
          value={highPriority}
          note="sewage, froth, fish kills"
          tone="coral"
          icon={AlertTriangle}
        />
        <StatCard
          label="Cleanups hosted"
          value={myEvents.length}
          note="upcoming drives you created"
          tone="leaf"
          icon={Users}
        />
        <StatCard
          label="Your official ID"
          value={
            user?.ward
              ? `OFF-${(user.ward.match(/\d+/) || ['000'])[0]}`
              : '—'
          }
          note="role-restricted access"
          tone="sun"
          icon={ShieldCheck}
        />
      </StatGrid>

      <div className="dash-grid">
        <div className="dash-main">
          <Tabs
            tabs={[
              { id: 'queue', label: 'Action queue', count: queueItems.length },
              { id: 'lakes', label: 'My lakes', count: myLakes.length },
              { id: 'cleanups', label: 'Cleanups', count: myEvents.length },
            ]}
            active={tab}
            onChange={setTab}
          />

          {tab === 'queue' && (
            <div id="panel-queue" role="tabpanel" aria-labelledby="tab-queue">
              <PanelHead
                eyebrow="Work queue"
                title="Reports that need a decision"
                text="Sorted by severity. Each update needs a short public note — citizens see exactly what changed."
                action={
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => setEventOpen(true)}
                  >
                    <CalendarPlus size={16} /> Host cleanup
                  </button>
                }
              />

              {queueItems.length === 0 ? (
                <EmptyState
                  pose="sleep"
                  title="Your queue is clear."
                  text="No active reports are assigned to you. New reports on your lakes will land here automatically."
                  action={
                    <Link to="/lakes" className="btn btn--outline">
                      Check your lakes
                    </Link>
                  }
                />
              ) : (
                <div className="report-list">
                  {queueItems.map((report, index) => (
                    <Reveal key={report.id} delay={index * 40}>
                      <ReportCard
                        report={report}
                        action={
                          <button
                            type="button"
                            className="btn btn--dark btn--sm"
                            onClick={() => setSelected(report)}
                          >
                            Update status
                          </button>
                        }
                      />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'lakes' && (
            <div id="panel-lakes" role="tabpanel" aria-labelledby="tab-lakes">
              <PanelHead
                eyebrow="Your beat"
                title="Lakes in your care"
                text="An admin assigns lakes. Your open reports and published cleanups are tied to these."
              />

              {myLakes.length === 0 ? (
                <EmptyState
                  pose="peek"
                  title="No lakes assigned yet."
                  text="Ask an administrator to assign a lake. Until then, you cannot verify reports or host cleanups."
                />
              ) : (
                <div className="official-lakes">
                  {myLakes.map((lake) => (
                    <div className="official-lake" key={lake.id}>
                      <div className="official-lake__main">
                        <div>
                          <Link to={`/lakes/${lake.slug}`} className="official-lake__name">
                            {lake.name} <ArrowUpRight size={15} />
                          </Link>
                          <span>
                            {lake.area} · {lake.ward}
                          </span>
                        </div>
                        <HealthPill status={lake.health.status} score={lake.health.score} />
                      </div>
                      <ScoreBar score={lake.health.score} />
                      <div className="official-lake__meta">
                        <span>
                          <strong>{lake.health.open}</strong> open
                        </span>
                        <span>
                          <strong>{lake.health.resolved}</strong> resolved
                        </span>
                        <span>
                          <strong>{lake.health.total}</strong> total
                        </span>
                        <Link to={`/lakes/${lake.slug}`} className="text-link">
                          Open lake page <ArrowUpRight size={14} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'cleanups' && (
            <div id="panel-cleanups" role="tabpanel" aria-labelledby="tab-cleanups">
              <PanelHead
                eyebrow="Community"
                title="Cleanups you are hosting"
                text="RSVPs are counted live. The event stays public so the work is visible afterwards."
                action={
                  <button type="button" className="btn btn--dark btn--sm" onClick={() => setEventOpen(true)}>
                    <CalendarPlus size={16} /> New cleanup
                  </button>
                }
              />

              {myEvents.length === 0 ? (
                <EmptyState
                  compact
                  title="No cleanups published from your account."
                  text="A cleanup is the easiest way to turn a report into a morning people remember. You can host one for any assigned lake."
                  action={
                    <button type="button" className="btn btn--dark" onClick={() => setEventOpen(true)}>
                      Host your first cleanup
                    </button>
                  }
                />
              ) : (
                <div className="event-grid event-grid--stack">
                  {myEvents.map((event, index) => (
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
          <div className="dash-profile dash-profile--official">
            <div className="dash-profile__head">
              <span className="hand">lake official</span>
              <strong>{user?.name}</strong>
              <small>{user?.ward || 'Bengaluru'}</small>
            </div>
            <div className="dash-profile__cat">
              <Cat pose="peek" eyes />
            </div>
            <p>
              You can only update reports for lakes assigned to you. Every status change is
              logged with your name and a public note.
            </p>
          </div>

          <div className="dash-side__block">
            <h3>Quick actions</h3>
            <QuickLinks
              items={[
                {
                  to: '/lakes',
                  icon: Droplets,
                  label: 'Review lake scores',
                  note: 'Your full beat at a glance',
                },
                {
                  to: '/report',
                  icon: ClipboardList,
                  label: 'File a field report',
                  note: 'Officials can report too',
                },
                {
                  to: '/events',
                  icon: Users,
                  label: 'See all cleanups',
                  note: 'Check attendance citywide',
                },
              ]}
            />
          </div>

          <div className="dash-tip dash-tip--official">
            <span className="hand">reminder</span>
            <p>
              A note like “BWSSB notified, bunding placed” tells neighbours more than “in
              progress”. Write it for the person who filed the report.
            </p>
          </div>
        </aside>
      </div>

      <ReportStatusModal
        report={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        onUpdated={() => {
          queue.reload();
          stats.reload();
          push('Queue refreshed.', 'info');
        }}
      />

      <EventFormModal
        open={eventOpen}
        onClose={() => setEventOpen(false)}
        lakes={lakes.data?.items || []}
        onCreated={() => {
          events.reload();
          stats.reload();
        }}
      />
    </>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Building2,
  Droplets,
  Search,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
} from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Reveal from '../Reveal';
import ReportCard from '../ReportCard';
import { CategoryBars, StatusDonut, TrendChart } from '../Charts';
import {
  Avatar,
  ErrorState,
  HealthPill,
  PageLoader,
  RoleBadge,
  ScoreBar,
  Tabs,
} from '../ui';
import { PanelHead, ResolutionNote, StatCard, StatGrid } from './shared';
import { formatDate } from '../../lib/format';

export default function AdminPanel() {
  const { user } = useAuth();
  const { push } = useToast();
  const admin = useFetch('/stats/admin');
  const users = useFetch('/admin/users?limit=100');
  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [assigning, setAssigning] = useState('');
  const [changing, setChanging] = useState('');

  const data = admin.data;
  const officials = data?.officials || [];
  const lakeRows = data?.lakes || [];
  const userRows = users.data?.items || [];

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return userRows;
    return userRows.filter((item) =>
      [item.name, item.email, item.ward, item.role].join(' ').toLowerCase().includes(term)
    );
  }, [userRows, search]);

  const handleAssign = async (lakeId, officialId) => {
    setAssigning(lakeId);
    try {
      const result = await api(`/lakes/${lakeId}/assign`, {
        method: 'PATCH',
        body: { official: officialId || null },
      });
      push(result.message, 'success');
      admin.reload();
    } catch (error) {
      push(error.message, 'error');
    } finally {
      setAssigning('');
    }
  };

  const handleRole = async (userId, role) => {
    setChanging(userId);
    try {
      const result = await api(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: { role },
      });
      push(result.message, 'success');
      users.reload();
      admin.reload();
    } catch (error) {
      push(error.message, 'error');
    } finally {
      setChanging('');
    }
  };

  if (admin.loading || users.loading) {
    return <PageLoader label="Counting the city…" />;
  }

  if (admin.error || users.error) {
    return (
      <ErrorState
        error={admin.error || users.error}
        onRetry={() => {
          admin.reload();
          users.reload();
        }}
        title="The admin console did not load."
      />
    );
  }

  return (
    <>
      <StatGrid>
        <StatCard
          label="Lakes on the map"
          value={data?.totals.lakes}
          note="across Bengaluru wards"
          tone="teal"
          icon={Droplets}
        />
        <StatCard
          label="Total reports"
          value={data?.totals.reports}
          note={`${data?.totals.active} still active`}
          tone="sky"
          icon={BarChart3}
        />
        <StatCard
          label="Resolution rate"
          value={`${data?.resolutionRate}%`}
          note={`${data?.totals.resolved} closed`}
          tone="leaf"
          icon={Sparkles}
        />
        <StatCard
          label="Avg. resolution"
          value={data?.avgResolutionDays ? `${data?.avgResolutionDays}d` : '—'}
          note="from report to closed"
          tone="sun"
          icon={Building2}
        />
        <StatCard
          label="People"
          value={(data?.totals.citizens || 0) + (data?.totals.officials || 0) + (data?.totals.admins || 0)}
          note={`${data?.totals.citizens} citizens · ${data?.totals.officials} officials`}
          tone="coral"
          icon={Users}
        />
      </StatGrid>

      <Tabs
        tabs={[
          { id: 'overview', label: 'City overview' },
          { id: 'lakes', label: 'Assignments', count: lakeRows.length },
          { id: 'people', label: 'People', count: userRows.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'overview' && (
        <div id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" className="admin-overview">
          <div className="dash-grid">
            <div className="dash-main">
              <PanelHead
                eyebrow="Signals"
                title="Where the city is reporting"
                text="A live read of report categories, statuses and the last two weeks of activity."
              />

              <div className="chart-grid">
                <div className="chart-card">
                  <div className="chart-card__head">
                    <h3>Reports over time</h3>
                    <span>14 days</span>
                  </div>
                  <TrendChart data={data?.trend || []} />
                </div>

                <div className="chart-card">
                  <div className="chart-card__head">
                    <h3>By status</h3>
                    <span>{data?.totals.reports} total</span>
                  </div>
                  <StatusDonut data={data?.statuses || []} total={data?.totals.reports || 0} />
                </div>

                <div className="chart-card chart-card--wide">
                  <div className="chart-card__head">
                    <h3>Issue categories</h3>
                    <span>{data?.categories?.[0]?._id ? 'most reported first' : 'no data'}</span>
                  </div>
                  <CategoryBars data={data?.categories || []} />
                </div>
              </div>
            </div>

            <aside className="dash-side">
              <div className="dash-profile dash-profile--admin">
                <div className="dash-profile__head">
                  <span className="hand">administrator</span>
                  <strong>{user?.name}</strong>
                  <small>{user?.ward || 'Bengaluru'}</small>
                </div>
                <div className="admin-badge">
                  <ShieldCheck size={18} />
                  <span>Full city access</span>
                </div>
                <p>
                  You can assign officials, change roles and reopen reports. Every change is
                  audited by the API.
                </p>
              </div>

              <div className="dash-side__block">
                <h3>Resolution health</h3>
                <ResolutionNote rate={data?.resolutionRate} avgDays={data?.avgResolutionDays} />
                <div className="admin-official-list">
                  {officials.map((official) => (
                    <div key={official.id} className="admin-official-row">
                      <Avatar name={official.name} size={32} />
                      <div>
                        <strong>{official.name}</strong>
                        <span>{official.assignedLakes} lakes · {official.openReports} open</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="dash-tip">
                <span className="hand">governance note</span>
                <p>
                  Lake assignments transfer open reports automatically. Demoting an official
                  clears their lakes and active queue.
                </p>
              </div>
            </aside>
          </div>

          <PanelHead
            eyebrow="Latest activity"
            title="Recent reports, citywide"
            action={
              <Link to="/lakes" className="text-link">
                Browse lakes <ArrowUpRight size={15} />
              </Link>
            }
          />
          <div className="report-list report-list--wide">
            {(data?.recentReports || []).map((report, index) => (
              <Reveal key={report.id} delay={index * 40}>
                <ReportCard report={report} />
              </Reveal>
            ))}
          </div>
        </div>
      )}

      {tab === 'lakes' && (
        <div id="panel-lakes" role="tabpanel" aria-labelledby="tab-lakes">
          <PanelHead
            eyebrow="Assignments"
            title="Who looks after which lake"
            text="Assigning an official transfers all their open reports. Unassigned lakes cannot move reports forward."
          />

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Lake</th>
                  <th>Ward</th>
                  <th>Kere Score</th>
                  <th>Queue</th>
                  <th>Assigned official</th>
                </tr>
              </thead>
              <tbody>
                {lakeRows.map((lake) => (
                  <tr key={lake.id}>
                    <td>
                      <Link to={`/lakes/${lake.slug}`} className="data-table__link">
                        {lake.name} <ArrowUpRight size={13} />
                      </Link>
                      <span className="data-table__sub">{lake.area}</span>
                    </td>
                    <td className="data-table__muted">{lake.ward || '—'}</td>
                    <td className="data-table__score">
                      <HealthPill status={lake.health.status} score={lake.health.score} />
                      <ScoreBar score={lake.health.score} />
                    </td>
                    <td>
                      <span className="data-table__count">{lake.open}</span>
                      <span className="data-table__sub">{lake.resolved} resolved</span>
                    </td>
                    <td>
                      <select
                        className="table-select"
                        value={lake.official?.id || ''}
                        onChange={(event) => handleAssign(lake.id, event.target.value)}
                        disabled={assigning === lake.id}
                        aria-label={`Assign official for ${lake.name}`}
                      >
                        <option value="">Unassigned</option>
                        {officials.map((official) => (
                          <option key={official.id} value={official.id}>
                            {official.name}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'people' && (
        <div id="panel-people" role="tabpanel" aria-labelledby="tab-people">
          <PanelHead
            eyebrow="Roles & access"
            title="Citizens, officials and admins"
            text="Role changes take effect immediately. The API prevents demoting the last admin or changing your own role."
            action={
              <label className="search-field search-field--sm">
                <Search size={16} />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, email, ward…"
                  aria-label="Search people"
                />
              </label>
            }
          />

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Ward</th>
                  <th>Joined</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((person) => (
                  <tr key={person.id}>
                    <td>
                      <div className="data-table__person">
                        <Avatar name={person.name} size={34} />
                        <div>
                          <strong>{person.name}</strong>
                          <span>{person.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="data-table__muted">{person.ward || '—'}</td>
                    <td className="data-table__muted">{formatDate(person.createdAt)}</td>
                    <td>
                      {person.id === user?.id ? (
                        <div className="data-table__self">
                          <RoleBadge role={person.role} />
                          <span>you</span>
                        </div>
                      ) : (
                        <select
                          className="table-select"
                          value={person.role}
                          onChange={(event) => handleRole(person.id, event.target.value)}
                          disabled={changing === person.id}
                          aria-label={`Change role for ${person.name}`}
                        >
                          <option value="citizen">Citizen</option>
                          <option value="official">Lake official</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <p className="muted center mt-24">No person matches “{search}”.</p>
          )}

          <div className="admin-role-note">
            <UserCog size={18} />
            <p>
              Promoting a citizen to official lets an admin assign them lakes. Officials can
              only act on their own assigned lakes; admins can see and change everything.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

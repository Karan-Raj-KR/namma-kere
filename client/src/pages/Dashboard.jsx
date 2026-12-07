import { Link } from 'react-router-dom';
import { CalendarDays, LockKeyhole, Megaphone, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { greeting, ROLE_LABELS } from '../lib/format';
import { Cat, Cloud } from '../components/Illustrations';
import { RoleBadge } from '../components/ui';
import CitizenPanel from '../components/dashboard/CitizenPanel';
import OfficialPanel from '../components/dashboard/OfficialPanel';
import AdminPanel from '../components/dashboard/AdminPanel';

const SUBTITLES = {
  citizen: 'Your reports, confirmations and cleanups — all in one place.',
  official: 'Your assigned lakes, action queue and community cleanups.',
  admin: 'Citywide analytics, lake assignments and role management.',
};

export default function Dashboard() {
  const { user } = useAuth();
  const today = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <>
      <section className="dash-hero">
        <Cloud className="dash-hero__cloud" />
        <div className="container">
          <div className="dash-hero__grid">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__dot" /> {ROLE_LABELS[user.role]} dashboard · {today}
              </p>
              <h1>
                {greeting()}, {user.name.split(' ')[0]}.
              </h1>
              <p className="dash-hero__lead">{SUBTITLES[user.role]}</p>

              <div className="dash-hero__badges">
                <RoleBadge role={user.role} />
                <span className="dash-hero__secure">
                  <LockKeyhole size={14} /> httpOnly session
                </span>
                <span className="dash-hero__secure">
                  <ShieldCheck size={14} /> role-guarded API
                </span>
              </div>
            </div>

            <div className="dash-hero__actions">
              <Link to="/report" className="btn btn--dark">
                <Megaphone size={17} /> Report an issue
              </Link>
              <Link to="/events" className="btn btn--outline">
                <CalendarDays size={17} /> Cleanups
              </Link>
              <div className="dash-hero__cat">
                <Cat pose="sit" eyes />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--flush dashboard-body">
        <div className="container">
          {user.role === 'citizen' && <CitizenPanel />}
          {user.role === 'official' && <OfficialPanel />}
          {user.role === 'admin' && <AdminPanel />}
        </div>
      </section>
    </>
  );
}

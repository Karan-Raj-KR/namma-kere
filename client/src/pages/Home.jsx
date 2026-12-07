import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  MapPin,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useFetch } from '../lib/useFetch';
import {
  Bird,
  Cat,
  CategoryIcon,
  Cloud,
  LakeArt,
  LeafBranch,
  PawTrail,
  StoneWall,
} from '../components/Illustrations';
import { HealthPill, ScoreGauge, SectionHead, Skeleton } from '../components/ui';
import LakeCard from '../components/LakeCard';
import ReportCard from '../components/ReportCard';
import EventCard from '../components/EventCard';
import Reveal from '../components/Reveal';
import { CATEGORY_LABELS } from '../lib/format';

const ISSUES = [
  {
    category: 'sewage',
    title: 'Sewage inflow',
    text: 'Black water and grease entering from a stormwater drain.',
    note: 'most reported',
  },
  {
    category: 'froth',
    title: 'Froth & foam',
    text: 'Detergent foam spilling over causeways and onto roads.',
  },
  {
    category: 'garbage',
    title: 'Garbage dumping',
    text: 'Waste piles on bunds, inlets and walking paths.',
  },
  {
    category: 'encroachment',
    title: 'Encroachment',
    text: 'Debris, sheds and parking on the lake boundary.',
  },
  {
    category: 'fishkill',
    title: 'Fish kills',
    text: 'Dead fish and algae blooms that signal low oxygen.',
  },
  {
    category: 'other',
    title: 'Everything else',
    text: 'Broken fences, oil sheens, blocked inlets, unsafe paths.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Spot it. Snap it.',
    text: 'File a report in under a minute with a photo, a category and a rough landmark. No forms in triplicate.',
    icon: Camera,
  },
  {
    number: '02',
    title: 'The ward sees it.',
    text: 'Your lake official verifies the issue, starts work and leaves a public note at every step.',
    icon: ShieldCheck,
  },
  {
    number: '03',
    title: 'The lake recovers.',
    text: 'Resolved reports lift the Kere Score. Neighbours can see the full trail — not just a closed ticket.',
    icon: Sparkles,
  },
];

export default function Home() {
  const lakes = useFetch('/lakes?limit=10');
  const stats = useFetch('/stats/overview');
  const reports = useFetch('/reports?sort=top&limit=3');
  const events = useFetch('/events?when=upcoming&limit=3');

  const lakeList = lakes.data?.items || [];
  const critical = [...lakeList].sort((a, b) => a.health.score - b.health.score);
  const worst = critical[0];
  const totals = stats.data?.totals;
  const resolutionRate = stats.data?.resolutionRate;

  const statRows = [
    {
      label: 'Lakes mapped',
      value: totals?.lakes ?? '—',
      note: 'across Bengaluru wards',
    },
    {
      label: 'Reports filed',
      value: totals?.reports ?? '—',
      note: 'by neighbours like you',
    },
    {
      label: 'Active issues',
      value: totals?.active ?? '—',
      note: 'waiting on action',
    },
    {
      label: 'Resolved',
      value: totals ? `${resolutionRate}%` : '—',
      note: `${totals?.resolved ?? 0} reports closed`,
    },
  ];

  return (
    <>
      <section className="hero">
        <div className="hero__sky" aria-hidden="true">
          <Cloud className="hero-cloud hero-cloud--one" />
          <Cloud className="hero-cloud hero-cloud--two" />
          <Cloud className="hero-cloud hero-cloud--three" />
          <Bird className="hero-bird hero-bird--one" />
          <Bird className="hero-bird hero-bird--two" />
        </div>

        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" /> Bengaluru lake watch · CIA3 project
            </p>
            <h1 className="hero__title">
              Our lakes.
              <br />
              <span className="hero__title-accent">Our job.</span>
              <Cat pose="peek" eyes className="hero__title-cat" />
            </h1>
            <p className="hero__lead">
              Report sewage, froth and dumping in under a minute. Watch your ward official
              respond. Join the next cleanup. One public memory for every lake in the city.
            </p>

            <div className="hero__actions">
              <Link to="/report" className="btn btn--dark btn--lg">
                <Megaphone size={19} /> Report an issue
              </Link>
              <Link to="/lakes" className="btn btn--outline btn--lg">
                Explore the lakes <ArrowRight size={18} />
              </Link>
            </div>

            <div className="hero__trust">
              <span>
                <CheckCircle2 size={15} /> Secure sign-in
              </span>
              <span>
                <Users size={15} /> Citizen, official &amp; admin roles
              </span>
              <span>
                <MapPin size={15} /> 10 real Bengaluru lakes
              </span>
            </div>
          </div>

          <div className="hero__art">
            <div className="hero-art">
              <div className="hero-art__frame">
                <LakeArt seed={worst?.slug || 'bellandur-lake'} cat className="hero-art__lake" />
                <div className="hero-art__caption">
                  <span className="hand">today at the lake</span>
                  <strong>{worst ? worst.name : 'Bellandur Lake'}</strong>
                  <small>
                    {worst
                      ? `${worst.health.open} open issue${worst.health.open === 1 ? '' : 's'} · ward ${worst.ward?.replace('Ward ', '') || '150'}`
                      : 'Sewage, froth and a city watching'}
                  </small>
                </div>
              </div>

              <div className="hero-art__score">
                <ScoreGauge score={worst?.health.score ?? 34} size={92} compact />
                <div>
                  <span className="mini-label">Kere Score</span>
                  <strong>{worst?.health.status === 'critical' ? 'Needs help' : 'Watch closely'}</strong>
                  <small>out of 100</small>
                </div>
              </div>

              <div className="hero-art__sticker">
                <Cat pose="peek" eyes />
                <span>
                  Kari is
                  <br />
                  watching.
                </span>
              </div>

              <PawTrail className="hero-art__paws" />
            </div>
          </div>
        </div>

        <div className="container">
          <Reveal className="stat-band" delay={100}>
            {statRows.map((row) => (
              <div className="stat-band__item" key={row.label}>
                <span className="stat-band__value">{row.value}</span>
                <span className="stat-band__label">{row.label}</span>
                <small>{row.note}</small>
              </div>
            ))}
          </Reveal>
        </div>

        <div className="hero__wall">
          <StoneWall height={110} />
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="marquee" aria-hidden="true">
            <div className="marquee__track">
              {[
                'sewage inflow',
                'froth on the causeway',
                'garbage on the bund',
                'fish kill',
                'encroachment',
                'blocked inlets',
                'oil sheen',
                'broken fences',
                'sewage inflow',
                'froth on the causeway',
                'garbage on the bund',
                'fish kill',
                'encroachment',
                'blocked inlets',
                'oil sheen',
                'broken fences',
              ].map((item, index) => (
                <span key={`${item}-${index}`}>
                  {item} <em>·</em>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section problem">
        <LeafBranch className="problem__branch" />
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="The problem"
              title="Bengaluru's lakes are not dying quietly."
              text="They are foaming over causeways, filling with sewage and disappearing under debris. Citizens see it first — but the report usually dies in a WhatsApp group. Namma Kere gives every sighting a public, accountable home."
              action={
                <Link to="/about" className="btn btn--outline">
                  Read the case <ArrowUpRight size={17} />
                </Link>
              }
            />
          </Reveal>

          <div className="issue-grid">
            {ISSUES.map((issue, index) => (
              <Reveal key={issue.category} delay={index * 55}>
                <article className={`issue-tile issue-tile--${issue.category}`}>
                  <span className="issue-tile__icon">
                    <CategoryIcon category={issue.category} size={26} />
                  </span>
                  <h3>{issue.title}</h3>
                  <p>{issue.text}</p>
                  {issue.note && <span className="issue-tile__note hand">{issue.note}</span>}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section how">
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="How it works"
              title="A paper trail the whole city can read."
              text="Three roles, one shared record. Citizens report, officials act, admins keep the map honest."
              align="center"
            />
          </Reveal>

          <div className="steps">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal className="step" key={step.number} delay={index * 90}>
                  <span className="step__number hand">{step.number}</span>
                  <span className="step__icon">
                    <Icon size={22} />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="roles-strip" delay={120}>
            <div className="roles-strip__item">
              <span className="role-dot role-dot--citizen" />
              <div>
                <strong>Citizens</strong>
                <small>report, confirm, RSVP</small>
              </div>
            </div>
            <div className="roles-strip__item">
              <span className="role-dot role-dot--official" />
              <div>
                <strong>Lake officials</strong>
                <small>verify, act, update</small>
              </div>
            </div>
            <div className="roles-strip__item">
              <span className="role-dot role-dot--admin" />
              <div>
                <strong>Admins</strong>
                <small>assign, analyse, govern</small>
              </div>
            </div>
            <Link to="/about" className="roles-strip__link">
              How access works <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section lakes-preview">
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="The map"
              title="Start with the lakes that need you."
              text="Every lake carries a live Kere Score built from the severity and age of its open reports, with credit for recent fixes."
              action={
                <Link to="/lakes" className="btn btn--outline">
                  All 10 lakes <ArrowRight size={17} />
                </Link>
              }
            />
          </Reveal>

          <div className="lake-grid lake-grid--three">
            {lakes.loading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div className="lake-card lake-card--skeleton" key={index}>
                    <Skeleton className="skeleton--art" />
                    <div className="lake-card__body">
                      <Skeleton style={{ width: '70%', height: 20 }} />
                      <Skeleton style={{ width: '45%', height: 13 }} />
                      <Skeleton style={{ width: '100%', height: 8 }} />
                    </div>
                  </div>
                ))
              : critical.slice(0, 3).map((lake, index) => (
                  <Reveal key={lake.id} delay={index * 70}>
                    <LakeCard lake={lake} index={index} />
                  </Reveal>
                ))}
          </div>
        </div>
      </section>

      <section className="section board">
        <div className="container board__grid">
          <div className="board__main">
            <Reveal>
              <SectionHead
                eyebrow="Community board"
                title="What neighbours are reporting."
                text="The most confirmed issues this week. Upvote what you have seen too — it moves the queue."
                action={
                  <Link to="/lakes" className="text-link">
                    Browse by lake <ArrowUpRight size={16} />
                  </Link>
                }
              />
            </Reveal>

            <div className="board__reports">
              {(reports.data?.items || []).map((report, index) => (
                <Reveal key={report.id} delay={index * 60}>
                  <ReportCard report={report} />
                </Reveal>
              ))}
              {reports.loading &&
                Array.from({ length: 2 }).map((_, index) => (
                  <div className="report-card report-card--skeleton" key={index}>
                    <Skeleton style={{ width: 160, height: 26, borderRadius: 999 }} />
                    <Skeleton style={{ width: '80%', height: 22 }} />
                    <Skeleton style={{ width: '100%', height: 44 }} />
                    <Skeleton style={{ width: '60%', height: 14 }} />
                  </div>
                ))}
            </div>
          </div>

          <aside className="board__side">
            <Reveal delay={80}>
              <div className="score-note">
                <span className="hand">how the score works</span>
                <h3>Kere Score, in one breath.</h3>
                <p>
                  Every lake starts at 100. Each active report subtracts points based on
                  severity and how long it has been ignored. Recent resolutions earn a small
                  recovery credit.
                </p>
                <div className="score-note__scale">
                  <span>
                    <i className="dot dot--healthy" /> 70–100 healthy
                  </span>
                  <span>
                    <i className="dot dot--watch" /> 40–69 watch
                  </span>
                  <span>
                    <i className="dot dot--critical" /> 0–39 critical
                  </span>
                </div>
                <Link to="/about" className="text-link">
                  See the formula <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={140}>
              <div className="watch-card">
                <Cat pose="sit" eyes />
                <div>
                  <span className="hand">a note from Kari</span>
                  <p>
                    “A lake is not a backdrop. It is a neighbour with a bigger front yard.”
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <div className="source-card">
                <h3>Built on real places</h3>
                <p>
                  Bellandur, Varthur, Ulsoor, Hebbal, Sankey Tank, Agara, Madiwala, Jakkur,
                  Yele Mallappa Shetty and Kaikondrahalli.
                </p>
                <div className="source-card__meta">
                  <span>10 lakes</span>
                  <span>6 issue types</span>
                  <span>3 roles</span>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      <section className="section cleanups">
        <div className="container">
          <Reveal>
            <div className="cleanups__panel">
              <div className="cleanups__intro">
                <span className="eyebrow eyebrow--light">
                  <span className="eyebrow__dot" /> Show up
                </span>
                <h2>Cleaning a lake is also a way of meeting your neighbours.</h2>
                <p>
                  Officials publish cleanups. Citizens RSVP. Everyone can see who is going —
                  and what gets done.
                </p>
                <Link to="/events" className="btn btn--cream btn--lg">
                  Find a cleanup <ArrowRight size={18} />
                </Link>
                <Cat pose="sleep" eyes className="cleanups__cat" />
              </div>

              <div className="cleanups__list">
                {events.loading &&
                  Array.from({ length: 2 }).map((_, index) => (
                    <div className="mini-event mini-event--skeleton" key={index}>
                      <Skeleton style={{ width: 54, height: 54, borderRadius: 14 }} />
                      <div>
                        <Skeleton style={{ width: 180, height: 18 }} />
                        <Skeleton style={{ width: 140, height: 13 }} />
                      </div>
                    </div>
                  ))}

                {(events.data?.items || []).slice(0, 3).map((event) => {
                  const date = new Date(event.startsAt);
                  return (
                    <Link
                      to="/events"
                      className="mini-event"
                      key={event.id}
                      aria-label={`${event.title} at ${event.lake.name}`}
                    >
                      <div className="mini-event__date">
                        <strong>{new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(date)}</strong>
                        <span>{new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date)}</span>
                      </div>
                      <div className="mini-event__body">
                        <strong>{event.title}</strong>
                        <span>
                          {event.lake.name} · {event.spotsLeft} spots left
                        </span>
                      </div>
                      <ArrowUpRight size={18} />
                    </Link>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <Reveal className="home-events" delay={100}>
            <div className="home-events__grid">
              {(events.data?.items || []).slice(0, 3).map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section closing">
        <div className="container closing__inner">
          <div className="closing__art">
            <LakeArt seed="kaikondrahalli-lake" cat />
            <HealthPill
              status={critical[0]?.health.status || 'watch'}
              score={critical[0]?.health.score || 52}
              className="closing__art-pill"
            />
          </div>
          <div className="closing__copy">
            <span className="hand">a small promise</span>
            <h2>
              The lake does not need a hero.
              <br />
              It needs a paper trail.
            </h2>
            <p>
              Every report you file becomes part of a public record. Every official update is
              visible. Every cleanup is countable. That is how a city starts paying attention.
            </p>
            <div className="closing__actions">
              <Link to="/report" className="btn btn--dark btn--lg">
                File your first report <ArrowRight size={18} />
              </Link>
              <Link to="/register" className="btn btn--ghost btn--lg">
                Create an account
              </Link>
            </div>
            <div className="closing__foot">
              <span>{CATEGORY_LABELS.sewage}</span>
              <span>·</span>
              <span>Built for Bengaluru, with MongoDB, Express, React &amp; Node</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

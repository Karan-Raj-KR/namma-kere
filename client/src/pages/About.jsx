import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  FileText,
  Github,
  KeyRound,
  LockKeyhole,
  MapPin,
  Server,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
} from 'lucide-react';
import { PROJECT_FACTS, TEAM } from '../data/team';
import { Cat, LakeArt, LeafBranch, StoneWall } from '../components/Illustrations';
import Reveal from '../components/Reveal';
import { SectionHead } from '../components/ui';

const ROLES = [
  {
    role: 'Citizen',
    color: 'citizen',
    can: ['File reports with photos', 'Confirm other reports', 'RSVP to cleanups', 'Track their own record'],
    cannot: ['Change report status', 'See official queues', 'Assign lakes'],
  },
  {
    role: 'Lake official',
    color: 'official',
    can: ['Verify and act on assigned reports', 'Publish cleanups', 'See RSVP lists for their events', 'Move reports through the status flow'],
    cannot: ['Touch another official’s lake', 'Change user roles', 'Assign lakes'],
  },
  {
    role: 'Admin',
    color: 'admin',
    can: ['Assign officials to lakes', 'Promote and demote users', 'See citywide analytics', 'Reopen or correct reports'],
    cannot: ['Change their own role', 'Remove the last admin'],
  },
];

const SPRINTS = [
  {
    name: 'Sprint 0',
    title: 'Discovery & design',
    owner: 'Pre-Development Lead',
    items: [
      'Mapped the lake reporting problem and three user roles',
      'Wrote user stories, API contract and data model',
      'Sketched the sky, stone-wall and cat art direction',
    ],
    status: 'Shipped',
  },
  {
    name: 'Sprint 1',
    title: 'Backend & security',
    owner: 'Back-End Developer',
    items: [
      'Express app with JWT httpOnly cookies and bcrypt',
      'MongoDB models for users, lakes, reports and events',
      'RBAC guards, CSRF header check, rate limits and Zod validation',
    ],
    status: 'Shipped',
  },
  {
    name: 'Sprint 2',
    title: 'Citizen & official UI',
    owner: 'Front-End Developer',
    items: [
      'Report filing, photo compression and public report trail',
      'Lake directory with live Kere Scores',
      'Official queue, status modal and cleanup creation',
    ],
    status: 'Shipped',
  },
  {
    name: 'Sprint 3',
    title: 'Admin, testing & hardening',
    owner: 'Tester / Deployer',
    items: [
      'Admin analytics, lake assignment and user roles',
      '32 Jest + Supertest API and scoring tests',
      'Accessibility pass, responsive layout and error states',
    ],
    status: 'Shipped',
  },
  {
    name: 'Sprint 4',
    title: 'Deploy & demo',
    owner: 'Scrum Master',
    items: [
      'Vercel deployment with MongoDB Atlas',
      'Project documentation, test report and demo script',
      'Sprint board, worklog and viva preparation',
    ],
    status: 'In progress',
  },
];

const STACK = [
  { name: 'MongoDB', note: 'Atlas + Mongoose models', icon: Database },
  { name: 'Express', note: 'REST API, auth, RBAC', icon: Server },
  { name: 'React', note: 'Vite, React Router, contexts', icon: Code2 },
  { name: 'Node.js', note: 'Runtime + seed scripts', icon: Workflow },
];

export default function About() {
  return (
    <>
      <section className="about-hero">
        <LeafBranch className="about-hero__branch" />
        <div className="container about-hero__grid">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" /> About the project
            </p>
            <h1>
              A CIA3 project with a real city
              <br />
              <span className="hand">in mind.</span>
            </h1>
            <p className="about-hero__lead">
              Namma Kere means “our lake”. It is a citizen-powered lake health platform for
              Bengaluru — built to turn scattered complaints into a public, accountable record
              that officials and neighbours can both use.
            </p>
            <div className="about-hero__actions">
              <a
                href="https://github.com/Karan-Raj-KR/namma-kere"
                target="_blank"
                rel="noreferrer"
                className="btn btn--dark btn--lg"
              >
                <Github size={18} /> View the repository
              </a>
              <Link to="/lakes" className="btn btn--outline btn--lg">
                See it live <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          <div className="about-hero__art">
            <LakeArt seed="bellandur-lake" cat />
            <div className="about-hero__stamp">
              <span className="hand">CIA3 · 2026</span>
              <strong>Bengaluru</strong>
              <small>MERN stack</small>
            </div>
          </div>
        </div>
        <div className="about-hero__wall" aria-hidden="true">
          <StoneWall height={90} />
        </div>
      </section>

      <section className="section">
        <div className="container about-problem">
          <Reveal>
            <SectionHead
              eyebrow="Problem statement"
              title="A lake can be everybody's problem and nobody's responsibility."
              text="Bengaluru's lakes are under pressure from sewage, froth, garbage and encroachment. Citizens see it daily, but a complaint in a group chat has no owner, no deadline and no memory. Officials need a queue they can act on. Neighbours need proof that something happened. The city needs a shared record."
            />
          </Reveal>

          <div className="about-problem__grid">
            <Reveal className="problem-card" delay={60}>
              <span className="problem-card__number hand">01</span>
              <h3>Reports go nowhere</h3>
              <p>
                A photo on a WhatsApp group is not a ticket. Without a lake, a landmark and a
                responsible official, nothing moves.
              </p>
            </Reveal>
            <Reveal className="problem-card" delay={120}>
              <span className="problem-card__number hand">02</span>
              <h3>Officials lack a queue</h3>
              <p>
                Lake after lake, issue after issue — without assignment and severity, every
                complaint looks equally urgent.
              </p>
            </Reveal>
            <Reveal className="problem-card" delay={180}>
              <span className="problem-card__number hand">03</span>
              <h3>Cleanups vanish</h3>
              <p>
                Volunteers show up, pick up waste, and the record disappears. Counting the work
                is how you show it matters.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section about-solution">
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="The response"
              title="One public trail from sighting to cleanup."
              text="Three roles work on the same record. No private inboxes, no deleted history, no mystery closures."
              align="center"
            />
          </Reveal>

          <div className="solution-grid">
            <div className="solution-card">
              <span className="solution-card__icon">
                <MapPin size={22} />
              </span>
              <h3>Map the lake</h3>
              <p>
                Ten real Bengaluru lakes with a location, a ward and an assigned official. The
                Kere Score makes the state of each lake readable at a glance.
              </p>
            </div>
            <div className="solution-card solution-card--dark">
              <span className="solution-card__icon">
                <FileText size={22} />
              </span>
              <h3>Keep the trail</h3>
              <p>
                Every report keeps its full status history. Every change requires a public note.
                Citizens can confirm issues, but not delete them.
              </p>
            </div>
            <div className="solution-card">
              <span className="solution-card__icon">
                <Users size={22} />
              </span>
              <h3>Show up together</h3>
              <p>
                Officials publish cleanups with capacity and a meeting point. RSVPs are live, and
                past events stay on the lake page.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section about-roles">
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="Access control"
              title="Who can do what"
              text="Authorization is enforced by the API, not hidden in the interface. The UI follows the same rules so people are not offered actions they cannot complete."
            />
          </Reveal>

          <div className="roles-grid">
            {ROLES.map((item, index) => (
              <Reveal className={`role-card role-card--${item.color}`} key={item.role} delay={index * 70}>
                <div className="role-card__head">
                  <span className="role-card__badge">{item.role}</span>
                </div>
                <h3>Can</h3>
                <ul className="check-list">
                  {item.can.map((line) => (
                    <li key={line}>
                      <CheckCircle2 size={15} /> {line}
                    </li>
                  ))}
                </ul>
                <h3 className="role-card__cannot-title">Cannot</h3>
                <ul className="cross-list">
                  {item.cannot.map((line) => (
                    <li key={line}>
                      <span aria-hidden="true">×</span> {line}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>

          <div className="security-strip">
            <div>
              <LockKeyhole size={20} />
              <div>
                <strong>httpOnly JWT cookie</strong>
                <span>Tokens are not readable by client JavaScript.</span>
              </div>
            </div>
            <div>
              <KeyRound size={20} />
              <div>
                <strong>bcrypt password hashing</strong>
                <span>12 rounds. Passwords are never returned by the API.</span>
              </div>
            </div>
            <div>
              <ShieldCheck size={20} />
              <div>
                <strong>Layered guards</strong>
                <span>Role checks, Zod validation, rate limits and a CSRF header.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section score-section">
        <div className="container score-grid">
          <div>
            <p className="eyebrow">The Kere Score</p>
            <h2>
              A simple number with
              <br />
              <span className="hand">a long memory.</span>
            </h2>
            <p className="score-section__lead">
              The score starts at 100 for every lake. Active reports subtract points based on
              severity, and older unresolved issues subtract more. Recent resolutions earn a
              small recovery credit, capped at ten points.
            </p>

            <div className="score-formula">
              <div className="score-formula__row">
                <span className="score-formula__tag score-formula__tag--high">High</span>
                <span>20 points × age factor</span>
              </div>
              <div className="score-formula__row">
                <span className="score-formula__tag score-formula__tag--medium">Medium</span>
                <span>11 points × age factor</span>
              </div>
              <div className="score-formula__row">
                <span className="score-formula__tag score-formula__tag--low">Low</span>
                <span>5 points × age factor</span>
              </div>
              <div className="score-formula__row">
                <span className="score-formula__tag score-formula__tag--good">Recent fix</span>
                <span>+2 points each, max +10</span>
              </div>
            </div>

            <p className="score-section__note">
              Age factor rises from 1.0 to 2.0 over 45 days. A rejected report does not count.
              The result is clamped between 0 and 100, then mapped to healthy, watch or critical.
            </p>
          </div>

          <div className="score-demo">
            <div className="score-demo__stage">
              <span className="score-demo__label">Example lake</span>
              <div className="score-demo__rows">
                <div>
                  <span>Base</span>
                  <strong>100</strong>
                </div>
                <div className="score-demo__minus">
                  <span>2 high severity, 10 days old</span>
                  <strong>−49</strong>
                </div>
                <div className="score-demo__minus">
                  <span>1 medium, fresh</span>
                  <strong>−11</strong>
                </div>
                <div className="score-demo__plus">
                  <span>1 recent resolution</span>
                  <strong>+2</strong>
                </div>
                <div className="score-demo__total">
                  <span>Estimated Kere Score</span>
                  <strong>42</strong>
                </div>
              </div>
              <span className="score-demo__status">Watch</span>
            </div>
            <div className="score-demo__cat">
              <Cat pose="peek" eyes />
              <p>Kari keeps the ledger.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section about-tech">
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="Architecture"
              title="A small MERN stack, built properly."
              text="Single-page React client, a stateless Express API, and MongoDB. In production both are served from one Vercel project, with the API as a serverless function."
              action={
                <a
                  href="https://github.com/Karan-Raj-KR/namma-kere/blob/main/docs/PROJECT_DOCUMENTATION.md"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--outline"
                >
                  <BookOpen size={17} /> Read the docs
                </a>
              }
            />
          </Reveal>

          <div className="arch-diagram">
            <div className="arch-box arch-box--client">
              <span className="arch-box__tag">Client</span>
              <strong>React + Vite</strong>
              <small>Pages, auth context, API client, SVG art</small>
            </div>
            <span className="arch-arrow" aria-hidden="true">
              ⇄
            </span>
            <div className="arch-box arch-box--api">
              <span className="arch-box__tag">API</span>
              <strong>Express on Node</strong>
              <small>JWT cookie auth, RBAC, Zod, rate limits</small>
            </div>
            <span className="arch-arrow" aria-hidden="true">
              ⇄
            </span>
            <div className="arch-box arch-box--db">
              <span className="arch-box__tag">Data</span>
              <strong>MongoDB Atlas</strong>
              <small>Users, lakes, reports, events, updates</small>
            </div>
          </div>

          <div className="stack-grid">
            {STACK.map((item) => {
              const Icon = item.icon;
              return (
                <div className="stack-card" key={item.name}>
                  <Icon size={20} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.note}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="facts-row">
            {PROJECT_FACTS.map((fact) => (
              <div key={fact.label}>
                <span>{fact.label}</span>
                <strong>{fact.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-sprints">
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="How we worked"
              title="Five roles, four sprints, one board."
              text="A student team can still work like a small product team. Each sprint ended with something that could be demonstrated, tested or reviewed."
            />
          </Reveal>

          <div className="sprint-list">
            {SPRINTS.map((sprint, index) => (
              <Reveal className="sprint-row" key={sprint.name} delay={index * 50}>
                <div className="sprint-row__left">
                  <span className="sprint-row__name hand">{sprint.name}</span>
                  <span className={`sprint-status ${sprint.status === 'Shipped' ? 'is-shipped' : ''}`}>
                    {sprint.status}
                  </span>
                </div>
                <div className="sprint-row__main">
                  <div className="sprint-row__title">
                    <h3>{sprint.title}</h3>
                    <span>{sprint.owner}</span>
                  </div>
                  <ul>
                    {sprint.items.map((item) => (
                      <li key={item}>
                        <CheckCircle2 size={14} /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-team">
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="The team"
              title="Five roles. One lake."
              text="Names and GitHub handles are placeholders in this repository. Replace them in client/src/data/team.js before submission."
            />
          </Reveal>

          <div className="team-grid">
            {TEAM.map((member, index) => (
              <Reveal className={`team-card team-card--${member.accent}`} key={member.role} delay={index * 55}>
                <span className="team-card__role">{member.role}</span>
                <div className="team-card__avatar">
                  <Cat pose={index % 2 === 0 ? 'sit' : 'peek'} eyes />
                </div>
                <h3>{member.name}</h3>
                <p>{member.focus}</p>
                <div className="team-card__demo">
                  <Sparkles size={14} />
                  <span>{member.demo}</span>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="about-docs">
            <div>
              <h3>Project documents</h3>
              <p>Everything needed for review and viva lives in the repository.</p>
            </div>
            <div className="about-docs__links">
              {[
                ['Project documentation', 'docs/PROJECT_DOCUMENTATION.md'],
                ['Test report', 'docs/TEST_REPORT.md'],
                ['Deployment guide', 'docs/DEPLOYMENT.md'],
                ['Demo script', 'docs/DEMO_SCRIPT.md'],
                ['Viva Q&A', 'docs/VIVA_QA.md'],
                ['Sprint board', 'docs/SPRINT_BOARD.md'],
              ].map(([label, path]) => (
                <a
                  key={path}
                  href={`https://github.com/Karan-Raj-KR/namma-kere/blob/main/${path}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FileText size={15} /> {label} <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section about-cta">
        <div className="container">
          <div className="about-cta__panel">
            <div>
              <span className="hand">the work is public</span>
              <h2>Every lake deserves a record.</h2>
              <p>
                If this project does one thing well, it should make it easier for a neighbour to
                say “I saw this” — and for the city to answer.
              </p>
            </div>
            <div className="about-cta__actions">
              <Link to="/report" className="btn btn--cream btn--lg">
                File a report <ArrowRight size={18} />
              </Link>
              <Link to="/events" className="btn btn--ghost btn--lg about-cta__ghost">
                Join a cleanup
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

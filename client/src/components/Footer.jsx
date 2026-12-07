import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, Heart, Mail } from 'lucide-react';
import { Cat, Logo, StoneWall } from './Illustrations';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-wall">
        <Cat pose="sit" className="footer-cat" eyes />
        <StoneWall className="footer-wall__stones" height={120} />
      </div>
      <div className="footer-body">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>
              A public memory for Bengaluru&apos;s lakes. Report what you see, track what
              happens next, and show up for the water.
            </p>
            <div className="footer-hand">Our lakes. Our job.</div>
          </div>

          <div className="footer-col">
            <h3>Explore</h3>
            <Link to="/lakes">All lakes</Link>
            <Link to="/events">Cleanup drives</Link>
            <Link to="/report">Report an issue</Link>
            <Link to="/about">About the project</Link>
          </div>

          <div className="footer-col">
            <h3>Your account</h3>
            <Link to="/login">Sign in</Link>
            <Link to="/register">Create an account</Link>
            <Link to="/dashboard">Dashboard</Link>
            <a href="mailto:hello@nammakere.in">hello@nammakere.in</a>
          </div>

          <div className="footer-col footer-col--note">
            <h3>Built for a better lake</h3>
            <p>
              Namma Kere is a CIA3 student project built with the MERN stack. It is not an
              official BBMP service. Lake reports and accounts are seeded for demonstration.
            </p>
            <div className="footer-mini-links">
              <a
                href="https://github.com/Karan-Raj-KR/namma-kere"
                target="_blank"
                rel="noreferrer"
              >
                <Github size={15} /> GitHub <ArrowUpRight size={13} />
              </a>
              <a href="mailto:hello@nammakere.in">
                <Mail size={15} /> Contact
              </a>
            </div>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Namma Kere · Bengaluru</span>
          <span className="footer-bottom__hand">
            Made with <Heart size={14} fill="currentColor" /> beside the lake
          </span>
          <span>MERN · CIA3 · 2026</span>
        </div>
      </div>
    </footer>
  );
}

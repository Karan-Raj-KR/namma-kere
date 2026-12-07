import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { Bird, Cloud, LeafBranch } from './Illustrations';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function TitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    const titles = {
      '/': 'Namma Kere · Our lakes. Our job.',
      '/lakes': 'Lakes · Namma Kere',
      '/events': 'Cleanups · Namma Kere',
      '/dashboard': 'Dashboard · Namma Kere',
      '/login': 'Sign in · Namma Kere',
      '/register': 'Join · Namma Kere',
      '/about': 'About · Namma Kere',
      '/report': 'Report an issue · Namma Kere',
    };
    document.title = titles[pathname] || 'Namma Kere';
  }, [pathname]);
  return null;
}

export default function Layout() {
  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollToTop />
      <TitleSync />
      <div className="site-ambient" aria-hidden="true">
        <Cloud className="ambient-cloud ambient-cloud--one" />
        <Cloud className="ambient-cloud ambient-cloud--two" />
        <LeafBranch className="ambient-branch ambient-branch--left" />
        <Bird className="ambient-bird ambient-bird--one" />
        <Bird className="ambient-bird ambient-bird--two" />
      </div>
      <Navbar />
      <main id="main" className="site-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

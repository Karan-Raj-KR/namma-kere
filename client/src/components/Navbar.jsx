import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Menu, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Logo } from './Illustrations';
import { Avatar, RoleBadge } from './ui';

const LINKS = [
  { to: '/lakes', label: 'Lakes' },
  { to: '/events', label: 'Cleanups' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { push } = useToast();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setUserOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const reportHref = user ? '/report' : '/login?next=%2Freport';

  const handleLogout = async () => {
    await logout();
    push('Signed out. See you at the lake.', 'info');
  };

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Logo />

        <nav className={`nav-links ${mobileOpen ? 'is-open' : ''}`} aria-label="Main">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              {link.label}
            </NavLink>
          ))}
          {user && (
            <NavLink
              to="/dashboard"
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Dashboard
            </NavLink>
          )}
          <div className="nav-links__mobile-actions">
            {user ? (
              <>
                <Link to="/dashboard" className="btn btn--outline">
                  <LayoutDashboard size={17} /> Dashboard
                </Link>
                <button type="button" className="btn btn--ghost" onClick={handleLogout}>
                  <LogOut size={17} /> Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn--outline">
                Sign in
              </Link>
            )}
            <Link to={reportHref} className="btn btn--dark">
              <Plus size={17} /> Report an issue
            </Link>
          </div>
        </nav>

        <div className="nav-actions">
          {user ? (
            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className="user-menu__trigger"
                onClick={() => setUserOpen((value) => !value)}
                aria-expanded={userOpen}
                aria-haspopup="menu"
              >
                <Avatar name={user.name} size={34} />
                <span className="user-menu__name">{user.name.split(' ')[0]}</span>
                <ChevronDown size={15} />
              </button>
              {userOpen && (
                <div className="user-menu__panel" role="menu">
                  <div className="user-menu__head">
                    <Avatar name={user.name} size={42} />
                    <div>
                      <strong>{user.name}</strong>
                      <RoleBadge role={user.role} />
                    </div>
                  </div>
                  <Link to="/dashboard" className="user-menu__item" role="menuitem">
                    <LayoutDashboard size={17} /> Dashboard
                  </Link>
                  <Link to="/report" className="user-menu__item" role="menuitem">
                    <Plus size={17} /> Report an issue
                  </Link>
                  <button
                    type="button"
                    className="user-menu__item user-menu__item--danger"
                    onClick={handleLogout}
                    role="menuitem"
                  >
                    <LogOut size={17} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nav-signin">
              Sign in
            </Link>
          )}

          <Link to={reportHref} className="btn btn--dark btn--nav">
            <Plus size={16} />
            Report an issue
          </Link>

          <button
            type="button"
            className="nav-toggle"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}

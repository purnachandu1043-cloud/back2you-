import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  BrowseIcon,
  CloseIcon,
  DashboardIcon,
  FoundIcon,
  LogoutIcon,
  LostIcon,
  MatchesIcon,
  MenuIcon,
  ReportsIcon,
} from './Icons.jsx';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/report-lost', label: 'Report Lost', Icon: LostIcon },
  { to: '/report-found', label: 'Report Found', Icon: FoundIcon },
  { to: '/browse', label: 'Browse Items', Icon: BrowseIcon },
  { to: '/my-reports', label: 'My Reports', Icon: ReportsIcon },
  { to: '/my-matches', label: 'My Matches', Icon: MatchesIcon },
];

export function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.info('Logged out successfully.');
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside className={`app-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Dashboard navigation">
        <div className="sidebar-header">
          <Link to="/" className="brand" onClick={closeSidebar}>
            back2you<span>.</span>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeSidebar}
              className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar" aria-hidden="true">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="user-meta">
              <strong>{user?.name || 'Member'}</strong>
              <small>{user?.email || ''}</small>
            </div>
          </div>

          <button type="button" className="sidebar-logout" onClick={handleLogout}>
            <LogoutIcon />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="topbar-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <MenuIcon />
            </button>
            <div>
              <h1>{title}</h1>
              {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
            </div>
          </div>

          <div className="topbar-actions">
            {actions}
          </div>
        </header>

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}

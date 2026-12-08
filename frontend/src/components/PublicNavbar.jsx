import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { CloseIcon, MenuIcon } from './Icons.jsx';

export function PublicNavbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isLanding = location.pathname === '/';

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    toast.info('You have been logged out.');
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-nav-wrap">
      <nav className="navbar" aria-label="Main navigation">
        <Link to="/" className="brand" onClick={closeMenu}>
          back2you<span>.</span>
        </Link>

        <div className="nav-links">
          {isLanding ? (
            <>
              <a href="#how-it-works">How it works</a>
              <a href="#recent-items">Recent items</a>
              <a href="#faq">FAQs</a>
            </>
          ) : (
            <Link to="/">Home</Link>
          )}
          <Link to="/browse" className={location.pathname === '/browse' ? 'is-active' : ''}>
            Browse Items
          </Link>
        </div>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="nav-btn-ghost">
                {user?.name ? `${user.name.split(' ')[0]}'s Dashboard` : 'Dashboard'}
              </Link>
              <button type="button" className="nav-button" onClick={handleLogout}>
                Logout <span>→</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-btn-ghost">
                Login
              </Link>
              <Link to="/register" className="nav-button">
                Register <span>↗</span>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </nav>

      {menuOpen && (
        <div className="mobile-nav-drawer">
          <Link to="/" onClick={closeMenu}>
            Home
          </Link>
          <Link to="/browse" onClick={closeMenu}>
            Browse Items
          </Link>
          {isLanding && (
            <>
              <a href="#how-it-works" onClick={closeMenu}>
                How it works
              </a>
              <a href="#recent-items" onClick={closeMenu}>
                Recent items
              </a>
              <a href="#faq" onClick={closeMenu}>
                FAQs
              </a>
            </>
          )}
          <div className="mobile-nav-divider" />
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="mobile-nav-cta" onClick={closeMenu}>
                Go to Dashboard
              </Link>
              <button type="button" className="mobile-nav-logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <div className="mobile-nav-auth">
              <Link to="/login" className="btn-secondary" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" className="btn-primary" onClick={closeMenu}>
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

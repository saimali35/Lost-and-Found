import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Package, User, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { APP_NAME } from '../../utils/constants.js';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Browse Items', to: '/browse' },
  { label: 'Report Item', to: '/report' },
  { label: 'Dashboard', to: '/dashboard' },
];

// extra links that only appear in the mobile menu for logged-in users
const MOBILE_ACCOUNT_LINKS = [
  { label: 'My Items', to: '/my-items' },
  { label: 'My Claims', to: '/my-claims' },
  { label: 'Profile', to: '/profile' },
];

const mobileLinkClass = (active) =>
  `w-full text-left px-3 py-3 rounded font-body text-label-lg transition-colors duration-150 ${
    active
      ? 'bg-light-secondary text-light-primary'
      : 'text-light-on-surface hover:bg-light-surface-subtle'
  }`;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isNavItemActive = (to) => {
    if (to === '/') return location.pathname === '/';
    if (to === '/browse') {
      return location.pathname.startsWith('/browse') || location.pathname.startsWith('/items/');
    }
    return location.pathname.startsWith(to);
  };

  const closeMenu = () => setMobileOpen(false);

  const handleLogoutClick = async () => {
    closeMenu();
    await logout();
    navigate('/');
  };

  return (
    <header className="bg-light-surface border-b border-light-outline sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 text-light-primary whitespace-nowrap shrink-0"
        >
          <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Package className="w-[18px] h-[18px]" aria-hidden="true" />
          </span>
          <span className="font-headline text-headline-sm text-light-on-background">{APP_NAME}</span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6 h-full">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={`h-full inline-flex items-center font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 ${
                isNavItemActive(item.to)
                  ? 'text-light-primary border-light-primary'
                  : 'text-light-on-surface-muted border-transparent hover:text-light-on-surface'
              }`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {isAuthenticated && user ? (
            <>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 px-3 py-2 rounded text-light-on-surface hover:bg-light-surface-subtle transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span className="w-6 h-6 rounded-full bg-light-secondary text-light-primary flex items-center justify-center">
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span className="font-body text-label-lg max-w-[140px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded text-light-on-surface-muted hover:text-light-on-surface hover:bg-light-surface-subtle transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="font-body text-label-lg">Log Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`inline-flex items-center justify-center px-4 py-2 rounded transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  location.pathname === '/login'
                    ? 'bg-light-surface-subtle text-light-primary'
                    : 'text-light-on-surface hover:bg-light-surface-subtle'
                }`}
              >
                <span className="font-body text-label-lg">Login</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span className="font-body text-label-lg">Register</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-subtle transition-colors duration-150 cursor-pointer"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-light-surface border-t border-light-outline px-4 py-3">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {[...NAV_ITEMS, ...(isAuthenticated ? MOBILE_ACCOUNT_LINKS : [])].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={mobileLinkClass(isNavItemActive(item.to))}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-3 pt-3 border-t border-light-outline flex flex-col gap-2">
            {isAuthenticated && user ? (
              <>
                <div className="px-3 py-1 text-body-sm text-light-on-surface-muted">
                  Signed in as <strong className="text-light-on-surface">{user.name}</strong>
                </div>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded border border-light-outline-strong text-light-on-surface hover:bg-light-surface-subtle font-body text-label-lg cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Log Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="text-center px-4 py-3 rounded border border-light-outline-strong text-light-on-surface hover:bg-light-surface-subtle font-body text-label-lg"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="text-center px-4 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-body text-label-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;

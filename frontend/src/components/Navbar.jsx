import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../App';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;
  const isLanding = location.pathname === '/';

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logoutUser();
  };

  return (
    <header className="navbar">
      <nav className="navbar__inner">
        {/* Logo */}
        <Link to={user ? '/dashboard' : '/'} className="navbar__logo">
          <div className="navbar__logo-icon">AI</div>
          <span>RoomAI</span>
        </Link>

        {/* Center Nav Links */}
        <ul className={`navbar__links ${mobileOpen ? 'navbar__links--open' : ''}`}>
          {user ? (
            <>
              <li>
                <Link to="/dashboard" className={`navbar__link ${isActive('/dashboard') ? 'navbar__link--active' : ''}`}>
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/upload" className={`navbar__link ${isActive('/upload') ? 'navbar__link--active' : ''}`}>
                  New Redesign
                </Link>
              </li>
            </>
          ) : (
            <>
              <li>
                <a href={isLanding ? '#styles' : '/#styles'} className="navbar__link">Styles</a>
              </li>
              <li>
                <a href={isLanding ? '#how-it-works' : '/#how-it-works'} className="navbar__link">How It Works</a>
              </li>
              <li>
                <a href={isLanding ? '#team' : '/#team'} className="navbar__link">Team</a>
              </li>
              <li>
                <a href={isLanding ? '#contact' : '/#contact'} className="navbar__link">Contact</a>
              </li>
            </>
          )}
        </ul>

        {/* Actions */}
        <div className="navbar__actions">
          {/* Mobile Toggle */}
          <button className="navbar__mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {user ? (
            <div className="navbar__profile">
              <button className="navbar__profile-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
                <div className="navbar__avatar">{user.username[0].toUpperCase()}</div>
                <span>{user.username}</span>
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {dropdownOpen && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 150 }} onClick={() => setDropdownOpen(false)} />
                  <div className="navbar__dropdown">
                    <Link to="/dashboard" className="navbar__dropdown-item" onClick={() => setDropdownOpen(false)}>Dashboard</Link>
                    <Link to="/upload" className="navbar__dropdown-item" onClick={() => setDropdownOpen(false)}>New Redesign</Link>
                    <button className="navbar__dropdown-item" onClick={handleLogout}>Sign Out</button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn--outline" style={{ fontSize: '0.8125rem' }}>Sign In</Link>
              <Link to="/register" className="btn btn--primary" style={{ fontSize: '0.8125rem' }}>Get Started</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

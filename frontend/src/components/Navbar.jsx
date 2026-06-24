import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <span className="nav-brand-icon">📋</span>
        CollabPM
      </Link>

      {user && (
        <div className="nav-right">
          <div className="nav-avatar" title={user.name}>{initials}</div>
          <div className="nav-user-info">
            <span className="nav-name">{user.name}</span>
            <span className="nav-role">{user.email}</span>
          </div>
          <ThemeToggle />
          <div className="nav-divider" />
          <NotificationDropdown />
          <button onClick={handleLogout} className="btn btn-outline btn-sm">
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
}

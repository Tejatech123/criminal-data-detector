import React from 'react';

function Navbar({ user, onLogout }) {
  const initials = user.email.charAt(0).toUpperCase();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="navbar-logo">🔍</div>
        <span className="navbar-title">
          CRIMINAL <span>DATA</span> DETECTOR
        </span>
      </div>

      <div className="navbar-right">
        <div className="navbar-user">
          <div className="navbar-avatar">{initials}</div>
          <span className="navbar-email">{user.email}</span>
          <span className={`navbar-badge ${user.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
            {user.role}
          </span>
        </div>
        <button className="btn-logout" onClick={onLogout}>
          Sign Out
        </button>
      </div>
    </nav>
  );
}

export default Navbar;

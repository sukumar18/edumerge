import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store';

const NAV = {
  admin: [
    { section: 'Overview', items: [{ icon: '📊', label: 'Dashboard', path: '/dashboard' }] },
    { section: 'Setup', items: [
      { icon: '🏛️', label: 'Master Setup', path: '/master' },
      { icon: '💺', label: 'Seat Matrix', path: '/seat-matrix' }
    ]},
    { section: 'Operations', items: [
      { icon: '📋', label: 'Applicants', path: '/applicants' },
      { icon: '🎓', label: 'Admissions', path: '/admissions' }
    ]}
  ],
  officer: [
    { section: 'Overview', items: [{ icon: '📊', label: 'Dashboard', path: '/dashboard' }] },
    { section: 'Operations', items: [
      { icon: '📋', label: 'Applicants', path: '/applicants' },
      { icon: '🎓', label: 'Admissions', path: '/admissions' }
    ]}
  ],
  management: [
    { section: 'Overview', items: [{ icon: '📊', label: 'Dashboard', path: '/dashboard' }] }
  ]
};

export default function Layout({ children }) {
  const { user } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const navGroups = NAV[user?.role] || [];
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>🎓 EduMerge</h1>
          <div><span>Admission Management</span></div>
          <span className={`sidebar-role-badge ${user?.role}`}>{user?.role}</span>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map(group => (
            <div key={group.section}>
              <div className="nav-section-label">{group.section}</div>
              {group.items.map(item => (
                <button key={item.path}
                  className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                  onClick={() => navigate(item.path)}>
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{initials}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-email">{user?.email}</div>
            </div>
          </div>
          <button className="btn btn-outline btn-sm" style={{ width: '100%' }}
            onClick={() => { dispatch(logout()); navigate('/login'); }}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}

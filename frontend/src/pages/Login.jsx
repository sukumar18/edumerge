import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login } from '../store';

const DEMO_CREDS = [
  { role: 'Admin', email: 'admin@edumerge.com', password: 'admin123' },
  { role: 'Officer', email: 'officer@edumerge.com', password: 'officer123' },
  { role: 'Management', email: 'mgmt@edumerge.com', password: 'mgmt123' }
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector(s => s.auth);

  useEffect(() => { if (user) navigate('/dashboard'); }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(login(form));
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <h1>🎓 EduMerge</h1>
          <p>Admission Management & CRM</p>
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group mb-16">
            <label>Email</label>
            <input
              className="form-control"
              type="email"
              placeholder="Enter email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div className="form-group mb-16">
            <label>Password</label>
            <input
              className="form-control"
              type="password"
              placeholder="Enter password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }} type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="section-divider" style={{ margin: '24px 0 16px' }} />

        <p className="text-sm text-muted mb-8">Quick access — Demo Credentials:</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {DEMO_CREDS.map(c => (
            <button key={c.role} className="btn btn-outline btn-sm"
              onClick={() => setForm({ email: c.email, password: c.password })}
              style={{ justifyContent: 'flex-start', gap: '10px' }}>
              <span className={`badge badge-${c.role === 'Admin' ? 'blue' : c.role === 'Officer' ? 'green' : 'orange'}`}>{c.role}</span>
              <span className="text-muted">{c.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

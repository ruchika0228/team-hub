import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register as registerService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

export default function Register() {
  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login }   = useAuth();
  const navigate    = useNavigate();

  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async e => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true); setError('');
    try {
      const res = await registerService(form);
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <ThemeToggle className="auth-theme-toggle" />
      <div className="auth-card">
        <div className="auth-logo"><span className="auth-logo-mark">📋</span> CollabPM</div>
        <h2>Create your account</h2>
        <p className="auth-sub">Start collaborating with your team today</p>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              className="form-control"
              type="text" name="name"
              value={form.name} onChange={onChange}
              required placeholder="Jane Smith"
              autoComplete="name"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input
              className="form-control"
              type="email" name="email"
              value={form.email} onChange={onChange}
              required placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-control"
              type="password" name="password"
              value={form.password} onChange={onChange}
              required placeholder="Minimum 6 characters"
              autoComplete="new-password"
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            style={{marginTop:4}}
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

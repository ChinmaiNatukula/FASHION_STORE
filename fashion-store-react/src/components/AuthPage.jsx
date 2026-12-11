import React, { useState } from 'react';
import { Sparkles, ShieldCheck, User, Mail, Lock, UserPlus, LogIn, ArrowRight } from 'lucide-react';

export default function AuthPage({ registeredUsers, onRegisterUser, onLoginSuccess }) {
  const [role, setRole] = useState('user'); // 'user' | 'admin'
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const switchRole = (newRole) => {
    setRole(newRole);
    setMode('login');
    setError('');
    setInfo('');
  };

  const fillDemoCredentials = () => {
    setError('');
    if (role === 'admin') {
      setEmail('admin@fashionstore.com');
      setPassword('admin123');
      setInfo('Demo Admin credentials filled. Click Sign In.');
    } else {
      setEmail('priya@fashionstore.com');
      setPassword('user123');
      setInfo('Demo Customer credentials filled. Click Sign In.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (role === 'admin') {
      if (email.trim().toLowerCase() === 'admin@fashionstore.com' && password === 'admin123') {
        onLoginSuccess({
          role: 'admin',
          name: 'Store Admin',
          email: 'admin@fashionstore.com'
        });
      } else {
        setError('Invalid Admin credentials. Use admin@fashionstore.com / admin123.');
      }
      return;
    }

    if (mode === 'register') {
      if (!name.trim() || !email.trim() || password.length < 4) {
        setError('Please enter your full name, valid email, and a password (min 4 characters).');
        return;
      }
      const exists = registeredUsers.some(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (exists) {
        setError('An account with this email already exists. Please sign in.');
        return;
      }
      onRegisterUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password
      });
      setMode('login');
      setInfo('Account created successfully! Please log in with your new credentials.');
      setPassword('');
      return;
    }

    const matchedUser = registeredUsers.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!matchedUser) {
      setError('Account not found or wrong password. New customers must click "Create Account" first.');
      return;
    }

    const { password: _pw, ...profileFields } = matchedUser;
    onLoginSuccess({
      ...profileFields,
      role: 'user',
      name: matchedUser.name,
      email: matchedUser.email
    });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-orb orb-1" />
      <div className="auth-orb orb-2" />
      <div className="auth-orb orb-3" />

      <div className="auth-card animate-pop">
        <div className="auth-visual">
          <img
            src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80"
            alt="Fashion Store Couture"
            className="auth-visual-img"
          />
          <div className="auth-visual-overlay">
            <span className="brand-pill">
              <Sparkles size={14} /> FASHION STORE
            </span>
            <h1>Curated Elegance for Every Woman</h1>
            <p>
              Explore handwoven Sarees, festive Lehengas, Chikankari Kurtis, Half Sarees & modern chic styles.
            </p>
            <div className="auth-stats-row">
              <div>
                <strong>10K+</strong>
                <span>Styles</span>
              </div>
              <div>
                <strong>4.9★</strong>
                <span>Rated</span>
              </div>
              <div>
                <strong>2-Day</strong>
                <span>Express</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-header">
            <h2>
              {role === 'admin'
                ? 'Store Command Center'
                : mode === 'login'
                ? 'Welcome Back, Gorgeous'
                : 'Create Your Account'}
            </h2>
            <p>
              {role === 'admin'
                ? 'Manage inventory, track orders & analyze store sales.'
                : mode === 'login'
                ? 'Sign in to access your wardrobe, cart & live order tracking.'
                : 'Register first to unlock personalized shopping & rewards.'}
            </p>
          </div>

          {error && <div className="auth-alert error">{error}</div>}
          {info && <div className="auth-alert success">{info}</div>}

          <form onSubmit={handleSubmit} className="auth-form animate-fade">
            {role === 'user' && mode === 'register' && (
              <div className="input-group animate-fade">
                <label>Full Name</label>
                <div className="input-box">
                  <User size={17} />
                  <input
                    type="text"
                    placeholder="e.g., Divya Reddy"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="input-group">
              <label>Email Address</label>
              <div className="input-box">
                <Mail size={17} />
                <input
                  type="email"
                  placeholder={role === 'admin' ? 'admin@fashionstore.com' : 'you@example.com'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="input-box">
                <Lock size={17} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary-gradient full-width">
              {role === 'admin' ? (
                <>
                  <ShieldCheck size={18} /> Access Admin Dashboard <ArrowRight size={16} />
                </>
              ) : mode === 'login' ? (
                <>
                  <LogIn size={18} /> Sign In to Store <ArrowRight size={16} />
                </>
              ) : (
                <>
                  <UserPlus size={18} /> Create Account <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="auth-footer-actions">
            {role === 'user' && (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setError('');
                  setInfo('');
                }}
              >
                {mode === 'login'
                  ? "Don't have an account? Create Account"
                  : 'Already have an account? Sign In'}
              </button>
            )}

            <button type="button" className="demo-fill-btn" onClick={fillDemoCredentials}>
              Quick Fill Demo {role === 'admin' ? 'Admin' : 'User'}
            </button>
          </div>

          <div className="auth-switch-bottom">
            {role === 'user' ? (
              <button type="button" className="switch-role-btn" onClick={() => switchRole('admin')}>
                <ShieldCheck size={16} /> Login as Admin
              </button>
            ) : (
              <button type="button" className="switch-role-btn" onClick={() => switchRole('user')}>
                <User size={16} /> Login as User
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

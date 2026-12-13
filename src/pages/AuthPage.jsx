import React, { useState } from 'react';
import { useCastly } from '../context/CastlyContext';

export default function AuthPage() {
  const {
    lang,
    t,
    authMode,
    setAuthMode,
    userName,
    setUserName,
    userEmail,
    setUserEmail,
    setSignedIn,
    setOnbStep,
    selectedPlan,
    go,
    toast,
  } = useCastly();

  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isSignup = authMode === 'signup';
  const authTitle = isSignup
    ? lang === 'ar'
      ? `أنشئ حساب ${selectedPlan}`
      : `Create your ${selectedPlan} account`
    : lang === 'ar'
      ? 'مرحباً بعودتك'
      : 'Welcome back';

  const handleSubmit = (e) => {
    e.preventDefault();
    const emailClean = userEmail.trim();
    if (!emailClean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    const derivedName = userName.trim() || emailClean.split('@')[0];
    setUserName(derivedName);
    setUserEmail(emailClean);
    setSignedIn(true);
    if (isSignup) {
      setOnbStep(0);
      go('onboarding');
      toast(`Account ready (${selectedPlan} plan)`);
    } else {
      go('home');
      toast(`Welcome back, ${derivedName}`);
    }
  };

  return (
    <div className="pa-screen pa-container" style={{ maxWidth: 1000, paddingTop: 48, paddingBottom: 64 }}>
      <div className="pa-grid-2" style={{ gap: 0, border: '2px solid var(--color-text)' }}>
        <div style={{ background: 'var(--color-text)', color: 'var(--color-bg)', padding: 44 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
            <span style={{ display: 'inline-grid', placeItems: 'center', width: 26, height: 26, background: 'var(--color-accent)', color: 'var(--color-bg)', fontSize: 15 }}>
              C
            </span>
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, letterSpacing: '0.02em' }}>CASTLY</span>
          </div>
          <h2 style={{ color: 'var(--color-bg)', fontSize: 32, margin: '0 0 14px' }}>The Intelligence Layer for Podcasts.</h2>
          <p style={{ opacity: 0.78, fontSize: 15, maxWidth: 340 }}>
            Save what matters, follow people across shows, build learning paths, and let Castly find the episodes worth your time.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, opacity: 0.85 }}>
              <span style={{ color: 'var(--color-accent-400)' }}>✦</span> Personalized discovery feed
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, opacity: 0.85 }}>
              <span style={{ color: 'var(--color-accent-400)' }}>✦</span> Collections &amp; learning paths
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, opacity: 0.85 }}>
              <span style={{ color: 'var(--color-accent-400)' }}>✦</span> AI chat with any episode
            </div>
          </div>
        </div>

        <form style={{ padding: 44 }} onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-divider)', marginBottom: 24 }}>
            <button
              type="button"
              className="pa-btn-reset"
              style={{
                flex: 1,
                textAlign: 'center',
                padding: 10,
                fontFamily: 'var(--font-heading)',
                fontWeight: 800,
                fontSize: 13,
                background: !isSignup ? 'var(--color-text)' : 'transparent',
                color: !isSignup ? 'var(--color-bg)' : 'var(--color-text)',
              }}
              onClick={() => {
                setAuthMode('signin');
                setError('');
              }}
            >
              {t('nav.signIn')}
            </button>
            <button
              type="button"
              className="pa-btn-reset"
              style={{
                flex: 1,
                textAlign: 'center',
                padding: 10,
                fontFamily: 'var(--font-heading)',
                fontWeight: 800,
                fontSize: 13,
                background: isSignup ? 'var(--color-text)' : 'transparent',
                color: isSignup ? 'var(--color-bg)' : 'var(--color-text)',
              }}
              onClick={() => {
                setAuthMode('signup');
                setError('');
              }}
            >
              {lang === 'ar' ? 'إنشاء حساب' : 'Sign up'}
            </button>
          </div>

          <h3 style={{ margin: '0 0 20px' }}>{authTitle}</h3>

          {isSignup && (
            <div style={{ marginBottom: 14 }}>
              <label htmlFor="auth-name" className="card-kicker" style={{ display: 'block', marginBottom: 6 }}>
                {lang === 'ar' ? 'الاسم' : 'Name'}
              </label>
              <input
                id="auth-name"
                className="input"
                placeholder="Alex Rivera"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label htmlFor="auth-email" className="card-kicker" style={{ display: 'block', marginBottom: 6 }}>
              {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
            </label>
            <input
              id="auth-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 18 }}>
            <label htmlFor="auth-pass" className="card-kicker" style={{ display: 'block', marginBottom: 6 }}>
              {lang === 'ar' ? 'كلمة المرور' : 'Password'}
            </label>
            <input
              id="auth-pass"
              className="input"
              type="password"
              placeholder={lang === 'ar' ? '6 أحرف على الأقل' : 'Minimum 6 characters'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div role="alert" style={{ color: 'var(--color-accent-700)', fontSize: 13, marginBottom: 14, fontWeight: 600 }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block">
            {isSignup ? (lang === 'ar' ? 'إنشاء الحساب ←' : 'Create account →') : lang === 'ar' ? 'تسجيل الدخول ←' : 'Sign in →'}
          </button>
          <p className="text-muted" style={{ fontSize: 12, marginTop: 16 }}>
            Saved locally in your browser session.
          </p>
        </form>
      </div>
    </div>
  );
}

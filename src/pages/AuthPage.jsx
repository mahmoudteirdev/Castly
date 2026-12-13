import React, { useState } from 'react';
import { useCastly } from '../context/CastlyContext';
import { supabase } from '../utils/supabase';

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
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const isSignup = authMode === 'signup';
  const authTitle = isSignup
    ? lang === 'ar'
      ? `أنشئ حساب ${selectedPlan}`
      : `Create your ${selectedPlan} account`
    : lang === 'ar'
      ? 'مرحباً بعودتك'
      : 'Welcome back';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailClean = userEmail.trim();
    if (!emailClean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      setError(lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError(lang === 'ar' ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' : 'Password must be at least 6 characters.');
      return;
    }
    setError('');
    setNotice('');
    const derivedName = userName.trim() || emailClean.split('@')[0];

    if (supabase) {
      setBusy(true);
      try {
        if (isSignup) {
          const { data, error: authErr } = await supabase.auth.signUp({
            email: emailClean,
            password,
            options: { data: { full_name: derivedName } },
          });
          if (authErr) {
            setError(authErr.message);
            return;
          }
          if (!data?.session) {
            setNotice(
              lang === 'ar'
                ? 'تم إرسال رسالة تأكيد إلى بريدك الإلكتروني. فعّل الحساب ثم سجّل الدخول.'
                : 'Confirmation link sent to your email. Verify your inbox, then sign in.'
            );
            return;
          }
          setUserName(derivedName);
          setUserEmail(emailClean);
          setSignedIn(true);
          setOnbStep(0);
          go('onboarding');
          toast(lang === 'ar' ? 'تم إنشاء حسابك بنجاح' : `Account ready (${selectedPlan} plan)`);
        } else {
          const { data, error: authErr } = await supabase.auth.signInWithPassword({
            email: emailClean,
            password,
          });
          if (authErr) {
            setError(authErr.message);
            return;
          }
          const finalName = data?.user?.user_metadata?.full_name || derivedName;
          setUserName(finalName);
          setUserEmail(emailClean);
          setSignedIn(true);
          go('home');
          toast(lang === 'ar' ? `أهلاً بعودتك، ${finalName}` : `Welcome back, ${finalName}`);
        }
      } finally {
        setBusy(false);
      }
      return;
    }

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

          {notice && (
            <div role="status" style={{ color: 'var(--color-text)', background: 'var(--color-accent-100)', padding: '10px 12px', fontSize: 13, marginBottom: 14, fontWeight: 600 }}>
              {notice}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? (lang === 'ar' ? 'جاري الاتصال…' : 'Connecting…') : isSignup ? (lang === 'ar' ? 'إنشاء الحساب ←' : 'Create account →') : lang === 'ar' ? 'تسجيل الدخول ←' : 'Sign in →'}
          </button>
          <p className="text-muted" style={{ fontSize: 12, marginTop: 16 }}>
            {supabase
              ? lang === 'ar'
                ? 'حسابك ومكتبتك متزامنان سحابياً عبر Supabase.'
                : 'Synced securely to your cloud account.'
              : lang === 'ar'
                ? 'محفوظ محلياً في جلسة المتصفح.'
                : 'Saved locally in your browser session.'}
          </p>
        </form>
      </div>
    </div>
  );
}

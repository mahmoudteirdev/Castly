import React, { useState } from 'react';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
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
  const tr = createPhrase(lang);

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
      toast('Account ready ({plan} plan)', { plan: selectedPlan });
    } else {
      go('home');
      toast('Welcome back, {name}', { name: derivedName });
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    if (!supabase) {
      setError(
        lang === 'ar'
          ? 'تسجيل الدخول عبر Google يتطلب تفعيل اتصال Supabase.'
          : 'Google sign-in requires an active Supabase connection.'
      );
      return;
    }
    setBusy(true);
    try {
      const { error: authErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (authErr) {
        setError(authErr.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pa-screen pa-container" style={{ maxWidth: 1000, paddingTop: 48, paddingBottom: 64 }}>
      <div className="pa-grid-2" style={{ gap: 0, border: '2px solid var(--color-text)' }}>
        <div style={{ background: 'var(--color-text)', color: 'var(--color-bg)', padding: 44 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
            <span style={{ display: 'inline-grid', placeItems: 'center', width: 26, height: 26, background: 'var(--color-accent)', color: 'var(--color-bg)', fontSize: 'var(--text-base)', fontWeight: 700 }}>
              C
            </span>
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>CASTLY</span>
          </div>
          <h2 style={{ color: 'var(--color-bg)', fontSize: 'var(--text-xl)', margin: '0 0 14px' }}>{tr('The Intelligence Layer for Podcasts.')}</h2>
          <p style={{ opacity: 0.78, fontSize: 'var(--text-base)', maxWidth: 340 }}>
            {tr('Save what matters, follow people across shows, build learning paths, and let Castly find the episodes worth your time.')}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 'var(--text-base)', opacity: 0.85 }}>
              {tr('Personalized discovery feed')}
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 'var(--text-base)', opacity: 0.85 }}>
              {tr('Collections & learning paths')}
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 'var(--text-base)', opacity: 0.85 }}>
              {tr('AI chat with any episode')}
            </div>
          </div>
        </div>

        <form style={{ padding: 44 }} onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: 0, border: '1px solid var(--color-divider)', marginBottom: 24 }}>
            <button
              type="button"
              className="pa-btn-reset"
              style={{
                flex: 1,
                textAlign: 'center',
                padding: 10,
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontSize: 'var(--text-sm)',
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
                fontWeight: 700,
                fontSize: 'var(--text-sm)',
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

          <button
            type="button"
            className="btn btn-secondary btn-block"
            disabled={busy}
            onClick={handleGoogleSignIn}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 18 }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
            </svg>
            <span>{lang === 'ar' ? 'المتابعة باستخدام Google' : 'Continue with Google'}</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--color-divider)' }} />
            <span className="text-muted" style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
              {lang === 'ar' ? 'أو بالبريد الإلكتروني' : 'or with email'}
            </span>
            <div style={{ flex: 1, height: 1, background: 'var(--color-divider)' }} />
          </div>

          {isSignup && (
            <div style={{ marginBottom: 14 }}>
              <label htmlFor="auth-name" className="card-kicker" style={{ display: 'block', marginBottom: 6 }}>
                {lang === 'ar' ? 'الاسم' : 'Name'}
              </label>
              <input
                id="auth-name"
                className="input"
                placeholder={tr('Alex Rivera')}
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
            <div role="alert" style={{ color: 'var(--color-accent-700)', fontSize: 'var(--text-sm)', marginBottom: 14, fontWeight: 600 }}>
              {error}
            </div>
          )}

          {notice && (
            <div role="status" style={{ color: 'var(--color-text)', background: 'var(--color-accent-100)', padding: '10px 12px', fontSize: 'var(--text-sm)', marginBottom: 14, fontWeight: 600 }}>
              {notice}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? (lang === 'ar' ? 'جاري الاتصال…' : 'Connecting…') : isSignup ? (lang === 'ar' ? 'إنشاء الحساب ←' : 'Create account →') : lang === 'ar' ? 'تسجيل الدخول ←' : 'Sign in →'}
          </button>
          <p className="text-muted" style={{ fontSize: 'var(--text-sm)', marginTop: 16 }}>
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

import React from 'react';
import { Globe, List, MagnifyingGlass, X } from './icons';
import ActiveLine from './ActiveLine';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';

const NAV_ITEMS = [
  { id: 'home', key: 'nav.discover' },
  { id: 'map', key: 'nav.atlas' },
  { id: 'topics', key: 'nav.topics' },
  { id: 'learning', key: 'nav.learn' },
  { id: 'daily', key: 'nav.daily' },
  { id: 'features', key: 'nav.intelligence' },
  { id: 'creator', key: 'nav.creator' },
  { id: 'pricing', key: 'nav.pricing' },
];

export default function Navbar() {
  const {
    lang,
    toggleLang,
    t,
    screen,
    go,
    query,
    setQuery,
    runSearch,
    saved,
    signedIn,
    userName,
    userEmail,
    setAuthMode,
    mobileMenuOpen,
    setMobileMenuOpen,
  } = useCastly();
  const tr = createPhrase(lang);

  const savedCount = Object.keys(saved).length;
  const displayName = userName.trim() || (userEmail ? userEmail.split('@')[0] : 'AR');
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'AR';

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 20, background: 'var(--color-bg)' }}>
      <nav className="nav" aria-label={tr('Main navigation')}>
        <button
          type="button"
          className="nav-brand pa-btn-reset"
          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
          onClick={() => go('home')}
        >
          <span
            style={{
              display: 'inline-grid',
              placeItems: 'center',
              width: 26,
              height: 26,
              background: 'var(--color-accent)',
              color: 'var(--color-bg)',
              fontSize: 'var(--text-base)',
              fontWeight: 700,
            }}
          >
            C
          </span>
          <span>CASTLY</span>
        </button>

        <div className="pa-nav-links">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="pa-navlink"
              data-on={String(screen === item.id)}
              aria-current={screen === item.id ? 'page' : undefined}
              onClick={() => go(item.id)}
            >
              {t(item.key)}
            </button>
          ))}
          <ActiveLine active={screen} />
        </div>

        <div className="pa-nav-search">
          <input
            className="input"
            aria-label={t('nav.searchAria')}
            placeholder={t('nav.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runSearch();
            }}
          />
          <MagnifyingGlass
            size={16}
            aria-hidden="true"
            style={{
              position: 'absolute',
              insetInlineStart: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-neutral-500)',
              pointerEvents: 'none',
            }}
          />
        </div>

        <button
          type="button"
          className="btn btn-secondary pa-nav-wide"
          style={{ gap: 5, padding: '6px 10px', fontSize: 'var(--text-sm)' }}
          aria-label={t('langSwitchAria')}
          data-testid="lang-toggle"
          onClick={toggleLang}
        >
          <Globe size={16} aria-hidden="true" />
          <span>{t('langSwitch')}</span>
        </button>

        <button type="button" className="btn btn-secondary pa-nav-wide" onClick={() => go('library')}>
          <span>{t('nav.library')}</span>
          <span style={{ color: 'var(--color-muted)' }}>{savedCount}</span>
        </button>

        {!signedIn ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setAuthMode('signin');
              go('auth');
            }}
          >
            {t('nav.signIn')}
          </button>
        ) : (
          <button
            type="button"
            aria-label={t('nav.openProfile')}
            className="pa-btn-reset"
            style={{
              width: 34,
              height: 34,
              flex: 'none',
              display: 'grid',
              placeItems: 'center',
              background: 'var(--color-accent)',
              color: 'var(--color-bg)',
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              fontSize: 'var(--text-sm)',
            }}
            onClick={() => go('profile')}
          >
            {initials}
          </button>
        )}

        <button
          type="button"
          className="btn btn-secondary btn-icon pa-mobile-toggle"
          aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          {mobileMenuOpen ? <X size={20} /> : <List size={20} />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div className="pa-mobile-menu">
          <div style={{ position: 'relative' }}>
            <input
              className="input"
              aria-label={t('nav.searchAria')}
              style={{ paddingInlineStart: 32 }}
              placeholder={t('nav.searchPlaceholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runSearch();
              }}
            />
            <MagnifyingGlass
              size={16}
              aria-hidden="true"
              style={{
                position: 'absolute',
                insetInlineStart: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-neutral-500)',
              }}
            />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="pa-navlink"
                data-on={String(screen === item.id)}
                onClick={() => go(item.id)}
              >
                {t(item.key)}
              </button>
            ))}
            <button type="button" className="pa-navlink" data-on={String(screen === 'library')} onClick={() => go('library')}>
              {t('nav.library')}
            </button>
            <button type="button" className="btn btn-secondary" style={{ fontSize: 'var(--text-sm)', padding: '4px 10px' }} onClick={toggleLang}>
              {lang === 'ar' ? 'English (EN)' : 'العربية'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

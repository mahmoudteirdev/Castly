import React from 'react';
import { Menu, Search, X } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';

const NAV_ITEMS = [
  { id: 'home', label: 'Discover' },
  { id: 'map', label: 'Atlas' },
  { id: 'topics', label: 'Topics' },
  { id: 'learning', label: 'Learn' },
  { id: 'daily', label: 'Daily' },
  { id: 'features', label: 'Intelligence' },
  { id: 'creator', label: 'Creator' },
  { id: 'pricing', label: 'Pricing' },
];

export default function Navbar() {
  const {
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
      <nav className="nav" aria-label="Main navigation">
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
              fontSize: 15,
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
              {item.label}
            </button>
          ))}
        </div>

        <div className="pa-nav-search">
          <input
            className="input"
            aria-label="Search podcasts"
            placeholder="Describe what you want to hear…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runSearch();
            }}
          />
          <Search
            size={14}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-neutral-500)',
              pointerEvents: 'none',
            }}
          />
        </div>

        <button type="button" className="btn btn-secondary" style={{ gap: 6 }} onClick={() => go('library')}>
          <span>Library</span>
          <span
            style={{
              display: 'inline-grid',
              placeItems: 'center',
              minWidth: 20,
              height: 20,
              padding: '0 5px',
              background: 'var(--color-accent)',
              color: 'var(--color-bg)',
              fontSize: 11,
            }}
          >
            {savedCount}
          </span>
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
            Sign in
          </button>
        ) : (
          <button
            type="button"
            aria-label="Open profile"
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
              fontWeight: 800,
              fontSize: 13,
            }}
            onClick={() => go('profile')}
          >
            {initials}
          </button>
        )}

        <button
          type="button"
          className="btn btn-secondary btn-icon pa-mobile-toggle"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div className="pa-mobile-menu">
          <div style={{ position: 'relative' }}>
            <input
              className="input"
              aria-label="Mobile search podcasts"
              style={{ paddingLeft: 32 }}
              placeholder="Describe what you want to hear…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runSearch();
              }}
            />
            <Search
              size={14}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-neutral-500)',
              }}
            />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="pa-navlink"
                data-on={String(screen === item.id)}
                onClick={() => go(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

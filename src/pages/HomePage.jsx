import React, { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, TrendingUp } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { ATLAS_TILE_KEYS, COUNTRY_STATS } from '../data/atlas';
import { HOME_TOPICS, topicNorm } from '../data/topics';
import { fetchCountryTopCharts } from '../utils/podcastApi';

const EXAMPLE_CHIPS = [
  'I want to learn AI from beginner to advanced',
  'Best podcasts for learning German',
  'Business podcasts under 30 minutes',
  'Something inspiring for my commute',
];

export default function HomePage() {
  const {
    pods,
    podById,
    decoPod,
    signedIn,
    userName,
    userEmail,
    interests,
    query,
    setQuery,
    runSearch,
    openPod,
    go,
    setCountry,
  } = useCastly();

  const interestList = Object.keys(interests);
  const recPods = (
    interestList.length
      ? pods.filter((p) => p.topics.some((t) => interestList.includes(t)) || interestList.includes(p.category))
      : pods.filter((p) => ['signal', 'operator', 'mindgap', 'aisimply'].includes(p.id))
  )
    .slice(0, 4)
    .map(decoPod);

  const greetName = userName.trim().split(' ')[0] || (userEmail ? userEmail.split('@')[0] : 'listener');
  const recReason = interestList.length
    ? `Because you follow ${interestList.slice(0, 2).join(' & ')}`
    : 'Popular with new listeners';

  const [liveTrending, setLiveTrending] = useState([]);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchCountryTopCharts('US', 'technology startups science', { limit: 3, signal: ctrl.signal })
      .then((list) => {
        if (list.length) setLiveTrending(list.slice(0, 3));
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  const curatedTrending = ['signal', 'operator', 'coldcases'].map((id) => decoPod(podById[id])).filter(Boolean);
  const trending = liveTrending.length ? liveTrending.map(decoPod) : curatedTrending;
  const hiddenGems = pods
    .filter((p) => p.gem)
    .slice()
    .sort((a, b) => b.gem - a.gem)
    .slice(0, 3)
    .map(decoPod);

  const atlasTiles = ATLAS_TILE_KEYS.map((k) => ({
    key: k,
    label: COUNTRY_STATS[k].label,
    count: COUNTRY_STATS[k].count.toLocaleString(),
  }));

  const topicsGrid = HOME_TOPICS.map((name) => {
    const norm = topicNorm(name);
    const count = pods.filter(
      (p) => p.topics.includes(norm) || p.category === norm || p.topics.includes(name) || p.category === name || (norm === 'Language' && p.category.includes('Learning'))
    ).length;
    return { name, count };
  });

  return (
    <div className="pa-screen">
      {signedIn && (
        <>
          <section className="pa-container" style={{ paddingTop: 36, paddingBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: '0 0 2px' }}>Good to see you, {greetName}.</h2>
                <div className="text-muted" style={{ fontSize: 14 }}>
                  {recReason}
                </div>
              </div>
              <button type="button" className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => go('library')}>
                Your library →
              </button>
            </div>

            <div className="pa-grid-4">
              {recPods.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="card elev-sm pa-btn-reset"
                  style={{ borderTop: '3px solid var(--color-accent)', textAlign: 'left' }}
                  onClick={() => openPod(item.id)}
                >
                  <div style={{ width: 48, height: 48, display: 'grid', placeItems: 'center', background: item.coverBg }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16, color: item.coverFg }}>{item.mono}</span>
                  </div>
                  <div className="card-kicker">{item.category}</div>
                  <div className="card-title" style={{ fontSize: 16 }}>
                    {item.name}
                  </div>
                  <div className="card-meta">
                    {item.countryLabel} · {item.durLabel}
                  </div>
                </button>
              ))}
            </div>
          </section>
          <hr className="hr pa-container" style={{ marginTop: 24, marginBottom: 0 }} />
        </>
      )}

      <section className="pa-container" style={{ paddingTop: 64, paddingBottom: 40 }}>
        <div style={{ maxWidth: 820 }}>
          <div className="tag tag-outline" style={{ marginBottom: 20 }}>
            The intelligence layer for podcasts
          </div>
          <h1 className="pa-hero-title" style={{ fontSize: 60, lineHeight: 1.02, letterSpacing: '-0.02em', margin: '0 0 18px' }}>
            What do you want to
            <br />
            discover today?
          </h1>
          <p className="text-muted" style={{ fontSize: 18, maxWidth: 640, marginBottom: 24 }}>
            Don&apos;t search for a show you already know. Describe what you want to learn, understand, or listen to — Castly finds the episodes worth your time.
          </p>

          <div style={{ display: 'flex', gap: 0, maxWidth: 720, border: '2px solid var(--color-text)' }}>
            <input
              className="input"
              aria-label="Describe what you want to discover"
              style={{ border: 0, background: 'var(--color-bg)', height: 56, fontSize: 17, paddingLeft: 16 }}
              placeholder="e.g. Beginner AI podcasts under 30 minutes"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runSearch();
              }}
            />
            <button type="button" className="btn btn-primary" style={{ padding: '0 26px', whiteSpace: 'nowrap' }} onClick={() => runSearch()}>
              <span>Discover</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
            {EXAMPLE_CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                className="pa-chip"
                onClick={() => runSearch(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <hr className="hr pa-container" style={{ marginTop: 8, marginBottom: 0 }} />

      <section className="pa-container" style={{ paddingTop: 36, paddingBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <h3 style={{ margin: 0 }}>Trending now</h3>
            {liveTrending.length > 0 && <span className="tag tag-accent">Live Charts</span>}
          </div>
          <span className="text-muted" style={{ fontSize: 13 }}>
            Across 92 countries this week
          </span>
        </div>

        <div className="pa-grid-3">
          {trending.map((item) => (
            <div key={item.id} className="card elev-sm">
              <button
                type="button"
                className="pa-btn-reset"
                style={{ display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left' }}
                onClick={() => openPod(item.isLive ? item : item.id)}
              >
                {item.artworkUrl ? (
                  <div className="grayscale" style={{ width: 60, height: 60, flex: 'none', overflow: 'hidden' }}>
                    <img src={item.artworkUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ) : (
                  <div style={{ width: 60, height: 60, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 20, color: item.coverFg }}>{item.mono}</span>
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <div className="card-kicker">{item.category}</div>
                  <div className="card-title">{item.name}</div>
                  <div className="card-meta">
                    {item.host} · {item.countryLabel}
                  </div>
                </div>
              </button>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="tag tag-neutral">{item.difficulty}</span>
                <span className="tag tag-neutral">{item.isLive ? `${item.episodes} eps` : item.durLabel}</span>
                <span className="tag tag-accent" style={{ gap: 4 }}>
                  <TrendingUp size={12} aria-hidden="true" />
                  {item.growth}
                </span>
                {item.appleUrl && (
                  <a
                    href={item.appleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${item.name} original podcast`}
                    style={{ marginLeft: 'auto', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 800, textDecoration: 'none' }}
                  >
                    Original <ExternalLink size={11} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background: 'var(--color-text)', color: 'var(--color-bg)', padding: '48px 0', margin: '12px 0' }}>
        <div className="pa-container pa-grid-2" style={{ alignItems: 'center', gap: 48 }}>
          <div>
            <div className="tag" style={{ background: 'var(--color-accent)', color: 'var(--color-bg)', marginBottom: 16 }}>
              Hero — The Global Atlas
            </div>
            <h2 style={{ color: 'var(--color-bg)', fontSize: 40, marginBottom: 14 }}>
              Explore the planet&apos;s
              <br />
              podcast ecosystem.
            </h2>
            <p style={{ opacity: 0.78, maxWidth: 420, fontSize: 16 }}>
              18,400 shows mapped across 92 countries. Click a country to surface its scene — top topics, local creators, and hidden gems.
            </p>
            <button type="button" className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => go('map')}>
              Open the Global Atlas →
            </button>
          </div>

          <div className="pa-grid-3-tight">
            {atlasTiles.map((t) => (
              <button
                key={t.key}
                type="button"
                className="pa-btn-reset"
                style={{ background: 'var(--color-text)', color: 'var(--color-bg)', padding: '18px 14px', textAlign: 'left' }}
                onClick={() => {
                  setCountry(t.key);
                  go('map');
                }}
              >
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 24, color: 'var(--color-accent-400)' }}>{t.count}</div>
                <div style={{ fontSize: 12, opacity: 0.75 }}>{t.label}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="pa-container" style={{ paddingTop: 36, paddingBottom: 36 }}>
        <h3 style={{ marginBottom: 20 }}>Explore by topic</h3>
        <div className="pa-grid-4-tight">
          {topicsGrid.map((t) => (
            <button
              key={t.name}
              type="button"
              className="pa-btn-reset"
              style={{
                background: 'var(--color-bg)',
                padding: '20px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                textAlign: 'left',
              }}
              onClick={() =>
                runSearch(t.name, {
                  topic: topicNorm(t.name),
                  difficulty: null,
                  language: null,
                  duration: null,
                })
              }
            >
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16 }}>{t.name}</span>
              <span className="text-muted" style={{ fontSize: 12 }}>
                {t.count} curated {t.count === 1 ? 'show' : 'shows'}
              </span>
            </button>
          ))}
        </div>
      </section>

      <hr className="hr pa-container" style={{ marginTop: 8, marginBottom: 8 }} />

      <section className="pa-container" style={{ paddingTop: 20, paddingBottom: 64 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 6, flexWrap: 'wrap' }}>
          <button type="button" className="pa-btn-reset" onClick={() => go('gems')}>
            <h3 style={{ margin: 0 }}>Hidden gems</h3>
          </button>
          <span className="tag tag-accent">Ranked by quality, not popularity</span>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 12, marginLeft: 'auto' }} onClick={() => go('gems')}>
            See all →
          </button>
        </div>
        <p className="text-muted" style={{ fontSize: 14, marginBottom: 20 }}>
          High-signal shows with small audiences. A great podcast shouldn&apos;t need to be popular to be found.
        </p>

        <div className="pa-grid-3">
          {hiddenGems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="card elev-sm pa-btn-reset"
              style={{ borderLeft: '3px solid var(--color-accent)', textAlign: 'left' }}
              onClick={() => openPod(item.id)}
            >
              <div className="card-kicker">Gem score {item.gem}</div>
              <div className="card-title">{item.name}</div>
              <p className="card-body">{item.desc}</p>
              <div className="card-meta">
                {item.countryLabel} · {item.language} · {item.difficulty}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

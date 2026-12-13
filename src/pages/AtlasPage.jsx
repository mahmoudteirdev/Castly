import React, { useEffect, useState } from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import AtlasMap from '../components/AtlasMap';
import { useCastly } from '../context/CastlyContext';
import { ATLAS_QUICK_COUNTRIES, CITY_MAP, COUNTRY_STATS } from '../data/atlas';
import { topicNorm } from '../data/topics';
import { searchLivePodcasts } from '../utils/podcastApi';

export default function AtlasPage() {
  const { pods, decoPod, country, setCountry, openPod, runSearch } = useCastly();
  const [liveCountryPods, setLiveCountryPods] = useState([]);

  const cStat = country ? COUNTRY_STATS[country] : null;
  const cPods = country ? pods.filter((p) => p.geo === country).map(decoPod) : [];
  const cityBase = CITY_MAP[country] || (cStat ? [`${cStat.label} Central`, 'Metro North', 'South District'] : []);
  const shares = [0.46, 0.31, 0.23];
  const countryCities = cStat
    ? cityBase.map((nm, i) => ({
        name: nm,
        count: Math.round(cStat.count * shares[i]).toLocaleString(),
        w: Math.round((shares[i] * 100) / 0.46),
      }))
    : [];

  useEffect(() => {
    if (!country) {
      setLiveCountryPods([]);
      return;
    }
    const ctrl = new AbortController();
    const iso = COUNTRY_STATS[country]?.iso || 'US';
    const term = COUNTRY_STATS[country]?.topics?.[0] || COUNTRY_STATS[country]?.label || country;
    searchLivePodcasts(term, { country: iso, limit: 3, signal: ctrl.signal })
      .then((list) => setLiveCountryPods(list))
      .catch(() => {});
    return () => ctrl.abort();
  }, [country]);

  return (
    <div className="pa-screen" style={{ maxWidth: 1400, margin: '0 auto', padding: '28px 32px 56px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 6 }}>
        <h2 style={{ margin: 0 }}>The Global Podcast Atlas</h2>
        <div className="text-muted" style={{ fontSize: 14 }}>
          18,400 podcasts · 92 countries · 41 languages
        </div>
      </div>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 20, maxWidth: 640 }}>
        Click any country to explore its podcast scene. Colour intensity shows how active each region is. Scroll or use + / − to zoom.
      </p>

      <div className="pa-atlas-layout">
        <AtlasMap selectedCountry={country} onSelectCountry={setCountry} />

        <aside style={{ background: 'var(--color-surface)', padding: 22, minHeight: 520 }}>
          {country ? (
            <div>
              <div className="card-kicker" style={{ marginBottom: 2 }}>
                Selected region
              </div>
              <h3 style={{ margin: '0 0 2px' }}>{cStat ? cStat.label : country}</h3>
              <div className="text-muted" style={{ fontSize: 14, marginBottom: 16 }}>
                {cStat ? cStat.count.toLocaleString() : '0'} podcasts · {cStat ? cStat.langs : 'Regional'}
              </div>

              {cStat && cStat.topics.length > 0 && (
                <>
                  <div className="card-kicker" style={{ marginBottom: 8 }}>
                    Top topics
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
                    {cStat.topics.map((t) => (
                      <button
                        key={t}
                        type="button"
                        className="tag tag-neutral pa-btn-reset"
                        style={{ padding: '4px 10px' }}
                        onClick={() =>
                          runSearch(t, {
                            topic: topicNorm(t),
                            difficulty: null,
                            language: null,
                            duration: null,
                          })
                        }
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {countryCities.length > 0 && (
                <>
                  <div className="card-kicker" style={{ marginBottom: 8 }}>
                    Top cities
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
                    {countryCities.map((c) => (
                      <div key={c.name}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 3 }}>
                          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800 }}>{c.name}</span>
                          <span className="text-muted">{c.count}</span>
                        </div>
                        <div style={{ height: 5, background: 'var(--color-neutral-300)' }}>
                          <div style={{ height: '100%', background: 'var(--color-accent)', width: `${c.w}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="card-kicker" style={{ marginBottom: 8 }}>
                Featured shows
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {cPods.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="pa-btn-reset"
                    style={{
                      display: 'flex',
                      gap: 10,
                      alignItems: 'center',
                      padding: '10px 0',
                      borderBottom: '1px solid var(--color-divider)',
                      textAlign: 'left',
                    }}
                    onClick={() => openPod(item.id)}
                  >
                    <div style={{ width: 38, height: 38, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, color: item.coverFg }}>{item.mono}</span>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14 }}>{item.name}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        {item.category} · {item.durLabel}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {liveCountryPods.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <div className="card-kicker" style={{ marginBottom: 8 }}>
                    Live regional directory
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {liveCountryPods.map((lp) => (
                      <div
                        key={lp.id}
                        style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--color-divider)' }}
                      >
                        <button
                          type="button"
                          className="pa-btn-reset"
                          style={{ flex: 1, minWidth: 0, textAlign: 'left' }}
                          onClick={() => openPod(lp)}
                        >
                          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {lp.name}
                          </div>
                          <div className="text-muted" style={{ fontSize: 11 }}>
                            {lp.host}
                          </div>
                        </button>
                        <a
                          href={lp.appleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${lp.name} on original platform`}
                          className="text-muted"
                        >
                          <ExternalLink size={13} />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cPods.length === 0 && liveCountryPods.length === 0 && (
                <p className="text-muted" style={{ fontSize: 13, marginTop: 12 }}>
                  No featured shows mapped here yet — an emerging scene worth watching.
                </p>
              )}

              <button type="button" className="btn btn-ghost" style={{ marginTop: 16, fontSize: 12 }} onClick={() => setCountry(null)}>
                ← Clear country selection
              </button>
            </div>
          ) : (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'left' }}>
              <div style={{ marginBottom: 10, color: 'var(--color-accent)' }}>
                <Globe size={34} aria-hidden="true" />
              </div>
              <h4 style={{ margin: '0 0 6px' }}>Pick a country</h4>
              <p className="text-muted" style={{ fontSize: 14 }}>
                Click anywhere on the map to explore that region&apos;s podcasts, top topics, and local creators.
              </p>
              <div className="hr" style={{ margin: '20px 0' }} />
              <div className="card-kicker" style={{ marginBottom: 10 }}>
                Quick jump
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {ATLAS_QUICK_COUNTRIES.map(([geo, label]) => (
                  <button key={geo} type="button" className="pa-chip" onClick={() => setCountry(geo)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

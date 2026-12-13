import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Box, ExternalLink, Globe, Map as MapIcon } from 'lucide-react';
import AtlasMap from '../components/AtlasMap';
import ErrorBoundary from '../components/ErrorBoundary';
const AtlasGlobe3D = lazy(() => import('../components/AtlasGlobe3D'));
import { useCastly } from '../context/CastlyContext';
import {
  ATLAS_QUICK_COUNTRIES_AR,
  ATLAS_QUICK_COUNTRIES_EN,
  COUNTRY_STATS,
  getCountryDisplayName,
} from '../data/atlas';
import { topicNorm } from '../data/topics';
import { fetchCountryTopCharts } from '../utils/podcastApi';
import { localizeDuration, localizeLanguage } from '../utils/languageUtils';
import { translateCategory } from '../i18n/translations';

export default function AtlasPage() {
  const { lang, t, pods, decoPod, country, setCountry, openPod, runSearch } = useCastly();
  const [liveCountryPods, setLiveCountryPods] = useState([]);
  const [loadingLive, setLoadingLive] = useState(false);
  const [viewMode, setViewMode] = useState('2d');

  const cStat = country ? COUNTRY_STATS[country] : null;
  const cPods = country ? pods.filter((p) => p.geo === country).map(decoPod) : [];
  const quickCountries = lang === 'ar' ? ATLAS_QUICK_COUNTRIES_AR : ATLAS_QUICK_COUNTRIES_EN;
  const countryLabel = country ? getCountryDisplayName(country, lang) : '';

  useEffect(() => {
    if (!country) {
      setLiveCountryPods([]);
      setLoadingLive(false);
      return;
    }
    const ctrl = new AbortController();
    const stat = COUNTRY_STATS[country];
    const iso = stat?.iso || '';
    const langCode = stat?.langCode || '';
    const term = stat?.langCode === 'ar' ? `بودكاست ${stat.labelAr || country}` : `${stat?.label || country} podcast`;

    setLoadingLive(true);
    setLiveCountryPods([]);
    fetchCountryTopCharts(iso, term, { limit: 6, lang: langCode, hasAppleChart: stat?.hasAppleChart !== false, signal: ctrl.signal })
      .then((list) => setLiveCountryPods(list))
      .catch(() => {})
      .finally(() => setLoadingLive(false));
    return () => ctrl.abort();
  }, [country]);

  const coveredCountriesCount = Object.keys(COUNTRY_STATS).length;
  const curatedTotalCount = pods.length;

  return (
    <div className="pa-screen" style={{ maxWidth: 1400, margin: '0 auto', padding: '28px 32px 56px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 6 }}>
        <h2 style={{ margin: 0 }}>{t('atlas.kicker')}</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', border: '1px solid var(--color-divider)' }}>
            <button
              type="button"
              className="pa-btn-reset"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 700,
                background: viewMode === '2d' ? 'var(--color-text)' : 'var(--color-bg)',
                color: viewMode === '2d' ? 'var(--color-bg)' : 'var(--color-text)',
              }}
              onClick={() => setViewMode('2d')}
            >
              <MapIcon size={13} aria-hidden="true" />
              <span>{lang === 'ar' ? 'خريطة 2D' : '2D Map'}</span>
            </button>
            <button
              type="button"
              className="pa-btn-reset"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 700,
                background: viewMode === '3d' ? 'var(--color-accent)' : 'var(--color-bg)',
                color: viewMode === '3d' ? 'var(--color-bg)' : 'var(--color-text)',
              }}
              onClick={() => setViewMode('3d')}
            >
              <Box size={13} aria-hidden="true" />
              <span>{lang === 'ar' ? 'كرة أرضية 3D' : '3D Globe'}</span>
            </button>
          </div>
          <div className="text-muted" style={{ fontSize: 14 }}>
            {lang === 'ar'
              ? `${coveredCountriesCount} دولة · القوائم الأسبوعية`
              : `${coveredCountriesCount} countries · Weekly charts`}
          </div>
        </div>
      </div>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 20, maxWidth: 680 }}>
        {t('atlas.sub')}
      </p>

      <div className="pa-atlas-layout">
        {viewMode === '3d' ? (
          <ErrorBoundary fallback={<AtlasMap selectedCountry={country} onSelectCountry={setCountry} />}>
            <Suspense
              fallback={
                <div style={{ background: 'var(--color-surface)', minHeight: 420, display: 'grid', placeItems: 'center' }}>
                  <span className="text-muted">{lang === 'ar' ? 'جاري تحميل الكرة الأرضية ثلاثية الأبعاد…' : 'Loading 3D Globe…'}</span>
                </div>
              }
            >
              <AtlasGlobe3D selectedCountry={country} onSelectCountry={setCountry} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <AtlasMap selectedCountry={country} onSelectCountry={setCountry} />
        )}

        <aside style={{ background: 'var(--color-surface)', padding: 22, minHeight: 520 }}>
          {country ? (
            <div>
              <div className="card-kicker" style={{ marginBottom: 2 }}>
                {lang === 'ar' ? 'الدولة المختارة' : 'Selected country'}
              </div>
              <h3 style={{ margin: '0 0 4px' }}>{countryLabel}</h3>
              <div className="text-muted" style={{ fontSize: 13, marginBottom: 16 }}>
                {cStat ? (lang === 'ar' ? cStat.langsAr : cStat.langs) : lang === 'ar' ? 'القوائم الإقليمية' : 'Regional shows'}
              </div>

              <div className="pa-grid-2-tight" style={{ marginBottom: 18 }}>
                <div style={{ background: 'var(--color-bg)', padding: '10px 12px', border: '1px solid var(--color-divider)' }}>
                  <div className="card-kicker">{lang === 'ar' ? 'مختارات المحررين' : "Editor's Picks"}</div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 20 }}>{cPods.length}</div>
                </div>
                <div style={{ background: 'var(--color-bg)', padding: '10px 12px', border: '1px solid var(--color-divider)' }}>
                  <div className="card-kicker">{lang === 'ar' ? 'الأكثر استماعاً' : 'Top Charts'}</div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 20 }}>
                    {loadingLive ? '…' : liveCountryPods.length}
                  </div>
                </div>
              </div>

              {cStat && cStat.topics.length > 0 && (
                <>
                  <div className="card-kicker" style={{ marginBottom: 8 }}>
                    {t('atlas.topTopics')}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
                    {cStat.topics.map((tp) => (
                      <button
                        key={tp}
                        type="button"
                        className="tag tag-neutral pa-btn-reset"
                        style={{ padding: '4px 10px' }}
                        onClick={() =>
                          runSearch(tp, {
                            topic: topicNorm(tp),
                            difficulty: null,
                            language: cStat.langCode === 'ar' ? 'Arabic' : null,
                            duration: null,
                          })
                        }
                      >
                        {translateCategory(lang, tp)}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {cPods.length > 0 && (
                <>
                  <div className="card-kicker" style={{ marginBottom: 8 }}>
                    {t('atlas.curatedFallback')}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 16 }}>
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
                          textAlign: 'start',
                        }}
                        onClick={() => openPod(item.id)}
                      >
                        <div style={{ width: 38, height: 38, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, color: item.coverFg }}>{item.mono}</span>
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14 }}>{item.name}</div>
                          <div className="text-muted" style={{ fontSize: 12 }}>
                            {translateCategory(lang, item.category)} · {localizeLanguage(lang, item.language)} · {localizeDuration(lang, item.dur)}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {loadingLive && (
                <p className="text-muted" style={{ fontSize: 13 }}>
                  {t('atlas.loading')}
                </p>
              )}

              {liveCountryPods.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div className="card-kicker" style={{ marginBottom: 8 }}>
                    {t('atlas.liveDirTitle', { country: countryLabel })}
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
                          style={{ flex: 1, minWidth: 0, textAlign: 'start' }}
                          onClick={() => openPod(lp)}
                        >
                          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {lp.name}
                          </div>
                          <div className="text-muted" style={{ fontSize: 11 }}>
                            {lp.host} · {localizeLanguage(lang, lp.language)}
                          </div>
                        </button>
                        {lp.appleUrl && (
                          <a
                            href={lp.appleUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${lp.name} on original platform`}
                            className="text-muted"
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!loadingLive && cPods.length === 0 && liveCountryPods.length === 0 && (
                <p className="text-muted" style={{ fontSize: 13, marginTop: 12 }}>
                  {lang === 'ar'
                    ? 'لا توجد برامج مسجّلة لهذه الدولة حالياً.'
                    : 'No shows loaded for this country right now.'}
                </p>
              )}

              <button type="button" className="btn btn-ghost" style={{ marginTop: 16, fontSize: 12 }} onClick={() => setCountry(null)}>
                {lang === 'ar' ? '→ مسح اختيار الدولة' : '← Clear country selection'}
              </button>
            </div>
          ) : (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'start' }}>
              <div style={{ marginBottom: 10, color: 'var(--color-accent)' }}>
                <Globe size={34} aria-hidden="true" />
              </div>
              <h4 style={{ margin: '0 0 6px' }}>{lang === 'ar' ? 'اختر دولة' : 'Pick a country'}</h4>
              <p className="text-muted" style={{ fontSize: 14 }}>
                {t('atlas.selectPrompt')}
              </p>
              <div className="hr" style={{ margin: '20px 0' }} />
              <div className="card-kicker" style={{ marginBottom: 10 }}>
                {lang === 'ar' ? 'دول عربية وعالمية سريعة' : 'Quick jump'}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {quickCountries.map(([geo, label]) => (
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

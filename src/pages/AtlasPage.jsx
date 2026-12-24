import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowSquareOut, Cube, MapTrifold } from '../components/icons';
import AtlasMap from '../components/AtlasMap';
import ErrorBoundary from '../components/ErrorBoundary';
const AtlasGlobe3D = lazy(() => import('../components/AtlasGlobe3D'));
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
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
  const tr = createPhrase(lang);
  const [liveCountryPods, setLiveCountryPods] = useState([]);
  const [loadingLive, setLoadingLive] = useState(false);
  const [viewMode, setViewMode] = useState('3d');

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
    <div className="pa-screen pa-page" style={{ maxWidth: 1400 }}>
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
                fontSize: 'var(--text-sm)',
                fontWeight: 700,
                background: viewMode === '2d' ? 'var(--color-text)' : 'var(--color-bg)',
                color: viewMode === '2d' ? 'var(--color-bg)' : 'var(--color-text)',
              }}
              onClick={() => setViewMode('2d')}
            >
              <MapTrifold size={16} aria-hidden="true" />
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
                fontSize: 'var(--text-sm)',
                fontWeight: 700,
                background: viewMode === '3d' ? 'var(--color-text)' : 'var(--color-bg)',
                color: viewMode === '3d' ? 'var(--color-bg)' : 'var(--color-text)',
              }}
              onClick={() => setViewMode('3d')}
            >
              <Cube size={16} aria-hidden="true" />
              <span>{lang === 'ar' ? 'كرة أرضية 3D' : '3D Globe'}</span>
            </button>
          </div>
          <div className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
            {lang === 'ar'
              ? `${coveredCountriesCount} دولة · القوائم الأسبوعية`
              : `${coveredCountriesCount} countries · Weekly charts`}
          </div>
        </div>
      </div>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20, maxWidth: 680 }}>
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
              <h3 style={{ margin: '0 0 4px' }}>{countryLabel}</h3>
              <div className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 16 }}>
                {cStat ? (lang === 'ar' ? cStat.langsAr : cStat.langs) : lang === 'ar' ? 'القوائم الإقليمية' : 'Regional shows'}
              </div>


              {cStat && cStat.topics.length > 0 && (
                <>
                  <h4>
                    {t('atlas.topTopics')}
                  </h4>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
                    {cStat.topics.map((tp) => (
                      <button
                        key={tp}
                        type="button"
                        className="pa-chip"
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
                  <h4>
                    {t('atlas.curatedFallback')}
                  </h4>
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
                        <div style={{ width: 48, height: 48, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', color: item.coverFg }}>{item.mono}</span>
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{item.name}</div>
                          <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                            {translateCategory(lang, item.category)} · {localizeLanguage(lang, item.language)} · {localizeDuration(lang, item.dur)}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {loadingLive && (
                <p className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                  {t('atlas.loading')}
                </p>
              )}

              {liveCountryPods.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <h4>
                    {t('atlas.liveDirTitle', { country: countryLabel })}
                  </h4>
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
                          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {lp.name}
                          </div>
                          <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                            {lp.host} · {localizeLanguage(lang, lp.language)}
                          </div>
                        </button>
                        {lp.appleUrl && (
                          <a
                            href={lp.appleUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={tr('Open {name} on original platform', { name: lp.name })}
                            className="text-muted"
                          >
                            <ArrowSquareOut size={16} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!loadingLive && cPods.length === 0 && liveCountryPods.length === 0 && (
                <p className="text-muted" style={{ fontSize: 'var(--text-sm)', marginTop: 12 }}>
                  {lang === 'ar'
                    ? 'لا توجد برامج مسجّلة لهذه الدولة حالياً.'
                    : 'No shows loaded for this country right now.'}
                </p>
              )}

              <button type="button" className="btn btn-ghost" style={{ marginTop: 16, fontSize: 'var(--text-sm)' }} onClick={() => setCountry(null)}>
                {lang === 'ar' ? '→ مسح اختيار الدولة' : '← Clear country selection'}
              </button>
            </div>
          ) : (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'start' }}>
              <h4 style={{ margin: '0 0 6px' }}>{lang === 'ar' ? 'اختر دولة' : 'Pick a country'}</h4>
              <p className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
                {t('atlas.selectPrompt')}
              </p>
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

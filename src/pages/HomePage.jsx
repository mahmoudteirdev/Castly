import React, { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, TrendingUp, Video } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { ATLAS_TILE_KEYS_AR, ATLAS_TILE_KEYS_EN, COUNTRY_STATS } from '../data/atlas';
import { HOME_TOPICS, topicNorm } from '../data/topics';
import { fetchCountryTopCharts } from '../utils/podcastApi';
import CoverArt from '../components/CoverArt';
import { translateCategory } from '../i18n/translations';

export default function HomePage() {
  const {
    lang,
    t,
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
  const arabicPriorityIds = ['thmanyah_fnjan', 'ilmi_jiddan', 'abajora', 'ramallah'];
  const englishPriorityIds = ['signal', 'operator', 'mindgap', 'aisimply'];

  const recPods = (
    interestList.length
      ? pods
          .filter((p) => p.topics.some((tp) => interestList.includes(tp)) || interestList.includes(p.category))
          .sort((a, b) => (lang === 'ar' ? (b.language === 'Arabic' ? 1 : 0) - (a.language === 'Arabic' ? 1 : 0) : 0))
      : pods.filter((p) => (lang === 'ar' ? arabicPriorityIds : englishPriorityIds).includes(p.id))
  )
    .slice(0, 4)
    .map(decoPod);

  const greetName = userName.trim().split(' ')[0] || (userEmail ? userEmail.split('@')[0] : lang === 'ar' ? 'صديقنا' : 'listener');
  const recReason = interestList.length
    ? t('home.followReason', { topics: interestList.slice(0, 2).map((x) => translateCategory(lang, x)).join(' · ') })
    : t('home.popularReason');
  const exampleChips = t('home.exampleChips');

  const [liveTrending, setLiveTrending] = useState([]);

  useEffect(() => {
    const ctrl = new AbortController();
    setLiveTrending([]);
    if (lang === 'ar') {
      fetchCountryTopCharts('', 'بودكاست عربي', { limit: 6, lang: 'ar', signal: ctrl.signal })
        .then((list) => {
          const arList = list.filter((p) => p.language === 'Arabic');
          if (arList.length) setLiveTrending(arList.slice(0, 3));
        })
        .catch(() => {});
    } else {
      fetchCountryTopCharts('US', 'technology startups science', { limit: 3, lang: 'en', signal: ctrl.signal })
        .then((list) => {
          if (list.length) setLiveTrending(list.slice(0, 3));
        })
        .catch(() => {});
    }
    return () => ctrl.abort();
  }, [lang]);

  const curatedTrendingIds = lang === 'ar' ? ['thmanyah_fnjan', 'ilmi_jiddan', 'ramallah'] : ['signal', 'operator', 'coldcases'];
  const curatedTrending = curatedTrendingIds.map((id) => decoPod(podById[id])).filter(Boolean);
  const trending = liveTrending.length ? liveTrending.map(decoPod) : curatedTrending;

  const hiddenGems = pods
    .filter((p) => p.gem)
    .slice()
    .sort((a, b) => {
      if (lang === 'ar') {
        const langDiff = (b.language === 'Arabic' ? 1 : 0) - (a.language === 'Arabic' ? 1 : 0);
        if (langDiff !== 0) return langDiff;
      }
      return b.gem - a.gem;
    })
    .slice(0, 3)
    .map(decoPod);

  const tileKeys = lang === 'ar' ? ATLAS_TILE_KEYS_AR : ATLAS_TILE_KEYS_EN;
  const atlasTiles = tileKeys
    .map((k) => {
      const st = COUNTRY_STATS[k];
      if (!st) return null;
      const curatedInCountry = pods.filter((p) => p.geo === k).length;
      return {
        key: k,
        label: lang === 'ar' ? st.labelAr : st.label,
        sub: lang === 'ar' ? st.langsAr : st.langs,
        badge: curatedInCountry > 0 ? `${curatedInCountry} ${lang === 'ar' ? 'مختارة' : 'featured'}` : st.hasAppleChart ? (lang === 'ar' ? 'قوائم الأسبوع' : 'Weekly Charts') : (lang === 'ar' ? 'برامج الدولة' : 'Shows'),
      };
    })
    .filter(Boolean);

  const topicsGrid = HOME_TOPICS.map((name) => {
    const norm = topicNorm(name);
    const matching = pods.filter(
      (p) => p.topics.includes(norm) || p.category === norm || p.topics.includes(name) || p.category === name || (norm === 'Language' && p.category.includes('Learning'))
    );
    return { name, count: matching.length };
  });

  return (
    <div className="pa-screen">
      {signedIn && (
        <>
          <section className="pa-container" style={{ paddingTop: 36, paddingBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: '0 0 2px' }}>{t('home.goodToSee', { name: greetName })}</h2>
                <div className="text-muted" style={{ fontSize: 14 }}>
                  {recReason}
                </div>
              </div>
              <button type="button" className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => go('library')}>
                {t('home.yourLibrary')}
              </button>
            </div>

            <div className="pa-grid-4">
              {recPods.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="card elev-sm pa-btn-reset"
                  style={{ borderTop: '3px solid var(--color-accent)', textAlign: 'start' }}
                  onClick={() => openPod(item.id)}
                >
                  <div style={{ width: 48, height: 48, display: 'grid', placeItems: 'center', background: item.coverBg }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16, color: item.coverFg }}>{item.mono}</span>
                  </div>
                  <div className="card-kicker">{translateCategory(lang, item.category)}</div>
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
            {t('home.kicker')}
          </div>
          <h1 className="pa-hero-title" style={{ fontSize: 60, lineHeight: 1.05, letterSpacing: '-0.02em', margin: '0 0 18px' }}>
            {t('home.heroTitleLine1')}
            <br />
            {t('home.heroTitleLine2')}
          </h1>
          <p className="text-muted" style={{ fontSize: 18, maxWidth: 640, marginBottom: 24 }}>
            {t('home.heroSub')}
          </p>

          <div style={{ display: 'flex', gap: 0, maxWidth: 720, border: '2px solid var(--color-text)' }}>
            <input
              className="input"
              aria-label={t('home.heroSearchAria')}
              style={{ border: 0, background: 'var(--color-bg)', height: 56, fontSize: 17, paddingInlineStart: 16 }}
              placeholder={t('home.heroSearchPlaceholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runSearch();
              }}
            />
            <button type="button" className="btn btn-primary" style={{ padding: '0 26px', whiteSpace: 'nowrap' }} onClick={() => runSearch()}>
              <span>{t('home.searchBtn')}</span>
              <ArrowRight size={16} aria-hidden="true" style={{ transform: lang === 'ar' ? 'scaleX(-1)' : 'none' }} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
            {(Array.isArray(exampleChips) ? exampleChips : []).map((c) => (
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
            <h3 style={{ margin: 0 }}>{t('home.trendingTitle')}</h3>
            {liveTrending.length > 0 && <span className="tag tag-accent">{t('home.liveCharts')}</span>}
          </div>
          <span className="text-muted" style={{ fontSize: 13 }}>
            {lang === 'ar' ? 'برامج عربية وعالمية رائجة هذا الأسبوع' : t('home.trendingSub')}
          </span>
        </div>

        <div className="pa-grid-3">
          {trending.map((item) => (
            <div key={item.id} className="card elev-sm">
              <button
                type="button"
                className="pa-btn-reset"
                style={{ display: 'flex', gap: 12, alignItems: 'center', textAlign: 'start' }}
                onClick={() => openPod(item.isLive ? item : item.id)}
              >
                <CoverArt artworkUrl={item.artworkUrl} mono={item.mono} coverBg={item.coverBg} coverFg={item.coverFg} size={60} fontSize={20} />
                <div style={{ minWidth: 0 }}>
                  <div className="card-kicker">{translateCategory(lang, item.category)}</div>
                  <div className="card-title" dir="auto">{item.name}</div>
                  <div className="card-meta" dir="auto">
                    {item.host} · {item.countryLabel}
                  </div>
                </div>
              </button>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="tag tag-outline">{item.languageLabel || item.language}</span>
                {item.hasVideo && (
                  <span className="tag tag-neutral" style={{ gap: 4 }}>
                    <Video size={11} aria-hidden="true" />
                    <span>{t('episode.videoShort')}</span>
                  </span>
                )}
                <span className="tag tag-neutral">{item.isLive ? t('home.epsShort', { n: item.episodes }) : item.durLabel}</span>
                <span className="tag tag-accent" style={{ gap: 4 }}>
                  <TrendingUp size={12} aria-hidden="true" />
                  {item.growthLabel || item.growth}
                </span>
                {item.appleUrl && (
                  <a
                    href={item.appleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${item.name} original podcast`}
                    style={{ marginInlineStart: 'auto', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 800, textDecoration: 'none' }}
                  >
                    {t('home.original')} <ExternalLink size={11} aria-hidden="true" />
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
              {t('home.atlasTag')}
            </div>
            <h2 style={{ color: 'var(--color-bg)', fontSize: 40, marginBottom: 14 }}>
              {t('home.atlasTitleLine1')}
              <br />
              {t('home.atlasTitleLine2')}
            </h2>
            <p style={{ opacity: 0.78, maxWidth: 420, fontSize: 16 }}>
              {t('home.atlasSub')}
            </p>
            <button type="button" className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => go('map')}>
              {t('home.atlasBtn')}
            </button>
          </div>

          <div className="pa-grid-3-tight">
            {atlasTiles.map((tile) => (
              <button
                key={tile.key}
                type="button"
                className="pa-btn-reset"
                style={{ background: 'var(--color-text)', color: 'var(--color-bg)', padding: '18px 14px', textAlign: 'start' }}
                onClick={() => {
                  setCountry(tile.key);
                  go('map');
                }}
              >
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 18, color: 'var(--color-accent-400)', marginBottom: 4 }}>
                  {tile.label}
                </div>
                <div style={{ fontSize: 12, opacity: 0.78 }}>{tile.sub}</div>
                <div style={{ fontSize: 11, opacity: 0.6, marginTop: 4 }}>{tile.badge}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="pa-container" style={{ paddingTop: 36, paddingBottom: 36 }}>
        <h3 style={{ marginBottom: 20 }}>{t('home.exploreTitle')}</h3>
        <div className="pa-grid-4-tight">
          {topicsGrid.map((tp) => (
            <button
              key={tp.name}
              type="button"
              className="pa-btn-reset"
              style={{
                background: 'var(--color-bg)',
                padding: '20px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                textAlign: 'start',
              }}
              onClick={() =>
                runSearch(translateCategory(lang, tp.name), {
                  topic: topicNorm(tp.name),
                  difficulty: null,
                  language: lang === 'ar' ? 'Arabic' : null,
                  duration: null,
                })
              }
            >
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16 }}>{translateCategory(lang, tp.name)}</span>
              <span className="text-muted" style={{ fontSize: 12 }}>
                {tp.count === 1 ? t('home.curatedShowSingle', { count: tp.count }) : t('home.curatedShowPlural', { count: tp.count })}
              </span>
            </button>
          ))}
        </div>
      </section>

      <hr className="hr pa-container" style={{ marginTop: 8, marginBottom: 8 }} />

      <section className="pa-container" style={{ paddingTop: 20, paddingBottom: 64 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 6, flexWrap: 'wrap' }}>
          <button type="button" className="pa-btn-reset" onClick={() => go('gems')}>
            <h3 style={{ margin: 0 }}>{t('home.gemsTitle')}</h3>
          </button>
          <span className="tag tag-accent">{t('home.gemsTag')}</span>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 12, marginInlineStart: 'auto' }} onClick={() => go('gems')}>
            {t('home.gemsSeeAll')}
          </button>
        </div>
        <p className="text-muted" style={{ fontSize: 14, marginBottom: 20 }}>
          {t('home.gemsSub')}
        </p>

        <div className="pa-grid-3">
          {hiddenGems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="card elev-sm pa-btn-reset"
              style={{ borderInlineStart: '3px solid var(--color-accent)', textAlign: 'start' }}
              onClick={() => openPod(item.id)}
            >
              <div className="card-kicker">{t('home.gemsScore', { score: item.gem })}</div>
              <div className="card-title">{item.name}</div>
              <p className="card-body">{item.desc}</p>
              <div className="card-meta">
                {item.countryLabel} · {item.languageLabel || item.language} · {translateCategory(lang, item.difficulty)}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

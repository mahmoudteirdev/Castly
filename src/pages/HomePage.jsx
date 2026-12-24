import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowSquareOut } from '../components/icons';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { ATLAS_TILE_KEYS_AR, ATLAS_TILE_KEYS_EN, COUNTRY_STATS } from '../data/atlas';
import { HOME_TOPICS, topicNorm } from '../data/topics';
import { fetchCountryTopCharts } from '../utils/podcastApi';
import CoverArt from '../components/CoverArt';
import { openWithCover } from '../utils/motion';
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
  const tr = createPhrase(lang);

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
      return {
        key: k,
        label: lang === 'ar' ? st.labelAr : st.label,
        sub: lang === 'ar' ? st.langsAr : st.langs,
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
                <div className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
                  {recReason}
                </div>
              </div>
              <button type="button" className="btn btn-ghost" style={{ fontSize: 'var(--text-sm)' }} onClick={() => go('library')}>
                {t('home.yourLibrary')}
              </button>
            </div>

            <div className="pa-grid-4">
              {recPods.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="card pa-btn-reset"
                  style={{ textAlign: 'start' }}
                  onClick={(e) => openWithCover(e, () => openPod(item.id))}
                >
                  <CoverArt artworkUrl={item.artworkUrl} mono={item.mono} coverBg={item.coverBg} coverFg={item.coverFg} size={96} fontSize={28} />
                  <div className="card-title" dir="auto">{item.name}</div>
                  <div className="card-meta">
                    {translateCategory(lang, item.category)} · {item.durLabel}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="pa-container" style={{ paddingTop: 64, paddingBottom: 40 }}>
        <div style={{ maxWidth: 820 }}>
          <h1 style={{ fontSize: 'var(--text-2xl)', margin: '0 0 18px' }}>
            {t('home.heroTitleLine1')}
            <br />
            {t('home.heroTitleLine2')}
          </h1>
          <p className="text-muted" style={{ fontSize: 'var(--text-md)', maxWidth: 640, marginBottom: 24 }}>
            {t('home.heroSub')}
          </p>

          <div style={{ display: 'flex', gap: 0, maxWidth: 720, border: '2px solid var(--color-text)' }}>
            <input
              className="input"
              aria-label={t('home.heroSearchAria')}
              style={{ border: 0, background: 'var(--color-bg)', height: 56, fontSize: 'var(--text-md)', paddingInlineStart: 16 }}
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

      <section className="pa-container" style={{ paddingTop: 36, paddingBottom: 36 }}>
        <h2 style={{ marginBottom: 20 }}>{t('home.trendingTitle')}</h2>

        <div className="pa-grid-3">
          {trending.map((item) => (
            <div key={item.id} style={{ minWidth: 0 }}>
              <button
                type="button"
                className="pa-btn-reset pa-tile"
                onClick={(e) => openWithCover(e, () => openPod(item.isLive ? item : item.id))}
              >
                <CoverArt artworkUrl={item.artworkUrl} mono={item.mono} coverBg={item.coverBg} coverFg={item.coverFg} size="100%" fontSize={72} />
                <div className="card-title" dir="auto" style={{ marginTop: 14 }}>{item.name}</div>
                <div className="card-meta" dir="auto" style={{ marginTop: 4 }}>
                  {item.host}
                </div>
              </button>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 4 }}>
                <span className="tag">{item.languageLabel || item.language}</span>
                {item.hasVideo && <span className="tag">{t('episode.videoShort')}</span>}
                <span className="tag">{item.isLive ? t('home.epsShort', { n: item.episodes }) : item.durLabel}</span>
                {item.appleUrl && (
                  <a
                    href={item.appleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={tr('Open {name} original podcast', { name: item.name })}
                    style={{ marginInlineStart: 'auto', color: 'var(--color-text)', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-sm)' }}
                  >
                    {t('home.original')} <ArrowSquareOut size={16} aria-hidden="true" />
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
            <h2 style={{ color: 'var(--color-bg)', fontSize: 'var(--text-xl)', marginBottom: 14 }}>
              {t('home.atlasTitleLine1')}
              <br />
              {t('home.atlasTitleLine2')}
            </h2>
            <p style={{ opacity: 0.78, maxWidth: 420, fontSize: 'var(--text-base)' }}>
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
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)', marginBottom: 4 }}>
                  {tile.label}
                </div>
                <div style={{ fontSize: 'var(--text-sm)', opacity: 0.78 }}>{tile.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="pa-container" style={{ paddingTop: 36, paddingBottom: 36 }}>
        <h2 style={{ marginBottom: 20 }}>{t('home.exploreTitle')}</h2>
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
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>{translateCategory(lang, tp.name)}</span>
              <span className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                {tp.count === 1 ? t('home.curatedShowSingle', { count: tp.count }) : t('home.curatedShowPlural', { count: tp.count })}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="pa-container" style={{ paddingTop: 36, paddingBottom: 72 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 6, flexWrap: 'wrap' }}>
          <button type="button" className="pa-btn-reset" onClick={() => go('gems')}>
            <h2 style={{ margin: 0 }}>{t('home.gemsTitle')}</h2>
          </button>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 'var(--text-sm)', marginInlineStart: 'auto' }} onClick={() => go('gems')}>
            {t('home.gemsSeeAll')}
          </button>
        </div>
        <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
          {t('home.gemsSub')}
        </p>

        <div className="pa-grid-3">
          {hiddenGems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="card pa-btn-reset"
              style={{ textAlign: 'start' }}
              onClick={() => openPod(item.id)}
            >
              <div className="card-title" dir="auto">{item.name}</div>
              <p className="card-body" dir="auto">{item.desc}</p>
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

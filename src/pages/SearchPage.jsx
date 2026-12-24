import React, { useEffect, useState, useRef } from 'react';
import { ArrowSquareOut } from '../components/icons';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { FILTER_DIFFICULTIES, FILTER_DURATIONS, FILTER_LANGUAGES, FILTER_TOPICS } from '../data/topics';
import { computeResults } from '../utils/search';
import { buildOriginalLinks, searchAllSources } from '../utils/podcastApi';
import { localizeCountry, localizeLanguage } from '../utils/languageUtils';
import CoverArt from '../components/CoverArt';
import Skeleton from '../components/Skeleton';
import { openWithCover } from '../utils/motion';
import { translateCategory } from '../i18n/translations';
import { cover, mono } from '../utils/format';

export default function SearchPage() {
  const { lang, t, pods, decoPod, query, filters, setFilters, openPod } = useCastly();
  const tr = createPhrase(lang);
  const [liveResults, setLiveResults] = useState([]);
  const [liveStatus, setLiveStatus] = useState('idle');
  const [videoOnly, setVideoOnly] = useState(false);

  const preferredLanguage = lang === 'ar' ? 'Arabic' : null;
  const rawResults = computeResults(pods, query, filters, { preferredLanguage }).map(decoPod);
  const results = videoOnly ? rawResults.filter((item) => item.hasVideo) : rawResults;

  const arriving = useRef(true);

  useEffect(() => {
    const delay = arriving.current ? 0 : 300;
    arriving.current = false;
    const clean = String(query || '').trim();
    if (!clean) {
      setLiveResults([]);
      setLiveStatus('idle');
      return;
    }
    const ctrl = new AbortController();
    setLiveStatus('loading');
    // Search at once on arrival, then wait for a pause in typing
    const timer = setTimeout(() => {
      searchAllSources(clean, { lang, limit: 10, signal: ctrl.signal })
        .then((list) => {
          if (ctrl.signal.aborted) return;
          setLiveResults(list);
          setLiveStatus('ready');
        })
        .catch((err) => {
          if (err?.name !== 'AbortError') setLiveStatus('error');
        });
    }, delay);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, lang]);

  // Strict separation between Arabic & English results when a language filter is active
  const filteredLiveResults = liveResults.filter((item) => {
    if (!filters.language) return true;
    return item.language === filters.language;
  });

  const detectedChips = [];
  if (filters.topic) detectedChips.push(`${t('search.detectedPrefix.topic')}: ${translateCategory(lang, filters.topic)}`);
  if (filters.difficulty) detectedChips.push(`${t('search.detectedPrefix.difficulty')}: ${translateCategory(lang, filters.difficulty)}`);
  if (filters.language) detectedChips.push(`${t('search.detectedPrefix.language')}: ${localizeLanguage(lang, filters.language)}`);
  if (filters.duration) detectedChips.push(`${t('search.detectedPrefix.duration')}: ${tr(filters.duration)}`);

  const filterGroups = [
    { key: 'topic', name: t('search.topic'), opts: FILTER_TOPICS },
    { key: 'difficulty', name: t('search.difficulty'), opts: FILTER_DIFFICULTIES },
    { key: 'language', name: t('search.language'), opts: FILTER_LANGUAGES },
    { key: 'duration', name: t('search.duration'), opts: FILTER_DURATIONS },
  ];

  const toggleFilter = (group, val) => {
    setFilters((prev) => ({ ...prev, [group]: prev[group] === val ? null : val }));
  };

  const scopeTabs = [
    { val: null, label: lang === 'ar' ? 'الكل (عربي + إنجليزي)' : 'All Languages' },
    { val: 'Arabic', label: lang === 'ar' ? 'العربية فقط' : 'Arabic Only' },
    { val: 'English', label: lang === 'ar' ? 'الإنجليزية فقط' : 'English Only' },
  ];

  return (
    <div className="pa-screen pa-page">
      <h2 style={{ margin: '0 0 4px' }} dir="auto">“{query || t('search.allShows')}”</h2>
      <div className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 14 }}>
        {t('search.curatedMatch', { count: results.length, label: results.length === 1 ? t('search.showSingle') : t('search.showPlural') })}
        {filteredLiveResults.length > 0 ? ` ${t('search.liveFound', { count: filteredLiveResults.length })}` : ''}
      </div>

      {/* Explicit Arabic vs English Separation Tabs + Video Only filter */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {scopeTabs.map((tab) => {
          const active = filters.language === tab.val;
          return (
            <button
              key={String(tab.val)}
              type="button"
              className={active ? 'btn btn-selected' : 'btn btn-secondary'}
              style={{ fontSize: 'var(--text-sm)', padding: '7px 14px' }}
              onClick={() => setFilters((prev) => ({ ...prev, language: tab.val }))}
            >
              {tab.label}
            </button>
          );
        })}
        <button
          type="button"
          className={videoOnly ? 'btn btn-selected' : 'btn btn-secondary'}
          style={{ fontSize: 'var(--text-sm)', padding: '7px 14px', gap: 6 }}
          aria-pressed={videoOnly}
          onClick={() => setVideoOnly((v) => !v)}
        >
          <span>{t('episode.videoOnly')}</span>
        </button>
      </div>

      {detectedChips.length > 0 && (
        <div
          style={{
            marginBottom: 24,
            display: 'flex',
            gap: 6,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
            {t('search.understood')}
          </span>
          {detectedChips.map((d) => (
            <span key={d} className="tag tag-accent">
              {d}
            </span>
          ))}
        </div>
      )}

      <div className="pa-split-sidebar">
        <aside>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h4 style={{ margin: 0 }}>{t('search.filters')}</h4>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ fontSize: 'var(--text-sm)' }}
              onClick={() => setFilters({ topic: null, difficulty: null, language: null, duration: null })}
            >
              {t('search.clear')}
            </button>
          </div>

          {filterGroups.map((g) => (
            <div key={g.key} style={{ marginBottom: 20 }}>
              <h6 style={{ margin: '0 0 8px' }}>{g.name}</h6>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {g.opts.map((opt) => {
                  const on = filters[g.key] === opt;
                  const optLabel = g.key === 'language' ? localizeLanguage(lang, opt) : tr(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      className="pa-chip"
                      style={{
                        borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                        color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
                        background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                      }}
                      onClick={() => toggleFilter(g.key, opt)}
                    >
                      {optLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {results.map((item) => {
              const links = buildOriginalLinks(item);
              return (
                <div key={item.id} className="card" style={{ flexDirection: 'row', alignItems: 'stretch', gap: 16 }}>
                  <button
                    type="button"
                    className="pa-btn-reset"
                    style={{ flex: 'none', alignSelf: 'flex-start' }}
                    onClick={(e) => openWithCover(e, () => openPod(item.id))}
                  >
                    <CoverArt artworkUrl={item.artworkUrl} mono={item.mono} coverBg={item.coverBg} coverFg={item.coverFg} size={112} fontSize={36} />
                  </button>
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <button type="button" className="pa-btn-reset" style={{ textAlign: 'start' }} onClick={(e) => openWithCover(e, () => openPod(item.id))}>
                        <div className="card-title" style={{ fontSize: 'var(--text-md)' }} dir="auto">
                          {item.name}
                        </div>
                      </button>
                      <a
                        href={links.appleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ fontSize: 'var(--text-sm)', padding: '4px 10px' }}
                      >
                        <span>{t('home.original')}</span>
                        <ArrowSquareOut size={16} aria-hidden="true" />
                      </a>
                    </div>
                    <p className="card-body" style={{ margin: 0 }} dir="auto">
                      {item.desc}
                    </p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="tag">{translateCategory(lang, item.category)}</span>
                      <span className="tag tag-accent">{item.languageLabel || localizeLanguage(lang, item.language)}</span>
                      {item.hasVideo && (
                        <span className="tag tag-neutral" style={{ gap: 4 }}>
                          <span>{t('episode.videoShort')}</span>
                        </span>
                      )}
                      <span className="tag tag-neutral">{translateCategory(lang, item.difficulty)}</span>
                      <span className="tag tag-neutral">{item.durLabel}</span>
                      <span className="tag tag-outline">{item.episodes} {t('podcast.meta.episodes')}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {results.length === 0 && (
            <div style={{ border: '1px dashed var(--color-divider)', padding: 40, textAlign: 'center', marginBottom: 24 }}>
              <h4>{t('search.noCurated')}</h4>
            </div>
          )}

          {liveStatus === 'loading' && filteredLiveResults.length === 0 && (
            <div style={{ marginTop: 32 }}>
              <Skeleton label={t('search.loadingLive')} rows={4} media={80} />
            </div>
          )}

          {filteredLiveResults.length > 0 && (
            <div aria-busy={liveStatus === 'loading'} style={{ marginTop: 32, opacity: liveStatus === 'loading' ? 0.5 : 1 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0 }}>{t('search.liveTitle')}</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredLiveResults.map((livePod, idx) => {
                  const cv = cover(idx);
                  return (
                  <div key={livePod.id} className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    <CoverArt artworkUrl={livePod.artworkUrl} mono={mono(livePod.name)} coverBg={cv.bg} coverFg={cv.fg} size={80} fontSize={24} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <button
                        type="button"
                        className="pa-btn-reset"
                        style={{ width: '100%', textAlign: 'start' }}
                        onClick={(e) => openWithCover(e, () => openPod(livePod))}
                      >
                        <div className="card-title" style={{ fontSize: 'var(--text-md)' }} dir="auto">
                          {livePod.name}
                        </div>
                        <div className="card-meta" style={{ marginBottom: 4, flexWrap: 'wrap' }}>
                          <span className="tag">{livePod.host}</span>
                          <span className="tag">{translateCategory(lang, livePod.category)}</span>
                          <span className="tag">{localizeLanguage(lang, livePod.language)}</span>
                          <span className="tag">{livePod.episodes} {t('podcast.meta.episodes')} · {tr(localizeCountry(lang, livePod.countryLabel))}</span>
                        </div>
                      </button>
                    </div>
                    <a
                      href={buildOriginalLinks(livePod).websiteUrl || buildOriginalLinks(livePod).appleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ fontSize: 'var(--text-sm)', whiteSpace: 'nowrap' }}
                    >
                      <span>{t('home.original')}</span>
                      <ArrowSquareOut size={16} aria-hidden="true" />
                    </a>
                  </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

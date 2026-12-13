import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { FILTER_DIFFICULTIES, FILTER_DURATIONS, FILTER_LANGUAGES, FILTER_TOPICS } from '../data/topics';
import { computeResults } from '../utils/search';
import { buildOriginalLinks, searchAllSources } from '../utils/podcastApi';
import CoverArt from '../components/CoverArt';
import { translateCategory } from '../i18n/translations';
import { cover, mono } from '../utils/format';

export default function SearchPage() {
  const { lang, t, pods, decoPod, query, filters, setFilters, openPod } = useCastly();
  const [liveResults, setLiveResults] = useState([]);
  const [liveStatus, setLiveStatus] = useState('idle');

  const results = computeResults(pods, query, filters).map(decoPod);

  useEffect(() => {
    const clean = String(query || '').trim();
    if (!clean) {
      setLiveResults([]);
      setLiveStatus('idle');
      return;
    }
    const ctrl = new AbortController();
    setLiveStatus('loading');
    searchAllSources(clean, { limit: 8, signal: ctrl.signal })
      .then((list) => {
        setLiveResults(list);
        setLiveStatus('ready');
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') setLiveStatus('error');
      });
    return () => ctrl.abort();
  }, [query]);

  const detectedChips = [];
  if (filters.topic) detectedChips.push(`${t('search.detectedPrefix.topic')}: ${translateCategory(lang, filters.topic)}`);
  if (filters.difficulty) detectedChips.push(`${t('search.detectedPrefix.difficulty')}: ${translateCategory(lang, filters.difficulty)}`);
  if (filters.language) detectedChips.push(`${t('search.detectedPrefix.language')}: ${filters.language}`);
  if (filters.duration) detectedChips.push(`${t('search.detectedPrefix.duration')}: ${filters.duration}`);

  const filterGroups = [
    { key: 'topic', name: t('search.topic'), opts: FILTER_TOPICS },
    { key: 'difficulty', name: t('search.difficulty'), opts: FILTER_DIFFICULTIES },
    { key: 'language', name: t('search.language'), opts: FILTER_LANGUAGES },
    { key: 'duration', name: t('search.duration'), opts: FILTER_DURATIONS },
  ];

  const toggleFilter = (group, val) => {
    setFilters((prev) => ({ ...prev, [group]: prev[group] === val ? null : val }));
  };

  return (
    <div className="pa-screen pa-page">
      <div className="card-kicker">{t('search.kicker')}</div>
      <h2 style={{ margin: '0 0 4px' }}>“{query || t('search.allShows')}”</h2>
      <div className="text-muted" style={{ fontSize: 14, marginBottom: 16 }}>
        {t('search.curatedMatch', { count: results.length, label: results.length === 1 ? t('search.showSingle') : t('search.showPlural') })}
        {liveResults.length > 0 ? ` ${t('search.liveFound', { count: liveResults.length })}` : ''}
      </div>

      {detectedChips.length > 0 && (
        <div
          style={{
            border: '2px solid var(--color-accent)',
            padding: '14px 16px',
            marginBottom: 24,
            display: 'flex',
            gap: 14,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, color: 'var(--color-accent-700)' }}>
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
            <h5 style={{ margin: 0 }}>{t('search.filters')}</h5>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ fontSize: 12 }}
              onClick={() => setFilters({ topic: null, difficulty: null, language: null, duration: null })}
            >
              {t('search.clear')}
            </button>
          </div>

          {filterGroups.map((g) => (
            <div key={g.key} style={{ marginBottom: 20 }}>
              <div className="card-kicker" style={{ marginBottom: 8 }}>
                {g.name}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {g.opts.map((opt) => {
                  const on = filters[g.key] === opt;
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
                      {translateCategory(lang, opt)}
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
                <div key={item.id} className="card elev-sm" style={{ flexDirection: 'row', alignItems: 'stretch', gap: 16 }}>
                  <button
                    type="button"
                    className="pa-btn-reset"
                    style={{ width: 88, height: 88, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}
                    onClick={() => openPod(item.id)}
                  >
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 28, color: item.coverFg }}>{item.mono}</span>
                  </button>
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <button type="button" className="pa-btn-reset" style={{ textAlign: 'start' }} onClick={() => openPod(item.id)}>
                        <div className="card-kicker">{translateCategory(lang, item.category)}</div>
                        <div className="card-title" style={{ fontSize: 19 }}>
                          {item.name}
                        </div>
                      </button>
                      <a
                        href={links.appleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ fontSize: 12, padding: '4px 10px' }}
                      >
                        <span>{t('home.original')}</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    </div>
                    <p className="card-body" style={{ margin: 0 }}>
                      {item.desc}
                    </p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="tag tag-neutral">{translateCategory(lang, item.difficulty)}</span>
                      <span className="tag tag-neutral">{item.durLabel}</span>
                      <span className="tag tag-outline">{item.language}</span>
                      <span className="tag tag-neutral">{item.episodes} {t('podcast.meta.episodes')}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {results.length === 0 && (
            <div style={{ border: '2px dashed var(--color-divider)', padding: 40, textAlign: 'center', marginBottom: 24 }}>
              <h4>{t('search.noCurated')}</h4>
            </div>
          )}

          {liveStatus === 'loading' && (
            <p className="text-muted" style={{ marginTop: 24, fontSize: 13 }}>
              {t('search.loadingLive')}
            </p>
          )}

          {liveResults.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                <h4 style={{ margin: 0 }}>{t('search.liveTitle')}</h4>
                <span className="tag tag-accent">{t('podcast.liveDir')}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {liveResults.map((livePod, idx) => {
                  const cv = cover(idx);
                  return (
                  <div key={livePod.id} className="card elev-sm" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    <CoverArt artworkUrl={livePod.artworkUrl} mono={mono(livePod.name)} coverBg={cv.bg} coverFg={cv.fg} size={64} fontSize={20} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <button
                        type="button"
                        className="pa-btn-reset"
                        style={{ width: '100%', textAlign: 'start' }}
                        onClick={() => openPod(livePod)}
                      >
                        <div className="card-kicker">
                          {livePod.category} · {livePod.host}
                        </div>
                        <div className="card-title" style={{ fontSize: 17 }}>
                          {livePod.name}
                        </div>
                        <div className="card-meta" style={{ marginBottom: 4 }}>
                          {livePod.episodes} · {(livePod.sources || ['Live Directory']).join(' + ')}
                        </div>
                      </button>
                    </div>
                    <a
                      href={buildOriginalLinks(livePod).websiteUrl || buildOriginalLinks(livePod).appleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      style={{ fontSize: 12, whiteSpace: 'nowrap' }}
                    >
                      <span>{t('home.original')}</span>
                      <ExternalLink size={12} aria-hidden="true" />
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

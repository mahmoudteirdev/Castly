import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { FILTER_DIFFICULTIES, FILTER_DURATIONS, FILTER_LANGUAGES, FILTER_TOPICS } from '../data/topics';
import { computeResults } from '../utils/search';
import { buildOriginalLinks, searchAllSources } from '../utils/podcastApi';

export default function SearchPage() {
  const { pods, decoPod, query, filters, setFilters, openPod } = useCastly();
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
  if (filters.topic) detectedChips.push(`Topic: ${filters.topic}`);
  if (filters.difficulty) detectedChips.push(`Level: ${filters.difficulty}`);
  if (filters.language) detectedChips.push(`Language: ${filters.language}`);
  if (filters.duration) detectedChips.push(`Duration: ${filters.duration}`);

  const filterGroups = [
    { key: 'topic', name: 'Topic', opts: FILTER_TOPICS },
    { key: 'difficulty', name: 'Difficulty', opts: FILTER_DIFFICULTIES },
    { key: 'language', name: 'Language', opts: FILTER_LANGUAGES },
    { key: 'duration', name: 'Duration', opts: FILTER_DURATIONS },
  ];

  const toggleFilter = (group, val) => {
    setFilters((prev) => ({ ...prev, [group]: prev[group] === val ? null : val }));
  };

  return (
    <div className="pa-screen pa-page">
      <div className="card-kicker">Discovery results</div>
      <h2 style={{ margin: '0 0 4px' }}>“{query || 'All shows'}”</h2>
      <div className="text-muted" style={{ fontSize: 14, marginBottom: 16 }}>
        {results.length} curated {results.length === 1 ? 'show matches' : 'shows match'}
        {liveResults.length > 0 ? ` · ${liveResults.length} live global shows found` : ''}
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
            Castly understood:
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
            <h5 style={{ margin: 0 }}>Filters</h5>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ fontSize: 12 }}
              onClick={() => setFilters({ topic: null, difficulty: null, language: null, duration: null })}
            >
              Clear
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
                      {opt}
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
                      <button type="button" className="pa-btn-reset" style={{ textAlign: 'left' }} onClick={() => openPod(item.id)}>
                        <div className="card-kicker">{item.category}</div>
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
                        <span>Original</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    </div>
                    <p className="card-body" style={{ margin: 0 }}>
                      {item.desc}
                    </p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="tag tag-neutral">{item.difficulty}</span>
                      <span className="tag tag-neutral">{item.durLabel}</span>
                      <span className="tag tag-outline">{item.language}</span>
                      <span className="tag tag-neutral">{item.episodes} episodes</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {results.length === 0 && (
            <div style={{ border: '2px dashed var(--color-divider)', padding: 40, textAlign: 'center', marginBottom: 24 }}>
              <h4>No shows match those filters</h4>
              <p className="text-muted">Try clearing a filter or exploring live global directory matches below.</p>
            </div>
          )}

          {liveStatus === 'loading' && (
            <p className="text-muted" style={{ marginTop: 24, fontSize: 13 }}>
              Searching live global podcast directory…
            </p>
          )}

          {liveResults.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14 }}>
                <h4 style={{ margin: 0 }}>Live Global Directory</h4>
                <span className="tag tag-accent">Direct to Original Show</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {liveResults.map((livePod) => (
                  <div key={livePod.id} className="card elev-sm" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    {livePod.artworkUrl && (
                      <div className="grayscale" style={{ width: 64, height: 64, flex: 'none', overflow: 'hidden' }}>
                        <img src={livePod.artworkUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <button
                        type="button"
                        className="pa-btn-reset"
                        style={{ width: '100%', textAlign: 'left' }}
                        onClick={() => openPod(livePod)}
                      >
                        <div className="card-kicker">
                          {livePod.category} · {livePod.host}
                        </div>
                        <div className="card-title" style={{ fontSize: 17 }}>
                          {livePod.name}
                        </div>
                        <div className="card-meta" style={{ marginBottom: 4 }}>
                          {livePod.episodes} episodes · {(livePod.sources || ['Live Directory']).join(' + ')}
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
                      <span>Original</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

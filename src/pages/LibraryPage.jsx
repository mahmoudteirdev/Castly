import React, { useRef, useState } from 'react';
import { DownloadSimple, PencilSimple, Trash, UploadSimple, X } from '../components/icons';
import ActiveLine from '../components/ActiveLine';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { exportLibraryPayload } from '../utils/opml';
import { cover, fmt, mono } from '../utils/format';

export default function LibraryPage() {
  const {
    lang,
    t,
    pods,
    saved,
    toggleSave,
    following,
    toggleFollow,
    collections,
    createCollection,
    renameCollection,
    deleteCollection,
    toggleEpInCol,
    history,
    episodes,
    podById,
    decoPod,
    libTab,
    setLibTab,
    openEp,
    openPod,
    vocab,
    reviews,
    importOpmlText,
    importLibraryBackup,
    toast,
  } = useCastly();
  const tr = createPhrase(lang);

  const [newColInput, setNewColInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const fileInputRef = useRef(null);

  const handleExportJson = () => {
    const payload = exportLibraryPayload({ pods, saved, following, collections, vocab, reviews });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'castly-library-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('Library backup downloaded');
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (file.name.toLowerCase().endsWith('.opml') || text.trim().startsWith('<')) {
      importOpmlText(text);
    } else {
      try {
        importLibraryBackup(JSON.parse(text));
      } catch {
        toast('Could not parse backup file');
      }
    }
    e.target.value = '';
  };

  const savedEpIds = Object.keys(saved).filter((k) => k.startsWith('ep:')).map((k) => k.slice(3));
  const savedPodIds = Object.keys(saved).filter((k) => k.startsWith('pod:')).map((k) => k.slice(4));
  const followIds = Object.keys(following).filter((k) => !k.startsWith('person:'));

  const epRow = (id) => {
    const e = episodes[id];
    if (!e) return null;
    const p = podById[e.podId];
    const cv = cover(p?._i ?? 0);
    return {
      id,
      title: e.title,
      podName: p.name,
      difficulty: e.difficulty,
      durLabel: fmt(e.dur),
      mono: mono(p.name),
      coverBg: cv.bg,
      coverFg: cv.fg,
    };
  };

  const savedEpisodes = savedEpIds.map(epRow).filter(Boolean);
  const historyEps = history.map(epRow).filter(Boolean);
  const followingPods = [...new Set([...followIds, ...savedPodIds])]
    .map((id) => decoPod(podById[id]))
    .filter(Boolean);

  const tabs = [
    { id: 'saved', label: `${t('library.tabs.saved')} · ${savedEpisodes.length}` },
    { id: 'following', label: `${t('library.tabs.following')} · ${followingPods.length}` },
    { id: 'collections', label: `${t('library.tabs.collections')} · ${collections.length}` },
    { id: 'history', label: `${t('library.tabs.history')} · ${historyEps.length}` },
  ];

  return (
    <div className="pa-screen pa-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: '0 0 4px' }}>{t('library.title')}</h2>
          <p className="text-muted" style={{ fontSize: 'var(--text-base)', margin: 0 }}>
            {t('library.sub')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept=".opml,.xml,.json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
          <button type="button" className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
            <UploadSimple size={16} aria-hidden="true" />
            <span>{t('library.importOpml')}</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExportJson}>
            <DownloadSimple size={16} aria-hidden="true" />
            <span>{t('library.exportOpml')}</span>
          </button>
        </div>
      </div>

      <div style={{ position: 'relative', display: 'flex', gap: 0, borderBottom: '1px solid var(--color-divider)', marginBottom: 24, overflowX: 'auto' }}>
        {tabs.map((t) => {
          const on = libTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className="pa-btn-reset pa-tab"
              data-on={String(on)}
              style={{
                padding: '12px 20px 15px',
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontSize: 'var(--text-base)',
                whiteSpace: 'nowrap',
                color: on ? 'var(--color-text)' : 'var(--color-muted)',
              }}
              onClick={() => setLibTab(t.id)}
            >
              {t.label}
            </button>
          );
        })}
        <ActiveLine active={libTab} />
      </div>

      {libTab === 'saved' && (
        <div>
          {savedEpisodes.map((ep) => (
            <div
              key={ep.id}
              style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--color-divider)', alignItems: 'center' }}
            >
              <button
                type="button"
                className="pa-btn-reset"
                style={{ flex: 1, minWidth: 0, display: 'flex', gap: 16, alignItems: 'center', textAlign: 'start' }}
                onClick={() => openEp(ep.id)}
              >
                <div style={{ width: 56, height: 56, flex: 'none', display: 'grid', placeItems: 'center', background: ep.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)', color: ep.coverFg }}>{ep.mono}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{ep.title}</div>
                  <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }} dir="auto">
                    {ep.podName} · {ep.durLabel}
                  </div>
                </div>
              </button>
              <span className="tag tag-neutral">{tr(ep.difficulty)}</span>
              <button type="button" className="btn btn-icon btn-secondary" aria-label={tr('Remove {title} from saved', { title: ep.title })} onClick={() => toggleSave(`ep:${ep.id}`)}>
                <X size={16} />
              </button>
            </div>
          ))}
          {savedEpisodes.length === 0 && (
            <div style={{ border: '1px dashed var(--color-divider)', padding: 40, textAlign: 'center' }}>
              <h4>{tr('No saved episodes yet')}</h4>
              <p className="text-muted">{tr('Tap "Save episode" on any episode to keep it here.')}</p>
            </div>
          )}
        </div>
      )}

      {libTab === 'following' && (
        <div className="pa-grid-3">
          {followingPods.map((item) => (
            <div key={item.id} className="card">
              <button type="button" className="pa-btn-reset" style={{ display: 'flex', gap: 12, alignItems: 'center', textAlign: 'start' }} onClick={() => openPod(item.id)}>
                <div style={{ width: 72, height: 72, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)', color: item.coverFg }}>{item.mono}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="card-title" dir="auto">{item.name}</div>
                  <div className="card-meta">{tr(item.category)}</div>
                </div>
              </button>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ fontSize: 'var(--text-sm)' }}
                  onClick={() => {
                    if (following[item.id]) toggleFollow(item.id);
                    if (saved[`pod:${item.id}`]) toggleSave(`pod:${item.id}`);
                  }}
                >
                  {tr('Unfollow')}
                </button>
              </div>
            </div>
          ))}
          {followingPods.length === 0 && (
            <div style={{ border: '1px dashed var(--color-divider)', padding: 40, textAlign: 'center', gridColumn: '1 / -1' }}>
              <h4>{tr('Not following anyone yet')}</h4>
              <p className="text-muted">{tr('Follow a show or a person to see them here.')}</p>
            </div>
          )}
        </div>
      )}

      {libTab === 'collections' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', gap: 0, maxWidth: 420, border: '2px solid var(--color-text)' }}>
            <input
              className="input"
              aria-label={tr('New collection name')}
              style={{ border: 0 }}
              placeholder={t('library.newCollectionPlaceholder')}
              value={newColInput}
              onChange={(e) => setNewColInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  createCollection(newColInput);
                  setNewColInput('');
                }
              }}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                createCollection(newColInput);
                setNewColInput('');
              }}
            >
              {t('library.createBtn')}
            </button>
          </div>

          {collections.map((c) => {
            const items = c.items.map(epRow).filter(Boolean);
            const isEditing = editingId === c.id;
            return (
              <div key={c.id} style={{ borderTop: '2px solid var(--color-text)', paddingTop: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                  {isEditing ? (
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <input
                        className="input"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            renameCollection(c.id, editingName);
                            setEditingId(null);
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          renameCollection(c.id, editingName);
                          setEditingId(null);
                        }}
                      >
                        {tr('Save')}
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 style={{ margin: 0 }} dir="auto">{c.name}</h4>
                      <span className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                        {tr('{n} episodes', { n: items.length })}
                      </span>
                    </>
                  )}
                  <div style={{ marginInlineStart: 'auto', display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-icon btn-secondary"
                      aria-label={tr('Rename {name}', { name: c.name })}
                      onClick={() => {
                        setEditingId(c.id);
                        setEditingName(c.name);
                      }}
                    >
                      <PencilSimple size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-secondary"
                      aria-label={tr('Delete {name}', { name: c.name })}
                      onClick={() => deleteCollection(c.id)}
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>

                {items.map((ep) => (
                  <div
                    key={ep.id}
                    style={{ display: 'flex', gap: 14, padding: '10px 0', borderBottom: '1px solid var(--color-divider)', alignItems: 'center' }}
                  >
                    <button
                      type="button"
                      className="pa-btn-reset"
                      style={{ flex: 1, minWidth: 0, display: 'flex', gap: 14, alignItems: 'center', textAlign: 'start' }}
                      onClick={() => openEp(ep.id)}
                    >
                      <div style={{ width: 48, height: 48, flex: 'none', display: 'grid', placeItems: 'center', background: ep.coverBg }}>
                        <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', color: ep.coverFg }}>{ep.mono}</span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{ep.title}</div>
                        <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }} dir="auto">
                          {ep.podName} · {ep.durLabel}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-secondary"
                      aria-label={tr('Remove {title} from {name}', { title: ep.title, name: c.name })}
                      onClick={() => toggleEpInCol(c.id, ep.id)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                    {tr('No episodes in this collection yet.')}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {libTab === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {historyEps.map((ep) => (
            <button
              key={ep.id}
              type="button"
              className="pa-btn-reset"
              style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--color-divider)', alignItems: 'center', textAlign: 'start' }}
              onClick={() => openEp(ep.id)}
            >
              <div style={{ width: 56, height: 56, flex: 'none', display: 'grid', placeItems: 'center', background: ep.coverBg }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)', color: ep.coverFg }}>{ep.mono}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{ep.title}</div>
                <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }} dir="auto">
                  {ep.podName} · {ep.durLabel}
                </div>
              </div>
            </button>
          ))}
          {historyEps.length === 0 && (
            <div style={{ border: '1px dashed var(--color-divider)', padding: 40, textAlign: 'center' }}>
              <h4>{tr('No listening history yet')}</h4>
              <p className="text-muted">{tr('Play an episode to start building your history.')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

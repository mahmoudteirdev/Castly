import React, { useRef, useState } from 'react';
import { Download, Pencil, Trash2, Upload, X } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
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
          <p className="text-muted" style={{ fontSize: 15, margin: 0 }}>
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
            <Upload size={14} aria-hidden="true" />
            <span>{t('library.importOpml')}</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExportJson}>
            <Download size={14} aria-hidden="true" />
            <span>{t('library.exportOpml')}</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid var(--color-divider)', marginBottom: 24, overflowX: 'auto' }}>
        {tabs.map((t) => {
          const on = libTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className="pa-btn-reset"
              style={{
                padding: '12px 20px',
                fontFamily: 'var(--font-heading)',
                fontWeight: 800,
                fontSize: 14,
                whiteSpace: 'nowrap',
                borderBottom: `3px solid ${on ? 'var(--color-accent)' : 'transparent'}`,
                color: on ? 'var(--color-accent)' : 'var(--color-text)',
              }}
              onClick={() => setLibTab(t.id)}
            >
              {t.label}
            </button>
          );
        })}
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
                <div style={{ width: 48, height: 48, flex: 'none', display: 'grid', placeItems: 'center', background: ep.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15, color: ep.coverFg }}>{ep.mono}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16 }}>{ep.title}</div>
                  <div className="text-muted" style={{ fontSize: 13 }}>
                    {ep.podName} · {ep.durLabel}
                  </div>
                </div>
              </button>
              <span className="tag tag-neutral">{ep.difficulty}</span>
              <button type="button" className="btn btn-icon btn-secondary" aria-label={`Remove ${ep.title} from saved`} onClick={() => toggleSave(`ep:${ep.id}`)}>
                <X size={14} />
              </button>
            </div>
          ))}
          {savedEpisodes.length === 0 && (
            <div style={{ border: '2px dashed var(--color-divider)', padding: 40, textAlign: 'center' }}>
              <h4>No saved episodes yet</h4>
              <p className="text-muted">Tap &quot;Save episode&quot; on any episode to keep it here.</p>
            </div>
          )}
        </div>
      )}

      {libTab === 'following' && (
        <div className="pa-grid-3">
          {followingPods.map((item) => (
            <div key={item.id} className="card elev-sm">
              <button type="button" className="pa-btn-reset" style={{ display: 'flex', gap: 12, alignItems: 'center', textAlign: 'start' }} onClick={() => openPod(item.id)}>
                <div style={{ width: 52, height: 52, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 17, color: item.coverFg }}>{item.mono}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="card-kicker">{item.category}</div>
                  <div className="card-title">{item.name}</div>
                </div>
              </button>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ fontSize: 12 }}
                  onClick={() => {
                    if (following[item.id]) toggleFollow(item.id);
                    if (saved[`pod:${item.id}`]) toggleSave(`pod:${item.id}`);
                  }}
                >
                  Unfollow
                </button>
              </div>
            </div>
          ))}
          {followingPods.length === 0 && (
            <div style={{ border: '2px dashed var(--color-divider)', padding: 40, textAlign: 'center', gridColumn: '1 / -1' }}>
              <h4>Not following anyone yet</h4>
              <p className="text-muted">Follow a show or a person to see them here.</p>
            </div>
          )}
        </div>
      )}

      {libTab === 'collections' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', gap: 0, maxWidth: 420, border: '2px solid var(--color-text)' }}>
            <input
              className="input"
              aria-label="New collection name"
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
              <div key={c.id} style={{ border: '1px solid var(--color-divider)', padding: 18 }}>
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
                        Save
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 style={{ margin: 0 }}>{c.name}</h4>
                      <span className="text-muted" style={{ fontSize: 13 }}>
                        {items.length} episodes
                      </span>
                    </>
                  )}
                  <div style={{ marginInlineStart: 'auto', display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-icon btn-secondary"
                      aria-label={`Rename ${c.name}`}
                      onClick={() => {
                        setEditingId(c.id);
                        setEditingName(c.name);
                      }}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-secondary"
                      aria-label={`Delete ${c.name}`}
                      onClick={() => deleteCollection(c.id)}
                    >
                      <Trash2 size={14} />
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
                      <div style={{ width: 38, height: 38, flex: 'none', display: 'grid', placeItems: 'center', background: ep.coverBg }}>
                        <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 12, color: ep.coverFg }}>{ep.mono}</span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15 }}>{ep.title}</div>
                        <div className="text-muted" style={{ fontSize: 12 }}>
                          {ep.podName} · {ep.durLabel}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-secondary"
                      aria-label={`Remove ${ep.title} from ${c.name}`}
                      onClick={() => toggleEpInCol(c.id, ep.id)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="text-muted" style={{ fontSize: 13 }}>
                    No episodes in this collection yet.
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
              <div style={{ width: 44, height: 44, flex: 'none', display: 'grid', placeItems: 'center', background: ep.coverBg }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14, color: ep.coverFg }}>{ep.mono}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15 }}>{ep.title}</div>
                <div className="text-muted" style={{ fontSize: 13 }}>
                  {ep.podName} · {ep.durLabel}
                </div>
              </div>
            </button>
          ))}
          {historyEps.length === 0 && (
            <div style={{ border: '2px dashed var(--color-divider)', padding: 40, textAlign: 'center' }}>
              <h4>No listening history yet</h4>
              <p className="text-muted">Play an episode to start building your history.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

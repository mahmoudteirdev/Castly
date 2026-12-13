import React, { useEffect, useState } from 'react';
import { useCastly } from '../context/CastlyContext';
import { mono } from '../utils/format';

const SUBMIT_CATS = ['Technology', 'Business', 'Science', 'Society', 'Language', 'News', 'Comedy'];

export default function CreatorPage() {
  const {
    lang,
    pods,
    podById,
    episodes,
    podEpisodesMap,
    creatorPodId,
    setCreatorPodId,
    creatorTab,
    setCreatorTab,
    submitStep,
    setSubmitStep,
    submitUrl,
    setSubmitUrl,
    submitTitle,
    setSubmitTitle,
    submitCat,
    setSubmitCat,
    submitCreatorShow,
    updateCreatorProfile,
    openEp,
    openPod,
    toast,
  } = useCastly();

  const creatorPod = podById[creatorPodId] || pods[0];
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(creatorPod.name);
  const [editHost, setEditHost] = useState(creatorPod.host);
  const [editDesc, setEditDesc] = useState(creatorPod.desc);

  useEffect(() => {
    setEditName(creatorPod.name);
    setEditHost(creatorPod.host);
    setEditDesc(creatorPod.desc);
  }, [creatorPod]);

  const seedNum = creatorPod.name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const baseListens = Math.max(12, Math.round((creatorPod.episodes * 0.65) + (seedNum % 40)));
  const creatorStats = [
    { k: 'Listens (30d)', v: `${baseListens}.4k` },
    { k: 'Saves', v: `${(baseListens * 72).toLocaleString()}` },
    { k: 'Followers', v: `${(baseListens * 0.32).toFixed(1)}k` },
    { k: 'Completion', v: `${62 + (seedNum % 18)}%` },
  ];

  const creatorBars = Array.from({ length: 12 }, (_, i) => {
    const val = 35 + ((seedNum + i * 13) % 68);
    return {
      m: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i],
      h: Math.round((val / 103) * 100),
    };
  });

  const topCountry = creatorPod.countryLabel || 'United States';
  const extraCountries = ['United States', 'Germany', 'United Kingdom', 'Japan', 'Brazil'].filter((c) => c !== topCountry).slice(0, 4);
  const creatorCountries = [
    [topCountry, '42%', 96],
    [extraCountries[0], '22%', 54],
    [extraCountries[1], '14%', 34],
    [extraCountries[2], '12%', 28],
    [extraCountries[3], '10%', 22],
  ];

  const creatorEps = (podEpisodesMap[creatorPod.id] || [])
    .map((id) => episodes[id])
    .filter(Boolean);

  const handleSubmitNext = () => {
    if (submitStep === 0 && !submitUrl.trim()) {
      toast('Enter an RSS or show URL to continue');
      return;
    }
    if (submitStep === 1 && !submitTitle.trim()) {
      toast('Enter your show title to continue');
      return;
    }
    if (submitStep >= 3) {
      submitCreatorShow();
      return;
    }
    setSubmitStep((s) => s + 1);
  };

  return (
    <div className="pa-screen pa-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: '0 0 4px' }}>{lang === 'ar' ? 'استوديو صنّاع المحتوى' : 'Creator Studio'}</h2>
          <p className="text-muted" style={{ fontSize: 15, marginBottom: 20 }}>
            {lang === 'ar' ? 'تحليلات البودكاست، ملفك العام، وإضافة تغذية RSS مباشرة إلى Castly.' : 'Analytics, your public profile, and everything you need to grow on Castly.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label htmlFor="creator-show-select" className="card-kicker" style={{ margin: 0 }}>
            {lang === 'ar' ? 'البرنامج النشط' : 'Active show'}
          </label>
          <select
            id="creator-show-select"
            className="input"
            style={{ width: 'auto', minWidth: 200 }}
            value={creatorPod.id}
            onChange={(e) => setCreatorPodId(e.target.value)}
          >
            {pods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid var(--color-divider)', marginBottom: 28, overflowX: 'auto' }}>
        {[
          ['dashboard', lang === 'ar' ? 'لوحة التحليلات' : 'Dashboard'],
          ['profile', lang === 'ar' ? 'الملف العام' : 'Public profile'],
          ['submit', lang === 'ar' ? 'أضف بودكاست' : 'Submit a podcast'],
        ].map(([id, label]) => {
          const on = creatorTab === id;
          return (
            <button
              key={id}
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
              onClick={() => setCreatorTab(id)}
            >
              {label}
            </button>
          );
        })}
      </div>

      {creatorTab === 'dashboard' && (
        <div>
          <div className="card-kicker" style={{ marginBottom: 12 }}>
            {creatorPod.name} · last 30 days
          </div>
          <div className="pa-grid-4-tight" style={{ marginBottom: 28 }}>
            {creatorStats.map((st) => (
              <div key={st.k} style={{ background: 'var(--color-bg)', padding: 20 }}>
                <div className="card-kicker">{st.k}</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 28 }}>{st.v}</div>
              </div>
            ))}
          </div>

          <div className="pa-split-aside">
            <div>
              <h4 style={{ marginBottom: 14 }}>Monthly listens</h4>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 180, borderBottom: '2px solid var(--color-divider)' }}>
                {creatorBars.map((b, i) => (
                  <div key={`${b.m}-${i}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', height: '100%', gap: 6 }}>
                    <div style={{ width: '100%', background: 'var(--color-accent)', height: `${b.h}%` }} />
                    <span className="text-muted" style={{ fontSize: 10 }}>
                      {b.m}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ marginBottom: 14 }}>Top countries</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {creatorCountries.map(([c, p, w]) => (
                  <div key={c}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800 }}>{c}</span>
                      <span className="text-muted">{p}</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--color-neutral-300)' }}>
                      <div style={{ height: '100%', background: 'var(--color-accent)', width: `${w}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <h4 style={{ margin: '28px 0 12px' }}>Episode performance</h4>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {creatorEps.map((e) => (
              <button
                key={e.id}
                type="button"
                className="pa-btn-reset"
                style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-divider)', textAlign: 'start' }}
                onClick={() => openEp(e.id)}
              >
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15 }}>{e.title}</span>
                <span className="text-muted" style={{ fontSize: 14 }}>
                  {e.listens || '12.4k'} listens
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {creatorTab === 'profile' && (
        <div className="pa-split-aside">
          <div>
            <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 24 }}>
              <div
                style={{
                  width: 80,
                  height: 80,
                  flex: 'none',
                  display: 'grid',
                  placeItems: 'center',
                  background: 'var(--color-accent)',
                  color: 'var(--color-bg)',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 800,
                  fontSize: 28,
                }}
              >
                {mono(creatorPod.name)}
              </div>
              <div>
                <h3 style={{ margin: 0 }}>{creatorPod.name}</h3>
                <div className="text-muted" style={{ fontSize: 14 }}>
                  Hosted by {creatorPod.host} · {creatorPod.countryLabel}
                </div>
              </div>
            </div>

            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 520, border: '2px solid var(--color-divider)', padding: 18 }}>
                <div>
                  <label htmlFor="edit-show-name" className="card-kicker" style={{ display: 'block', marginBottom: 4 }}>
                    Show name
                  </label>
                  <input id="edit-show-name" className="input" value={editName} onChange={(e) => setEditName(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="edit-show-host" className="card-kicker" style={{ display: 'block', marginBottom: 4 }}>
                    Host
                  </label>
                  <input id="edit-show-host" className="input" value={editHost} onChange={(e) => setEditHost(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="edit-show-desc" className="card-kicker" style={{ display: 'block', marginBottom: 4 }}>
                    Description
                  </label>
                  <textarea id="edit-show-desc" className="input" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      updateCreatorProfile({ name: editName, host: editHost, desc: editDesc });
                      setEditing(false);
                    }}
                  >
                    Save changes
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p style={{ fontSize: 16, maxWidth: 520 }}>{creatorPod.desc}</p>
                <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(true)}>
                    Edit profile
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => openPod(creatorPod.id)}>
                    Preview as listener
                  </button>
                </div>
              </>
            )}
          </div>

          <aside className="card">
            <div className="card-kicker">Verification</div>
            <div className="card-title" style={{ fontSize: 16 }}>
              ✓ Verified creator
            </div>
            <p className="card-body">Verified creators appear in Podcast Radar and the Guest Marketplace.</p>
          </aside>
        </div>
      )}

      {creatorTab === 'submit' && (
        <div style={{ maxWidth: 680 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ flex: 1, height: 4, background: submitStep >= i ? 'var(--color-accent)' : 'var(--color-divider)' }} />
            ))}
          </div>
          <div className="card-kicker" style={{ marginBottom: 20 }}>
            Step {submitStep + 1} of 4
          </div>

          {submitStep === 0 && (
            <div>
              <h3 style={{ margin: '0 0 8px' }}>Paste your RSS or show URL</h3>
              <p className="text-muted" style={{ fontSize: 14, marginBottom: 16 }}>
                Castly fetches your episodes, artwork and metadata automatically.
              </p>
              <input
                className="input"
                aria-label="RSS or show URL"
                placeholder="https://feeds.example.com/my-show.xml"
                value={submitUrl}
                onChange={(e) => setSubmitUrl(e.target.value)}
              />
            </div>
          )}

          {submitStep === 1 && (
            <div>
              <h3 style={{ margin: '0 0 8px' }}>Confirm the details</h3>
              <p className="text-muted" style={{ fontSize: 14, marginBottom: 16 }}>
                We pulled this from {submitUrl || 'https://…'} — edit anything.
              </p>
              <div className="card-kicker" style={{ marginBottom: 6 }}>
                Show title
              </div>
              <input
                className="input"
                aria-label="Show title"
                placeholder="Your show title"
                value={submitTitle}
                onChange={(e) => setSubmitTitle(e.target.value)}
              />
            </div>
          )}

          {submitStep === 2 && (
            <div>
              <h3 style={{ margin: '0 0 8px' }}>Pick a category</h3>
              <p className="text-muted" style={{ fontSize: 14, marginBottom: 16 }}>
                This helps Castly place you in the right scenes and topic graphs.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {SUBMIT_CATS.map((c) => {
                  const on = c === submitCat;
                  return (
                    <button
                      key={c}
                      type="button"
                      className="pa-chip"
                      style={{
                        borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                        background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                        color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
                      }}
                      onClick={() => setSubmitCat(c)}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {submitStep === 3 && (
            <div>
              <div style={{ fontSize: 40, marginBottom: 8 }}>✓</div>
              <h3 style={{ margin: '0 0 8px' }}>Ready to submit</h3>
              <div className="card" style={{ marginTop: 8 }}>
                <div className="card-kicker">Review</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16 }}>{submitTitle || 'Your show title'}</div>
                <div className="text-muted" style={{ fontSize: 13 }}>
                  {submitCat} · {submitUrl || 'https://…'}
                </div>
              </div>
              <p className="text-muted" style={{ fontSize: 13, marginTop: 12 }}>
                Submitting publishes the show directly into your local Creator Studio and Castly catalog.
              </p>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
            {submitStep > 0 && (
              <button type="button" className="btn btn-secondary" onClick={() => setSubmitStep((s) => Math.max(0, s - 1))}>
                ← Back
              </button>
            )}
            <button type="button" className="btn btn-primary" style={{ marginInlineStart: 'auto' }} onClick={handleSubmitNext}>
              {submitStep >= 3 ? (lang === 'ar' ? 'نشر على Castly ←' : 'Publish to Castly →') : lang === 'ar' ? 'متابعة ←' : 'Continue →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import ActiveLine from '../components/ActiveLine';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { localizeCountry } from '../utils/languageUtils';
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
  const tr = createPhrase(lang);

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
      m: lang === 'ar' ? i + 1 : ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i],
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: '0 0 4px' }}>{lang === 'ar' ? 'استوديو صنّاع المحتوى' : 'Creator Studio'}</h2>
          <p className="text-muted" style={{ fontSize: 'var(--text-base)', margin: 0 }}>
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

      <div style={{ position: 'relative', display: 'flex', gap: 0, borderBottom: '1px solid var(--color-divider)', marginBottom: 28, overflowX: 'auto' }}>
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
              onClick={() => setCreatorTab(id)}
            >
              {label}
            </button>
          );
        })}
        <ActiveLine active={creatorTab} />
      </div>

      {creatorTab === 'dashboard' && (
        <div>
          <div className="card-kicker" style={{ marginBottom: 12 }}>
            {tr('{name} · last 30 days', { name: creatorPod.name })}
          </div>
          <div className="pa-meta-4" style={{ marginBottom: 28 }}>
            {creatorStats.map((st) => (
              <div key={st.k} style={{ paddingBottom: 16 }}>
                <div className="card-kicker">{tr(st.k)}</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)' }}>{st.v}</div>
              </div>
            ))}
          </div>

          <div className="pa-split-aside">
            <div>
              <h4 style={{ marginBottom: 14 }}>{tr('Monthly listens')}</h4>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 180, borderBottom: '1px solid var(--color-divider)' }}>
                {creatorBars.map((b, i) => (
                  <div key={`${b.m}-${i}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', height: '100%', gap: 6 }}>
                    <div style={{ width: '100%', background: 'var(--color-text)', height: `${b.h}%` }} />
                    <span className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                      {b.m}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ marginBottom: 14 }}>{tr('Top countries')}</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {creatorCountries.map(([c, p, w]) => (
                  <div key={c}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', marginBottom: 4 }}>
                      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{localizeCountry(lang, c)}</span>
                      <span className="text-muted">{p}</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--color-neutral-300)' }}>
                      <div style={{ height: '100%', background: 'var(--color-text)', width: `${w}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <h4 style={{ margin: '28px 0 12px' }}>{tr('Episode performance')}</h4>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {creatorEps.map((e) => (
              <button
                key={e.id}
                type="button"
                className="pa-btn-reset"
                style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-divider)', textAlign: 'start' }}
                onClick={() => openEp(e.id)}
              >
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{e.title}</span>
                <span className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
                  {tr('{n} listens', { n: e.listens || '12.4k' })}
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
                  background: 'var(--color-neutral-700)',
                  color: 'var(--color-bg)',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontSize: 'var(--text-lg)',
                }}
              >
                {mono(creatorPod.name)}
              </div>
              <div>
                <h3 style={{ margin: 0 }} dir="auto">{creatorPod.name}</h3>
                <div className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
                  {tr('Hosted by {name}', { name: creatorPod.host })} · {localizeCountry(lang, creatorPod.countryLabel)}
                </div>
              </div>
            </div>

            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 520 }}>
                <div>
                  <label htmlFor="edit-show-name" className="card-kicker" style={{ display: 'block', marginBottom: 4 }}>
                    {tr('Show name')}
                  </label>
                  <input id="edit-show-name" dir="auto" className="input" value={editName} onChange={(e) => setEditName(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="edit-show-host" className="card-kicker" style={{ display: 'block', marginBottom: 4 }}>
                    {tr('Host')}
                  </label>
                  <input id="edit-show-host" dir="auto" className="input" value={editHost} onChange={(e) => setEditHost(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="edit-show-desc" className="card-kicker" style={{ display: 'block', marginBottom: 4 }}>
                    {tr('Description')}
                  </label>
                  <textarea id="edit-show-desc" dir="auto" className="input" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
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
                    {tr('Save changes')}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
                    {tr('Cancel')}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p style={{ fontSize: 'var(--text-base)', maxWidth: 520 }} dir="auto">{creatorPod.desc}</p>
                <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(true)}>
                    {tr('Edit profile')}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => openPod(creatorPod.id)}>
                    {tr('Preview as listener')}
                  </button>
                </div>
              </>
            )}
          </div>

          <aside className="card">
            <div className="card-title" style={{ fontSize: 'var(--text-base)' }}>
              {tr('✓ Verified creator')}
            </div>
            <p className="card-body">{tr('Verified creators appear in Podcast Radar and the Guest Marketplace.')}</p>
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
            {tr('Step {n} of 4', { n: submitStep + 1 })}
          </div>

          {submitStep === 0 && (
            <div>
              <h3 style={{ margin: '0 0 8px' }}>{tr('Paste your RSS or show URL')}</h3>
              <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 16 }}>
                {tr('Castly fetches your episodes, artwork and metadata automatically.')}
              </p>
              <input
                className="input"
                aria-label={tr('RSS or show URL')}
                placeholder="https://feeds.example.com/my-show.xml"
                value={submitUrl}
                onChange={(e) => setSubmitUrl(e.target.value)}
              />
            </div>
          )}

          {submitStep === 1 && (
            <div>
              <h3 style={{ margin: '0 0 8px' }}>{tr('Confirm the details')}</h3>
              <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 16 }}>
                {tr('We pulled this from {url} — edit anything.', { url: submitUrl || 'https://…' })}
              </p>
              <div className="card-kicker" style={{ marginBottom: 6 }}>
                {tr('Show title')}
              </div>
              <input
                className="input"
                aria-label={tr('Show title')}
                placeholder={tr('Your show title')}
                value={submitTitle}
                onChange={(e) => setSubmitTitle(e.target.value)}
              />
            </div>
          )}

          {submitStep === 2 && (
            <div>
              <h3 style={{ margin: '0 0 8px' }}>{tr('Pick a category')}</h3>
              <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 16 }}>
                {tr('This helps Castly place you in the right scenes and topic graphs.')}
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
                      {tr(c)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {submitStep === 3 && (
            <div>
              <h3 style={{ margin: '0 0 8px' }}>{tr('Ready to submit')}</h3>
              <div className="card" style={{ marginTop: 8 }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>{submitTitle || tr('Your show title')}</div>
                <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                  {tr(submitCat)} · {submitUrl || 'https://…'}
                </div>
              </div>
              <p className="text-muted" style={{ fontSize: 'var(--text-sm)', marginTop: 12 }}>
                {tr('Submitting publishes the show directly into your local Creator Studio and Castly catalog.')}
              </p>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
            {submitStep > 0 && (
              <button type="button" className="btn btn-secondary" onClick={() => setSubmitStep((s) => Math.max(0, s - 1))}>
                {tr('← Back')}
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

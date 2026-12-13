import React from 'react';
import { useCastly } from '../context/CastlyContext';
import { cover, fmt, mono } from '../utils/format';
import { translateCategory } from '../i18n/translations';

export default function DailyPage() {
  const { lang, t, podById, episodes, decoPod, openPod, openEp, go } = useCastly();

  const todayLabel = new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const dailyPods = (
    lang === 'ar'
      ? [
          ['thmanyah_fnjan', 'حوارات عربية عميقة تتصدر القوائم الأسبوعية في العالم العربي.'],
          ['ilmi_jiddan', 'تبسيط العلوم والذكاء الاصطناعي باللغة العربية في حلقات سريعة.'],
          ['ramallah', 'قصص إنسانية وريادة أعمال من فلسطين والعالم العربي.'],
        ]
      : [
          ['tokyo', 'Because you follow AI shows, this Tokyo tech scene pick is trending.'],
          ['maple', 'Founders you save keep recommending this Canadian venture show.'],
          ['mindgap', 'A high-rated psychology show matched to your saved episodes.'],
        ]
  )
    .map(([id, reason]) => {
      const p = decoPod(podById[id]);
      return p ? { ...p, reason } : null;
    })
    .filter(Boolean);

  const dailyEps = (
    lang === 'ar'
      ? [
          ['fnjan_ep1', 'Technology'],
          ['ilmi_ep1', 'Artificial Intelligence'],
          ['swalif_ep1', 'Business'],
          ['abajora_ep1', 'Culture'],
          ['ramallah_story', 'Society'],
        ]
      : [
          ['agents', 'Artificial Intelligence'],
          ['startups', 'Startups'],
          ['llm', 'Machine Learning'],
          ['ml_plain', 'Science'],
          ['dealmemo_week', 'Venture Capital'],
        ]
  )
    .map(([eid, topic]) => {
      const e = episodes[eid];
      if (!e) return null;
      const p = decoPod(podById[e.podId]);
      const c = cover(p?._i ?? 0);
      return {
        id: eid,
        title: lang === 'ar' && e.titleAr ? e.titleAr : e.title,
        podName: p.name,
        durLabel: fmt(e.dur),
        topic: translateCategory(lang, topic),
        mono: p.mono || mono(p.name),
        coverBg: c.bg,
        coverFg: c.fg,
      };
    })
    .filter(Boolean);

  return (
    <div className="pa-screen pa-page">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div className="card-kicker">{todayLabel}</div>
          <h2 style={{ margin: 0 }}>{t('daily.title')}</h2>
        </div>
        <span className="text-muted" style={{ fontSize: 14 }}>
          {t('daily.sub')}
        </span>
      </div>
      <div className="hr" />

      <div style={{ marginBottom: 32 }}>
        <h4 style={{ marginBottom: 14 }}>{t('daily.recShows')}</h4>
        <div className="pa-grid-3">
          {dailyPods.map((item) => (
            <button
              key={item.id}
              type="button"
              className="card elev-sm pa-btn-reset"
              style={{ textAlign: 'start' }}
              onClick={() => openPod(item.id)}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 52, height: 52, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 18, color: item.coverFg }}>{item.mono}</span>
                </div>
                <div>
                  <div className="card-kicker">{translateCategory(lang, item.category)}</div>
                  <div className="card-title">{item.name}</div>
                </div>
              </div>
              <p className="card-body">{item.reason}</p>
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 32 }}>
        <h4 style={{ marginBottom: 14 }}>{t('daily.recEpisodes')}</h4>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {dailyEps.map((ep) => (
            <button
              key={ep.id}
              type="button"
              className="pa-btn-reset"
              style={{
                display: 'flex',
                gap: 16,
                padding: '14px 0',
                borderBottom: '1px solid var(--color-divider)',
                alignItems: 'center',
                textAlign: 'start',
              }}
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
              <span className="tag tag-neutral" style={{ flex: 'none' }}>
                {ep.topic}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="pa-grid-3">
        <button
          type="button"
          className="card pa-btn-reset"
          style={{ borderInlineStart: '3px solid var(--color-accent)', textAlign: 'start' }}
          onClick={() => openPod('ramallah')}
        >
          <div className="card-kicker">{lang === 'ar' ? 'جوهرة اليوم' : 'Hidden gem of the day'}</div>
          <div className="card-title">Ramallah Voices</div>
          <p className="card-body">
            {lang === 'ar' ? 'تقييم العمق 93 — قصص يومية وريادة أعمال من فلسطين.' : 'Gem score 93 — everyday stories and enterprise from Palestine.'}
          </p>
        </button>

        <button type="button" className="card pa-btn-reset" style={{ textAlign: 'start' }} onClick={() => openPod('paris')}>
          <div className="card-kicker">{lang === 'ar' ? 'مبدع جديد' : 'New creator'}</div>
          <div className="card-title">Élise Moreau</div>
          <p className="card-body">
            {lang === 'ar' ? 'انضم حديثاً — مقدمة Paris Tech للتقنية العميقة.' : 'Just joined — host of Paris Tech, the European view on deep tech.'}
          </p>
        </button>

        <button type="button" className="card pa-btn-reset" style={{ textAlign: 'start' }} onClick={() => go('learning')}>
          <div className="card-kicker">{lang === 'ar' ? 'توصية تعلّم' : 'Learning recommendation'}</div>
          <div className="card-title">{lang === 'ar' ? 'تعلّم الذكاء الاصطناعي' : 'Learn Artificial Intelligence'}</div>
          <p className="card-body">
            {lang === 'ar' ? 'مسار منظم من 9 حلقات من البداية حتى الاحتراف.' : 'A 9-episode structured path, beginner to advanced. Continue where you left off.'}
          </p>
        </button>
      </div>
    </div>
  );
}

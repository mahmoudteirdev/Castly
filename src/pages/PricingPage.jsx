import React from 'react';
import { useCastly } from '../context/CastlyContext';

export default function PricingPage() {
  const { lang, t, go, setAuthMode, setSelectedPlan } = useCastly();

  const choosePlan = (plan) => {
    setSelectedPlan(plan);
    setAuthMode('signup');
    go('auth');
  };

  return (
    <div className="pa-screen pa-page" style={{ paddingTop: 44, paddingBottom: 64 }}>
      <h1 style={{ fontSize: 48, margin: '0 0 8px' }}>{t('pricing.title')}</h1>
      <p className="text-muted" style={{ fontSize: 16, marginBottom: 36, maxWidth: 560 }}>
        {t('pricing.sub')}
      </p>

      <div className="pa-grid-3-tight" style={{ borderColor: 'var(--color-text)' }}>
        <div style={{ background: 'var(--color-bg)', padding: 32, display: 'flex', flexDirection: 'column' }}>
          <div className="card-kicker">{t('pricing.free')}</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 44, lineHeight: 1 }}>$0</div>
          <div className="text-muted" style={{ fontSize: 13, marginBottom: 20 }}>
            {lang === 'ar' ? 'مجاناً للأبد' : 'forever'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, flex: 1 }}>
            <div>✓ {lang === 'ar' ? 'بحث واكتشاف كامل وأطلس الدول' : 'Full discovery & Global Atlas'}</div>
            <div>✓ {lang === 'ar' ? 'البحث بالوصف واللغة الطبيعية' : 'Natural-language search'}</div>
            <div>✓ {lang === 'ar' ? 'حفظ البرامج ومتابعتها' : 'Save & follow'}</div>
            <div>✓ {lang === 'ar' ? 'تشغيل تغذيات RSS المفتوحة' : 'Open RSS audio & AI summaries'}</div>
          </div>
          <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 24 }} onClick={() => choosePlan('Free')}>
            {t('pricing.choosePlan')}
          </button>
        </div>

        <div style={{ background: 'var(--color-text)', color: 'var(--color-bg)', padding: 32, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="card-kicker" style={{ color: 'var(--color-accent-400)' }}>
              {t('pricing.pro')}
            </span>
            <span className="tag" style={{ background: 'var(--color-accent)', color: 'var(--color-bg)' }}>
              {lang === 'ar' ? 'الأكثر طلباً' : 'Popular'}
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 44, lineHeight: 1 }}>$8</div>
          <div style={{ opacity: 0.65, fontSize: 13, marginBottom: 20 }}>{lang === 'ar' ? 'شهرياً' : 'per month'}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, flex: 1 }}>
            <div>✓ {lang === 'ar' ? 'كل مزايا الباقة المجانية' : 'Everything in Free'}</div>
            <div>✓ {lang === 'ar' ? 'محادثة ذكية مع أي حلقة' : 'AI chat with any episode'}</div>
            <div>✓ {lang === 'ar' ? 'ملخصات صوتية وموجزات يومية' : 'Audio summaries & briefings'}</div>
            <div>✓ {lang === 'ar' ? 'مسارات التعلّم وخريطة المفاهيم' : 'Learning paths & knowledge graph'}</div>
          </div>
          <button type="button" className="btn btn-primary btn-block" style={{ marginTop: 24 }} onClick={() => choosePlan('Plus')}>
            {t('pricing.choosePlan')}
          </button>
        </div>

        <div style={{ background: 'var(--color-bg)', padding: 32, display: 'flex', flexDirection: 'column' }}>
          <div className="card-kicker">{t('pricing.team')}</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 44, lineHeight: 1 }}>$29</div>
          <div className="text-muted" style={{ fontSize: 13, marginBottom: 20 }}>
            {lang === 'ar' ? 'شهرياً لكل برنامج' : 'per month, per show'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, flex: 1 }}>
            <div>✓ {lang === 'ar' ? 'لوحة نمو وتحليلات الاستماع' : 'Growth dashboard & analytics'}</div>
            <div>✓ {lang === 'ar' ? 'توزيع الجمهور حسب الدول' : 'Audience geography'}</div>
            <div>✓ {lang === 'ar' ? 'معاينة واختبار تغذية RSS' : 'RSS submission & inspection'}</div>
          </div>
          <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 24 }} onClick={() => go('creator')}>
            {t('creator.kicker')}
          </button>
        </div>
      </div>

      <div className="pa-grid-3" style={{ border: '2px solid var(--color-divider)', padding: 28, marginTop: 32 }}>
        <div>
          <div className="card-kicker">Business model</div>
          <p className="card-body" style={{ margin: '6px 0 0' }}>
            Freemium consumer subscriptions (Plus) plus creator SaaS (Studio) and, later, guest/jobs marketplace fees.
          </p>
        </div>
        <div>
          <div className="card-kicker">Why it works</div>
          <p className="card-body" style={{ margin: '6px 0 0' }}>
            Discovery is free to drive scale; intelligence features convert power listeners; creators pay for the audience Castly sends them.
          </p>
        </div>
        <div>
          <div className="card-kicker">Market</div>
          <p className="card-body" style={{ margin: '6px 0 0' }}>
            500M+ monthly podcast listeners and 4M+ shows — discovery and analytics remain badly unsolved.
          </p>
        </div>
      </div>
    </div>
  );
}

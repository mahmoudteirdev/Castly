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
      <h1 style={{ fontSize: 'var(--text-2xl)', margin: '0 0 8px' }}>{t('pricing.title')}</h1>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 36, maxWidth: 560 }}>
        {t('pricing.sub')}
      </p>

      <div className="pa-grid-3-tight" style={{ borderColor: 'var(--color-text)' }}>
        <div style={{ background: 'var(--color-bg)', padding: 32, display: 'flex', flexDirection: 'column' }}>
          <h3>{t('pricing.free')}</h3>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-xl)', lineHeight: 1 }}>$0</div>
          <div className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 20 }}>
            {lang === 'ar' ? 'مجاناً للأبد' : 'forever'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--text-base)', flex: 1 }}>
            <div>{lang === 'ar' ? 'بحث واكتشاف كامل وأطلس الدول' : 'Full discovery & Global Atlas'}</div>
            <div>{lang === 'ar' ? 'البحث بالوصف واللغة الطبيعية' : 'Natural-language search'}</div>
            <div>{lang === 'ar' ? 'حفظ البرامج ومتابعتها' : 'Save & follow'}</div>
            <div>{lang === 'ar' ? 'تشغيل تغذيات RSS المفتوحة' : 'Open RSS audio & AI summaries'}</div>
          </div>
          <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 24 }} onClick={() => choosePlan('Free')}>
            {t('pricing.choosePlan')}
          </button>
        </div>

        <div style={{ background: 'var(--color-text)', color: 'var(--color-bg)', padding: 32, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ color: 'var(--color-bg)' }}>{t('pricing.pro')}</h3>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-xl)', lineHeight: 1 }}>$8</div>
          <div style={{ opacity: 0.65, fontSize: 'var(--text-sm)', marginBottom: 20 }}>{lang === 'ar' ? 'شهرياً' : 'per month'}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--text-base)', flex: 1 }}>
            <div>{lang === 'ar' ? 'كل مزايا الباقة المجانية' : 'Everything in Free'}</div>
            <div>{lang === 'ar' ? 'محادثة ذكية مع أي حلقة' : 'AI chat with any episode'}</div>
            <div>{lang === 'ar' ? 'ملخصات صوتية وموجزات يومية' : 'Audio summaries & briefings'}</div>
            <div>{lang === 'ar' ? 'مسارات التعلّم وخريطة المفاهيم' : 'Learning paths & knowledge graph'}</div>
          </div>
          <button type="button" className="btn btn-primary btn-block" style={{ marginTop: 24 }} onClick={() => choosePlan('Plus')}>
            {t('pricing.choosePlan')}
          </button>
        </div>

        <div style={{ background: 'var(--color-bg)', padding: 32, display: 'flex', flexDirection: 'column' }}>
          <h3>{t('pricing.team')}</h3>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-xl)', lineHeight: 1 }}>$29</div>
          <div className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 20 }}>
            {lang === 'ar' ? 'شهرياً لكل برنامج' : 'per month, per show'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--text-base)', flex: 1 }}>
            <div>{lang === 'ar' ? 'لوحة نمو وتحليلات الاستماع' : 'Growth dashboard & analytics'}</div>
            <div>{lang === 'ar' ? 'توزيع الجمهور حسب الدول' : 'Audience geography'}</div>
            <div>{lang === 'ar' ? 'معاينة واختبار تغذية RSS' : 'RSS submission & inspection'}</div>
          </div>
          <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 24 }} onClick={() => go('creator')}>
            {t('creator.kicker')}
          </button>
        </div>
      </div>
    </div>
  );
}

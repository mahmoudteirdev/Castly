import React from 'react';
import { useCastly } from '../context/CastlyContext';

export default function PricingPage() {
  const { go, setAuthMode, setSelectedPlan } = useCastly();

  const choosePlan = (plan) => {
    setSelectedPlan(plan);
    setAuthMode('signup');
    go('auth');
  };

  return (
    <div className="pa-screen pa-page" style={{ paddingTop: 44, paddingBottom: 64 }}>
      <h1 style={{ fontSize: 48, margin: '0 0 8px' }}>Simple pricing</h1>
      <p className="text-muted" style={{ fontSize: 16, marginBottom: 36, maxWidth: 560 }}>
        Start free. Upgrade when Castly becomes part of how you listen. Creators get their own studio.
      </p>

      <div className="pa-grid-3-tight" style={{ borderColor: 'var(--color-text)' }}>
        <div style={{ background: 'var(--color-bg)', padding: 32, display: 'flex', flexDirection: 'column' }}>
          <div className="card-kicker">Free</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 44, lineHeight: 1 }}>$0</div>
          <div className="text-muted" style={{ fontSize: 13, marginBottom: 20 }}>
            forever
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, flex: 1 }}>
            <div>✓ Full discovery &amp; Global Atlas</div>
            <div>✓ Natural-language search</div>
            <div>✓ Save &amp; follow</div>
            <div>✓ AI episode summaries</div>
          </div>
          <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 24 }} onClick={() => choosePlan('Free')}>
            Get started
          </button>
        </div>

        <div style={{ background: 'var(--color-text)', color: 'var(--color-bg)', padding: 32, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="card-kicker" style={{ color: 'var(--color-accent-400)' }}>
              Plus
            </span>
            <span className="tag" style={{ background: 'var(--color-accent)', color: 'var(--color-bg)' }}>
              Popular
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 44, lineHeight: 1 }}>$8</div>
          <div style={{ opacity: 0.65, fontSize: 13, marginBottom: 20 }}>per month</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, flex: 1 }}>
            <div>✓ Everything in Free</div>
            <div>✓ AI chat with any episode</div>
            <div>✓ Audio summaries &amp; briefings</div>
            <div>✓ Learning paths &amp; knowledge graph</div>
            <div>✓ Explain-for-any-level</div>
          </div>
          <button type="button" className="btn btn-primary btn-block" style={{ marginTop: 24 }} onClick={() => choosePlan('Plus')}>
            Start Plus
          </button>
        </div>

        <div style={{ background: 'var(--color-bg)', padding: 32, display: 'flex', flexDirection: 'column' }}>
          <div className="card-kicker">Studio</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 44, lineHeight: 1 }}>$29</div>
          <div className="text-muted" style={{ fontSize: 13, marginBottom: 20 }}>
            per month, per show
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, flex: 1 }}>
            <div>✓ Growth dashboard &amp; analytics</div>
            <div>✓ Audience geography</div>
            <div>✓ Guest marketplace access</div>
            <div>✓ Podcast Radar placement</div>
            <div>✓ Submission &amp; distribution</div>
          </div>
          <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 24 }} onClick={() => go('creator')}>
            Open Creator Studio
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

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature as topoFeature } from 'topojson-client';
import countriesTopo from 'world-atlas/countries-110m.json';
import { ArrowCounterClockwise, MagnifyingGlassMinus, MagnifyingGlassPlus } from './icons';
import { COUNTRY_STATS, getCountryDisplayName } from '../data/atlas';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';

function mapColor({ st, curatedCount }) {
  const s = getComputedStyle(document.documentElement);
  const v = (n) => s.getPropertyValue(n).trim();
  if (!st) return v('--color-neutral-300') || '#d7d3d3';
  if (curatedCount > 0 && st.hasAppleChart) return v('--color-accent-600') || '#ab210b';
  if (curatedCount > 0 || st.langCode === 'ar') return v('--color-accent-500') || '#e0452b';
  if (st.hasAppleChart) return v('--color-accent-300') || '#ffc4b8';
  return v('--color-accent-200') || '#ffe0d9';
}

export default function AtlasMap({ selectedCountry, onSelectCountry }) {
  const { lang, pods } = useCastly();
  const tr = createPhrase(lang);
  const wrapRef = useRef(null);
  const svgContainerRef = useRef(null);
  const zoomRef = useRef(null);
  const svgSelRef = useRef(null);
  const world = useMemo(() => topoFeature(countriesTopo, countriesTopo.objects.countries).features, []);
  const [hoverInfo, setHoverInfo] = useState(null);
  const [width, setWidth] = useState(860);

  const curatedCounts = useMemo(() => {
    const map = {};
    pods.forEach((p) => {
      if (p.geo) map[p.geo] = (map[p.geo] || 0) + 1;
    });
    return map;
  }, [pods]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width;
      if (w && Math.abs(w - width) > 8) setWidth(Math.round(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  useEffect(() => {
    const container = svgContainerRef.current;
    if (!container || !world) return;

    const w = Math.max(320, width);
    const h = Math.max(340, Math.round(w * 0.52));
    container.innerHTML = '';

    const svg = d3
      .select(container)
      .append('svg')
      .attr('width', '100%')
      .attr('height', h)
      .attr('viewBox', `0 0 ${w} ${h}`)
      .style('display', 'block');

    const rootG = svg.append('g');
    const proj = d3.geoNaturalEarth1().fitSize([w - 8, h - 8], { type: 'Sphere' });
    const path = d3.geoPath(proj);

    rootG
      .append('path')
      .attr('d', path({ type: 'Sphere' }))
      .style('fill', 'var(--color-surface)')
      .style('stroke', 'var(--color-divider)')
      .style('stroke-width', '1px');

    const countriesG = rootG.append('g');
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || '#c8280f';

    countriesG
      .selectAll('path.country')
      .data(world)
      .enter()
      .append('path')
      .attr('class', 'country')
      .attr('d', path)
      .style('stroke', 'var(--color-bg)')
      .style('stroke-width', '0.6px')
      .style('cursor', 'pointer')
      .style('fill', (d) => {
        const name = d.properties.name;
        if (name === selectedCountry) return accent;
        const st = COUNTRY_STATS[name];
        return mapColor({ st, curatedCount: curatedCounts[name] || 0 });
      })
      .on('mouseenter', function (_event, d) {
        d3.select(this).style('stroke', 'var(--color-text)').style('stroke-width', '1.2px').raise();
        const name = d.properties.name;
        const st = COUNTRY_STATS[name];
        const count = curatedCounts[name] || 0;
        const label = getCountryDisplayName(name, lang);
        const langs = st ? (lang === 'ar' ? st.langsAr : st.langs) : '';
        setHoverInfo({
          name: label,
          count,
          langs,
          hasLive: Boolean(st?.hasAppleChart),
        });
      })
      .on('mouseleave', function () {
        d3.select(this).style('stroke', 'var(--color-bg)').style('stroke-width', '0.6px');
        setHoverInfo(null);
      })
      .on('click', (_event, d) => {
        onSelectCountry(d.properties.name);
      });

    const zoom = d3
      .zoom()
      .scaleExtent([1, 6])
      .on('zoom', (event) => {
        rootG.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomRef.current = zoom;
    svgSelRef.current = svg;
  }, [world, width, selectedCountry, onSelectCountry, curatedCounts, lang]);

  const handleZoom = (factor) => {
    if (svgSelRef.current && zoomRef.current) {
      svgSelRef.current.transition().duration(200).call(zoomRef.current.scaleBy, factor);
    }
  };

  const handleResetZoom = () => {
    if (svgSelRef.current && zoomRef.current) {
      svgSelRef.current.transition().duration(250).call(zoomRef.current.transform, d3.zoomIdentity);
    }
  };

  const legend =
    lang === 'ar'
      ? [
          { label: 'مختارات وقوائم محلية', color: 'var(--color-accent-600)' },
          { label: 'المشهد العربي', color: 'var(--color-accent-500)' },
          { label: 'قوائم الدول', color: 'var(--color-accent-300)' },
          { label: 'استكشف', color: 'var(--color-neutral-300)' },
        ]
      : [
          { label: 'Featured & Charts', color: 'var(--color-accent-600)' },
          { label: 'Arab Scene', color: 'var(--color-accent-500)' },
          { label: 'Regional Charts', color: 'var(--color-accent-300)' },
          { label: 'Explore', color: 'var(--color-neutral-300)' },
        ];

  return (
    <div ref={wrapRef} style={{ background: 'var(--color-bg)', position: 'relative', minHeight: 420 }}>
      <div ref={svgContainerRef} style={{ width: '100%' }} />

      <>
        <div style={{ position: 'absolute', top: 12, insetInlineEnd: 12, display: 'flex', gap: 4 }}>
          <button type="button" className="btn btn-secondary btn-icon" style={{ background: 'var(--color-bg)' }} aria-label={tr('Zoom in')} onClick={() => handleZoom(1.4)}>
            <MagnifyingGlassPlus size={16} />
          </button>
          <button type="button" className="btn btn-secondary btn-icon" style={{ background: 'var(--color-bg)' }} aria-label={tr('Zoom out')} onClick={() => handleZoom(0.7)}>
            <MagnifyingGlassMinus size={16} />
          </button>
          <button type="button" className="btn btn-secondary btn-icon" style={{ background: 'var(--color-bg)' }} aria-label={tr('Reset zoom')} onClick={handleResetZoom}>
            <ArrowCounterClockwise size={16} />
          </button>
        </div>

        {hoverInfo && (
          <div
            style={{
              position: 'absolute',
              top: 12,
              insetInlineStart: 12,
              background: 'var(--color-text)',
              color: 'var(--color-bg)',
              padding: '6px 12px',
              fontSize: 'var(--text-sm)',
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              pointerEvents: 'none',
            }}
          >
            {hoverInfo.name}
            {hoverInfo.langs ? ` · ${hoverInfo.langs}` : ''}
            {hoverInfo.count > 0
              ? ` · ${hoverInfo.count} ${lang === 'ar' ? 'برامج مختارة' : 'featured'}`
              : hoverInfo.hasLive
                ? ` · ${lang === 'ar' ? 'قوائم الدول' : 'Top charts'}`
                : ''}
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            insetInlineStart: 16,
            bottom: 14,
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
            alignItems: 'center',
            background: 'var(--color-bg)',
            border: '1px solid var(--color-divider)',
            padding: '8px 12px',
          }}
        >
          <span className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
            {lang === 'ar' ? 'التغطية' : 'Coverage'}
          </span>
          {legend.map((l) => (
            <span key={l.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 'var(--text-sm)' }}>
              <span style={{ width: 10, height: 10, background: l.color, display: 'inline-block' }} />
              {l.label}
            </span>
          ))}
        </div>
      </>
    </div>
  );
}

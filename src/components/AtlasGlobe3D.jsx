import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as d3 from 'd3';
import { feature as topoFeature } from 'topojson-client';
import countriesTopo from 'world-atlas/countries-110m.json';
import { ArrowCounterClockwise, MagnifyingGlassMinus, MagnifyingGlassPlus } from './icons';
import { COUNTRY_STATS, getCountryDisplayName } from '../data/atlas';
import { useCastly } from '../context/CastlyContext';
import { createSafeRenderer, disposeScene, getThemePalette, isWebGLAvailable, latLonToVector3 } from '../utils/threeUtils';

const GLOBE_RADIUS = 1.45;

const HUB_ARCS = [
  ['Saudi Arabia', 'Egypt'],
  ['Saudi Arabia', 'United Arab Emirates'],
  ['Palestine', 'Jordan'],
  ['United States of America', 'United Kingdom'],
  ['France', 'Germany'],
  ['Japan', 'South Korea'],
];

function buildOutlinePositions(rings, radius) {
  const pts = [];
  rings.forEach((ring) => {
    for (let i = 0; i < ring.length - 1; i += 1) {
      const [lon1, lat1] = ring[i];
      const [lon2, lat2] = ring[i + 1];
      const p1 = latLonToVector3(lat1, lon1, radius);
      const p2 = latLonToVector3(lat2, lon2, radius);
      pts.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  });
  return pts;
}

export default function AtlasGlobe3D({ selectedCountry, onSelectCountry }) {
  const { lang, pods } = useCastly();
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const markersRef = useRef([]);
  const [hoverInfo, setHoverInfo] = useState(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const webglOk = useMemo(() => isWebGLAvailable(), []);

  const features = useMemo(() => topoFeature(countriesTopo, countriesTopo.objects.countries).features, []);

  const curatedCounts = useMemo(() => {
    const map = {};
    pods.forEach((p) => {
      if (p.geo) map[p.geo] = (map[p.geo] || 0) + 1;
    });
    return map;
  }, [pods]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglOk) return undefined;

    const palette = getThemePalette();
    const width = Math.max(320, container.clientWidth || 760);
    const height = Math.max(400, Math.round(Math.min(560, width * 0.62)));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0.3, 1.1, 3.8);
    cameraRef.current = camera;

    const renderer = createSafeRenderer(container, width, height);
    if (!renderer) {
      setWebglFailed(true);
      return undefined;
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.2;
    controls.maxDistance = 5.4;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.55;
    controlsRef.current = controls;

    // Lighting
    scene.add(new THREE.AmbientLight('#ffffff', 0.9));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.1);
    keyLight.position.set(4, 3, 4);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(palette.accentSoft, 0.45);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Core editorial sphere
    const sphereGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 48, 48);
    const sphereMat = new THREE.MeshPhongMaterial({
      color: '#171716',
      emissive: '#0c0c0b',
      shininess: 14,
      transparent: true,
      opacity: 0.96,
    });
    globeGroup.add(new THREE.Mesh(sphereGeo, sphereMat));

    // Subtle atmospheric rim wireframe
    const atmosGeo = new THREE.SphereGeometry(GLOBE_RADIUS + 0.025, 32, 24);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: palette.divider,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    globeGroup.add(new THREE.Mesh(atmosGeo, atmosMat));

    // Country coastlines from TopoJSON
    const basePts = [];
    const activePts = [];
    const centroids = {};

    features.forEach((feat) => {
      const name = feat.properties?.name;
      const isCovered = Boolean(COUNTRY_STATS[name]);
      const geom = feat.geometry;
      if (!geom) return;

      const target = isCovered ? activePts : basePts;
      if (geom.type === 'Polygon') {
        target.push(...buildOutlinePositions(geom.coordinates, GLOBE_RADIUS + 0.006));
      } else if (geom.type === 'MultiPolygon') {
        geom.coordinates.forEach((poly) => {
          target.push(...buildOutlinePositions(poly, GLOBE_RADIUS + 0.006));
        });
      }

      if (isCovered) {
        const [lon, lat] = d3.geoCentroid(feat);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          centroids[name] = { lat, lon };
        }
      }
    });

    const addLines = (positions, color, opacity) => {
      if (!positions.length) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      globeGroup.add(new THREE.LineSegments(geo, mat));
    };

    addLines(basePts, '#6c6a67', 0.38);
    addLines(activePts, '#e8e4df', 0.78);

    // Country beacons
    const markerMeshes = [];
    const haloMeshes = [];

    Object.entries(centroids).forEach(([name, { lat, lon }]) => {
      const pos = latLonToVector3(lat, lon, GLOBE_RADIUS + 0.02);
      const isSelected = name === selectedCountry;
      const count = curatedCounts[name] || 0;
      const radius = isSelected ? 0.036 : count > 0 ? 0.028 : 0.021;

      const geo = new THREE.SphereGeometry(radius, 14, 14);
      const mat = new THREE.MeshBasicMaterial({
        color: isSelected ? '#ffffff' : palette.accentSoft,
      });
      const marker = new THREE.Mesh(geo, mat);
      marker.position.copy(pos);
      marker.userData = { countryName: name };
      globeGroup.add(marker);
      markerMeshes.push(marker);

      // Halo ring facing outward
      const ringGeo = new THREE.RingGeometry(radius * 1.35, radius * 1.85, 20);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isSelected ? '#ffffff' : palette.accentSoft,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isSelected ? 0.85 : 0.45,
      });
      const halo = new THREE.Mesh(ringGeo, ringMat);
      halo.position.copy(pos.clone().multiplyScalar(1.003));
      halo.lookAt(pos.clone().multiplyScalar(2));
      globeGroup.add(halo);
      haloMeshes.push({ mesh: halo, baseScale: isSelected ? 1.25 : 1, phase: Math.random() * Math.PI * 2 });
    });

    markersRef.current = markerMeshes;

    // Great-circle hub arcs
    HUB_ARCS.forEach(([from, to]) => {
      const a = centroids[from];
      const b = centroids[to];
      if (!a || !b) return;
      const vA = latLonToVector3(a.lat, a.lon, GLOBE_RADIUS + 0.015);
      const vB = latLonToVector3(b.lat, b.lon, GLOBE_RADIUS + 0.015);
      const mid = vA.clone().add(vB).multiplyScalar(0.5).normalize().multiplyScalar(GLOBE_RADIUS + 0.28);
      const curve = new THREE.QuadraticBezierCurve3(vA, mid, vB);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
      const arcMat = new THREE.LineBasicMaterial({
        color: palette.accentSoft,
        transparent: true,
        opacity: 0.42,
      });
      globeGroup.add(new THREE.Line(arcGeo, arcMat));
    });

    // Raycasting for hover & click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = null;

    const getHit = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(markerMeshes, false);
      return hits[0]?.object?.userData?.countryName || null;
    };

    const onPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
      controls.autoRotate = false;
    };

    const onPointerMove = (e) => {
      const hitName = getHit(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hitName ? 'pointer' : 'grab';
      if (hitName) {
        controls.autoRotate = false;
        const rect = container.getBoundingClientRect();
        const st = COUNTRY_STATS[hitName];
        setHoverInfo({
          name: getCountryDisplayName(hitName, lang),
          langs: lang === 'ar' ? st?.langsAr : st?.langs,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      } else {
        setHoverInfo(null);
      }
    };

    const onPointerUp = (e) => {
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist < 6) {
        const hitName = getHit(e.clientX, e.clientY);
        if (hitName) onSelectCountry(hitName);
      }
    };

    const onPointerLeave = () => {
      setHoverInfo(null);
      controls.autoRotate = true;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const w = Math.max(320, Math.round(entries[0]?.contentRect?.width || width));
            const h = Math.max(400, Math.round(Math.min(560, w * 0.62)));
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          })
        : null;
    ro?.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      haloMeshes.forEach(({ mesh, baseScale, phase }) => {
        const s = baseScale * (1 + 0.14 * Math.sin(elapsed * 2.4 + phase));
        mesh.scale.set(s, s, 1);
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.dispose();
      disposeScene(scene, renderer);
    };
  }, [features, curatedCounts, selectedCountry, lang, webglOk, onSelectCountry]);

  const zoomStep = (factor) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const nextDist = Math.max(2.2, Math.min(5.4, camera.position.length() * factor));
    camera.position.setLength(nextDist);
    controls.update();
  };

  const resetView = () => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    camera.position.set(0.3, 1.1, 3.8);
    controls.autoRotate = true;
    controls.update();
  };

  if (!webglOk || webglFailed) {
    return (
      <div style={{ background: 'var(--color-surface)', padding: 32, textAlign: 'center', minHeight: 420, display: 'grid', placeItems: 'center' }}>
        <p className="text-muted" style={{ maxWidth: 420, margin: 0 }}>
          {lang === 'ar'
            ? 'متصفحك الحالي لا يدعم WebGL لعرض الكرة الأرضية ثلاثية الأبعاد. يمكنك استخدام الخريطة ثنائية الأبعاد.'
            : 'WebGL is unavailable in this environment. Switch to the 2D Map view to explore countries.'}
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        background: 'var(--color-text)',
        border: '1px solid var(--color-divider)',
        overflow: 'hidden',
        minHeight: 420,
      }}
    >
      <div ref={mountRef} style={{ width: '100%', minHeight: 420 }} />

      <div style={{ position: 'absolute', top: 12, insetInlineEnd: 12, display: 'flex', gap: 6, zIndex: 5 }}>
        <button
          type="button"
          className="pa-chip"
          style={{ padding: '6px 8px', background: 'rgba(20, 20, 19, 0.85)', color: '#fbfaf9', borderColor: '#3f3d3a' }}
          onClick={() => zoomStep(0.84)}
          aria-label={lang === 'ar' ? 'تكبير الكرة الأرضية' : 'Zoom in globe'}
        >
          <MagnifyingGlassPlus size={16} />
        </button>
        <button
          type="button"
          className="pa-chip"
          style={{ padding: '6px 8px', background: 'rgba(20, 20, 19, 0.85)', color: '#fbfaf9', borderColor: '#3f3d3a' }}
          onClick={() => zoomStep(1.18)}
          aria-label={lang === 'ar' ? 'تصغير الكرة الأرضية' : 'Zoom out globe'}
        >
          <MagnifyingGlassMinus size={16} />
        </button>
        <button
          type="button"
          className="pa-chip"
          style={{ padding: '6px 8px', background: 'rgba(20, 20, 19, 0.85)', color: '#fbfaf9', borderColor: '#3f3d3a' }}
          onClick={resetView}
          aria-label={lang === 'ar' ? 'إعادة ضبط العرض' : 'Reset globe view'}
        >
          <ArrowCounterClockwise size={16} />
        </button>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 12,
          insetInlineStart: 14,
          fontSize: 'var(--text-sm)',
          color: 'rgba(251, 250, 249, 0.72)',
          pointerEvents: 'none',
        }}
      >
        {lang === 'ar' ? 'اسحب لتدوير الكرة الأرضية · انقر على أي نقطة مضيئة' : 'Drag to rotate · Click any glowing beacon'}
      </div>

      {hoverInfo && (
        <div
          style={{
            position: 'absolute',
            left: Math.max(12, hoverInfo.x + 12),
            top: Math.max(12, hoverInfo.y - 12),
            background: '#fbfaf9',
            color: '#141413',
            padding: '6px 10px',
            border: '1px solid #141413',
            fontSize: 'var(--text-sm)',
            fontWeight: 700,
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          <div>{hoverInfo.name}</div>
          {hoverInfo.langs && <div style={{ fontWeight: 500, opacity: 0.75, fontSize: 'var(--text-sm)' }}>{hoverInfo.langs}</div>}
        </div>
      )}
    </div>
  );
}

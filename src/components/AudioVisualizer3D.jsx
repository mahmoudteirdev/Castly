import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { disposeScene, getThemePalette, isWebGLAvailable } from '../utils/threeUtils';

const BAR_COUNT = 48;

export default function AudioVisualizer3D({ playing, speed = 1, lang = 'en' }) {
  const mountRef = useRef(null);
  const stateRef = useRef({ playing, speed });
  stateRef.current = { playing, speed };

  const webglOk = useMemo(() => isWebGLAvailable(), []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglOk) return undefined;

    const palette = getThemePalette();
    const width = Math.max(280, container.clientWidth || 560);
    const height = 160;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 1.35, 3.3);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    const bars = [];
    const barGeo = new THREE.BoxGeometry(0.055, 1, 0.055);
    const barMat = new THREE.MeshBasicMaterial({ color: palette.accent });

    for (let i = 0; i < BAR_COUNT; i += 1) {
      const angle = (i / BAR_COUNT) * Math.PI * 2;
      const mesh = new THREE.Mesh(barGeo, barMat);
      mesh.position.set(Math.cos(angle) * 1.12, 0, Math.sin(angle) * 1.12);
      mesh.rotation.y = -angle;
      ringGroup.add(mesh);
      bars.push({ mesh, angle, idx: i });
    }

    const innerGeo = new THREE.RingGeometry(0.76, 0.79, 48);
    const innerMat = new THREE.MeshBasicMaterial({
      color: palette.divider,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
    });
    const innerRing = new THREE.Mesh(innerGeo, innerMat);
    innerRing.rotation.x = Math.PI / 2;
    ringGroup.add(innerRing);

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const w = Math.max(280, Math.round(entries[0]?.contentRect?.width || width));
            camera.aspect = w / height;
            camera.updateProjectionMatrix();
            renderer.setSize(w, height);
          })
        : null;
    ro?.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { playing: isPlaying, speed: spd } = stateRef.current;

      ringGroup.rotation.y += isPlaying ? 0.004 * spd : 0.0008;

      bars.forEach(({ mesh, idx }) => {
        const target = isPlaying
          ? 0.22 +
            0.35 * Math.abs(Math.sin(t * 3.4 * spd + idx * 0.42)) +
            0.22 * Math.abs(Math.cos(t * 2.1 * spd - idx * 0.25))
          : 0.12 + 0.04 * Math.sin(t * 1.2 + idx * 0.3);
        mesh.scale.y += (target - mesh.scale.y) * 0.18;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      disposeScene(scene, renderer);
    };
  }, [webglOk]);

  if (!webglOk) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #171716 0%, #1e1d1b 100%)',
        border: '1px solid var(--color-divider)',
        marginTop: 12,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div ref={mountRef} style={{ width: '100%', height: 160 }} />
      <div
        style={{
          position: 'absolute',
          top: 8,
          insetInlineStart: 12,
          fontSize: 11,
          fontWeight: 700,
          color: 'rgba(251, 250, 249, 0.7)',
          letterSpacing: '0.04em',
        }}
      >
        {playing
          ? lang === 'ar'
            ? 'موجات صوتية 3D · قيد التشغيل'
            : '3D AUDIO WAVEFORM · LIVE'
          : lang === 'ar'
            ? 'موجات صوتية 3D · متوقف مؤقتاً'
            : '3D AUDIO WAVEFORM · STANDBY'}
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TOPIC_TREE } from '../data/topics';
import { translateCategory } from '../i18n/translations';
import { disposeScene, getThemePalette, isWebGLAvailable } from '../utils/threeUtils';

export default function TopicUniverse3D({ lang, topicL1, topicL2, onSelectTopic }) {
  const mountRef = useRef(null);
  const [hoverLabel, setHoverLabel] = useState(null);
  const webglOk = useMemo(() => isWebGLAvailable(), []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglOk) return undefined;

    const palette = getThemePalette();
    const width = Math.max(320, container.clientWidth || 860);
    const height = 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 2.8, 7.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4;
    controls.maxDistance = 12;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;

    scene.add(new THREE.AmbientLight('#ffffff', 0.9));
    const dirLight = new THREE.DirectionalLight('#ffffff', 1.1);
    dirLight.position.set(5, 7, 5);
    scene.add(dirLight);

    const universe = new THREE.Group();
    scene.add(universe);

    // Subtle background starfield
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      starPos[i * 3] = (Math.random() - 0.5) * 18;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    universe.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#8a8681', size: 0.04, transparent: true, opacity: 0.55 })));

    const l1Keys = Object.keys(TOPIC_TREE);
    const interactiveNodes = [];
    const l1RingRadius = 2.8;

    l1Keys.forEach((l1, idx) => {
      const angle = (idx / l1Keys.length) * Math.PI * 2;
      const yOffset = Math.sin(idx * 1.6) * 0.65;
      const hubPos = new THREE.Vector3(Math.cos(angle) * l1RingRadius, yOffset, Math.sin(angle) * l1RingRadius);
      const isL1Active = l1 === topicL1;

      const hubGeo = new THREE.SphereGeometry(isL1Active ? 0.28 : 0.21, 20, 20);
      const hubMat = new THREE.MeshStandardMaterial({
        color: isL1Active ? palette.accent : '#e5e1dc',
        emissive: isL1Active ? palette.accent : '#2a2826',
        emissiveIntensity: isL1Active ? 0.5 : 0.25,
        roughness: 0.35,
      });
      const hubMesh = new THREE.Mesh(hubGeo, hubMat);
      hubMesh.position.copy(hubPos);
      const firstL2 = Object.keys(TOPIC_TREE[l1])[0];
      hubMesh.userData = { l1, l2: firstL2, label: translateCategory(lang, l1), kind: 'l1' };
      universe.add(hubMesh);
      interactiveNodes.push(hubMesh);

      // Connect hub to center core
      const coreLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), hubPos]);
      universe.add(
        new THREE.Line(
          coreLineGeo,
          new THREE.LineBasicMaterial({ color: isL1Active ? palette.accentSoft : '#55524e', transparent: true, opacity: isL1Active ? 0.65 : 0.28 })
        )
      );

      // Orbiting L2 nodes
      const l2Keys = Object.keys(TOPIC_TREE[l1]);
      l2Keys.forEach((l2, j) => {
        const subAngle = angle + ((j - (l2Keys.length - 1) / 2) * 0.58);
        const subRadius = 0.95 + (j % 2) * 0.28;
        const subPos = new THREE.Vector3(
          hubPos.x + Math.cos(subAngle) * subRadius,
          hubPos.y + ((j % 2 === 0 ? 1 : -1) * 0.42),
          hubPos.z + Math.sin(subAngle) * subRadius
        );
        const isL2Active = isL1Active && l2 === topicL2;

        const nodeGeo = new THREE.SphereGeometry(isL2Active ? 0.16 : 0.11, 16, 16);
        const nodeMat = new THREE.MeshStandardMaterial({
          color: isL2Active ? '#ffffff' : isL1Active ? palette.accentSoft : '#9b9690',
          emissive: isL2Active ? palette.accent : '#141413',
          emissiveIntensity: isL2Active ? 0.6 : 0.15,
          roughness: 0.4,
        });
        const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
        nodeMesh.position.copy(subPos);
        nodeMesh.userData = { l1, l2, label: `${translateCategory(lang, l1)} · ${translateCategory(lang, l2)}`, kind: 'l2' };
        universe.add(nodeMesh);
        interactiveNodes.push(nodeMesh);

        const edgeGeo = new THREE.BufferGeometry().setFromPoints([hubPos, subPos]);
        universe.add(
          new THREE.Line(
            edgeGeo,
            new THREE.LineBasicMaterial({
              color: isL2Active ? palette.accent : isL1Active ? palette.accentSoft : '#4a4744',
              transparent: true,
              opacity: isL2Active ? 0.9 : isL1Active ? 0.55 : 0.24,
            })
          )
        );
      });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = null;

    const getHit = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveNodes, false);
      return hits[0]?.object?.userData || null;
    };

    const onPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
      controls.autoRotate = false;
    };

    const onPointerMove = (e) => {
      const hit = getHit(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      if (hit) {
        const rect = container.getBoundingClientRect();
        setHoverLabel({ text: hit.label, x: e.clientX - rect.left, y: e.clientY - rect.top });
      } else {
        setHoverLabel(null);
      }
    };

    const onPointerUp = (e) => {
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist < 6) {
        const hit = getHit(e.clientX, e.clientY);
        if (hit) onSelectTopic(hit.l1, hit.l2);
      }
    };

    const onPointerLeave = () => {
      setHoverLabel(null);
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
            camera.aspect = w / height;
            camera.updateProjectionMatrix();
            renderer.setSize(w, height);
          })
        : null;
    ro?.observe(container);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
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
  }, [lang, topicL1, topicL2, webglOk, onSelectTopic]);

  if (!webglOk) {
    return (
      <div style={{ background: 'var(--color-surface)', padding: 28, textAlign: 'center', marginBottom: 20 }}>
        <p className="text-muted" style={{ margin: 0 }}>
          {lang === 'ar' ? 'عرض المجرّة ثلاثي الأبعاد غير مدعوم في هذه البيئة.' : '3D Universe view requires WebGL support.'}
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        background: 'radial-gradient(circle at 50% 45%, #232220 0%, #141413 80%)',
        border: '1px solid var(--color-divider)',
        marginBottom: 24,
        overflow: 'hidden',
      }}
    >
      <div ref={mountRef} style={{ width: '100%', height: 420 }} />
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          insetInlineStart: 14,
          fontSize: 12,
          color: 'rgba(251, 250, 249, 0.72)',
          pointerEvents: 'none',
        }}
      >
        {lang === 'ar' ? 'اسحب لاستكشاف مجرة المواضيع · انقر على أي عقدة للتصفية' : 'Drag to explore · Click any topic node to filter shows'}
      </div>
      {hoverLabel && (
        <div
          style={{
            position: 'absolute',
            left: Math.max(12, hoverLabel.x + 12),
            top: Math.max(12, hoverLabel.y - 12),
            background: '#fbfaf9',
            color: '#141413',
            padding: '5px 10px',
            border: '1px solid #141413',
            fontSize: 12,
            fontWeight: 700,
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          {hoverLabel.text}
        </div>
      )}
    </div>
  );
}

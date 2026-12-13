import * as THREE from 'three';

/**
 * Safely checks whether WebGL rendering is available in the current environment.
 * Returns false in jsdom / headless environments without a WebGL context.
 */
export function isWebGLAvailable() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || '')) return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Converts geographic latitude/longitude (degrees) into a 3D point on a sphere.
 */
export function latLonToVector3(lat, lon, radius = 1) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Reads Castly CSS design tokens for Three.js materials so 3D scenes match the active theme.
 */
export function getThemePalette() {
  if (typeof document === 'undefined') {
    return {
      accent: '#ec3013',
      accentSoft: '#ff7a66',
      bg: '#fbfaf9',
      surface: '#f3f1ef',
      text: '#141413',
      divider: '#d7d3d3',
    };
  }
  const styles = getComputedStyle(document.documentElement);
  const pick = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;
  return {
    accent: pick('--color-accent', '#ec3013'),
    accentSoft: pick('--color-accent-400', '#ff7a66'),
    bg: pick('--color-bg', '#fbfaf9'),
    surface: pick('--color-surface', '#f3f1ef'),
    text: pick('--color-text', '#141413'),
    divider: pick('--color-divider', '#d7d3d3'),
  };
}

/**
 * Safely creates a Three.js WebGLRenderer and mounts it into `container`.
 * Returns null instead of throwing if WebGL context creation fails on the host GPU/browser.
 */
export function createSafeRenderer(container, width, height) {
  if (!container || !isWebGLAvailable()) return null;
  try {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'default',
      failIfMajorPerformanceCaveat: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    return renderer;
  } catch {
    return null;
  }
}

/**
 * Disposes all geometries, materials, and renderer resources in a Three.js scene.
 */
export function disposeScene(scene, renderer) {
  if (scene) {
    scene.traverse((obj) => {
      if (obj.geometry && typeof obj.geometry.dispose === 'function') {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m && typeof m.dispose === 'function') m.dispose();
        });
      }
    });
  }
  if (renderer && typeof renderer.dispose === 'function') {
    renderer.dispose();
  }
}

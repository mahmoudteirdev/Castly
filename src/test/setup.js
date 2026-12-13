import '@testing-library/jest-dom';

if (typeof window !== 'undefined') {
  window.scrollTo = () => {};
}

if (typeof globalThis.fetch !== 'function' || process.env.VITEST) {
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ results: [] }),
  });
}

if (typeof window !== 'undefined' && (!window.localStorage || typeof window.localStorage.clear !== 'function')) {
  const store = new Map();
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {
        store.set(String(k), String(v));
      },
      removeItem: (k) => {
        store.delete(String(k));
      },
      clear: () => {
        store.clear();
      },
    },
  });
}

/** A value kept outside React state, so that only the components reading it draw again when it changes. */
export function createStore(value) {
  const listeners = new Set();
  return {
    get: () => value,
    set: (update) => {
      value = update(value);
      listeners.forEach((notify) => notify());
    },
    subscribe: (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
  };
}

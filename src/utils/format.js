export function mono(name) {
  const w = String(name || '')
    .replace(/[^A-Za-zÀ-ſ\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FAF ]/g, '')
    .split(' ')
    .filter(Boolean);
  return ((w[0] || '')[0] || '') + ((w[1] || '')[0] || '');
}

export function cover(i) {
  return [
    { bg: 'var(--color-accent-800)', fg: 'var(--color-bg)' },
    { bg: 'var(--color-neutral-300)', fg: 'var(--color-text)' },
    { bg: 'var(--color-neutral-700)', fg: 'var(--color-bg)' },
  ][i % 3];
}

export function durLabel(m) {
  return `${m} min`;
}

export function fmt(sec) {
  const clamped = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

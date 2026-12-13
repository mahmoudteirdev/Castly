export function buildHash({ screen, podId, epId, feature, country, query }) {
  if (!screen || screen === 'home') return '#/';
  if (screen === 'podcast' && podId) return `#/podcast/${encodeURIComponent(podId)}`;
  if (screen === 'episode' && epId) return `#/episode/${encodeURIComponent(epId)}`;
  if (screen === 'map') {
    return country ? `#/atlas/${encodeURIComponent(country)}` : '#/atlas';
  }
  if (screen === 'features') {
    return feature ? `#/features/${encodeURIComponent(feature)}` : '#/features';
  }
  if (screen === 'search') {
    return query ? `#/search?q=${encodeURIComponent(query)}` : '#/search';
  }
  return `#/${encodeURIComponent(screen)}`;
}

export function parseHash(hashStr) {
  const raw = String(hashStr || '').replace(/^#/, '');
  if (!raw || raw === '/') return { screen: 'home' };
  const [pathPart, queryPart] = raw.split('?');
  const segs = pathPart.split('/').filter(Boolean).map((s) => decodeURIComponent(s));
  if (!segs.length) return { screen: 'home' };

  const head = segs[0];
  if (head === 'atlas' || head === 'map') {
    return { screen: 'map', country: segs[1] || null };
  }
  if (head === 'podcast' && segs[1]) {
    return { screen: 'podcast', podId: segs[1] };
  }
  if (head === 'episode' && segs[1]) {
    return { screen: 'episode', epId: segs[1] };
  }
  if (head === 'features') {
    return { screen: 'features', feature: segs[1] || null };
  }
  if (head === 'search') {
    const params = new URLSearchParams(queryPart || '');
    return { screen: 'search', query: params.get('q') || '' };
  }
  const validScreens = new Set([
    'home', 'topics', 'learning', 'language', 'daily',
    'auth', 'onboarding', 'profile', 'library',
    'landing', 'pricing', 'gems', 'creator',
  ]);
  if (validScreens.has(head)) {
    return { screen: head };
  }
  return { screen: 'home' };
}

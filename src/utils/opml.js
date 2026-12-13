export function parseOpml(xmlText) {
  const text = String(xmlText || '');
  const items = [];
  const regex = /<outline\b([^>]+)>/gi;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const attrs = match[1];
    const title = (attrs.match(/(?:text|title)=["']([^"']+)["']/i) || [])[1];
    const xmlUrl = (attrs.match(/xmlUrl=["']([^"']+)["']/i) || [])[1];
    const htmlUrl = (attrs.match(/htmlUrl=["']([^"']+)["']/i) || [])[1];
    if (title && (xmlUrl || htmlUrl)) {
      items.push({ title: title.trim(), rssUrl: xmlUrl || '', websiteUrl: htmlUrl || '' });
    }
  }
  return items;
}

export function exportLibraryPayload({ pods, saved, following, collections, vocab, reviews }) {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    saved,
    following,
    collections,
    vocab,
    reviews,
    customPods: pods.filter((p) => String(p.id).startsWith('custom_') || String(p.id).startsWith('opml_') || p.isLive),
  };
}

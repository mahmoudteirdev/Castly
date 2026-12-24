// The leading underscore keeps Vercel from publishing this file as an endpoint.
import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';

const privateRanges = new BlockList();
[
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3],
].forEach(([net, bits]) => privateRanges.addSubnet(net, bits, 'ipv4'));
[['::', 96], ['64:ff9b::', 96], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]].forEach(([net, bits]) =>
  privateRanges.addSubnet(net, bits, 'ipv6')
);

export function isPrivateAddress(address) {
  return privateRanges.check(address, isIP(address) === 6 ? 'ipv6' : 'ipv4');
}

async function assertPublic(url) {
  if (!/^https?:$/.test(url.protocol)) throw new Error('Only http(s) addresses are allowed');
  const addresses = await lookup(url.hostname.replace(/^\[|\]$/g, ''), { all: true });
  if (addresses.some((a) => isPrivateAddress(a.address))) throw new Error('This address is not allowed');
}

/** fetch for addresses that came from a visitor: refuses internal hosts, on every redirect too. */
export async function fetchPublic(rawUrl, options) {
  let url = new URL(rawUrl);
  for (let hop = 0; hop < 6; hop += 1) {
    await assertPublic(url);
    const response = await fetch(url, { ...options, redirect: 'manual' });
    const next = response.headers.get('location');
    if (response.status < 300 || response.status > 399 || !next) return response;
    url = new URL(next, url);
  }
  throw new Error('Too many redirects');
}

const WINDOW_MS = 60_000;
const hits = new Map();

/** Counts requests per visitor in this server instance's memory. */
export function overLimit(req, max) {
  const now = Date.now();
  for (const [key, entry] of hits) if (now - entry.start >= WINDOW_MS) hits.delete(key);
  const ip = req.headers?.['x-real-ip'] || 'unknown';
  const entry = hits.get(ip) || { start: now, count: 0 };
  entry.count += 1;
  hits.set(ip, entry);
  return entry.count > max;
}

/** True when the request was sent by a page on this same site. */
export function sameSite(req) {
  try {
    return new URL(req.headers.origin).host === req.headers.host;
  } catch {
    return false;
  }
}

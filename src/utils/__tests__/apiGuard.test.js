// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchPublic, isPrivateAddress } from '../../../api/_guard.js';
import ai from '../../../api/ai.js';

async function callAi({ ip = '1.1.1.1', origin = 'https://castly.test', prompt = 'hi' } = {}) {
  const out = {};
  const res = {
    setHeader() {},
    status(code) {
      out.status = code;
      return this;
    },
    json() {},
  };
  await ai({ method: 'POST', headers: { host: 'castly.test', origin, 'x-real-ip': ip }, body: { prompt } }, res);
  return out.status;
}

describe('fetchPublic', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('recognises internal addresses in every form', () => {
    ['127.0.0.1', '10.1.2.3', '172.20.0.1', '192.168.1.1', '169.254.169.254', '::1', 'fd00::1', '::ffff:127.0.0.1'].forEach((a) =>
      expect(isPrivateAddress(a), a).toBe(true)
    );
    ['8.8.8.8', '172.32.0.1', '2606:4700::1111'].forEach((a) => expect(isPrivateAddress(a), a).toBe(false));
  });

  it('refuses internal hosts, also when a public host redirects to one', async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/' } }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchPublic('http://2130706433/')).rejects.toThrow('not allowed');
    await expect(fetchPublic('http://[::1]/')).rejects.toThrow('not allowed');
    expect(fetchMock).not.toHaveBeenCalled();
    await expect(fetchPublic('http://8.8.8.8/feed')).rejects.toThrow('not allowed');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('/api/ai', () => {
  // The key names are cleared so no test can reach a paid provider; 501 means "allowed, no key set".
  afterEach(() => vi.unstubAllEnvs());
  const noKeys = () => ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'ANTHROPIC_API_KEY'].forEach((k) => vi.stubEnv(k, ''));

  it('answers its own site and refuses others and oversized prompts', async () => {
    noKeys();
    expect(await callAi()).toBe(501);
    expect(await callAi({ origin: 'https://elsewhere.test' })).toBe(403);
    expect(await callAi({ origin: undefined, prompt: 'x'.repeat(20001) })).toBe(413);
  });

  it('stops a visitor after ten requests in a minute without affecting others', async () => {
    noKeys();
    for (let i = 0; i < 10; i += 1) expect(await callAi({ ip: '2.2.2.2' })).toBe(501);
    expect(await callAi({ ip: '2.2.2.2' })).toBe(429);
    expect(await callAi({ ip: '3.3.3.3' })).toBe(501);
  });
});

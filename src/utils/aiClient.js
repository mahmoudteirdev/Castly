export function explainText(ep, level) {
  if (!ep) return '';
  const mainTakeaway = ep.takeaways?.[0] || ep.summary;
  const secondTakeaway = ep.takeaways?.[1] || '';
  if (level === 'Beginner') {
    return `In simple terms: ${mainTakeaway} Think of "${ep.title}" as an approachable guide — no jargon required. Core idea: ${ep.summary}`;
  }
  if (level === 'Expert') {
    return `Technical read on "${ep.title}": ${ep.summary} Key architectural trade-offs: ${ep.takeaways.join(' ')} Discussed by ${ep.guests.map((g) => g.name).join(' and ')}.`;
  }
  return `${ep.summary} Practical focus: ${mainTakeaway}${secondTakeaway ? ' ' + secondTakeaway : ''}`;
}

export function episodeReply(question, ep, pod) {
  const q = String(question || '').toLowerCase();
  if (/guest|who|speaker|host/.test(q)) {
    return `Speakers on "${ep.title}": ${ep.guests.map((g) => `${g.name} (${g.role})`).join(', ')}, hosted on ${pod.name}.`;
  }
  if (/time|when|chapter|timestamp|jump|best part|section/.test(q)) {
    return `Chapters in this episode: ${ep.chapters.map((c) => `${c.t} ${c.label}`).join(' · ')}.`;
  }
  if (/simpl|explain|beginner|eli5|plain/.test(q)) {
    return explainText(ep, 'Beginner');
  }
  if (/takeaway|key|summary|about|main|idea|point|learn/.test(q)) {
    return `${ep.summary} Key takeaway: ${ep.takeaways[0]}`;
  }

  // Grounded transcript + takeaway keyword match
  const tokens = q.split(/[^a-z0-9\u0600-\u06FF]+/).filter((w) => w.length > 2);
  const candidates = [
    ...ep.takeaways.map((t) => ({ text: t, source: 'takeaway' })),
    ...ep.transcript.map((l) => ({ text: `${l.who}: "${l.text}"`, source: 'transcript' })),
  ];
  let best = null;
  let bestScore = 0;
  for (const c of candidates) {
    const hay = c.text.toLowerCase();
    const score = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  if (best && bestScore > 0) {
    return `From the ${best.source}: ${best.text}`;
  }
  return `In "${ep.title}", ${ep.takeaways[0]} Ask about guests, chapters, or specific topics from the transcript.`;
}

export function assistantReply(question, pods) {
  const q = String(question || '').toLowerCase();
  if (/learning path|learn|30|beginner to advanced|curriculum|course/.test(q)) {
    return {
      text: 'Here is a nine-episode AI learning path from beginner to advanced. It tracks your completion step by step.',
      actionLabel: 'Open the AI learning path →',
      nav: { screen: 'learning' },
    };
  }
  if (/german|deutsch/.test(q)) {
    return {
      text: "For German, start with Langsam Deutsch — slow, clear episodes with interactive transcripts and key phrases.",
      actionLabel: 'Open Langsam Deutsch →',
      nav: { screen: 'podcast', podId: 'langsam' },
    };
  }
  if (/spanish|español/.test(q)) {
    return {
      text: 'Try Café Madrid for slow, natural Spanish conversations plus interactive beginner-to-advanced lessons.',
      actionLabel: 'Open Café Madrid →',
      nav: { screen: 'podcast', podId: 'cafemadrid' },
    };
  }
  if (/trend|popular|hot|this week/.test(q)) {
    return {
      text: 'Trending this week: Signal & Noise (AI, +34%), Ramallah Voices (+42%), and AI, Simply (+40%).',
      actionLabel: 'Back to Discover →',
      nav: { screen: 'home' },
    };
  }
  if (/map|country|atlas|where|world|region|palestine|japan|brazil/.test(q)) {
    return {
      text: "Explore the world's podcast scenes on the Global Atlas — 18,400 shows mapped across 92 countries.",
      actionLabel: 'Open the Atlas →',
      nav: { screen: 'map' },
    };
  }
  if (/compare/.test(q)) {
    return {
      text: 'You can compare two episodes or two podcasts head to head before committing an hour.',
      actionLabel: 'Open Episode Comparison →',
      nav: { screen: 'features', feature: 'compare' },
    };
  }
  if (/mood|feel/.test(q)) {
    return {
      text: 'Pick how you want to feel — focused, inspired, curious, relaxed, informed or reflective — and Castly matches the show.',
      actionLabel: 'Open Mood Discovery →',
      nav: { screen: 'features', feature: 'mood' },
    };
  }

  // Catalog keyword match
  const tokens = q.split(/[^a-z0-9\u0600-\u06FF]+/).filter((w) => w.length > 2);
  if (tokens.length && Array.isArray(pods)) {
    const hit = pods.find((p) => {
      const hay = `${p.name} ${p.category} ${p.language} ${p.countryLabel} ${p.topics.join(' ')} ${p.desc}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });
    if (hit) {
      return {
        text: `Check out "${hit.name}" (${hit.category}, ${hit.countryLabel}) — ${hit.desc}`,
        actionLabel: `Open ${hit.name} →`,
        nav: { screen: 'podcast', podId: hit.id },
      };
    }
  }

  return {
    text: 'I can find shows by topic, country, language or mood, build learning paths, compare episodes, and answer questions grounded in transcripts. What are you looking for?',
  };
}

export function synthesizeCrossShow(question, episodes, podById) {
  const qt = String(question || '')
    .toLowerCase()
    .split(/[^a-z0-9\u0600-\u06FF]+/)
    .filter((w) => w.length > 2);

  const corpus = Object.keys(episodes).map((id) => {
    const e = episodes[id];
    const pod = podById[e.podId];
    const hay = `${e.title} ${e.summary} ${e.takeaways.join(' ')} ${e.topics.join(' ')} ${pod.name} ${pod.category}`.toLowerCase();
    const score = qt.reduce((n, t) => n + (hay.includes(t) ? 1 : 0), 0);
    return { id, e, pod, score };
  });

  let ranked = corpus.slice().sort((a, b) => b.score - a.score);
  if (!ranked.length || ranked[0].score === 0) {
    ranked = corpus;
  }
  const top = ranked.filter((r, i) => i === 0 || r.score > 0).slice(0, 3);

  const cites = top.map((r) => {
    const best =
      r.e.takeaways
        .slice()
        .sort(
          (x, y) =>
            y.toLowerCase().split(/\s+/).filter((t) => qt.includes(t)).length -
            x.toLowerCase().split(/\s+/).filter((t) => qt.includes(t)).length
        )[0] || r.e.takeaways[0];
    return { id: r.id, pod: r.pod, episode: r.e, snippet: best };
  });

  const summary = top
    .map((r) => `${r.pod.name} ("${r.e.title}") notes that ${r.e.takeaways[0].charAt(0).toLowerCase() + r.e.takeaways[0].slice(1)}`)
    .join(' ');

  const answer = `Across ${top.length} shows in the atlas: ${summary}`;
  return { answer, cites };
}

export async function queryAiOrFallback({ system, prompt, fallbackFn }) {
  try {
    if (typeof window !== 'undefined' && typeof fetch === 'function') {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ system, prompt }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.text && String(data.text).trim()) {
          return String(data.text).replace(/\*\*(.*?)\*\*/g, '$1').replace(/`/g, '').trim();
        }
      }
    }
  } catch {
    // ignore /api/ai network error when running without backend
  }
  try {
    if (typeof window !== 'undefined' && window.claude && typeof window.claude.complete === 'function') {
      const out = await window.claude.complete({
        system,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 400,
      });
      if (out && String(out).trim()) {
        return String(out).replace(/\*\*(.*?)\*\*/g, '$1').replace(/`/g, '').trim();
      }
    }
  } catch {
    // fall through to deterministic grounded fallback
  }
  return fallbackFn();
}

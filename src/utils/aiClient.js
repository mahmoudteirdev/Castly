import { withTimeout } from './podcastApi';

// Isolates episode text (often English) so its punctuation stays put inside an Arabic sentence.
const isolate = (text) => `\u2068${text}\u2069`;

export function explainText(ep, level, lang = 'en') {
  if (!ep) return '';
  const mainTakeaway = ep.takeaways?.[0] || ep.summary;
  const secondTakeaway = ep.takeaways?.[1] || '';
  if (lang === 'ar') {
    if (level === 'Beginner') {
      return `بأسلوب مبسّط:\n${isolate(mainTakeaway)}\nالفكرة الأساسية في "${isolate(ep.title)}":\n${isolate(ep.summary)}`;
    }
    if (level === 'Expert') {
      return `قراءة تقنية متعمقة لـ "${isolate(ep.title)}":\n${isolate(ep.summary)}\nأبرز النقاط التحليلية:\n${ep.takeaways.map(isolate).join('\n')}\nبمشاركة ${ep.guests.map((g) => g.name).join(' و ')}.`;
    }
    return `${isolate(ep.summary)}\nالخلاصة العملية:\n${isolate(mainTakeaway)}${secondTakeaway ? '\n' + isolate(secondTakeaway) : ''}`;
  }
  if (level === 'Beginner') {
    return `In simple terms: ${mainTakeaway} Think of "${ep.title}" as an approachable guide — no jargon required. Core idea: ${ep.summary}`;
  }
  if (level === 'Expert') {
    return `Technical read on "${ep.title}": ${ep.summary} Key architectural trade-offs: ${ep.takeaways.join(' ')} Discussed by ${ep.guests.map((g) => g.name).join(' and ')}.`;
  }
  return `${ep.summary} Practical focus: ${mainTakeaway}${secondTakeaway ? ' ' + secondTakeaway : ''}`;
}

export function episodeReply(question, ep, pod, lang = 'en') {
  const q = String(question || '').toLowerCase();
  if (/guest|who|speaker|host|ضيف|متحدث|مقدم|مضيف/.test(q)) {
    return lang === 'ar'
      ? `المتحدثون في "${ep.title}": ${ep.guests.map((g) => `${g.name} (${g.role})`).join('، ')} — من بودكاست ${pod.name}.`
      : `Speakers on "${ep.title}": ${ep.guests.map((g) => `${g.name} (${g.role})`).join(', ')}, hosted on ${pod.name}.`;
  }
  if (/time|when|chapter|timestamp|jump|best part|section|فصل|توقيت|متى|جزء/.test(q)) {
    return lang === 'ar'
      ? `فصول هذه الحلقة: ${ep.chapters.map((c) => `${c.t} ${c.label}`).join(' · ')}.`
      : `Chapters in this episode: ${ep.chapters.map((c) => `${c.t} ${c.label}`).join(' · ')}.`;
  }
  if (/simpl|explain|beginner|eli5|plain|بسط|اشرح|مبتدئ/.test(q)) {
    return explainText(ep, 'Beginner', lang);
  }
  if (/takeaway|key|summary|about|main|idea|point|learn|ملخص|فكرة|أهم|عن/.test(q)) {
    return lang === 'ar'
      ? `${ep.summary} — أهم فكرة: ${ep.takeaways[0]}`
      : `${ep.summary} Key takeaway: ${ep.takeaways[0]}`;
  }

  // Grounded transcript + takeaway keyword match
  const tokens = q.split(/[^a-z0-9\u0600-\u06FF]+/).filter((w) => w.length > 2);
  const candidates = [
    ...ep.takeaways.map((t) => ({ text: t, source: lang === 'ar' ? 'الخلاصة' : 'takeaway' })),
    ...ep.transcript.map((l) => ({ text: `${l.who}: "${l.text}"`, source: lang === 'ar' ? 'النص' : 'transcript' })),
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
    return lang === 'ar' ? `من ${best.source}: ${best.text}` : `From the ${best.source}: ${best.text}`;
  }
  return lang === 'ar'
    ? `في حلقة "${ep.title}": ${ep.takeaways[0]}. اسأل عن الضيوف أو الفصول أو أي نقطة من النص.`
    : `In "${ep.title}", ${ep.takeaways[0]} Ask about guests, chapters, or specific topics from the transcript.`;
}

export function assistantReply(question, pods, lang = 'en') {
  const q = String(question || '').toLowerCase();
  if (/learning path|learn|30|beginner to advanced|curriculum|course|مسار|تعلم/.test(q)) {
    return {
      text: lang === 'ar'
        ? 'إليك مسار تعلّم من 9 حلقات للذكاء الاصطناعي من المبتدئ إلى المتقدم مع تتبع إنجازك خطوة بخطوة.'
        : 'Here is a nine-episode AI learning path from beginner to advanced. It tracks your completion step by step.',
      actionLabel: lang === 'ar' ? 'افتح مسار تعلّم الذكاء الاصطناعي ←' : 'Open the AI learning path →',
      nav: { screen: 'learning' },
    };
  }
  if (/german|deutsch|ألماني/.test(q)) {
    return {
      text: lang === 'ar'
        ? 'لتعلّم الألمانية، ابدأ بـ Langsam Deutsch — حلقات واضحة وبطيئة مع نص تفاعلي ومفردات أساسية.'
        : 'For German, start with Langsam Deutsch — slow, clear episodes with interactive transcripts and key phrases.',
      actionLabel: lang === 'ar' ? 'افتح Langsam Deutsch ←' : 'Open Langsam Deutsch →',
      nav: { screen: 'podcast', podId: 'langsam' },
    };
  }
  if (/spanish|español|إسباني/.test(q)) {
    return {
      text: lang === 'ar'
        ? 'جرّب Café Madrid لمحادثات إسبانية طبيعية ودروس تفاعلية متدرجة.'
        : 'Try Café Madrid for slow, natural Spanish conversations plus interactive beginner-to-advanced lessons.',
      actionLabel: lang === 'ar' ? 'افتح Café Madrid ←' : 'Open Café Madrid →',
      nav: { screen: 'podcast', podId: 'cafemadrid' },
    };
  }
  if (/trend|popular|hot|this week|رائج|مشهور/.test(q)) {
    return {
      text: lang === 'ar'
        ? 'الأكثر رواجاً: Signal & Noise (الذكاء الاصطناعي)، Ramallah Voices (عربي)، و AI, Simply.'
        : 'Trending this week: Signal & Noise (AI, +34%), Ramallah Voices (+42%), and AI, Simply (+40%).',
      actionLabel: lang === 'ar' ? 'العودة للاستكشاف ←' : 'Back to Discover →',
      nav: { screen: 'home' },
    };
  }
  if (/map|country|atlas|where|world|region|palestine|japan|brazil|أطلس|خريطة|دول|عربي/.test(q)) {
    return {
      text: lang === 'ar'
        ? 'استكشف مشاهد البودكاست العالمية على الأطلس — 18,400 برنامج عبر 92 دولة بما فيها الدول العربية.'
        : "Explore the world's podcast scenes on the Global Atlas — 18,400 shows mapped across 92 countries.",
      actionLabel: lang === 'ar' ? 'افتح الأطلس ←' : 'Open the Atlas →',
      nav: { screen: 'map' },
    };
  }
  if (/compare|مقارن/.test(q)) {
    return {
      text: lang === 'ar'
        ? 'يمكنك مقارنة حلقتين أو برنامجين وجهاً لوجه قبل قضاء ساعة في الاستماع.'
        : 'You can compare two episodes or two podcasts head to head before committing an hour.',
      actionLabel: lang === 'ar' ? 'افتح مقارنة الحلقات ←' : 'Open Episode Comparison →',
      nav: { screen: 'features', feature: 'compare' },
    };
  }
  if (/mood|feel|مزاج/.test(q)) {
    return {
      text: lang === 'ar'
        ? 'اختر حالتك المزاجية — تركيز، إلهام، فضول، هدوء أو تأمل — وسيطابق Castly لك البرنامج الأنسب.'
        : 'Pick how you want to feel — focused, inspired, curious, relaxed, informed or reflective — and Castly matches the show.',
      actionLabel: lang === 'ar' ? 'افتح الاكتشاف حسب المزاج ←' : 'Open Mood Discovery →',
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
        text: lang === 'ar'
          ? `جرّب بودكاست "${hit.name}" (${hit.category} · ${hit.countryLabel}) — ${hit.desc}`
          : `Check out "${hit.name}" (${hit.category}, ${hit.countryLabel}) — ${hit.desc}`,
        actionLabel: lang === 'ar' ? `افتح ${hit.name} ←` : `Open ${hit.name} →`,
        nav: { screen: 'podcast', podId: hit.id },
      };
    }
  }

  return {
    text: lang === 'ar'
      ? 'يمكنني اقتراح برامج حسب الموضوع أو الدولة أو اللغة أو المزاج، وبناء مسارات تعلّم، ومقارنة الحلقات. عمّ تبحث؟'
      : 'I can find shows by topic, country, language or mood, build learning paths, compare episodes, and answer questions grounded in transcripts. What are you looking for?',
  };
}

export function synthesizeCrossShow(question, episodes, podById, lang = 'en') {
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
    .map((r) => lang === 'ar' ? isolate(`${r.pod.name} ("${r.e.title}"): ${r.e.takeaways[0]}`) : `${r.pod.name} ("${r.e.title}") notes that ${r.e.takeaways[0].charAt(0).toLowerCase() + r.e.takeaways[0].slice(1)}`)
    .join(lang === 'ar' ? '\n' : ' ');

  const answer = lang === 'ar'
    ? `عبر ${top.length} برامج في الأطلس:\n${summary}`
    : `Across ${top.length} shows in the atlas: ${summary}`;
  return { answer, cites };
}

const tidy = (text) => text.replace(/\*\*|`/g, '').trim();

/** `onText` is called with the answer so far each time more of it arrives. */
export async function queryAiOrFallback({ system, prompt, fallbackFn, onText }) {
  let answer = '';
  try {
    if (typeof window !== 'undefined' && typeof fetch === 'function') {
      const res = await fetch('/api/ai', {
        method: 'POST',
        signal: withTimeout(25000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ system, prompt }),
      });
      if (res.ok && res.headers.get('content-type')?.includes('text/plain')) {
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        for (let part = await reader.read(); !part.done; part = await reader.read()) {
          answer += part.value;
          if (tidy(answer)) onText?.(tidy(answer));
        }
      }
    }
  } catch {
    // no backend, or the connection dropped: keep whatever text arrived
  }
  if (tidy(answer)) return tidy(answer);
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

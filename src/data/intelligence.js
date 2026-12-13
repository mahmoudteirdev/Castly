export const FEATURES_LIST = [
  ['AI Chat With Any Episode', 'Ask an episode anything and get answers grounded in its transcript.', 'chat'],
  ['Ask the Podcast-verse', 'One question, answered across every show — with the exact episodes it drew from.', 'crossshow'],
  ['Smart Skip', 'Auto-skip ads, intros and tangents straight to what matters.', 'smartskip'],
  ['Podcast Time Machine', 'See how a topic was discussed one, three or five years ago.', 'timemachine'],
  ['Follow a Person Across Podcasts', 'Track a guest or host everywhere they appear.', 'person'],
  ['Debate Mode', 'Two opposing episodes on one question, side by side.', 'debate'],
  ['Multi-Perspective Topic Explorer', 'Every angle on a topic, from every show that covers it.', 'multiperspective'],
  ['Castly Clips', 'Shareable audio clips of the best moments.', 'clips'],
  ['Podcast Moments', 'The single best sixty seconds of any episode.', 'moments'],
  ['Personal Knowledge Graph', 'Everything you have learned, connected into a map.', 'graph'],
  ['Explain For Any Skill Level', 'Re-summarise any episode for beginner, pro or expert.', 'explain'],
  ['Listening Speed Intelligence', 'The ideal playback speed, suggested per show and segment.', 'speed'],
  ['Mood-Based Discovery', 'Pick how you want to feel; get the right listen.', 'mood'],
  ['Podcast Roulette', 'One tap, one surprise show worth your time.', 'roulette'],
  ['AI Audio Summaries', 'A spoken three-minute version of any episode.', 'audiosum'],
  ['Daily Audio Briefing', 'Your feed, read to you every morning.', 'briefing'],
  ['Learning Streaks', 'Keep a daily learning habit alive.', 'streaks'],
  ['Podcast Challenges', 'Themed listening challenges with friends.', 'challenges'],
  ['AI Episode Comparison', 'Compare two episodes before you commit an hour.', 'compare'],
  ['Podcast DNA', 'The fingerprint of your taste, visualised.', 'dna'],
  ['Creator Collaboration Discovery', 'Find who has appeared together across shows.', 'collab'],
  ['Podcast Jobs Marketplace', 'Open roles across the podcast industry.', 'jobs'],
  ['Guest Marketplace', 'Match great guests with the right shows.', 'guests'],
  ['Smart Topic Alerts', 'Get pinged when your topics get a great new episode.', 'alerts'],
  ['Podcast Radar', 'Catch shows before they blow up.', 'radar'],
  ['Podcast Growth Dashboard', 'Creator analytics that actually explain growth.', 'creatordash'],
  ['Guided Podcast Journeys', 'Curated multi-show paths through a big idea.', 'journeys'],
  ['Podcast-to-Notes', 'Turn any episode into clean, structured notes.', 'notes'],
  ['Actionable Learning', 'Every episode ends with what to actually do.', 'actionable'],
  ['Podcast Events', 'Live recordings and meetups near you.', 'events'],
  ['Castly AI Assistant', 'Your co-pilot for the entire podcast universe.', 'assistant'],
];

export const PEOPLE_LIST = [
  {
    id: 'chenwu',
    name: 'Dr. Chen Wu',
    role: 'AI Researcher',
    mono: 'CW',
    bio: 'Researches how language models reason. A recurring voice across the best AI shows.',
    appearances: [
      { ep: 'agents', pod: 'signal', note: 'On how agents plan and use tools' },
      { ep: 'llm', pod: 'signal', note: 'Explaining how LLMs actually work' },
    ],
  },
  {
    id: 'ravi',
    name: 'Ravi Menon',
    role: 'Founder, Loop AI',
    mono: 'RM',
    bio: 'Building autonomous agents in production; talks candidly about reliability.',
    appearances: [{ ep: 'agents', pod: 'signal', note: 'What an AI agent really is' }],
  },
  {
    id: 'sofia',
    name: 'Sofia Alvarez',
    role: 'GP, North Star Ventures',
    mono: 'SA',
    bio: 'Early-stage investor repricing what traction means in the AI era.',
    appearances: [{ ep: 'startups', pod: 'operator', note: 'How AI changes fundraising' }],
  },
];

export const MOODS_LIST = [
  { id: 'focused', label: 'Focused', topic: 'Artificial Intelligence', blurb: 'Deep, single-topic shows to get in the zone.' },
  { id: 'inspired', label: 'Inspired', topic: 'Startups', blurb: 'Builders, big swings and hard-won lessons.' },
  { id: 'curious', label: 'Curious', topic: 'Science', blurb: 'Ideas that stretch how you see the world.' },
  { id: 'relaxed', label: 'Relaxed', topic: 'Comedy', blurb: 'Light and easy — no notes required.' },
  { id: 'informed', label: 'Informed', topic: 'News', blurb: 'Caught up in a single sitting.' },
  { id: 'reflective', label: 'Reflective', topic: 'Psychology', blurb: 'Quieter shows about how the mind works.' },
];

export const DEBATES_LIST = [
  {
    id: 'jobs',
    q: 'Will AI replace most knowledge jobs?',
    a: {
      stance: 'Yes — displacement is coming fast',
      points: ['Coordination-heavy roles automate first', 'Small teams already do what took twenty people', 'The transition may outpace retraining'],
      ep: 'agents',
      pod: 'Signal & Noise',
    },
    b: {
      stance: 'No — it augments more than it replaces',
      points: ['New tools create new categories of work', 'Judgement and trust stay human', 'History shows net job creation'],
      ep: 'startups',
      pod: 'The Operator',
    },
  },
  {
    id: 'fund',
    q: 'Bootstrapping vs venture capital?',
    a: {
      stance: 'Bootstrap for control',
      points: ['You keep the cap table', 'Profitability forces focus', 'No pressure to over-scale'],
      ep: 'maple_boot',
      pod: 'Maple Ventures',
    },
    b: {
      stance: 'Raise to win the market',
      points: ['Speed beats efficiency in land-grabs', 'Capital buys distribution', 'Top talent expects real upside'],
      ep: 'startups',
      pod: 'The Operator',
    },
  },
  {
    id: 'ready',
    q: 'Are AI agents production-ready?',
    a: {
      stance: 'Not yet — reliability is the wall',
      points: ['Loops still fail unpredictably', 'Evaluation and safety lag capability', 'Demos hide the hard twenty percent'],
      ep: 'agents',
      pod: 'Signal & Noise',
    },
    b: {
      stance: 'Ready for narrow, bounded tasks',
      points: ['Scoped workflows already ship', 'Human-in-the-loop closes the gap', 'Open-weight models reduce latency'],
      ep: 'berlin_nn',
      pod: 'Berlin Bytes',
    },
  },
];

export const JOBS_LIST = [
  { id: 'job1', title: 'Senior Podcast Producer', org: 'Signal & Noise', loc: 'Remote · US', type: 'Full-time', pay: '$95k–$120k', tags: ['Production', 'AI'] },
  { id: 'job2', title: 'Audio Editor', org: 'The Long Read', loc: 'London, UK', type: 'Contract', pay: '£320/day', tags: ['Editing', 'News'] },
  { id: 'job3', title: 'Show Booker / Guest Researcher', org: 'The Operator', loc: 'Remote', type: 'Part-time', pay: '$40/hr', tags: ['Booking', 'Startups'] },
  { id: 'job4', title: 'Head of Growth', org: 'Berlin Bytes', loc: 'Berlin, DE', type: 'Full-time', pay: '€75k–€95k', tags: ['Marketing', 'Tech'] },
  { id: 'job5', title: 'Sound Designer', org: 'Cold Cases Daily', loc: 'Remote · US', type: 'Full-time', pay: '$70k–$90k', tags: ['Design', 'True Crime'] },
];

export const GUESTS_LIST = [
  { id: 'g1', name: 'Dr. Chen Wu', mono: 'CW', topic: 'Machine Learning', pitch: 'Explains model internals without jargon. 12 past appearances.', rate: 'Available', fee: 'Honorarium' },
  { id: 'g2', name: 'Sofia Alvarez', mono: 'SA', topic: 'Venture Capital', pitch: 'Sharp on fundraising and market timing. Great storyteller.', rate: 'Selective', fee: '$1,500' },
  { id: 'g3', name: 'Layla Haddad', mono: 'LH', topic: 'Culture & Society', pitch: 'On-the-ground reporting and vivid narrative detail.', rate: 'Available', fee: 'Honorarium' },
  { id: 'g4', name: 'Ravi Menon', mono: 'RM', topic: 'AI Agents', pitch: 'Founder building agents in production; candid about failure.', rate: 'Booked to Sep', fee: '$900' },
];

export const RADAR_LIST = [
  { id: 'aisimply', name: 'AI, Simply', cat: 'Artificial Intelligence', growth: '+40%', age: '4 mo old', signal: '92', reason: 'Fast saves-per-listener; beginner AI demand is spiking.' },
  { id: 'ramallah', name: 'Ramallah Voices', cat: 'Society', growth: '+42%', age: '6 mo old', signal: '93', reason: 'Highest gem score in its region; strong completion rate.' },
  { id: 'saopaulo', name: 'São Paulo Startups', cat: 'Startups', growth: '+31%', age: '9 mo old', signal: '84', reason: 'Breaking out of LatAm into global startup feeds.' },
  { id: 'nihongo', name: 'Nihongo Now', cat: 'Language', growth: '+29%', age: '11 mo old', signal: '87', reason: 'Language-learning retention far above category norm.' },
];

export const STORY_STEPS = [
  { screen: 'landing', label: 'The pitch', labelAr: 'الفكرة الأساسية', note: 'Castly is the intelligence layer for podcasts — discovery, understanding and learning in one place.', noteAr: 'Castly هو طبقة الذكاء لاكتشاف البودكاست، تلخيصها، وتعلّمها في مكان واحد.' },
  { screen: 'map', label: 'The hero: Global Atlas', labelAr: 'الأطلس العالمي للبودكاست', note: 'Explore real regional charts and shows mapped accurately by country.', noteAr: 'استكشف تصنيفات البودكاست الحية ومشاهدها الإقليمية بدقة حسب الدولة.', patch: { country: 'Saudi Arabia' } },
  { screen: 'search', label: 'Natural-language search', labelAr: 'بحث باللغة الطبيعية', note: 'Describe what you want; Castly parses intent into filters.', noteAr: 'صِف ما تبحث عنه؛ ويحلل Castly طلبك إلى فلاتر واضحة مع فصل العربية عن الإنجليزية.', query: 'beginner AI podcasts under 30 minutes' },
  { screen: 'episode', label: 'AI episode intelligence', labelAr: 'ذكاء الحلقات والمشغل', note: 'Summary, takeaways, chapters and chat — grounded in the transcript.', noteAr: 'تشغيل مباشر وملخص وأفكار رئيسية ومحادثة ذكية مع الحلقة.', patch: { epId: 'agents' } },
  { screen: 'features', label: '31-feature intelligence layer', labelAr: '31 أداة ذكاء تفاعلية', note: 'From mood discovery to knowledge graphs to a creator dashboard.', noteAr: 'من الاكتشاف حسب المزاج وحتى خريطة المعرفة ولوحة صنّاع المحتوى.', patch: { feature: null } },
  { screen: 'pricing', label: 'The business', labelAr: 'الباقات', note: 'Free discovery, Plus for power listeners, Studio for creators.', noteAr: 'الاكتشاف والتشغيل المفتوح مجاناً دائماً.', },
];

export const FEATURES_LIST_AR = {
  chat: ['المحادثة الذكية مع أي حلقة', 'اسأل الحلقة أي سؤال واحصل على إجابة موثقة من نصها.'],
  crossshow: ['اسأل عالم البودكاست', 'سؤال واحد يجاب عنه عبر عدة برامج مع ذكر الحلقات المصدرية.'],
  smartskip: ['التخطي الذكي', 'تجاوز الإعلانات والمقدمات تلقائياً للوصول إلى لب الحلقة.'],
  timemachine: ['آلة الزمن للبودكاست', 'شاهد كيف نوقش الموضوع نفسه قبل سنة أو ثلاث أو خمس سنوات.'],
  person: ['تتبّع ضيف أو مقدم عبر البرامج', 'تابع ظهور أي متحدث في مختلف حلقات البودكاست.'],
  debate: ['وضع المناظرة', 'حلقتان بآراء متقابلة حول قضية واحدة جنباً إلى جنب.'],
  multiperspective: ['مستكشف الزوايا المتعددة', 'كل وجهات النظر حول موضوع واحد من عدة برامج.'],
  clips: ['مقاطع Castly', 'مقاطع صوتية قابلة للمشاركة لأفضل اللحظات.'],
  moments: ['أفضل 60 ثانية', 'أقوى دقيقة في أي حلقة على الإطلاق.'],
  graph: ['خريطة المعرفة الشخصية', 'كل ما تعلّمته متصلاً في شبكة مفاهيم واضحة.'],
  explain: ['اشرح حسب مستواك', 'إعادة تلخيص أي حلقة للمبتدئ أو المحترف أو الخبير.'],
  speed: ['ذكاء سرعة التشغيل', 'السرعة المثالية المقترحة لكل برنامج ومقطع.'],
  mood: ['الاكتشاف حسب المزاج', 'اختر شعورك المطلوب واحصل على الترشيح الأنسب.'],
  roulette: ['عجلة البودكاست', 'نقرة واحدة لاكتشاف برنامج مميز مفاجئ.'],
  audiosum: ['ملخصات صوتية ذكية', 'نسخة صوتية في 3 دقائق لأي حلقة.'],
  briefing: ['الموجز الصوتي اليومي', 'خلاصة خلاصاتك تُقرأ لك كل صباح.'],
  streaks: ['سلسلة التعلّم اليومية', 'حافظ على عادة الاستماع المعرفي كل يوم.'],
  challenges: ['تحديات البودكاست', 'تحديات استماع موضوعية مع الأصدقاء.'],
  compare: ['مقارنة الحلقات بالذكاء', 'قارن بين حلقتين قبل قضاء ساعة في الاستماع.'],
  dna: ['بصمة ذوقك الصوتي', 'خريطة مرئية لاهتماماتك ونمط استماعك.'],
  collab: ['اكتشاف تعاون المبدعين', 'تعرّف على من ظهروا معاً عبر البرامج المختلفة.'],
  jobs: ['سوق وظائف البودكاست', 'فرص العمل في صناعة الصوتيات والبودكاست.'],
  guests: ['سوق الضيوف', 'ربط الخبراء والضيوف بالبرامج المناسبة.'],
  alerts: ['تنبيهات المواضيع الذكية', 'إشعارات عند صدور حلقات قوية في مواضيعك.'],
  radar: ['رادار البودكاست', 'اكتشف البرامج الصاعدة قبل انتشارها الواسع.'],
  creatordash: ['لوحة نمو البودكاست', 'تحليلات واضحة لصنّاع المحتوى عن الجمهور.'],
  journeys: ['مسارات معرفية موجّهة', 'سلاسل حلقات متدرجة لفهم مجال كامل.'],
  notes: ['تحويل الحلقة إلى ملاحظات', 'ملاحظات مرتبة وقابلة للتنفيذ من أي حلقة.'],
  actionable: ['تعلّم عملي', 'خطوات تطبيقية واضحة في نهاية كل حلقة.'],
  events: ['فعاليات ولقاءات البودكاست', 'تسجيلات مباشرة ولقاءات قريبة منك.'],
  assistant: ['مساعد Castly الذكي', 'مرافقك الدائم لاستكشاف البودكاست العربي والعالمي.'],
};

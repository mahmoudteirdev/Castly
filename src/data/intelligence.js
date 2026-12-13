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
  { screen: 'landing', label: 'The pitch', note: 'Castly is the intelligence layer for podcasts — discovery, understanding and learning in one place.' },
  { screen: 'map', label: 'The hero: Global Atlas', note: '18,400 shows across 92 countries. Click any region to explore its scene.', patch: { country: 'Germany' } },
  { screen: 'search', label: 'Natural-language search', note: 'Describe what you want; Castly parses intent into filters.', query: 'beginner AI podcasts under 30 minutes' },
  { screen: 'episode', label: 'AI episode intelligence', note: 'Summary, takeaways, chapters and chat — grounded in the transcript.', patch: { epId: 'agents' } },
  { screen: 'features', label: '31-feature intelligence layer', note: 'From mood discovery to knowledge graphs to a creator dashboard.', patch: { feature: null } },
  { screen: 'pricing', label: 'The business', note: 'Free discovery, Plus for power listeners, Studio for creators.' },
];

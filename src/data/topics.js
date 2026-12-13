export const TOPIC_TREE = {
  Technology: {
    'Artificial Intelligence': ['ChatGPT', 'Machine Learning', 'AI Agents', 'Robotics', 'Generative AI'],
    Programming: ['Web Development', 'Software Engineering', 'Open Weights', 'Evaluation'],
    Startups: ['Fundraising', 'Product Development', 'Venture Capital'],
  },
  Business: {
    Entrepreneurship: ['Bootstrapping', 'Scaling', 'Leadership'],
    Finance: ['Investing', 'Markets', 'Fintech'],
    Marketing: ['Growth', 'Brand', 'Content'],
  },
  Science: {
    Physics: ['Silicon', 'Energy', 'Space'],
    Biology: ['Neuroscience', 'Medicine', 'Proteins'],
    Psychology: ['Behaviour', 'Decision Making', 'Focus'],
  },
  Society: {
    Culture: ['Design', 'Craft', 'Stories'],
    'True Crime': ['Cold Cases', 'Investigations'],
    Comedy: ['Improv', 'Observations'],
  },
  Language: {
    German: ['Beginner', 'Intermediate', 'Native'],
    Spanish: ['Beginner', 'Everyday'],
    French: ['Beginner', 'Intermediate'],
    Japanese: ['Beginner', 'Everyday'],
    Arabic: ['Beginner', 'Dialects'],
  },
  News: {
    World: ['Cities', 'Economy'],
    Daily: ['Briefings', 'Journalism'],
  },
};

export const TOPIC_NORM_MAP = {
  AI: 'Artificial Intelligence',
  'Machine Learning': 'Artificial Intelligence',
  'AI Agents': 'Artificial Intelligence',
  'Generative AI': 'Artificial Intelligence',
  Automation: 'Artificial Intelligence',
  'Future of Work': 'Artificial Intelligence',
  Entrepreneurship: 'Startups',
  'Venture Capital': 'Startups',
  Fundraising: 'Startups',
  Programming: 'Technology',
  Physics: 'Science',
  Biology: 'Science',
  World: 'News',
  Daily: 'News',
  'German Learning': 'Language',
};

export function topicNorm(name) {
  return TOPIC_NORM_MAP[name] || name;
}

export const HOME_TOPICS = [
  'Artificial Intelligence',
  'Startups',
  'Technology',
  'Business',
  'Science',
  'Psychology',
  'News',
  'True Crime',
  'Comedy',
  'Culture',
  'Society',
  'Language',
];

export const FILTER_TOPICS = [
  'Artificial Intelligence',
  'Startups',
  'Technology',
  'Business',
  'Science',
  'Psychology',
  'News',
  'True Crime',
  'Comedy',
  'Culture',
  'Society',
  'Language',
];

export const FILTER_DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

export const FILTER_LANGUAGES = ['English', 'German', 'Spanish', 'French', 'Japanese', 'Portuguese', 'Arabic'];

export const FILTER_DURATIONS = ['<15 min', '15–30 min', '30–60 min', '60+ min'];

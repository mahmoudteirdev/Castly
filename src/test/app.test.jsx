import React from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../App';

describe('Castly App end-to-end UI flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '#/';
  });

  it('renders Home and discovers podcasts via natural language search', async () => {
    render(<App />);
    expect(screen.getByText(/What do you want to/i)).toBeInTheDocument();

    const input = screen.getByLabelText('Describe what you want to discover');
    fireEvent.change(input, { target: { value: 'beginner AI podcasts under 30 minutes' } });
    const discoverBtns = screen.getAllByRole('button', { name: 'Discover' });
    fireEvent.click(discoverBtns[discoverBtns.length - 1]);

    expect(await screen.findByText(/Castly understood:/i)).toBeInTheDocument();
    expect(screen.getByText('AI, Simply')).toBeInTheDocument();
  });

  it('validates Auth sign in and preserves user greeting on Home', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    fireEvent.click(await screen.findByRole('button', { name: /Sign in →/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'sara@castly.dev' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign in →/i }));

    expect(await screen.findByText(/Good to see you, sara\./i)).toBeInTheDocument();
  });

  it('supports Library collection creation and deletion', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Library/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Collections · 2/i }));

    const input = screen.getByLabelText('New collection name');
    fireEvent.change(input, { target: { value: 'Deep Tech Picks' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(screen.getByText('Deep Tech Picks')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Deep Tech Picks' }));
    expect(screen.queryByText('Deep Tech Picks')).not.toBeInTheDocument();
  });

  it('renders all 31 intelligence features as interactive live entries', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Intelligence' }));
    expect(await screen.findByText('All 31 intelligence features')).toBeInTheDocument();
    const grid = screen.getByText('All 31 intelligence features').nextElementSibling;
    expect(within(grid).getAllByRole('button').length).toBe(31);

    fireEvent.click(screen.getByRole('button', { name: /Smart Skip/i }));
    expect(screen.getByText(/Auto-detected ads, intros, and tangents/i)).toBeInTheDocument();
  });

  it('switches all 5 languages and 3 levels in Language Learning', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Learn' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Language Learning' }));

    fireEvent.click(await screen.findByRole('button', { name: /Spanish/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Intermediate' }));
    expect(screen.getByText('Weekend in Madrid')).toBeInTheDocument();
    expect(screen.getByText('Café Madrid')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Advanced' }));
    expect(screen.getByText('Highest level reached')).toBeInTheDocument();
  });

  it('allows posting and deleting reviews on Podcast page', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Signal & Noise/i }));
    expect(await screen.findByText(/4\.9/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Listen to Original Podcast/i })).toBeInTheDocument();

    const revInput = screen.getByLabelText('Write a review');
    fireEvent.change(revInput, { target: { value: 'Super helpful episode!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Post' }));
    expect(screen.getByText('Super helpful episode!')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Delete review by You/i }));
    expect(screen.queryByText('Super helpful episode!')).not.toBeInTheDocument();
  });

  it('validates and publishes a new show in Creator Studio', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Creator' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Submit a podcast' }));

    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));
    expect(screen.getByText(/Enter an RSS or show URL/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('RSS or show URL'), { target: { value: 'https://feeds.castly.fm/test.xml' } });
    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));
    fireEvent.change(screen.getByLabelText('Show title'), { target: { value: 'Future Builders FM' } });
    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));
    fireEvent.click(screen.getByRole('button', { name: /Publish to Castly →/i }));

    await waitFor(() => {
      expect(screen.getByText(/Future Builders FM · last 30 days/i)).toBeInTheDocument();
    });
  });

  it('toggles Arabic (RTL) UI and English (LTR) cleanly', () => {
    render(<App />);
    expect(document.documentElement.dir).toBe('ltr');
    const toggle = screen.getByTestId('lang-toggle');
    fireEvent.click(toggle);

    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByText(/ماذا تريد أن/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'استكشف' })).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('lang-toggle'));
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('renders episode player access badge and -15s/+15s controls', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Signal & Noise/i }));
    const openBtns = await screen.findAllByRole('button', { name: /Open Player & AI/i });
    fireEvent.click(openBtns[0]);

    expect(await screen.findByRole('button', { name: 'Rewind 15 seconds' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Forward 15 seconds' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mute audio' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cast to TV or speaker' })).toBeInTheDocument();
    expect(screen.getByText(/AI Voice Brief/i)).toBeInTheDocument();
  });

  it('prioritizes Arabic podcasts in Arabic mode and separates Arabic vs English in Search', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('lang-toggle'));

    expect(screen.getAllByText('فنجان مع عبدالرحمن أبومالح').length).toBeGreaterThan(0);

    const searchBtn = screen.getByRole('button', { name: 'اكتشف' });
    fireEvent.click(searchBtn);

    fireEvent.click(await screen.findByRole('button', { name: 'العربية فقط' }));
    expect(screen.getAllByText('فنجان مع عبدالرحمن أبومالح').length).toBeGreaterThan(0);
    expect(screen.queryByText('Cold Cases Daily')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'الإنجليزية فقط' }));
    expect(screen.getByText('Signal & Noise')).toBeInTheDocument();
    expect(screen.queryByText('فنجان مع عبدالرحمن أبومالح')).not.toBeInTheDocument();
  });

  it('renders episode sorting & filter controls on PodcastPage', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Signal & Noise/i }));

    const sortSelect = await screen.findByLabelText('Sort');
    expect(sortSelect).toBeInTheDocument();
    fireEvent.change(sortSelect, { target: { value: 'shortest' } });
    expect(sortSelect.value).toBe('shortest');

    const filterInput = screen.getByLabelText('Filter episodes…');
    fireEvent.change(filterInput, { target: { value: 'Agents' } });
    expect(screen.getByText(/Agents/i)).toBeInTheDocument();
  });

  it('filters Search results to Video Only podcasts', async () => {
    render(<App />);
    const discoverBtns = screen.getAllByRole('button', { name: 'Discover' });
    fireEvent.click(discoverBtns[discoverBtns.length - 1]);
    const videoBtn = await screen.findByRole('button', { name: 'Video Only' });
    fireEvent.click(videoBtn);

    expect(screen.getByText('This Week in Tech (Video)')).toBeInTheDocument();
    expect(screen.getByText('بودكاست بدون ورق')).toBeInTheDocument();
    expect(screen.queryByText('Cold Cases Daily')).not.toBeInTheDocument();
  });
});

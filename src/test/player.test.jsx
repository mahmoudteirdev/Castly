import React, { memo } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CastlyProvider, useCastly, usePlay } from '../context/CastlyContext';

let app;
let play;
let pageDraws;

const Page = memo(function Page() {
  app = useCastly();
  pageDraws += 1;
  return null;
});
const Player = memo(function Player() {
  play = usePlay();
  return null;
});

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  pageDraws = 0;
  render(
    <CastlyProvider>
      <Page />
      <Player />
    </CastlyProvider>
  );
  act(() => app.openEp('agents'));
  act(() => app.togglePlay());
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('moves the player without drawing the rest of the site again', () => {
  const before = pageDraws;
  act(() => vi.advanceTimersByTime(2000));
  expect(play).toMatchObject({ playing: true, pos: 2 });
  expect(pageDraws).toBe(before);
});

it('pauses, resumes from the same place and returns to the start at the end', () => {
  act(() => vi.advanceTimersByTime(3000));
  act(() => app.togglePlay());
  act(() => vi.advanceTimersByTime(3000));
  expect(play).toMatchObject({ playing: false, pos: 3, status: 'paused' });
  act(() => app.togglePlay());
  act(() => vi.advanceTimersByTime(1000));
  expect(play.pos).toBe(4);
  act(() => app.skipBy(99999));
  act(() => vi.advanceTimersByTime(500));
  expect(play).toMatchObject({ playing: false, pos: 0, status: 'idle' });
  act(() => vi.advanceTimersByTime(2000));
  expect(play.pos).toBe(0);
});

it('remembers a changed volume', () => {
  act(() => app.setVolume(0.4));
  expect(play.volume).toBe(0.4);
  expect(localStorage.getItem('castly_app_state_v1')).toContain('"volume":0.4');
});

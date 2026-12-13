import React from 'react';
import { useCastly } from '../context/CastlyContext';

export default function Toast() {
  const { toastMsg, storyOpen } = useCastly();
  if (!toastMsg) return null;

  return (
    <div role="status" aria-live="polite" className="pa-toast" data-story-open={String(storyOpen)}>
      {toastMsg}
    </div>
  );
}

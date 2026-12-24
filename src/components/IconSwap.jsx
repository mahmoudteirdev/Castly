import React from 'react';

/** Two stacked icons that cross-fade when `on` changes. */
export default function IconSwap({ on, onIcon, offIcon }) {
  return (
    <span className="pa-swap" data-on={String(!!on)} aria-hidden="true">
      <span>{offIcon}</span>
      <span>{onIcon}</span>
    </span>
  );
}

import React from 'react';

/** Grey stand-ins for a list that is still loading. `media` is the size of the square at the start of each row. */
export default function Skeleton({ label, rows = 4, media = 0, title = false }) {
  return (
    <div className="pa-skel" role="status">
      <span className="pa-sr">{label}</span>
      {title && <span className="pa-skel-bar" style={{ width: 'min(320px, 70%)', height: 36, marginBottom: 24 }} />}
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="pa-skel-row">
          {media > 0 && <span className="pa-skel-bar" style={{ width: media, height: media, flex: 'none' }} />}
          <div style={{ flex: 1 }}>
            <span className="pa-skel-bar" style={{ width: '45%', height: 16 }} />
            <span className="pa-skel-bar" style={{ width: '25%', height: 12, marginTop: 10 }} />
            <span className="pa-skel-bar" style={{ width: '85%', height: 12, marginTop: 10 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

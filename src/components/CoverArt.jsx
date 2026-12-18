import React, { useState } from 'react';

export default function CoverArt({ artworkUrl, mono, coverBg, coverFg, size = 60, fontSize = 20, alt = '', bordered = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (artworkUrl && !imgFailed) {
    return (
      <div
        className="grayscale"
        style={{
          width: size,
          height: size,
          flex: 'none',
          overflow: 'hidden',
          background: coverBg || 'var(--color-neutral-200)',
          border: bordered ? '2px solid var(--color-neutral-500)' : undefined,
        }}
      >
        <img
          src={artworkUrl}
          alt={alt}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        flex: 'none',
        display: 'grid',
        placeItems: 'center',
        background: coverBg || 'var(--color-neutral-200)',
      }}
    >
      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize, color: coverFg || 'var(--color-text)' }}>
        {mono}
      </span>
    </div>
  );
}

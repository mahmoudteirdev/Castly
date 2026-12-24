import React, { useState } from 'react';

// Apple's image server returns any size and format named in the URL
function artworkSrc(url, size) {
  const px = typeof size === 'number' ? Math.min(600, Math.ceil(size * (window.devicePixelRatio || 1))) : 600;
  return url.includes('.mzstatic.com/') ? url.replace(/\/\d+x\d+bb\.(jpg|jpeg|png)$/, `/${px}x${px}bb.webp`) : url;
}

export default function CoverArt({ artworkUrl, mono, coverBg, coverFg, size = 60, fontSize = 20, alt = '', bordered = false, hero = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (artworkUrl && !imgFailed) {
    return (
      <div
        data-cover={hero ? 'hero' : ''}
        style={{
          viewTransitionName: hero ? 'show-cover' : undefined,
          width: size,
          aspectRatio: '1 / 1',
          flex: 'none',
          overflow: 'hidden',
          background: coverBg || 'var(--color-neutral-200)',
          outline: bordered ? '1px solid color-mix(in srgb, var(--color-bg) 20%, transparent)' : undefined,
        }}
      >
        <img
          src={artworkSrc(artworkUrl, size)}
          alt={alt}
          width={size}
          height={size}
          loading={hero ? 'eager' : 'lazy'}
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      data-cover={hero ? 'hero' : ''}
      style={{
        viewTransitionName: hero ? 'show-cover' : undefined,
        width: size,
        aspectRatio: '1 / 1',
        flex: 'none',
        display: 'grid',
        placeItems: 'center',
        background: coverBg || 'var(--color-neutral-200)',
      }}
    >
      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize, color: coverFg || 'var(--color-text)' }}>
        {mono}
      </span>
    </div>
  );
}

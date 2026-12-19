import React, { useEffect, useRef, useState } from 'react';
import { Cast, PictureInPicture2 } from 'lucide-react';
import { canCastMedia, promptCastMedia } from '../utils/castUtils';

export default function VideoPlayer({
  videoUrl = '',
  youtubeId = '',
  poster = '',
  title = '',
  lang = 'en',
  onMediaRef,
  onToast,
}) {
  const videoRef = useRef(null);
  const [pipSupported, setPipSupported] = useState(false);
  const [castReady, setCastReady] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (typeof onMediaRef === 'function') onMediaRef(el);
    if (el) {
      setPipSupported(
        typeof document !== 'undefined' &&
          Boolean(document.pictureInPictureEnabled) &&
          typeof el.requestPictureInPicture === 'function'
      );
      setCastReady(canCastMedia(el));
    }
    return () => {
      if (typeof onMediaRef === 'function') onMediaRef(null);
    };
  }, [videoUrl, onMediaRef]);

  const handlePip = async () => {
    const el = videoRef.current;
    if (!el || typeof el.requestPictureInPicture !== 'function') return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await el.requestPictureInPicture();
      }
    } catch {
      onToast?.(lang === 'ar' ? 'تعذّر تفعيل صورة داخل صورة.' : 'Could not enable Picture-in-Picture.');
    }
  };

  const handleCast = async () => {
    const res = await promptCastMedia(videoRef.current);
    if (res.ok) {
      onToast?.(lang === 'ar' ? 'تم فتح قائمة أجهزة البث.' : 'Opened cast device picker.');
    } else if (res.reason === 'unsupported') {
      onToast?.(
        lang === 'ar'
          ? 'المتصفح الحالي لا يدعم البث المباشر للتلفاز. جرّب Chrome أو Safari.'
          : 'Direct TV casting requires Chrome (Chromecast) or Safari (AirPlay).'
      );
    }
  };

  if (videoUrl) {
    return (
      <div style={{ marginBottom: 14 }}>
        <div style={{ position: 'relative', background: '#000', border: '2px solid var(--color-text)', aspectRatio: '16 / 9' }}>
          <video
            ref={videoRef}
            src={videoUrl}
            poster={poster || undefined}
            controls
            playsInline
            preload="metadata"
            aria-label={title || (lang === 'ar' ? 'مشغّل فيديو الحلقة' : 'Episode video player')}
            style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }}
          />
        </div>
        {(pipSupported || castReady) && (
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            {pipSupported && (
              <button type="button" className="pa-chip" style={{ fontSize: 12 }} onClick={handlePip}>
                <PictureInPicture2 size={13} aria-hidden="true" />
                <span>{lang === 'ar' ? 'صورة داخل صورة' : 'Picture-in-Picture'}</span>
              </button>
            )}
            {castReady && (
              <button type="button" className="pa-chip" style={{ fontSize: 12 }} onClick={handleCast}>
                <Cast size={13} aria-hidden="true" />
                <span>{lang === 'ar' ? 'بث للتلفاز' : 'Cast to TV'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  if (youtubeId) {
    return (
      <div style={{ marginBottom: 14 }}>
        <div style={{ position: 'relative', background: '#000', border: '2px solid var(--color-text)', aspectRatio: '16 / 9' }}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?rel=0`}
            title={title || (lang === 'ar' ? 'فيديو الحلقة' : 'Episode video')}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
          />
        </div>
      </div>
    );
  }

  return null;
}

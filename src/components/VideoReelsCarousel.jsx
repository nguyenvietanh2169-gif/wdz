import React, { useEffect, useRef, useState } from 'react';
import { Film, Play } from 'lucide-react';
import {
  formatVideoDuration,
  getVideoSourceLabel,
  isRawCameraFilename,
} from '../utils/videoUtils';

/**
 * Silent background preview video for uploaded clips (adapted from ART&TECH TAP).
 * Explicitly sets DOM muted + defaultMuted + playsinline attributes for iOS Safari.
 */
function ReelPreviewVideo({ src, poster }) {
  const ref = useRef(null);
  const [isActuallyPlaying, setIsActuallyPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.defaultMuted = true;
    el.muted = true;
    el.playsInline = true;
    el.loop = true;
    el.setAttribute('muted', '');
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    el.setAttribute('disableRemotePlayback', '');

    let rafId = 0;
    const attemptPlay = () => {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => setIsActuallyPlaying(false));
      }
    };

    rafId = requestAnimationFrame(attemptPlay);
    el.addEventListener('canplay', attemptPlay);
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('canplay', attemptPlay);
      el.pause();
    };
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      autoPlay
      loop
      playsInline
      controls={false}
      preload="metadata"
      disablePictureInPicture
      onPlaying={() => setIsActuallyPlaying(true)}
      onPause={() => setIsActuallyPlaying(false)}
      className={`reel-bg-video absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-300 ${
        isActuallyPlaying ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}

export default function VideoReelsCarousel({ videos = [], onSelectVideo }) {
  const containerRef = useRef(null);
  const itemRefs = useRef({});
  const ratiosRef = useRef(new Map());
  const settleTimerRef = useRef(null);
  const lastScrollAtRef = useRef(0);
  const [activePreviewId, setActivePreviewId] = useState(null);

  const schedulePickBestVisible = (delayMs = 550) => {
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);

    let bestId = null;
    let bestRatio = 0.7;
    ratiosRef.current.forEach((ratio, id) => {
      if (ratio >= bestRatio) {
        bestRatio = ratio;
        bestId = id;
      }
    });

    if (!bestId) {
      setActivePreviewId(null);
      return;
    }

    const targetId = bestId;
    settleTimerRef.current = setTimeout(() => {
      if (Date.now() - lastScrollAtRef.current < delayMs - 50) {
        schedulePickBestVisible(delayMs);
        return;
      }
      setActivePreviewId(targetId);
    }, delayMs);
  };

  useEffect(() => {
    if (!videos.length) return;

    const handleAnyScroll = () => {
      lastScrollAtRef.current = Date.now();
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      setActivePreviewId((prev) => (prev !== null ? null : prev));
      schedulePickBestVisible(550);
    };

    window.addEventListener('scroll', handleAnyScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.dataset.videoId;
          if (!id) return;
          ratiosRef.current.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        schedulePickBestVisible(550);
      },
      { threshold: [0, 0.5, 0.7, 0.95] }
    );

    videos.forEach((v) => {
      const el = itemRefs.current[v.id];
      if (el && v.sourceType === 'upload' && v.videoUrl) {
        observer.observe(el);
      }
    });

    return () => {
      window.removeEventListener('scroll', handleAnyScroll);
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      observer.disconnect();
    };
  }, [videos]);

  const handleHorizontalScroll = () => {
    lastScrollAtRef.current = Date.now();
    setActivePreviewId((prev) => (prev !== null ? null : prev));
    schedulePickBestVisible(550);
  };

  if (!videos.length) return null;

  const isSingleVideo = videos.length === 1;

  return (
    <div
      ref={containerRef}
      onScroll={handleHorizontalScroll}
      className={`no-scrollbar flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-proximity pt-1 pb-2 will-change-transform ${
        isSingleVideo ? 'justify-center sm:justify-start' : ''
      }`}
      style={{ WebkitOverflowScrolling: 'touch', transform: 'translateZ(0)' }}
    >
      {videos.map((vid) => {
        const isVertical = vid.aspectRatio === '9:16';
        const cleanTitle =
          vid.title && !isRawCameraFilename(vid.title) ? vid.title : '';
        const shouldAutoPreview =
          activePreviewId === vid.id &&
          vid.sourceType === 'upload' &&
          Boolean(vid.videoUrl);
        const durationLabel = formatVideoDuration(vid.durationSec);
        const sourceLabel = getVideoSourceLabel(vid.sourceType);

        const sizeClass = isVertical
          ? isSingleVideo
            ? 'w-[220px] sm:w-[250px] aspect-[9/16]'
            : 'w-[165px] sm:w-[195px] aspect-[9/16]'
          : isSingleVideo
            ? 'w-full max-w-[540px] aspect-video'
            : 'w-[280px] sm:w-[340px] aspect-video';

        return (
          <button
            key={vid.id}
            ref={(el) => {
              itemRefs.current[vid.id] = el;
            }}
            data-video-id={vid.id}
            type="button"
            onClick={() => onSelectVideo(vid)}
            className={`group relative shrink-0 snap-center overflow-hidden rounded-xl sm:rounded-2xl text-left bg-white/[0.03] border border-white/10 hover:border-[#C8A97E]/50 transition-all duration-300 active:scale-[0.98] cursor-pointer shadow-xl ${sizeClass}`}
          >
            {vid.thumbnailUrl ? (
              <img
                src={vid.thumbnailUrl}
                alt={cleanTitle || 'Video cover'}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
            ) : vid.sourceType === 'upload' && vid.videoUrl ? (
              <video
                src={`${vid.videoUrl}#t=0.1`}
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-900 to-black">
                <Film className="w-7 h-7 text-white/30" />
              </div>
            )}

            {shouldAutoPreview && (
              <ReelPreviewVideo src={vid.videoUrl} poster={vid.thumbnailUrl} />
            )}

            {/* Top badges */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 font-mono-tech text-[9px] tracking-[0.16em] uppercase text-[#E5D3B3]">
                {sourceLabel}
              </span>
              {durationLabel && (
                <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 font-mono-tech text-[9px] tracking-[0.12em] text-white/85">
                  {durationLabel}
                </span>
              )}
            </div>

            {/* Center Play indicator */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/45 group-hover:bg-[#C8A97E]/90 backdrop-blur-md border border-white/25 group-hover:border-[#C8A97E] flex items-center justify-center transition-all duration-300 shadow-lg">
                <Play className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:text-black fill-current ml-0.5" />
              </div>
            </div>

            {/* Bottom title gradient */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
            {cleanTitle && (
              <div className="pointer-events-none absolute bottom-2.5 left-3 right-3">
                <p className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-white/90 line-clamp-2 drop-shadow">
                  {cleanTitle}
                </p>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Film,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
} from 'lucide-react';
import {
  formatVideoDuration,
  getVideoEmbedSrc,
  getVideoSourceLabel,
  isRawCameraFilename,
} from '../utils/videoUtils';

function InlineVideoPlayer({ video }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video.durationSec || 0);
  const [showControls, setShowControls] = useState(true);
  const hideTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (video.sourceType !== 'upload' || !video.videoUrl) return;
    const el = videoRef.current;
    if (!el) return;
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    const attemptPlay = () => {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          setIsPlaying(false);
          setShowControls(true);
        });
      }
    };
    attemptPlay();
    el.addEventListener('canplay', attemptPlay, { once: true });
    return () => el.removeEventListener('canplay', attemptPlay);
  }, [video.sourceType, video.videoUrl]);

  const scheduleHideControls = () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setShowControls(false), 2800);
  };

  const revealControls = () => {
    setShowControls(true);
    if (isPlaying) scheduleHideControls();
  };

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsPlaying(true);
      scheduleHideControls();
    } else {
      el.pause();
      setIsPlaying(false);
      setShowControls(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
    revealControls();
  };

  const handleSeek = (val) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = val;
    setCurrentTime(val);
    revealControls();
  };

  const handleFullscreen = () => {
    const el = videoRef.current;
    if (!el) return;
    if (typeof el.webkitEnterFullscreen === 'function') {
      el.webkitEnterFullscreen();
      return;
    }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => {});
    }
  };

  if (video.sourceType === 'upload' && video.videoUrl) {
    const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

    return (
      <div
        className="relative w-full h-full bg-black overflow-hidden select-none"
        onClick={(e) => {
          e.stopPropagation();
          if (showControls) togglePlay();
          else revealControls();
        }}
      >
        <video
          ref={videoRef}
          src={video.videoUrl}
          poster={video.thumbnailUrl}
          autoPlay
          playsInline
          preload="auto"
          onPlay={() => {
            setIsPlaying(true);
            scheduleHideControls();
          }}
          onPause={() => {
            setIsPlaying(false);
            setShowControls(true);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration)) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onEnded={() => {
            setIsPlaying(false);
            setShowControls(true);
          }}
          className="w-full h-full object-contain bg-black"
        />

        {!isPlaying && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-2xl">
              <Play className="w-7 h-7 text-white fill-white ml-1" />
            </div>
          </div>
        )}

        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute inset-x-0 bottom-0 z-20 px-4 pt-8 pb-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent transition-opacity duration-200 ${
            showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="relative h-5 flex items-center mb-2">
            <div className="w-full h-1 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-[#C8A97E] rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={currentTime}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              aria-label="Seek video"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={togglePlay}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <span className="font-mono-tech text-[11px] text-white/80">
                {formatVideoDuration(currentTime) || '0:00'} /{' '}
                {formatVideoDuration(duration) || '0:00'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleFullscreen}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center cursor-pointer"
              aria-label="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const embedSrc = getVideoEmbedSrc(video, true);
  if (!embedSrc) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-zinc-950 text-white/50 text-xs">
        Không thể phát video này.
      </div>
    );
  }

  return (
    <iframe
      src={embedSrc}
      title={video.title || 'Embedded Video'}
      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
      allowFullScreen
      className="w-full h-full border-0 bg-black"
    />
  );
}

export default function VideoLightboxModal({
  video,
  videos,
  initialVideoId,
  onClose,
  lang = 'en',
}) {
  const list = videos && videos.length > 0 ? videos : video ? [video] : [];
  const startIndex = (() => {
    if (!list.length) return 0;
    if (initialVideoId) {
      const idx = list.findIndex((v) => v.id === initialVideoId);
      if (idx >= 0) return idx;
    }
    return 0;
  })();

  const isOpen = Boolean((videos && initialVideoId) || video);
  const [activeIndex, setActiveIndex] = useState(startIndex);
  const scrollerRef = useRef(null);
  const scrollRafRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex(startIndex);
    requestAnimationFrame(() => {
      const el = scrollerRef.current;
      if (el && startIndex > 0) {
        el.scrollTo({ left: el.clientWidth * startIndex, behavior: 'auto' });
      }
    });
  }, [isOpen, startIndex]);

  const goToIndex = (nextIdx) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: el.clientWidth * nextIdx, behavior: 'smooth' });
    setActiveIndex(nextIdx);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && list.length > 1) {
        goToIndex(Math.min(list.length - 1, activeIndex + 1));
      }
      if (e.key === 'ArrowLeft' && list.length > 1) {
        goToIndex(Math.max(0, activeIndex - 1));
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, activeIndex, list.length, onClose]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  if (!isOpen || !list.length || typeof document === 'undefined') return null;

  const currentVideo = list[activeIndex] || list[0];
  const sourceLabel = getVideoSourceLabel(currentVideo.sourceType);
  const displayTitle =
    currentVideo.title && !isRawCameraFilename(currentVideo.title)
      ? currentVideo.title
      : '';

  const handleScroll = () => {
    if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = requestAnimationFrame(() => {
      const el = scrollerRef.current;
      if (!el || !el.clientWidth) return;
      const idx = Math.round(el.scrollLeft / el.clientWidth);
      const clamped = Math.max(0, Math.min(list.length - 1, idx));
      if (clamped !== activeIndex) setActiveIndex(clamped);
    });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="absolute top-0 inset-x-0 z-20 flex items-center justify-between gap-3 px-4 pt-4 pb-6 bg-gradient-to-b from-black/85 to-transparent pointer-events-none"
        style={{ paddingTop: 'max(16px, env(safe-area-inset-top))' }}
      >
        <div className="flex items-center gap-2 min-w-0 pointer-events-auto">
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/15 font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[#E5D3B3] shrink-0">
            {sourceLabel}
          </span>
          {displayTitle && (
            <h3 className="text-sm sm:text-base font-semibold text-white truncate drop-shadow">
              {displayTitle}
            </h3>
          )}
          {list.length > 1 && (
            <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-mono-tech text-white/90 shrink-0">
              {activeIndex + 1}/{list.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 pointer-events-auto">
          {currentVideo.externalUrl && (
            <a
              href={currentVideo.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-xs font-medium text-white flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {lang === 'en' ? 'Open Original' : 'Mở gốc'}
              </span>
            </a>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={lang === 'en' ? 'Close' : 'Đóng'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Desktop Left/Right Nav Arrows */}
      {list.length > 1 && activeIndex > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goToIndex(activeIndex - 1);
          }}
          className="hidden sm:flex absolute left-4 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white items-center justify-center transition-colors cursor-pointer"
          aria-label="Previous video"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      {list.length > 1 && activeIndex < list.length - 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goToIndex(activeIndex + 1);
          }}
          className="hidden sm:flex absolute right-4 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white items-center justify-center transition-colors cursor-pointer"
          aria-label="Next video"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* Horizontal Swipeable Reels Scroller */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        onClick={(e) => e.stopPropagation()}
        className="no-scrollbar w-full h-full flex overflow-x-auto snap-x snap-mandatory"
      >
        {list.map((vid, idx) => {
          const isVertical = vid.aspectRatio === '9:16';
          const isActive = idx === activeIndex;

          return (
            <div
              key={vid.id}
              className="w-full h-full shrink-0 snap-center flex items-center justify-center"
            >
              <div
                className={`relative overflow-hidden bg-black ${
                  isVertical
                    ? 'w-full h-full sm:max-w-[430px] sm:max-h-[90vh] sm:rounded-2xl sm:border sm:border-white/15'
                    : 'w-full max-w-5xl aspect-video max-h-[86vh] sm:rounded-2xl sm:border sm:border-white/15'
                }`}
              >
                {isActive ? (
                  <InlineVideoPlayer video={vid} />
                ) : vid.thumbnailUrl ? (
                  <img
                    src={vid.thumbnailUrl}
                    alt={vid.title || 'Video cover'}
                    className={`w-full h-full ${isVertical ? 'object-contain' : 'object-cover'}`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-zinc-950">
                    <Film className="w-8 h-8 text-zinc-700" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>,
    document.body
  );
}

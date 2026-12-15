import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Rewind,
  FastForward,
  Volume2,
  VolumeX,
  ListMusic,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  Disc3,
} from 'lucide-react';

function formatTime(ms) {
  if (!ms || Number.isNaN(ms)) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function getHighResArt(url) {
  if (!url) return '/hero-dj.png';
  return url.replace('-large', '-t500x500');
}

export default function CoverFlowPlayerSection() {
  const iframeRef = useRef(null);
  const widgetRef = useRef(null);

  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  const tracksRef = useRef(tracks);
  const currentIndexRef = useRef(currentIndex);

  useEffect(() => {
    tracksRef.current = tracks;
  }, [tracks]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    let initTimer = null;

    const initWidget = () => {
      if (!window.SC || !window.SC.Widget || !iframeRef.current) {
        initTimer = setTimeout(initWidget, 250);
        return;
      }

      const widget = window.SC.Widget(iframeRef.current);
      widgetRef.current = widget;
      const Events = window.SC.Widget.Events;

      widget.bind(Events.READY, () => {
        widget.setVolume(80);
        widget.getSounds((sounds) => {
          const validSounds = (sounds || []).filter((s) => s && s.title);
          setTracks(validSounds);
          setIsLoading(false);
        });
      });

      widget.bind(Events.PLAY, () => {
        setIsPlaying(true);
        widget.getCurrentSoundIndex((idx) => {
          if (typeof idx === 'number' && idx >= 0) {
            setCurrentIndex(idx);
          }
        });
      });

      widget.bind(Events.PAUSE, () => {
        setIsPlaying(false);
      });

      widget.bind(Events.PLAY_PROGRESS, (e) => {
        if (e) {
          setProgress(e.relativePosition || 0);
          setCurrentTime(e.currentPosition || 0);
        }
      });

      widget.bind(Events.FINISH, () => {
        const list = tracksRef.current;
        if (!list.length) return;
        const nextIdx = (currentIndexRef.current + 1) % list.length;
        setCurrentIndex(nextIdx);
        widget.skip(nextIdx);
        widget.play();
      });
    };

    initWidget();

    return () => {
      if (initTimer) clearTimeout(initTimer);
    };
  }, []);

  const currentTrack = tracks[currentIndex] || null;
  const activeArt = getHighResArt(currentTrack?.artwork_url);

  const handleTogglePlay = () => {
    if (!widgetRef.current) return;
    widgetRef.current.toggle();
  };

  const handleSelectTrack = (index, autoPlay = true) => {
    const widget = widgetRef.current;
    if (!widget || !tracks.length) return;
    if (index === currentIndex && autoPlay) {
      widget.toggle();
      return;
    }
    setCurrentIndex(index);
    setProgress(0);
    setCurrentTime(0);
    widget.skip(index);
    if (autoPlay) {
      widget.play();
    }
  };

  const handlePrev = () => {
    if (!tracks.length) return;
    const prevIdx = (currentIndex - 1 + tracks.length) % tracks.length;
    handleSelectTrack(prevIdx, true);
  };

  const handleNext = () => {
    if (!tracks.length) return;
    const nextIdx = (currentIndex + 1) % tracks.length;
    handleSelectTrack(nextIdx, true);
  };

  const handleSeek = (e) => {
    const widget = widgetRef.current;
    if (!widget || !currentTrack?.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.min(Math.max(e.clientX - rect.left, 0), rect.width);
    const ratio = clickX / rect.width;
    widget.seekTo(ratio * currentTrack.duration);
    setProgress(ratio);
    setCurrentTime(ratio * currentTrack.duration);
  };

  const handleVolumeChange = (e) => {
    const val = Number(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (widgetRef.current) {
      widgetRef.current.setVolume(val);
    }
  };

  const handleToggleMute = () => {
    if (!widgetRef.current) return;
    if (isMuted) {
      const restored = volume > 0 ? volume : 80;
      setVolume(restored);
      setIsMuted(false);
      widgetRef.current.setVolume(restored);
    } else {
      setIsMuted(true);
      widgetRef.current.setVolume(0);
    }
  };

  // Compute circular offset (-2, -1, 0, +1, +2) for Cover-Flow cards
  const getCircularOffset = (index) => {
    const total = tracks.length;
    if (total === 0) return 0;
    let diff = index - currentIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section className="relative z-40 min-h-screen w-full bg-black text-white overflow-hidden flex flex-col justify-between py-8 sm:py-12 px-4 select-none">
      {/* Hidden SoundCloud Widget Engine */}
      <iframe
        ref={iframeRef}
        title="SoundCloud Audio Engine"
        width="100"
        height="100"
        scrolling="no"
        frameBorder="no"
        allow="autoplay"
        src="https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/wilddragonz/tracks&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false"
        className="opacity-0 pointer-events-none fixed -bottom-24 -left-24 w-1 h-1"
      />

      {/* ================= DYNAMIC AMBIENT BACKDROP ================= */}
      {/* Top pure-black blend so transition from Page 1 stays seamless */}
      <div className="pointer-events-none absolute inset-0 bg-black" />
      {currentTrack && (
        <div
          className="pointer-events-none absolute inset-0 transition-all duration-1000 ease-out opacity-45"
          style={{
            backgroundImage: `url(${activeArt})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(90px) saturate(1.4) brightness(0.65)',
            transform: 'scale(1.2)',
          }}
        />
      )}
      {/* Top & Bottom black vignette to anchor into pure black */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black via-black/25 to-black/90" />

      {/* ================= TOP VISION-STYLE GLASS PILL ================= */}
      <div className="relative z-20 flex justify-center pt-2">
        <div className="inline-flex items-center gap-3 sm:gap-5 px-4 sm:px-5 py-2 rounded-full bg-white/[0.08] backdrop-blur-2xl border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrev}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
              title="Previous Track"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
              title="Next Track"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="px-4 sm:px-8 py-1 rounded-full bg-black/35 border border-white/10 text-xs sm:text-sm font-medium tracking-wide text-white/90 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>WildDragonZ &bull; Sound Archive</span>
          </div>

          <a
            href="https://soundcloud.com/wilddragonz/tracks"
            target="_blank"
            rel="noopener noreferrer"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition"
            title="Open on SoundCloud"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* ================= CENTER 3D COVER-FLOW CAROUSEL ================= */}
      <div className="relative z-10 flex-1 flex items-center justify-center my-6 sm:my-8 min-h-[380px] sm:min-h-[460px]">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 text-white/60">
            <Disc3 className="w-12 h-12 animate-spin text-white/70" style={{ animationDuration: '3s' }} />
            <span className="text-xs font-mono-tech tracking-[0.25em] uppercase">
              Loading SoundCloud Archive...
            </span>
          </div>
        ) : tracks.length === 0 ? (
          <div className="text-center flex flex-col items-center gap-4">
            <p className="text-sm text-white/70">Không tải được danh sách nhạc từ SoundCloud.</p>
            <a
              href="https://soundcloud.com/wilddragonz/tracks"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2.5 rounded-full bg-white text-black text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200 transition"
            >
              Mở trên SoundCloud ↗
            </a>
          </div>
        ) : (
          <div
            className="relative w-full max-w-5xl h-[360px] sm:h-[430px] flex items-center justify-center"
            style={{ perspective: '1400px' }}
          >
            {tracks.map((track, idx) => {
              const offset = getCircularOffset(idx);
              // Render only center card and 2 cards on each side
              if (Math.abs(offset) > 2) return null;

              const isCenter = offset === 0;
              const absOffset = Math.abs(offset);
              const translateX = offset * 155; // horizontal fan spacing
              const translateZ = -absOffset * 110; // depth push-back
              const rotateY = offset * -14; // subtle 3D cover-flow tilt
              const scale = isCenter ? 1 : absOffset === 1 ? 0.86 : 0.74;
              const zIndex = 30 - absOffset * 10;
              const opacity = isCenter ? 1 : absOffset === 1 ? 0.88 : 0.65;
              const art = getHighResArt(track.artwork_url);

              return (
                <div
                  key={track.id || idx}
                  onClick={() => handleSelectTrack(idx, true)}
                  className="absolute w-[220px] sm:w-[270px] h-[320px] sm:h-[395px] rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] border border-white/15 shadow-[0_30px_80px_rgba(0,0,0,0.85)] group"
                  style={{
                    transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    zIndex,
                    opacity,
                  }}
                >
                  {/* Full-bleed Artwork */}
                  <img
                    src={art}
                    alt={track.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Cinematic Bottom Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />

                  {/* Center Play/Pause Floating Indicator */}
                  {isCenter && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-14 h-14 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shadow-xl">
                        {isPlaying ? (
                          <Pause className="w-6 h-6 fill-white" />
                        ) : (
                          <Play className="w-6 h-6 fill-white ml-0.5" />
                        )}
                      </div>
                    </div>
                  )}

                  {/* Active Playing Equalizer Pill (top-right of center card) */}
                  {isCenter && isPlaying && (
                    <div className="absolute top-3.5 right-3.5 px-2.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 flex items-end gap-[2px] h-6">
                      <span className="w-[2.5px] bg-white rounded-full animate-eq-1" />
                      <span className="w-[2.5px] bg-white rounded-full animate-eq-2" />
                      <span className="w-[2.5px] bg-white rounded-full animate-eq-3" />
                    </div>
                  )}

                  {/* Card Title & Artist at Bottom */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                    <h3 className="text-base sm:text-lg font-bold text-white leading-tight line-clamp-2 drop-shadow">
                      {track.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/75 mt-1 truncate">
                      {track.user?.username || 'WildDragonZ'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= BOTTOM FLOATING GLASS PLAYER DOCK ================= */}
      <div className="relative z-30 flex flex-col items-center gap-3 pb-2">
        {/* Expandable Glass Queue Drawer */}
        {showQueue && tracks.length > 0 && (
          <div className="w-full max-w-md max-h-64 overflow-y-auto rounded-2xl bg-black/80 backdrop-blur-2xl border border-white/15 p-2 shadow-[0_24px_70px_rgba(0,0,0,0.9)]">
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 mb-1">
              <span className="text-xs font-mono-tech tracking-widest uppercase text-white/70">
                Up Next &bull; {tracks.length} Tracks
              </span>
              <button
                onClick={() => setShowQueue(false)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {tracks.map((t, i) => (
              <div
                key={t.id || i}
                onClick={() => {
                  handleSelectTrack(i, true);
                  setShowQueue(false);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition ${
                  i === currentIndex ? 'bg-white/15 text-white' : 'hover:bg-white/10 text-white/75'
                }`}
              >
                <img
                  src={getHighResArt(t.artwork_url)}
                  alt={t.title}
                  className="w-9 h-9 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold truncate">{t.title}</p>
                  <p className="text-[11px] text-white/55 truncate">{t.user?.username || 'WildDragonZ'}</p>
                </div>
                <span className="text-[11px] text-white/50 tabular-nums">
                  {formatTime(t.duration)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Main Glassmorphic Player Pill */}
        <div className="w-full max-w-2xl rounded-full bg-white/[0.10] backdrop-blur-2xl border border-white/15 px-3 sm:px-5 py-2 sm:py-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.75)] flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Left: Transport Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={handlePrev}
              className="p-1.5 text-white/80 hover:text-white transition cursor-pointer"
              title="Previous"
            >
              <Rewind className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={handleTogglePlay}
              disabled={isLoading || tracks.length === 0}
              className="w-9 h-9 rounded-full bg-white/95 hover:bg-white hover:scale-105 active:scale-95 text-black flex items-center justify-center transition cursor-pointer disabled:opacity-50 shadow"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-black" />
              ) : (
                <Play className="w-4 h-4 fill-black ml-0.5" />
              )}
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 text-white/80 hover:text-white transition cursor-pointer"
              title="Next"
            >
              <FastForward className="w-4 h-4 fill-current" />
            </button>
          </div>

          {/* Center: Mini Now-Playing Card + Scrubber */}
          <div className="flex-1 min-w-0 bg-white/[0.10] border border-white/10 rounded-xl px-2.5 py-1.5 flex items-center gap-2.5">
            <img
              src={activeArt}
              alt={currentTrack?.title || 'DJ WD'}
              className="w-8 h-8 rounded-lg object-cover shrink-0 shadow"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-white truncate">
                  {currentTrack?.title || 'WildDragonZ'}
                </p>
                <span className="text-[10px] text-white/60 tabular-nums shrink-0 hidden sm:inline">
                  {formatTime(currentTime)} / {formatTime(currentTrack?.duration || 0)}
                </span>
              </div>
              {/* Interactive Scrubber */}
              <div
                onClick={handleSeek}
                className="mt-1 h-1 w-full bg-white/20 rounded-full cursor-pointer overflow-hidden"
              >
                <div
                  className="h-full bg-white rounded-full transition-all duration-150"
                  style={{ width: `${Math.min(progress * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right: Queue & Volume */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => setShowQueue(!showQueue)}
              className={`p-1.5 rounded-full transition cursor-pointer ${
                showQueue ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white'
              }`}
              title="Tracklist"
            >
              <ListMusic className="w-4 h-4" />
            </button>

            <div className="hidden sm:flex items-center gap-1.5">
              <button
                onClick={handleToggleMute}
                className="p-1 text-white/80 hover:text-white transition cursor-pointer"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 accent-white cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Equalizer animation keyframes */}
      <style>{`
        @keyframes eqBar {
          0%, 100% { height: 4px; }
          50% { height: 14px; }
        }
        .animate-eq-1 { animation: eqBar 0.7s ease-in-out infinite; }
        .animate-eq-2 { animation: eqBar 0.5s ease-in-out 0.15s infinite; }
        .animate-eq-3 { animation: eqBar 0.85s ease-in-out 0.3s infinite; }
      `}</style>
    </section>
  );
}

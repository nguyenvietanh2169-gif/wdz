import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
} from 'lucide-react';

function formatTime(ms) {
  if (!ms || Number.isNaN(ms)) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function getThumbArt(url) {
  if (!url) return '/hero-dj.png';
  return url.replace('-large', '-t200x200');
}

export default function VinylPlayerSection() {
  const iframeRef = useRef(null);
  const widgetRef = useRef(null);

  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(85);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const tracksRef = useRef(tracks);
  const currentIndexRef = useRef(currentIndex);
  const isShuffleRef = useRef(isShuffle);
  const isRepeatRef = useRef(isRepeat);

  useEffect(() => {
    tracksRef.current = tracks;
  }, [tracks]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    isShuffleRef.current = isShuffle;
  }, [isShuffle]);

  useEffect(() => {
    isRepeatRef.current = isRepeat;
  }, [isRepeat]);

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
        widget.setVolume(85);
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

        if (isRepeatRef.current) {
          widget.seekTo(0);
          widget.play();
          return;
        }

        let nextIdx = (currentIndexRef.current + 1) % list.length;
        if (isShuffleRef.current && list.length > 1) {
          nextIdx = Math.floor(Math.random() * list.length);
          if (nextIdx === currentIndexRef.current) {
            nextIdx = (nextIdx + 1) % list.length;
          }
        }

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
  const visibleTracks = showAll ? tracks : tracks.slice(0, 4);

  const handleTogglePlay = () => {
    if (!widgetRef.current) return;
    widgetRef.current.toggle();
  };

  const handleSelectTrack = (index) => {
    const widget = widgetRef.current;
    if (!widget || !tracks.length) return;
    if (index === currentIndex) {
      widget.toggle();
      return;
    }
    setCurrentIndex(index);
    setProgress(0);
    setCurrentTime(0);
    widget.skip(index);
    widget.play();
  };

  const handlePrev = () => {
    const widget = widgetRef.current;
    if (!widget || !tracks.length) return;
    if (currentTime > 3000) {
      widget.seekTo(0);
      setProgress(0);
      setCurrentTime(0);
      return;
    }
    const prevIdx = (currentIndex - 1 + tracks.length) % tracks.length;
    setCurrentIndex(prevIdx);
    setProgress(0);
    setCurrentTime(0);
    widget.skip(prevIdx);
    widget.play();
  };

  const handleNext = () => {
    const widget = widgetRef.current;
    if (!widget || !tracks.length) return;
    let nextIdx = (currentIndex + 1) % tracks.length;
    if (isShuffle && tracks.length > 1) {
      nextIdx = Math.floor(Math.random() * tracks.length);
      if (nextIdx === currentIndex) nextIdx = (nextIdx + 1) % tracks.length;
    }
    setCurrentIndex(nextIdx);
    setProgress(0);
    setCurrentTime(0);
    widget.skip(nextIdx);
    widget.play();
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
      const restored = volume > 0 ? volume : 85;
      setVolume(restored);
      setIsMuted(false);
      widgetRef.current.setVolume(restored);
    } else {
      setIsMuted(true);
      widgetRef.current.setVolume(0);
    }
  };

  // Desktop SVG Half-Arc Progress
  const svgRadius = 240;
  const circumference = 2 * Math.PI * svgRadius;
  const arcFraction = 0.48;
  const maxArcLength = circumference * arcFraction;
  const activeArcLength = maxArcLength * Math.min(Math.max(progress, 0.02), 1);

  const startAngleDeg = -86;
  const sweepAngleDeg = 172 * Math.min(Math.max(progress, 0.02), 1);
  const dotAngleRad = ((startAngleDeg + sweepAngleDeg) * Math.PI) / 180;
  const dotX = 250 + svgRadius * Math.cos(dotAngleRad);
  const dotY = 250 + svgRadius * Math.sin(dotAngleRad);

  // Mobile SVG Full-Circle Progress
  const mobileArcLength = circumference * Math.min(Math.max(progress, 0.01), 1);

  return (
    <section className="relative z-40 min-h-screen w-full bg-black flex flex-col items-center justify-center px-3 sm:px-6 md:px-8 py-10 sm:py-14 select-none">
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

      {/* Editorial Top Micro-Label */}
      <div className="mb-4 sm:mb-5 text-center">
        <span className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.35em] text-neutral-500 uppercase block">
          DJ WD &bull; SoundCloud Archive
        </span>
      </div>

      {/* ================= EDITORIAL VINYL PLAYER CARD ================= */}
      <div className="relative w-full max-w-[980px] bg-[#f7f6f2] text-[#111111] shadow-[0_32px_100px_rgba(0,0,0,0.85)] overflow-hidden">
        
        {/* Top Bar Inside Card */}
        <div className="relative z-20 flex items-center justify-between px-5 sm:px-9 pt-5 sm:pt-6 pb-2">
          <span className="font-mono-tech text-xs font-semibold tracking-[0.15em] text-neutral-800">
            WD / M
          </span>
          <div className="flex items-center gap-4 sm:gap-7 font-mono-tech text-[10px] sm:text-[11px] tracking-[0.16em] text-neutral-600 uppercase">
            <button
              onClick={() => setShowAll(false)}
              className={`cursor-pointer transition-colors hover:text-black ${
                !showAll ? 'text-black font-semibold' : ''
              }`}
            >
              Popular
            </button>
            <button
              onClick={() => setShowAll(true)}
              className={`cursor-pointer transition-colors hover:text-black ${
                showAll ? 'text-black font-semibold' : ''
              }`}
            >
              All Tracks
            </button>
            <a
              href="https://soundcloud.com/wilddragonz/tracks"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-black transition-colors"
            >
              SoundCloud
            </a>
          </div>
        </div>

        {/* Main Responsive 2-Column Editorial Grid */}
        <div className="relative grid grid-cols-1 md:grid-cols-[43%_57%] md:min-h-[470px]">
          
          {/* ---------- LEFT COLUMN: VINYL DISC ---------- */}
          {/* Mobile: Centered full vinyl disc | Desktop: Half-cropped editorial vinyl on left edge */}
          <div className="relative flex flex-col items-center justify-center md:items-start py-6 md:py-0">
            
            {/* MOBILE FULL VINYL (< md) */}
            <div className="flex md:hidden flex-col items-center gap-4">
              <div
                onClick={handleTogglePlay}
                title={isPlaying ? 'Pause' : 'Play'}
                className="relative w-[220px] h-[220px] cursor-pointer group"
              >
                {/* Full Circle Progress SVG */}
                <svg
                  viewBox="0 0 500 500"
                  className="absolute -inset-2.5 w-[calc(100%+20px)] h-[calc(100%+20px)] pointer-events-none z-20 -rotate-90"
                >
                  <circle
                    cx="250"
                    cy="250"
                    r={svgRadius}
                    fill="none"
                    stroke="rgba(0,0,0,0.08)"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="250"
                    cy="250"
                    r={svgRadius}
                    fill="none"
                    stroke="#b94a4a"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={`${mobileArcLength} ${circumference}`}
                  />
                </svg>

                {/* Spinning Disc */}
                <div
                  className="w-full h-full rounded-full shadow-[0_18px_45px_rgba(0,0,0,0.3)] relative flex items-center justify-center animate-vinyl-spin"
                  style={{
                    animationPlayState: isPlaying ? 'running' : 'paused',
                    background:
                      'repeating-radial-gradient(circle at center, #0d0d0d 0px, #0d0d0d 2px, #1a1a1a 3px, #0c0c0c 4px)',
                  }}
                >
                  <div className="w-[36%] h-[36%] rounded-full bg-[#f7f6f2] shadow-inner" />
                </div>

                {/* Prominent Center Play/Pause Button */}
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <div className="w-12 h-12 rounded-full bg-[#b94a4a] text-white shadow-lg flex items-center justify-center transition-transform group-hover:scale-105">
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-white" />
                    ) : (
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    )}
                  </div>
                </div>
              </div>

              {/* Active Track Label below mobile vinyl */}
              <p className="font-mono-tech text-[11px] tracking-[0.14em] text-neutral-700 uppercase text-center px-6 truncate max-w-[320px]">
                {String(currentIndex + 1).padStart(2, '0')}.{' '}
                {currentTrack?.title || 'WILDDRAGONZ'}
              </p>
            </div>

            {/* DESKTOP HALF-CROPPED VINYL (md+) */}
            <div
              onClick={handleTogglePlay}
              title={isPlaying ? 'Pause' : 'Play'}
              className="hidden md:flex relative -ml-[215px] w-[440px] h-[440px] cursor-pointer group shrink-0 items-center justify-center"
            >
              {/* Outer Thin Crimson Progress Arc SVG */}
              <svg
                viewBox="0 0 500 500"
                className="absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)] pointer-events-none z-20"
              >
                <circle
                  cx="250"
                  cy="250"
                  r={svgRadius}
                  fill="none"
                  stroke="rgba(0,0,0,0.08)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="250"
                  cy="250"
                  r={svgRadius}
                  fill="none"
                  stroke="#b94a4a"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={`${activeArcLength} ${circumference}`}
                  transform="rotate(-86 250 250)"
                />
                <circle cx={dotX} cy={dotY} r="8" fill="rgba(185, 74, 74, 0.14)" />
                <circle cx={dotX} cy={dotY} r="3.2" fill="#b94a4a" />
              </svg>

              {/* Spinning Black Vinyl Disc */}
              <div
                className="w-full h-full rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.35)] relative flex items-center justify-center animate-vinyl-spin"
                style={{
                  animationPlayState: isPlaying ? 'running' : 'paused',
                  background:
                    'repeating-radial-gradient(circle at center, #0d0d0d 0px, #0d0d0d 2px, #191919 3px, #0c0c0c 4px)',
                }}
              >
                <div
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    background:
                      'conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.09) 35deg, transparent 70deg, transparent 180deg, rgba(255,255,255,0.07) 215deg, transparent 250deg)',
                  }}
                />
                <div className="w-[34%] h-[34%] rounded-full bg-[#f7f6f2] shadow-inner flex items-center justify-center relative z-10">
                  <div className="w-3 h-3 rounded-full bg-neutral-300 border border-neutral-400/50" />
                </div>
              </div>

              {/* Prominent Center Play/Pause Button on Vinyl White Label */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                <div className="w-12 h-12 rounded-full bg-[#b94a4a] text-white shadow-md flex items-center justify-center transition-transform group-hover:scale-110">
                  {isPlaying ? (
                    <Pause className="w-5 h-5 fill-white" />
                  ) : (
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  )}
                </div>
              </div>

              {/* Stationary Track Title Printed on Right Side of Vinyl */}
              <div className="absolute right-[9%] top-1/2 -translate-y-1/2 max-w-[165px] pointer-events-none z-20 text-left">
                <p className="font-mono-tech text-[11px] tracking-[0.12em] text-white/90 uppercase truncate drop-shadow">
                  {String(currentIndex + 1).padStart(2, '0')}.{' '}
                  {currentTrack?.title || 'WILDDRAGONZ'}
                </p>
              </div>
            </div>
          </div>

          {/* ---------- RIGHT COLUMN: ARTIST TITLE & POPULAR TRACKLIST ---------- */}
          <div className="relative z-10 flex flex-col justify-between px-5 sm:px-9 md:pl-2 md:pr-10 pt-2 sm:pt-6 pb-5">
            <div>
              {/* Huge Bold Artist Name */}
              <h2 className="text-4xl sm:text-5xl md:text-[60px] font-bold tracking-[-0.03em] leading-[0.92] text-[#111111] uppercase text-center md:text-left">
                WILD
                <br className="hidden md:block" />{' '}
                DRAGONZ
              </h2>

              {/* Genre Subtitle */}
              <p className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.18em] text-neutral-500 uppercase mt-2.5 text-center md:text-left">
                Electronic, House, Techno, DJ Edits
              </p>

              {/* POPULAR Section Label */}
              <div className="mt-6 mb-3 flex items-center justify-between">
                <span className="font-mono-tech text-[11px] font-semibold tracking-[0.22em] text-[#b94a4a] uppercase">
                  {showAll ? `All Tracks (${tracks.length})` : 'Popular'}
                </span>
                {tracks.length > 4 && (
                  <button
                    onClick={() => setShowAll(!showAll)}
                    className="font-mono-tech text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] text-neutral-700 hover:text-black uppercase underline underline-offset-4 cursor-pointer transition-colors"
                  >
                    {showAll ? 'Show Less' : 'View More'}
                  </button>
                )}
              </div>

              {/* Tracklist */}
              {isLoading ? (
                <div className="space-y-3 py-2">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="h-10 bg-neutral-200/70 animate-pulse rounded-sm"
                    />
                  ))}
                </div>
              ) : tracks.length === 0 ? (
                <div className="py-6 text-xs font-mono-tech text-neutral-500">
                  Không tải được danh sách nhạc.{' '}
                  <a
                    href="https://soundcloud.com/wilddragonz/tracks"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-black"
                  >
                    Mở trên SoundCloud
                  </a>
                </div>
              ) : (
                <div
                  className={`space-y-2 ${
                    showAll ? 'max-h-[240px] overflow-y-auto pr-2' : ''
                  }`}
                >
                  {visibleTracks.map((track, idx) => {
                    const isActive = idx === currentIndex;
                    return (
                      <div
                        key={track.id || idx}
                        onClick={() => handleSelectTrack(idx)}
                        className={`group flex items-center justify-between gap-3 py-1.5 px-2 -mx-2 rounded-sm cursor-pointer transition-colors ${
                          isActive ? 'bg-black/[0.06]' : 'hover:bg-black/[0.04]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`font-mono-tech text-[11px] w-5 shrink-0 tabular-nums ${
                              isActive
                                ? 'text-[#b94a4a] font-bold'
                                : 'text-neutral-400 group-hover:text-neutral-700'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <img
                            src={getThumbArt(track.artwork_url)}
                            alt={track.title}
                            className="w-9 h-9 object-cover bg-neutral-200 shrink-0 shadow-sm"
                          />
                          <div className="min-w-0">
                            <p
                              className={`text-xs font-semibold tracking-wide uppercase truncate ${
                                isActive ? 'text-[#b94a4a]' : 'text-[#111111]'
                              }`}
                            >
                              {track.title}
                            </p>
                            <p className="font-mono-tech text-[10px] tracking-wider text-neutral-400 uppercase truncate">
                              {track.genre || track.user?.username || 'WildDragonZ'}
                            </p>
                          </div>
                        </div>

                        <span className="font-mono-tech text-[11px] text-neutral-500 tabular-nums shrink-0">
                          {formatTime(track.duration)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= DEDICATED EDITORIAL TRANSPORT BAR ================= */}
        <div className="relative z-20 border-t border-black/10 bg-[#efede7] px-5 sm:px-9 py-3.5 sm:py-4">
          {/* Interactive Progress Seek Bar */}
          <div
            onClick={handleSeek}
            className="group relative w-full h-1.5 bg-black/10 rounded-full cursor-pointer mb-3.5 overflow-hidden"
            title="Seek"
          >
            <div
              className="h-full bg-[#b94a4a] rounded-full transition-all duration-150"
              style={{ width: `${Math.min(progress * 100, 100)}%` }}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Left: Timestamp & Now Playing */}
            <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto font-mono-tech text-[11px] tabular-nums">
              <span className="text-neutral-800 font-semibold">
                {formatTime(currentTime)}{' '}
                <span className="text-neutral-400 font-normal">
                  / {formatTime(currentTrack?.duration || 0)}
                </span>
              </span>
              <span className="text-neutral-500 uppercase truncate max-w-[180px] sm:max-w-[200px]">
                {currentTrack?.title || 'WildDragonZ'}
              </span>
            </div>

            {/* Center: Prominent Transport Controls (Shuffle, Prev, PLAY/PAUSE, Next, Repeat) */}
            <div className="flex items-center gap-4 sm:gap-5">
              <button
                onClick={() => setIsShuffle(!isShuffle)}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  isShuffle
                    ? 'text-[#b94a4a] bg-[#b94a4a]/10'
                    : 'text-neutral-500 hover:text-black'
                }`}
                title="Shuffle"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              <button
                onClick={handlePrev}
                disabled={isLoading || tracks.length === 0}
                className="p-1.5 text-neutral-700 hover:text-black transition-colors cursor-pointer disabled:opacity-40"
                title="Previous Track"
              >
                <SkipBack className="w-5 h-5 fill-current" />
              </button>

              <button
                onClick={handleTogglePlay}
                disabled={isLoading || tracks.length === 0}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#b94a4a] hover:bg-[#a33d3d] hover:scale-105 active:scale-95 text-white shadow-[0_6px_20px_rgba(185,74,74,0.4)] flex items-center justify-center transition-all cursor-pointer disabled:opacity-40"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-white" />
                ) : (
                  <Play className="w-5 h-5 fill-white ml-0.5" />
                )}
              </button>

              <button
                onClick={handleNext}
                disabled={isLoading || tracks.length === 0}
                className="p-1.5 text-neutral-700 hover:text-black transition-colors cursor-pointer disabled:opacity-40"
                title="Next Track"
              >
                <SkipForward className="w-5 h-5 fill-current" />
              </button>

              <button
                onClick={() => setIsRepeat(!isRepeat)}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  isRepeat
                    ? 'text-[#b94a4a] bg-[#b94a4a]/10'
                    : 'text-neutral-500 hover:text-black'
                }`}
                title="Repeat Track"
              >
                <Repeat className="w-4 h-4" />
              </button>
            </div>

            {/* Right: Volume Control (Desktop) */}
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={handleToggleMute}
                className="text-neutral-600 hover:text-black transition-colors cursor-pointer"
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
                className="w-20 h-1 accent-[#b94a4a] cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Micro-Label */}
      <div className="mt-5 text-center">
        <span className="font-mono-tech text-[10px] tracking-[0.28em] text-neutral-500 uppercase">
          Edition 2026 &bull; Sound Architecture
        </span>
      </div>

      {/* Vinyl Spin Keyframes */}
      <style>{`
        @keyframes vinylSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-vinyl-spin {
          animation: vinylSpin 14s linear infinite;
        }
      `}</style>
    </section>
  );
}

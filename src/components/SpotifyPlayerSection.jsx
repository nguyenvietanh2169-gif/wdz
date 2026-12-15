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
  Clock,
  BadgeCheck,
  ExternalLink,
  Disc3,
} from 'lucide-react';

function formatTime(ms) {
  if (!ms || Number.isNaN(ms)) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function formatPlays(count) {
  if (!count) return '—';
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return count.toLocaleString();
}

export default function SpotifyPlayerSection() {
  const iframeRef = useRef(null);
  const widgetRef = useRef(null);

  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0 -> 1
  const [currentTime, setCurrentTime] = useState(0); // ms
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  const isShuffleRef = useRef(isShuffle);
  const isRepeatRef = useRef(isRepeat);
  const tracksRef = useRef(tracks);
  const currentIndexRef = useRef(currentIndex);

  useEffect(() => {
    isShuffleRef.current = isShuffle;
  }, [isShuffle]);

  useEffect(() => {
    isRepeatRef.current = isRepeat;
  }, [isRepeat]);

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

        if (isRepeatRef.current) {
          widget.seekTo(0);
          widget.play();
          return;
        }

        if (isShuffleRef.current && list.length > 1) {
          let nextIdx = Math.floor(Math.random() * list.length);
          if (nextIdx === currentIndexRef.current) {
            nextIdx = (nextIdx + 1) % list.length;
          }
          setCurrentIndex(nextIdx);
          widget.skip(nextIdx);
          widget.play();
          return;
        }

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

  const handleTogglePlay = () => {
    const widget = widgetRef.current;
    if (!widget) return;
    widget.toggle();
  };

  const handleSelectTrack = (index) => {
    const widget = widgetRef.current;
    if (!widget) return;
    if (index === currentIndex && isPlaying) {
      widget.pause();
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
      const restored = volume > 0 ? volume : 80;
      setVolume(restored);
      setIsMuted(false);
      widgetRef.current.setVolume(restored);
    } else {
      setIsMuted(true);
      widgetRef.current.setVolume(0);
    }
  };

  return (
    <section className="relative z-40 min-h-screen w-full bg-black text-white flex flex-col justify-between selection:bg-[#1DB954] selection:text-black">
      {/* Hidden SoundCloud Widget Engine (audio + track metadata) */}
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

      {/* ================= MAIN SPOTIFY-STYLE WORKSPACE ================= */}
      <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-8 sm:pt-12 pb-28 flex-1 flex flex-col gap-6">
        
        {/* Main Rounded Dark Surface Card */}
        <div className="w-full rounded-2xl overflow-hidden bg-[#121212] border border-white/[0.06] shadow-[0_24px_90px_rgba(0,0,0,0.9)]">
          
          {/* 1. ARTIST / PLAYLIST HERO HEADER (Spotify Gradient Banner) */}
          <div className="relative px-5 sm:px-8 pt-8 sm:pt-12 pb-6 sm:pb-8 bg-gradient-to-b from-[#2b303a] via-[#1c1f26] to-[#121212]">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-7">
              {/* Artist Avatar */}
              <div className="w-28 h-28 sm:w-44 sm:h-44 rounded-full overflow-hidden shadow-[0_16px_48px_rgba(0,0,0,0.65)] bg-neutral-900 shrink-0 border border-white/10">
                <img
                  src="/hero-dj.png"
                  alt="DJ WD - WildDragonZ"
                  className="w-full h-full object-cover object-top scale-110"
                />
              </div>

              {/* Artist Metadata */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-white/90">
                  <BadgeCheck className="w-4 h-4 text-[#3d91f4] fill-[#3d91f4]/20" />
                  <span>Verified Artist</span>
                </div>
                <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-none">
                  WILDDRAGONZ
                </h2>
                <p className="text-xs sm:text-sm text-[#b3b3b3] mt-1">
                  DJ WD &bull; {tracks.length > 0 ? `${tracks.length} tracks` : 'SoundCloud Archive'} &bull; 132 BPM Sound Architecture
                </p>
              </div>
            </div>

            {/* Action Bar (Play, Shuffle, Follow) */}
            <div className="flex items-center gap-4 mt-7">
              <button
                onClick={handleTogglePlay}
                disabled={isLoading || tracks.length === 0}
                className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#1DB954] hover:bg-[#1ed760] hover:scale-105 active:scale-95 text-black flex items-center justify-center transition-all shadow-lg cursor-pointer disabled:opacity-50"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 fill-black" />
                ) : (
                  <Play className="w-6 h-6 fill-black ml-0.5" />
                )}
              </button>

              <button
                onClick={() => setIsShuffle(!isShuffle)}
                className={`p-2.5 rounded-full transition-colors cursor-pointer ${
                  isShuffle ? 'text-[#1DB954]' : 'text-[#b3b3b3] hover:text-white'
                }`}
                title="Shuffle"
              >
                <Shuffle className="w-5 h-5" />
              </button>

              <a
                href="https://soundcloud.com/wilddragonz/tracks"
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto sm:ml-2 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 hover:border-white text-xs font-semibold tracking-wider uppercase text-white transition-all hover:scale-[1.02]"
              >
                <span>SoundCloud</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* 2. TRACKLIST TABLE */}
          <div className="px-3 sm:px-6 pb-6 pt-2">
            {/* Table Header */}
            <div className="grid grid-cols-[32px_1fr_56px] sm:grid-cols-[40px_1fr_140px_90px_64px] items-center gap-3 px-3 py-2.5 border-b border-white/10 text-[11px] font-medium tracking-wider text-[#b3b3b3] uppercase">
              <span className="text-center">#</span>
              <span>Title</span>
              <span className="hidden sm:block">Genre</span>
              <span className="hidden sm:block text-right">Plays</span>
              <span className="flex justify-end">
                <Clock className="w-4 h-4" />
              </span>
            </div>

            {/* Loading Skeleton */}
            {isLoading && (
              <div className="py-4 space-y-2">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-14 rounded-md bg-white/[0.04] animate-pulse mx-1"
                  />
                ))}
              </div>
            )}

            {/* Empty / Fallback State */}
            {!isLoading && tracks.length === 0 && (
              <div className="py-14 text-center flex flex-col items-center gap-3 text-[#b3b3b3]">
                <Disc3 className="w-10 h-10 text-neutral-500 animate-spin" style={{ animationDuration: '6s' }} />
                <p className="text-sm">Không tải được danh sách nhạc tự động từ SoundCloud.</p>
                <a
                  href="https://soundcloud.com/wilddragonz/tracks"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2 rounded-full bg-white text-black text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200 transition"
                >
                  Nghe trực tiếp trên SoundCloud
                </a>
              </div>
            )}

            {/* Track Rows */}
            {!isLoading && tracks.length > 0 && (
              <div className="mt-2 space-y-0.5">
                {tracks.map((track, idx) => {
                  const isActive = idx === currentIndex;
                  const artwork = track.artwork_url
                    ? track.artwork_url.replace('-large', '-t200x200')
                    : '/hero-dj.png';

                  return (
                    <div
                      key={track.id || idx}
                      onClick={() => handleSelectTrack(idx)}
                      className={`group grid grid-cols-[32px_1fr_56px] sm:grid-cols-[40px_1fr_140px_90px_64px] items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors ${
                        isActive ? 'bg-white/[0.11]' : 'hover:bg-white/[0.07]'
                      }`}
                    >
                      {/* Index / Equalizer / Hover Play */}
                      <div className="flex items-center justify-center text-sm">
                        {isActive && isPlaying ? (
                          <>
                            <div className="flex items-end gap-[2px] h-3.5 group-hover:hidden">
                              <span className="w-[3px] bg-[#1DB954] rounded-full animate-eq-1" />
                              <span className="w-[3px] bg-[#1DB954] rounded-full animate-eq-2" />
                              <span className="w-[3px] bg-[#1DB954] rounded-full animate-eq-3" />
                            </div>
                            <Pause className="w-4 h-4 text-[#1DB954] fill-[#1DB954] hidden group-hover:block" />
                          </>
                        ) : (
                          <>
                            <span
                              className={`group-hover:hidden ${
                                isActive ? 'text-[#1DB954] font-semibold' : 'text-[#b3b3b3]'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <Play className="w-4 h-4 text-white fill-white hidden group-hover:block" />
                          </>
                        )}
                      </div>

                      {/* Artwork + Title + Artist */}
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={artwork}
                          alt={track.title}
                          className="w-10 h-10 rounded object-cover bg-neutral-800 shrink-0 shadow"
                        />
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              isActive ? 'text-[#1DB954]' : 'text-white'
                            }`}
                          >
                            {track.title}
                          </p>
                          <p className="text-xs text-[#b3b3b3] truncate">
                            {track.user?.username || 'WildDragonZ'}
                          </p>
                        </div>
                      </div>

                      {/* Genre */}
                      <div className="hidden sm:block truncate text-xs text-[#b3b3b3]">
                        {track.genre || 'Electronic'}
                      </div>

                      {/* Playback Count */}
                      <div className="hidden sm:block text-right text-xs text-[#b3b3b3] tabular-nums">
                        {formatPlays(track.playback_count)}
                      </div>

                      {/* Duration */}
                      <div className="text-right text-xs text-[#b3b3b3] tabular-nums">
                        {formatTime(track.duration)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= STICKY SPOTIFY-STYLE NOW PLAYING BAR ================= */}
      <div className="sticky bottom-0 z-50 w-full bg-black/95 backdrop-blur-xl border-t border-white/10 px-3 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_1fr] items-center gap-3 sm:gap-4">
          
          {/* Left: Current Track Info */}
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={
                currentTrack?.artwork_url
                  ? currentTrack.artwork_url.replace('-large', '-t200x200')
                  : '/hero-dj.png'
              }
              alt={currentTrack?.title || 'DJ WD'}
              className="w-12 h-12 rounded-md object-cover bg-neutral-900 shrink-0 shadow-md"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {currentTrack?.title || 'WildDragonZ'}
              </p>
              <p className="text-xs text-[#b3b3b3] truncate">
                {currentTrack?.user?.username || 'DJ WD • SoundCloud'}
              </p>
            </div>
          </div>

          {/* Center: Transport Controls + Scrubber */}
          <div className="flex flex-col items-center gap-1.5 w-full">
            <div className="flex items-center gap-5">
              <button
                onClick={() => setIsShuffle(!isShuffle)}
                className={`cursor-pointer transition-colors ${
                  isShuffle ? 'text-[#1DB954]' : 'text-[#b3b3b3] hover:text-white'
                }`}
                title="Shuffle"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              <button
                onClick={handlePrev}
                className="text-[#b3b3b3] hover:text-white transition-colors cursor-pointer"
                title="Previous"
              >
                <SkipBack className="w-5 h-5 fill-current" />
              </button>

              <button
                onClick={handleTogglePlay}
                disabled={isLoading || tracks.length === 0}
                className="w-9 h-9 rounded-full bg-white hover:scale-105 active:scale-95 text-black flex items-center justify-center transition-transform cursor-pointer disabled:opacity-50"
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
                className="text-[#b3b3b3] hover:text-white transition-colors cursor-pointer"
                title="Next"
              >
                <SkipForward className="w-5 h-5 fill-current" />
              </button>

              <button
                onClick={() => setIsRepeat(!isRepeat)}
                className={`cursor-pointer transition-colors ${
                  isRepeat ? 'text-[#1DB954]' : 'text-[#b3b3b3] hover:text-white'
                }`}
                title="Repeat"
              >
                <Repeat className="w-4 h-4" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="w-full flex items-center gap-2 text-[11px] text-[#b3b3b3] tabular-nums">
              <span className="w-9 text-right">{formatTime(currentTime)}</span>
              <div
                onClick={handleSeek}
                className="group relative flex-1 h-1.5 bg-white/20 rounded-full cursor-pointer flex items-center"
              >
                <div
                  className="h-full bg-white group-hover:bg-[#1DB954] rounded-full transition-colors relative"
                  style={{ width: `${Math.min(progress * 100, 100)}%` }}
                >
                  <span className="hidden group-hover:block absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full bg-white shadow" />
                </div>
              </div>
              <span className="w-9">{formatTime(currentTrack?.duration || 0)}</span>
            </div>
          </div>

          {/* Right: Volume Slider */}
          <div className="hidden sm:flex items-center justify-end gap-2.5">
            <button
              onClick={handleToggleMute}
              className="text-[#b3b3b3] hover:text-white transition-colors cursor-pointer"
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
              className="w-24 h-1 accent-[#1DB954] cursor-pointer"
            />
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

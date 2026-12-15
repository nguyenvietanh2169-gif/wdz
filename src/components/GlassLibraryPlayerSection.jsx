import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  Rewind,
  FastForward,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
  Search,
  ListMusic,
  ExternalLink,
  Disc3,
  Clock,
  Sparkles,
  Radio,
  LayoutGrid,
  MoreHorizontal,
  X,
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

const CATEGORIES = [
  { id: 'all', label: { en: 'All Tracks', vi: 'Tất cả bài nhạc' }, icon: LayoutGrid },
  { id: 'recent', label: { en: 'Recently Added', vi: 'Mới thêm gần đây' }, icon: Clock },
  { id: 'remix', label: { en: 'Remixes', vi: 'Bản Remix' }, icon: Sparkles },
  { id: 'sets', label: { en: 'Live Sets', vi: 'Live Set' }, icon: Radio },
];

export default function GlassLibraryPlayerSection({ lang = 'en' }) {
  const isEn = lang === 'en';
  const iframeRef = useRef(null);
  const widgetRef = useRef(null);
  const searchInputRef = useRef(null);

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
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQueue, setShowQueue] = useState(false);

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

  // Filter tracks by category & search while preserving original SoundCloud index
  const filteredTracks = useMemo(() => {
    return tracks
      .map((track, originalIndex) => ({ track, originalIndex }))
      .filter(({ track }) => {
        const title = (track.title || '').toLowerCase();
        const matchesSearch = !searchQuery.trim() || title.includes(searchQuery.toLowerCase());
        if (!matchesSearch) return false;

        if (activeCategory === 'remix') {
          return title.includes('remix') || title.includes('mashup') || title.includes('edit');
        }
        if (activeCategory === 'sets') {
          return (track.duration || 0) > 15 * 60 * 1000; // > 15 mins
        }
        return true;
      });
  }, [tracks, activeCategory, searchQuery]);

  const currentTrack = tracks[currentIndex] || null;

  const handleTogglePlay = () => {
    if (!widgetRef.current) return;
    widgetRef.current.toggle();
  };

  const handleSelectTrack = (originalIndex) => {
    const widget = widgetRef.current;
    if (!widget || !tracks.length) return;
    if (originalIndex === currentIndex) {
      widget.toggle();
      return;
    }
    setCurrentIndex(originalIndex);
    setProgress(0);
    setCurrentTime(0);
    widget.skip(originalIndex);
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

  return (
    <section className="relative z-40 min-h-screen w-full bg-black text-white overflow-hidden flex flex-col items-center justify-center px-3 sm:px-6 lg:px-10 pt-16 sm:pt-20 pb-8 select-none">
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

      {/* ================= USER UPLOADED PORTRAIT BACKGROUND ================= */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-black">
        <img
          src="/bg-portrait.png"
          alt="Background Portrait"
          className="w-full h-full object-cover object-top translate-y-6 md:object-[50%_22%] md:translate-y-0"
        />
        {/* Top black fade for seamless transition from Page 1 */}
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black via-black/65 to-transparent" />
        {/* Subtle bottom & overall vignette so glass pops */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
      </div>

      {/* ================= VISIONOS FROSTED GLASS WORKSPACE ================= */}
      <div className="relative z-10 w-full max-w-6xl flex items-center justify-center gap-4">
        
        {/* Left Floating Vertical Glass Rail (Desktop lg+) */}
        <div className="hidden lg:flex flex-col items-center gap-2.5 p-2 rounded-full bg-neutral-900/15 backdrop-blur-[3px] border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
          <button
            onClick={handleTogglePlay}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition cursor-pointer"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
          </button>
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
                  active ? 'bg-white/25 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
                title={cat.label}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
          <button
            onClick={() => searchInputRef.current?.focus()}
            className="w-9 h-9 rounded-full text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Main Frosted Glass Window */}
        <div className="w-full rounded-[26px] sm:rounded-[32px] bg-neutral-900/[0.06] backdrop-blur-[2px] border border-white/20 shadow-[0_32px_90px_rgba(0,0,0,0.4)] overflow-hidden flex flex-col md:flex-row min-h-[520px] max-h-[76vh]">
          
          {/* ---------- LEFT SIDEBAR (Desktop md+) ---------- */}
          <aside className="hidden md:flex w-56 lg:w-64 shrink-0 flex-col justify-between border-r border-white/15 bg-black/[0.04] p-5">
            <div>
              {/* Library Header */}
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-white">Library</h2>
                  <p className="text-[11px] text-white/60">WildDragonZ &bull; DJ WD</p>
                </div>
                <a
                  href="https://soundcloud.com/wilddragonz/tracks"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white/80 transition"
                  title="Open on SoundCloud"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </a>
              </div>

              {/* Navigation Links */}
              <nav className="space-y-1">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                        active
                          ? 'bg-white/20 text-white shadow-sm'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 opacity-85" />
                      <span>{cat.label[lang] || cat.label.en}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Quick Access Tracks */}
              <div className="mt-6">
                <span className="px-3 text-[11px] font-semibold tracking-wider text-white/50 uppercase block mb-2">
                  Pinned Tracks
                </span>
                <div className="space-y-1">
                  {tracks.slice(0, 3).map((t, i) => (
                    <button
                      key={t.id || i}
                      onClick={() => handleSelectTrack(i)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-left transition cursor-pointer ${
                        i === currentIndex ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10'
                      }`}
                    >
                      <img
                        src={getHighResArt(t.artwork_url)}
                        alt={t.title}
                        className="w-7 h-7 rounded-md object-cover shrink-0"
                      />
                      <span className="text-xs truncate">{t.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <a
              href="https://soundcloud.com/wilddragonz/tracks"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>SoundCloud Profile</span>
            </a>
          </aside>

          {/* ---------- RIGHT MAIN CONTENT GRID ---------- */}
          <div className="flex-1 flex flex-col min-w-0 p-4 sm:p-6 overflow-hidden">
            {/* Top Header */}
            <div className="flex items-center justify-between gap-3 mb-3.5">
              <div>
                <h3 className="text-lg sm:text-2xl font-bold tracking-tight text-white">
                  {CATEGORIES.find((c) => c.id === activeCategory)?.label[lang] || (isEn ? 'All Tracks' : 'Tất cả bài nhạc')}
                </h3>
                <p className="text-[11px] sm:text-xs text-white/65">
                  {filteredTracks.length} {isEn ? (filteredTracks.length === 1 ? 'Track' : 'Tracks') : 'Bài nhạc'} &bull; SoundCloud Archive
                </p>
              </div>
              <a
                href="https://soundcloud.com/wilddragonz/tracks"
                target="_blank"
                rel="noopener noreferrer"
                className="md:hidden px-3 py-1.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-medium text-white flex items-center gap-1.5"
              >
                <span>SoundCloud</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Mobile Category Pills (< md) */}
            <div className="flex md:hidden items-center gap-2 overflow-x-auto pb-2.5 mb-1 no-scrollbar">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition cursor-pointer ${
                    activeCategory === cat.id
                      ? 'bg-white text-black'
                      : 'bg-white/15 text-white/80'
                  }`}
                >
                  {cat.label[lang] || cat.label.en}
                </button>
              ))}
            </div>

            {/* Glass Search Bar */}
            <div className="relative mb-4">
              <Search className="w-3.5 h-3.5 text-white/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search in Tracks...' : 'Tìm kiếm bài nhạc...'}
                className="w-full rounded-full bg-black/25 border border-white/15 pl-9 pr-8 py-2 text-xs text-white placeholder:text-white/55 focus:outline-none focus:border-white/40 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Album / Track Grid */}
            <div className="flex-1 overflow-y-auto pr-1 no-scrollbar">
              {isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="aspect-square rounded-2xl bg-white/10 animate-pulse" />
                      <div className="h-3 w-3/4 bg-white/10 rounded animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : filteredTracks.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-white/65 gap-2">
                  <Disc3 className="w-8 h-8 opacity-60" />
                  <p className="text-xs">No tracks match your filter.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pb-2">
                  {filteredTracks.map(({ track, originalIndex }) => {
                    const isActive = originalIndex === currentIndex;
                    return (
                      <div
                        key={track.id || originalIndex}
                        onClick={() => handleSelectTrack(originalIndex)}
                        className={`group rounded-2xl p-2 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-white/20 ring-1 ring-white/50 shadow-lg'
                            : 'hover:bg-white/10'
                        }`}
                      >
                        {/* Square Cover Art */}
                        <div className="relative aspect-square rounded-xl overflow-hidden bg-black/30 shadow-md mb-2">
                          <img
                            src={getHighResArt(track.artwork_url)}
                            alt={track.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {/* Glass Play/Pause Overlay */}
                          <div
                            className={`absolute inset-0 bg-black/25 flex items-center justify-center transition-opacity ${
                              isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <div className="w-10 h-10 rounded-full bg-white/25 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-lg">
                              {isActive && isPlaying ? (
                                <Pause className="w-4 h-4 fill-white" />
                              ) : (
                                <Play className="w-4 h-4 fill-white ml-0.5" />
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Track Title & Artist */}
                        <p className="text-xs font-semibold text-white truncate">
                          {track.title}
                        </p>
                        <p className="text-[11px] text-white/65 truncate mt-0.5">
                          {track.user?.username || 'WildDragonZ'} &bull; {formatTime(track.duration)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================= BOTTOM FLOATING GLASS PLAYER DOCK ================= */}
      <div className="relative z-30 w-full max-w-2xl mt-4 flex flex-col items-center gap-2.5">
        {/* Expandable Queue Drawer */}
        {showQueue && tracks.length > 0 && (
          <div className="w-full max-w-md max-h-56 overflow-y-auto rounded-2xl bg-neutral-900/75 backdrop-blur-2xl border border-white/20 p-2 shadow-2xl">
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                Up Next ({tracks.length})
              </span>
              <button onClick={() => setShowQueue(false)} className="text-white/60 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {tracks.map((t, i) => (
              <div
                key={t.id || i}
                onClick={() => {
                  handleSelectTrack(i);
                  setShowQueue(false);
                }}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl cursor-pointer transition ${
                  i === currentIndex ? 'bg-white/20 text-white' : 'hover:bg-white/10 text-white/75'
                }`}
              >
                <img src={getHighResArt(t.artwork_url)} alt={t.title} className="w-8 h-8 rounded-md object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">{t.title}</p>
                </div>
                <span className="text-[11px] text-white/55 tabular-nums">{formatTime(t.duration)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Floating Glass Dock Pill */}
        <div className="w-full rounded-full bg-neutral-900/15 backdrop-blur-[3px] border border-white/20 px-3 sm:px-5 py-2 sm:py-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.45)] flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Transport Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={() => setIsShuffle(!isShuffle)}
              className={`hidden sm:flex p-1.5 rounded-full transition cursor-pointer ${
                isShuffle ? 'text-white bg-white/20' : 'text-white/65 hover:text-white'
              }`}
              title="Shuffle"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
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
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:scale-105 active:scale-95 text-black flex items-center justify-center transition cursor-pointer disabled:opacity-50 shadow-md"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black ml-0.5" />}
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 text-white/80 hover:text-white transition cursor-pointer"
              title="Next"
            >
              <FastForward className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={() => setIsRepeat(!isRepeat)}
              className={`hidden sm:flex p-1.5 rounded-full transition cursor-pointer ${
                isRepeat ? 'text-white bg-white/20' : 'text-white/65 hover:text-white'
              }`}
              title="Repeat"
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Center Mini Now-Playing Pill + Seek Bar */}
          <div className="flex-1 min-w-0 bg-white/15 border border-white/15 rounded-2xl px-2.5 py-1.5 flex items-center gap-2.5">
            <img
              src={getHighResArt(currentTrack?.artwork_url)}
              alt={currentTrack?.title || 'DJ WD'}
              className="w-8 h-8 rounded-lg object-cover shrink-0 shadow"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-white truncate">
                  {currentTrack?.title || 'WildDragonZ'}
                </p>
                <span className="text-[10px] text-white/70 tabular-nums shrink-0 hidden sm:inline">
                  {formatTime(currentTime)} / {formatTime(currentTrack?.duration || 0)}
                </span>
              </div>
              <div
                onClick={handleSeek}
                className="mt-1 h-1 w-full bg-white/25 rounded-full cursor-pointer overflow-hidden"
              >
                <div
                  className="h-full bg-white rounded-full transition-all duration-150"
                  style={{ width: `${Math.min(progress * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right: Queue & Volume */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={() => setShowQueue(!showQueue)}
              className={`p-1.5 rounded-full transition cursor-pointer ${
                showQueue ? 'bg-white/25 text-white' : 'text-white/80 hover:text-white'
              }`}
              title="Queue"
            >
              <ListMusic className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                onClick={handleToggleMute}
                className="p-1 text-white/80 hover:text-white transition cursor-pointer"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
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
    </section>
  );
}

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Camera,
  Film,
  Image as ImageIcon,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import {
  DEFAULT_LIVE_PHOTOS,
  DEFAULT_POSTER_PHOTOS,
  fetchMediaCatalog,
  mergeCatalogWithDefaults,
} from '../utils/mediaCatalog';
import { getRenderableVideos } from '../utils/videoUtils';
import VideoReelsCarousel from './VideoReelsCarousel';
import VideoLightboxModal from './VideoLightboxModal';

gsap.registerPlugin(ScrollTrigger);

export default function GalleryArchiveSection({ lang = 'en' }) {
  const isEn = lang === 'en';
  const [videos, setVideos] = useState([]);
  const [posterPhotos, setPosterPhotos] = useState(DEFAULT_POSTER_PHOTOS);
  const [livePhotos, setLivePhotos] = useState(DEFAULT_LIVE_PHOTOS);
  const [postersExpanded, setPostersExpanded] = useState(false);
  const [liveExpanded, setLiveExpanded] = useState(false);
  const [lightbox, setLightbox] = useState(null); // { group: 'posters' | 'live', index: number } | null
  const [activeVideoId, setActiveVideoId] = useState(null);

  const sectionRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    fetchMediaCatalog().then((catalog) => {
      if (!mounted) return;
      const merged = mergeCatalogWithDefaults(catalog);
      setVideos(getRenderableVideos(merged.videos));
      setPosterPhotos(merged.posters);
      setLivePhotos(merged.live);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const visiblePosters = postersExpanded ? posterPhotos : posterPhotos.slice(0, 8);
  const visibleLive = liveExpanded ? livePhotos : livePhotos.slice(0, 8);

  const activeItems = lightbox
    ? lightbox.group === 'posters'
      ? posterPhotos
      : livePhotos
    : [];

  const closeLightbox = useCallback(() => setLightbox(null), []);

  const showPrev = useCallback(() => {
    setLightbox((prev) => {
      if (!prev) return null;
      const list = prev.group === 'posters' ? posterPhotos : livePhotos;
      return { ...prev, index: (prev.index - 1 + list.length) % list.length };
    });
  }, [posterPhotos, livePhotos]);

  const showNext = useCallback(() => {
    setLightbox((prev) => {
      if (!prev) return null;
      const list = prev.group === 'posters' ? posterPhotos : livePhotos;
      return { ...prev, index: (prev.index + 1) % list.length };
    });
  }, [posterPhotos, livePhotos]);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, closeLightbox, showPrev, showNext]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-40 min-h-[calc(var(--app-vh,1lvh)*100)] w-full bg-black text-white overflow-hidden pt-16 sm:pt-24 pb-12 sm:pb-16 px-3.5 sm:px-8"
    >
      {/* Obsidian & Champagne Studio Atmosphere + Film Grain */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 60% at 50% 25%, #191612 0%, #0d0c0a 45%, #050505 78%, #000000 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 45% at 25% 70%, rgba(200, 169, 126, 0.08) 0%, rgba(120, 96, 65, 0.04) 55%, transparent 85%)',
          }}
        />
        <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-black via-black/70 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-black via-black/80 to-transparent" />
        <div className="absolute inset-0 glass-fine-micro-grain opacity-65" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* ================= HEADER ================= */}
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-5 sm:pb-7 border-b border-white/10"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/[0.06] border border-white/10 mb-2.5 sm:mb-4">
              <Camera className="w-3 h-3 text-[#C8A97E]" />
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.22em] sm:tracking-[0.26em] uppercase text-[#E5D3B3]/90">
                {isEn
                  ? 'Chapter V · Visual Archive'
                  : 'Chương V · Video, Poster & Sân Khấu'}
              </span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-5xl md:text-6xl font-bold tracking-[0.08em] uppercase text-white">
              {isEn ? 'Reels, Posters & Stage' : 'Video, Poster & Đi Diễn'}
            </h2>
            <p className="mt-2 sm:mt-3 max-w-xl text-[11px] sm:text-sm text-white/60 leading-relaxed">
              {isEn
                ? 'Live stage reels, official event posters, and live moments behind the decks across Vietnam.'
                : 'Những thước phim trình diễn ngắn, poster sự kiện chính thức và khoảnh khắc thực tế trên sân khấu.'}
            </p>
          </div>

          <div className="flex items-center gap-4 sm:gap-5 shrink-0">
            <div className="text-left">
              <span className="font-mono-tech text-xl sm:text-3xl font-semibold text-[#E5D3B3] block leading-none">
                {videos.length}
              </span>
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-white/45 mt-1 block">
                {isEn ? 'Videos' : 'Video'}
              </span>
            </div>
            <div className="h-6 sm:h-8 w-px bg-white/15" />
            <div className="text-left">
              <span className="font-mono-tech text-xl sm:text-3xl font-semibold text-[#C8A97E] block leading-none">
                {posterPhotos.length}
              </span>
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-white/45 mt-1 block">
                {isEn ? 'Posters' : 'Poster'}
              </span>
            </div>
            <div className="h-6 sm:h-8 w-px bg-white/15" />
            <div className="text-left">
              <span className="font-mono-tech text-xl sm:text-3xl font-semibold text-white block leading-none">
                {livePhotos.length}
              </span>
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-white/45 mt-1 block">
                {isEn ? 'On Stage' : 'Đi diễn'}
              </span>
            </div>
          </div>
        </div>

        {/* ================= 1. VIDEO REELS SECTION (ABOVE POSTERS) ================= */}
        <div className="mt-7 sm:mt-10 pb-8 sm:pb-10 border-b border-white/10">
          <div className="flex items-center justify-between mb-3.5 sm:mb-5">
            <div className="flex items-center gap-2">
              <Film className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C8A97E]" />
              <h3 className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] uppercase text-white/85">
                {isEn ? 'Video Reels & Stage Clips' : 'Video Reels & Khoảnh Khắc'}
              </h3>
              <span className="font-mono-tech text-[10px] text-white/40">
                ({videos.length})
              </span>
            </div>
          </div>

          {videos.length > 0 ? (
            <VideoReelsCarousel
              videos={videos}
              onSelectVideo={(vid) => setActiveVideoId(vid.id)}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-5 py-8 text-center">
              <Film className="w-7 h-7 text-[#C8A97E]/60 mx-auto mb-2.5" />
              <p className="font-mono-tech text-[11px] sm:text-xs tracking-[0.16em] uppercase text-white/65">
                {isEn
                  ? 'No video reels published yet'
                  : 'Chưa có video nào được đăng'}
              </p>
              <p className="mt-1 text-[11px] text-white/40">
                {isEn
                  ? 'Upload short clips or embed YouTube, TikTok, Vimeo via the Admin panel.'
                  : 'Đăng video ngắn hoặc nhúng YouTube, TikTok, Vimeo tại trang quản trị.'}
              </p>
            </div>
          )}
        </div>

        {/* ================= 2. POSTERS SECTION ================= */}
        <div className="mt-8 sm:mt-10">
          <div className="flex items-center justify-between mb-3.5 sm:mb-5">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C8A97E]" />
              <h3 className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] uppercase text-white/85">
                {isEn ? 'Event Posters' : 'Poster Sự Kiện'}
              </h3>
              <span className="font-mono-tech text-[10px] text-white/40">
                ({posterPhotos.length})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3.5">
            {visiblePosters.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightbox({ group: 'posters', index: idx })}
                className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#C8A97E]/45 transition-all duration-300 cursor-pointer text-left aspect-[4/5]"
              >
                <img
                  src={item.src}
                  alt={item.label}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-60 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-white/90">
                    {item.label}
                  </span>
                  <Maximize2 className="w-3 h-3 text-[#C8A97E]" />
                </div>
              </button>
            ))}
          </div>

          {posterPhotos.length > 8 && (
            <div className="mt-4 sm:mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setPostersExpanded((prev) => !prev)}
                className="px-5 py-2 rounded-full bg-white/[0.05] border border-white/15 hover:bg-white/[0.1] hover:border-[#C8A97E]/45 font-mono-tech text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-white/85 transition-all cursor-pointer"
              >
                {postersExpanded
                  ? isEn
                    ? 'Show Less Posters'
                    : 'Thu gọn Poster'
                  : isEn
                    ? `View All ${posterPhotos.length} Posters`
                    : `Xem tất cả ${posterPhotos.length} poster`}
              </button>
            </div>
          )}
        </div>

        {/* ================= 3. ON STAGE / LIVE PHOTOS SECTION ================= */}
        <div className="mt-10 sm:mt-14 pt-8 border-t border-white/10">
          <div className="flex items-center justify-between mb-3.5 sm:mb-5">
            <div className="flex items-center gap-2">
              <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C8A97E]" />
              <h3 className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] uppercase text-white/85">
                {isEn ? 'On Stage · Live Moments' : 'Ảnh Đi Diễn · Sân Khấu'}
              </h3>
              <span className="font-mono-tech text-[10px] text-white/40">
                ({livePhotos.length})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3.5">
            {visibleLive.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightbox({ group: 'live', index: idx })}
                className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#C8A97E]/45 transition-all duration-300 cursor-pointer text-left aspect-[4/3]"
              >
                <img
                  src={item.src}
                  alt={item.label}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-60 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-white/90">
                    {item.label}
                  </span>
                  <Maximize2 className="w-3 h-3 text-[#C8A97E]" />
                </div>
              </button>
            ))}
          </div>

          {livePhotos.length > 8 && (
            <div className="mt-4 sm:mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setLiveExpanded((prev) => !prev)}
                className="px-5 py-2 rounded-full bg-white/[0.05] border border-white/15 hover:bg-white/[0.1] hover:border-[#C8A97E]/45 font-mono-tech text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-white/85 transition-all cursor-pointer"
              >
                {liveExpanded
                  ? isEn
                    ? 'Show Less Photos'
                    : 'Thu gọn Ảnh đi diễn'
                  : isEn
                    ? `View All ${livePhotos.length} Live Photos`
                    : `Xem tất cả ${livePhotos.length} ảnh đi diễn`}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ================= VIDEO LIGHTBOX MODAL ================= */}
      <VideoLightboxModal
        videos={videos}
        initialVideoId={activeVideoId}
        onClose={() => setActiveVideoId(null)}
        lang={lang}
      />

      {/* ================= PHOTO LIGHTBOX MODAL ================= */}
      {lightbox &&
        activeItems[lightbox.index] &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-xl flex items-center justify-center p-3 sm:p-8"
            onClick={closeLightbox}
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2.5 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              aria-label="Previous"
              className="absolute left-2 sm:left-6 p-2.5 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              className="max-w-4xl max-h-[84vh] flex flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={activeItems[lightbox.index].fullSrc}
                alt={activeItems[lightbox.index].label}
                className="max-w-full max-h-[76vh] object-contain rounded-xl border border-white/10 shadow-2xl"
              />
              <div className="flex items-center gap-3 font-mono-tech text-[11px] tracking-[0.2em] uppercase text-white/75">
                <span>{activeItems[lightbox.index].label}</span>
                <span className="text-white/30">&bull;</span>
                <span className="text-[#C8A97E]">
                  {String(lightbox.index + 1).padStart(2, '0')} / {activeItems.length}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Next"
              className="absolute right-2 sm:right-6 p-2.5 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>,
          document.body
        )}
    </section>
  );
}

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, Menu, X } from 'lucide-react';
import GlassLibraryPlayerSection from './components/GlassLibraryPlayerSection';
import DjInfoSection from './components/DjInfoSection';
import EventsResidenciesSection from './components/EventsResidenciesSection';
import GalleryArchiveSection from './components/GalleryArchiveSection';
import BookingSection from './components/BookingSection';
import StagePixelBackdrop from './components/StagePixelBackdrop';

const MemoGlassLibraryPlayerSection = React.memo(GlassLibraryPlayerSection);
const MemoDjInfoSection = React.memo(DjInfoSection);
const MemoEventsResidenciesSection = React.memo(EventsResidenciesSection);
const MemoGalleryArchiveSection = React.memo(GalleryArchiveSection);
const MemoBookingSection = React.memo(BookingSection);

function getStableViewportHeight() {
  if (typeof window === 'undefined') return 800;
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--app-vh').trim();
  const parsed = parseFloat(raw);
  if (raw.endsWith('px') && Number.isFinite(parsed) && parsed > 0) {
    return parsed * 100;
  }
  return window.innerHeight;
}

export default function App() {
  const [lang, setLang] = useState('en'); // 'en' (default) | 'vi'
  const [scrollProgress, setScrollProgress] = useState(0); // 0 -> 1 smooth interpolated progress
  const [isPage2Active, setIsPage2Active] = useState(false);
  const [isPage3Active, setIsPage3Active] = useState(false);
  const [isPage4Active, setIsPage4Active] = useState(false);
  const [isPage5Active, setIsPage5Active] = useState(false);
  const [isPage6Active, setIsPage6Active] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const heroWrapperRef = useRef(null);
  const page2Ref = useRef(null);
  const page3Ref = useRef(null);
  const page4Ref = useRef(null);
  const page5Ref = useRef(null);
  const page6Ref = useRef(null);
  const audioCtxRef = useRef(null);

  // High-End Physics-Based Smooth Scroll with Inertia Delay (Lerp Damping):
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const rafIdRef = useRef(null);
  const stableVhRef = useRef(getStableViewportHeight());
  const lastWidthRef = useRef(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    stableVhRef.current = getStableViewportHeight();
    lastWidthRef.current = window.innerWidth;

    const handleResize = () => {
      // Ignore vertical-only resizes caused by mobile/in-app browser toolbars hiding/showing
      if (Math.abs(window.innerWidth - lastWidthRef.current) > 2) {
        lastWidthRef.current = window.innerWidth;
        stableVhRef.current = getStableViewportHeight();
      }
    };

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const vh = stableVhRef.current;
      const maxScroll = vh * 2.8;
      targetProgressRef.current = Math.min(Math.max(scrollY / maxScroll, 0), 1);

      let page6InView = false;
      if (page6Ref.current) {
        const rect6 = page6Ref.current.getBoundingClientRect();
        page6InView = rect6.top <= vh * 0.45;
      }
      setIsPage6Active(page6InView);

      let page5InView = false;
      if (page5Ref.current) {
        const rect5 = page5Ref.current.getBoundingClientRect();
        page5InView = rect5.top <= vh * 0.45 && !page6InView;
      }
      setIsPage5Active(page5InView);

      let page4InView = false;
      if (page4Ref.current) {
        const rect4 = page4Ref.current.getBoundingClientRect();
        page4InView = rect4.top <= vh * 0.45 && !page5InView && !page6InView;
      }
      setIsPage4Active(page4InView);

      let page3InView = false;
      if (page3Ref.current) {
        const rect3 = page3Ref.current.getBoundingClientRect();
        page3InView = rect3.top <= vh * 0.45 && !page4InView && !page5InView && !page6InView;
      }
      setIsPage3Active(page3InView);

      if (page2Ref.current) {
        const rect2 = page2Ref.current.getBoundingClientRect();
        setIsPage2Active(rect2.top <= vh * 0.45 && !page3InView && !page4InView && !page5InView && !page6InView);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    // 60fps/120fps Linear Interpolation Loop (Lerp Factor: 0.072)
    let isRunning = true;
    const lerpDamping = 0.072;

    const updatePhysics = () => {
      const diff = targetProgressRef.current - currentProgressRef.current;
      if (Math.abs(diff) > 0.00005) {
        currentProgressRef.current += diff * lerpDamping;
        setScrollProgress(currentProgressRef.current);
      }
      if (isRunning) {
        rafIdRef.current = requestAnimationFrame(updatePhysics);
      }
    };

    rafIdRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      isRunning = false;
      cancelAnimationFrame(rafIdRef.current);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const toggleAudio = () => {
    if (!isAudioPlaying) {
      setIsAudioPlaying(true);
      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume();
        }
      } catch (e) {
        console.error(e);
      }
    } else {
      setIsAudioPlaying(false);
    }
  };

  // Phase 1: Text reveal progress (0 -> 1 within the first 26% of hero scroll)
  const textPhaseProgress = Math.min(Math.max(scrollProgress / 0.26, 0), 1);

  // Phase 2: Glass split progress — opens BOTH frosted cards completely off-screen (0.26 -> 0.56)
  const glassPhaseProgress = Math.min(Math.max((scrollProgress - 0.26) / 0.30, 0), 1);
  const splitPercent = glassPhaseProgress * 52; // 52% each side = 104% total opening (fully cleared)

  // Phase 3: Black gradient rising higher from bottom as glass opens (0.28 -> 0.62)
  const rawDarkRise = Math.min(Math.max((scrollProgress - 0.28) / 0.34, 0), 1);
  const easeDarkRise = 1 - Math.pow(1 - rawDarkRise, 2.2);

  // Phase 4: Giant behind-DJ WILD / DRAGONZ counter-parallax reveal (0.44 -> 0.96)
  const backdropTextProgress = Math.min(Math.max((scrollProgress - 0.44) / 0.52, 0), 1);
  const backdropTextOpacity = Math.min(Math.max((scrollProgress - 0.42) / 0.14, 0), 1);
  const wildTranslateX = (0.5 - backdropTextProgress) * 14; // +7vw -> -7vw
  const dragonzTranslateX = (backdropTextProgress - 0.5) * 14; // -7vw -> +7vw

  // Person Zoom Effect (Starts early at 25% of door opening, smoothly scales to 1.10x / +10%):
  const zoomStartThreshold = 0.25;
  const rawZoomProgress = Math.min(
    Math.max((glassPhaseProgress - zoomStartThreshold) / (1.0 - zoomStartThreshold), 0),
    1
  );
  const easeZoomProgress = 1 - Math.pow(1 - rawZoomProgress, 2.0);
  const personScale = 1 + easeZoomProgress * 0.10;

  // Staggered emergence helper for book index entries
  const getIndexItemStyle = (startThreshold, endThreshold) => {
    const rawProgress = (textPhaseProgress - startThreshold) / (endThreshold - startThreshold);
    const clampedProgress = Math.min(Math.max(rawProgress, 0), 1);
    const translateY = (1 - clampedProgress) * 10;
    return {
      opacity: clampedProgress,
      transform: `translateY(${translateY}px)`,
    };
  };

  const scrollToHome = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToMusic = () => {
    if (page2Ref.current) {
      page2Ref.current.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: stableVhRef.current * 2.85, behavior: 'smooth' });
    }
  };

  const scrollToInfo = () => {
    if (page3Ref.current) {
      page3Ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToEvents = () => {
    if (page4Ref.current) {
      page4Ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToGallery = () => {
    if (page5Ref.current) {
      page5Ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToBooking = () => {
    if (page6Ref.current) {
      page6Ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isDarkNavActive = isPage2Active || isPage3Active || isPage4Active || isPage5Active || isPage6Active;
  const isEn = lang === 'en';

  return (
    <div className="relative w-full bg-black text-[#121212] selection:bg-neutral-900 selection:text-white">
      
      {/* ================= SLIM FROSTED GLASS TOP NAVBAR ================= */}
      <nav
        className={`fixed top-0 inset-x-0 z-50 h-16 md:h-16 px-5 sm:px-8 md:px-10 flex items-center justify-between gap-3 backdrop-blur-md border-b transition-colors duration-500 ${
          isDarkNavActive
            ? 'bg-black/35 border-white/10 text-white'
            : 'bg-white/15 border-white/25 text-neutral-900'
        }`}
      >
        {/* Brand */}
        <button
          onClick={() => {
            setIsMobileMenuOpen(false);
            scrollToHome();
          }}
          className="font-editorial text-base sm:text-lg md:text-lg lg:text-xl font-bold tracking-[0.2em] md:tracking-[0.24em] uppercase cursor-pointer select-none hover:opacity-75 transition-opacity shrink-0"
        >
          wilddragonz
        </button>

        {/* Page Switcher Pills (Desktop / Tablet) */}
        <div
          className={`hidden md:flex items-center gap-1 md:gap-1.5 p-1 md:p-1.5 rounded-full border transition-colors ${
            isDarkNavActive
              ? 'bg-white/10 border-white/15'
              : 'bg-black/[0.06] border-black/10'
          }`}
        >
          <button
            onClick={scrollToHome}
            className={`px-2 sm:px-3 md:px-4 py-1 md:py-1.5 rounded-full text-[10px] sm:text-[11px] md:text-xs font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
              !isDarkNavActive
                ? 'bg-neutral-900 text-white shadow-sm'
                : 'text-white/70 hover:text-white'
            }`}
          >
            {isEn ? 'Home' : 'Trang chủ'}
          </button>
          <button
            onClick={scrollToMusic}
            className={`px-2 sm:px-3 md:px-4 py-1 md:py-1.5 rounded-full text-[10px] sm:text-[11px] md:text-xs font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
              isPage2Active
                ? 'bg-white text-black shadow-sm'
                : isDarkNavActive
                  ? 'text-white/70 hover:text-white'
                  : 'text-neutral-700 hover:text-black'
            }`}
          >
            {isEn ? 'Music' : 'Âm nhạc'}
          </button>
          <button
            onClick={scrollToInfo}
            className={`px-2 sm:px-3 md:px-4 py-1 md:py-1.5 rounded-full text-[10px] sm:text-[11px] md:text-xs font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
              isPage3Active
                ? 'bg-white text-black shadow-sm'
                : isDarkNavActive
                  ? 'text-white/70 hover:text-white'
                  : 'text-neutral-700 hover:text-black'
            }`}
          >
            {isEn ? 'Info' : 'Thông tin'}
          </button>
          <button
            onClick={scrollToEvents}
            className={`px-2 sm:px-3 md:px-4 py-1 md:py-1.5 rounded-full text-[10px] sm:text-[11px] md:text-xs font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
              isPage4Active
                ? 'bg-white text-black shadow-sm'
                : isDarkNavActive
                  ? 'text-white/70 hover:text-white'
                  : 'text-neutral-700 hover:text-black'
            }`}
          >
            {isEn ? 'Events' : 'Sự kiện'}
          </button>
          <button
            onClick={scrollToGallery}
            className={`px-2 sm:px-3 md:px-4 py-1 md:py-1.5 rounded-full text-[10px] sm:text-[11px] md:text-xs font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
              isPage5Active
                ? 'bg-white text-black shadow-sm'
                : isDarkNavActive
                  ? 'text-white/70 hover:text-white'
                  : 'text-neutral-700 hover:text-black'
            }`}
          >
            {isEn ? 'Gallery' : 'Ảnh'}
          </button>
          <button
            onClick={scrollToBooking}
            className={`px-2 sm:px-3 md:px-4 py-1 md:py-1.5 rounded-full text-[10px] sm:text-[11px] md:text-xs font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
              isPage6Active
                ? 'bg-white text-black shadow-sm'
                : isDarkNavActive
                  ? 'text-white/70 hover:text-white'
                  : 'text-neutral-700 hover:text-black'
            }`}
          >
            {isEn ? 'Booking' : 'Đặt lịch'}
          </button>
        </div>

        {/* Right Controls: Language Switcher (EN / VI) + Audio Toggle (Desktop) + Compact Menu (Mobile) */}
        <div className="flex items-center gap-2.5 md:gap-3 shrink-0">
          <div
            className={`flex items-center p-1 md:p-1 rounded-full border transition-colors ${
              isDarkNavActive
                ? 'bg-white/10 border-white/15'
                : 'bg-black/[0.06] border-black/10'
            }`}
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 md:px-3 md:py-1 rounded-full text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                isEn
                  ? isDarkNavActive
                    ? 'bg-white text-black shadow-sm'
                    : 'bg-neutral-900 text-white shadow-sm'
                  : isDarkNavActive
                    ? 'text-white/65 hover:text-white'
                    : 'text-neutral-700 hover:text-black'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('vi')}
              className={`px-3 py-1 md:px-3 md:py-1 rounded-full text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                !isEn
                  ? isDarkNavActive
                    ? 'bg-white text-black shadow-sm'
                    : 'bg-neutral-900 text-white shadow-sm'
                  : isDarkNavActive
                    ? 'text-white/65 hover:text-white'
                    : 'text-neutral-700 hover:text-black'
              }`}
            >
              VI
            </button>
          </div>

          <button
            onClick={toggleAudio}
            className={`hidden md:flex w-9 h-9 rounded-full items-center justify-center transition-all cursor-pointer ${
              isDarkNavActive
                ? 'bg-white/10 hover:bg-white/20 text-white'
                : 'bg-white/40 hover:bg-white/70 text-neutral-800 hover:text-black'
            }`}
            title={isAudioPlaying ? 'Mute' : 'Audio Ambience'}
          >
            {isAudioPlaying ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className={`md:hidden w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
              isDarkNavActive
                ? 'bg-white/10 border-white/15 text-white hover:bg-white/20'
                : 'bg-black/[0.06] border-black/10 text-neutral-900 hover:bg-black/10'
            }`}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* ================= MOBILE COLLAPSED NAVIGATION DRAWER ================= */}
      {isMobileMenuOpen && (
        <div
          className={`fixed top-16 inset-x-0 z-40 md:hidden px-4 py-3.5 backdrop-blur-xl border-b transition-colors ${
            isDarkNavActive
              ? 'bg-black/80 border-white/10 text-white'
              : 'bg-white/75 border-black/10 text-neutral-900'
          }`}
        >
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: isEn ? 'Home' : 'Trang chủ', active: !isDarkNavActive, onClick: scrollToHome },
              { label: isEn ? 'Music' : 'Âm nhạc', active: isPage2Active, onClick: scrollToMusic },
              { label: isEn ? 'Info' : 'Thông tin', active: isPage3Active, onClick: scrollToInfo },
              { label: isEn ? 'Events' : 'Sự kiện', active: isPage4Active, onClick: scrollToEvents },
              { label: isEn ? 'Gallery' : 'Ảnh', active: isPage5Active, onClick: scrollToGallery },
              { label: isEn ? 'Booking' : 'Đặt lịch', active: isPage6Active, onClick: scrollToBooking },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  item.onClick();
                }}
                className={`px-2.5 py-2 rounded-full text-[11px] font-medium tracking-wider uppercase transition-all cursor-pointer text-center whitespace-nowrap ${
                  item.active
                    ? isDarkNavActive
                      ? 'bg-white text-black shadow-sm'
                      : 'bg-neutral-900 text-white shadow-sm'
                    : isDarkNavActive
                      ? 'bg-white/10 text-white/80 hover:text-white'
                      : 'bg-black/[0.06] text-neutral-800 hover:text-black'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-current/10 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] opacity-65">
              {isEn ? 'Audio Ambience' : 'Âm thanh nền'}
            </span>
            <button
              type="button"
              onClick={toggleAudio}
              className={`px-3 py-1 rounded-full text-[10px] font-medium tracking-wider uppercase flex items-center gap-1.5 cursor-pointer ${
                isDarkNavActive
                  ? 'bg-white/10 text-white'
                  : 'bg-black/[0.06] text-neutral-900'
              }`}
            >
              {isAudioPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{isAudioPlaying ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= PAGE 1: HERO SCROLL WRAPPER ================= */}
      <div ref={heroWrapperRef} className="relative h-[calc(var(--app-vh,1lvh)*380)] w-full bg-black">
        {/* STICKY FULLSCREEN VIEWPORT CONTAINER */}
        <div className="sticky top-0 h-[100dvh] min-h-[calc(var(--app-vh,1lvh)*100)] w-full overflow-hidden flex flex-col justify-between studio-background select-none">
        
        {/* ================= AUTHENTIC STUDIO CYCLORAMA LIGHTING & DEPTH ================= */}
        {/* 0. Bottom-most Layer: Monochrome Pixelated Stage Backdrop */}
        <StagePixelBackdrop glassPhaseProgress={glassPhaseProgress} />

        {/* 1. Seamless Studio Cyclorama Floor Sweep */}
        <div className="absolute inset-0 z-[2] studio-cyclorama-sweep pointer-events-none" />

        {/* 2. Studio Vignette */}
        <div className="absolute inset-0 z-[2] studio-vignette pointer-events-none" />

        {/* 3. Luminous Key Light behind the DJ & Glass */}
        <div className="absolute top-[35%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[580px] md:w-[750px] h-[460px] md:h-[580px] bg-gradient-to-b from-white via-white/60 to-transparent rounded-full blur-[90px] pointer-events-none opacity-95" />

        {/* 5. Deep Studio Ground Contact Shadows */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[620px] h-14 bg-neutral-950/30 blur-2xl rounded-full pointer-events-none" />
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 w-[420px] h-6 bg-neutral-950/40 blur-md rounded-full pointer-events-none" />

        {/* 6. Rising High Black Depth Gradient (Runs up from bottom as glass opens) */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[calc(var(--app-vh,1lvh)*92)] z-[5] pointer-events-none will-change-transform"
          style={{
            transform: `translateY(${(1 - easeDarkRise) * 100}%)`,
            opacity: Math.min(easeDarkRise * 1.4, 1),
            background:
              'linear-gradient(to top, #000000 0%, rgba(0, 0, 0, 0.78) 28%, rgba(6, 8, 12, 0.62) 56%, rgba(12, 15, 22, 0.30) 82%, transparent 100%)',
          }}
        />

        {/* 7. Giant Behind-DJ WILD / DRAGONZ Counter-Parallax Typography (Depth Layer z-[7]) */}
        {backdropTextOpacity > 0 && (
          <div
            className="absolute top-0 inset-x-0 h-[calc(var(--app-vh,1lvh)*100)] md:inset-0 md:h-auto z-[7] flex flex-col items-center justify-end pb-[calc(var(--app-vh,1lvh)*34)] sm:pb-[calc(var(--app-vh,1lvh)*32)] md:justify-center md:pb-[calc(var(--app-vh,1lvh)*16)] pointer-events-none select-none overflow-hidden"
            style={{ opacity: backdropTextOpacity }}
          >
            <div
              className="font-wd-backdrop uppercase text-white/85 leading-[0.84] tracking-[0.05em] whitespace-nowrap text-[clamp(7.5rem,37.7vw,21rem)] md:text-[clamp(5.75rem,29vw,21rem)] will-change-transform"
              style={{
                transform: `translateX(${wildTranslateX}vw)`,
              }}
            >
              WILD
            </div>
            <div
              className="font-wd-backdrop uppercase text-transparent leading-[0.86] tracking-[0.03em] whitespace-nowrap text-[clamp(5.45rem,27.3vw,17rem)] md:text-[clamp(4.2rem,21vw,17rem)] will-change-transform mt-1 sm:mt-2"
              style={{
                transform: `translateX(${dragonzTranslateX}vw)`,
                WebkitTextStroke: '2px rgba(255, 255, 255, 0.75)',
              }}
            >
              DRAGONZ
            </div>
          </div>
        )}


        {/* Spacer for fixed navbar */}
        <div className="h-16 sm:h-20 pointer-events-none" />


        {/* ================= 1. THE DJ CENTERED ON STAGE (Behind the Glass) ================= */}
        <div className="absolute top-0 inset-x-0 h-[calc(var(--app-vh,1lvh)*100+84px)] md:inset-0 md:h-auto z-10 flex items-end justify-center pointer-events-none pb-0">
          <div 
            className="relative shrink-0 w-[126vw] sm:w-[118vw] md:w-auto h-[calc(var(--app-vh,1lvh)*86+84px)] md:h-[90dvh] md:min-h-[620px] flex items-end justify-center will-change-transform"
            style={{
              transform: `scale(${personScale})`,
              transformOrigin: 'bottom center',
            }}
          >
            {/* Back rim-light highlighting the DJ's contours */}
            <div className="absolute inset-0 bg-radial from-white/80 via-transparent to-transparent blur-xl pointer-events-none" />

            {/* DJ WD Cutout Image */}
            <img 
              src="/hero-dj.webp" 
              alt="DJ WD"
              fetchPriority="high"
              decoding="sync"
              className="w-full md:w-auto h-full max-w-none object-contain object-bottom select-none filter contrast-[1.06] brightness-[1.01] drop-shadow-[0_25px_45px_rgba(0,0,0,0.25)]"
            />

            {/* Foot contact shadow */}
            <div className="absolute -bottom-1 w-96 md:w-[460px] h-8 bg-neutral-950/45 blur-md rounded-full -z-10" />
          </div>
        </div>


        {/* ================= 2. PERSISTENT MONOLITHIC FROSTED GLASS SHEET ================= */}
        {/* Full-screen frosted glass that never unmounts, never fades opacity (ZERO flicker, ZERO blur loss) */}
        {/* Uses clip-path to open center window all the way off-screen when sliding */}
        <div 
          className={`absolute inset-0 z-20 pointer-events-none studio-frosted-glass-borderless ${
            splitPercent >= 51.5 ? 'hidden' : ''
          }`}
          style={
            splitPercent > 0.1
              ? {
                  clipPath: `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, calc(50% - ${splitPercent}%) 0%, calc(50% + ${splitPercent}%) 0%, calc(50% + ${splitPercent}%) 100%, calc(50% - ${splitPercent}%) 100%, calc(50% - ${splitPercent}%) 0%)`,
                }
              : {
                  clipPath: 'none',
                }
          }
        >
          <div className="absolute inset-0 glass-fine-micro-grain pointer-events-none" />
          <div className="absolute inset-0 shared-luminous-light pointer-events-none" />
        </div>


        {/* ================= 3. SPLITTING TYPOGRAPHY COLUMNS ================= */}
        <div className="absolute top-0 inset-x-0 h-[calc(var(--app-vh,1lvh)*100)] md:inset-0 md:h-auto z-30 pointer-events-none overflow-hidden">
          
          {/* --- LEFT TYPOGRAPHY COLUMN (Căn lề trong mép kính tách ra) --- */}
          <div 
            className="absolute top-0 bottom-0 left-0 w-1/2 will-change-transform"
            style={{
              transform: `translateX(-${splitPercent * 2}%)`,
            }}
          >
            <div className="w-full h-full relative flex flex-col justify-between pt-24 sm:pt-28 md:pt-32 pb-20 sm:pb-28 md:pb-32">
              <div className="w-full max-w-[280px] sm:max-w-[340px] md:max-w-[440px] lg:max-w-[520px] ml-auto h-full flex flex-col justify-between pr-3 sm:pr-5 md:pr-12">
                
                {/* TIÊU ĐỀ CHÍNH TRÊN CAO (HẠ XUỐNG THÊM, CĂN LỀ MÉP TRONG) */}
                <div className="relative z-10 flex flex-col items-end text-right">
                  <div style={getIndexItemStyle(0.0, 0.22)} className="pb-2 md:pb-3 border-b border-neutral-400/30 w-full text-right">
                    <span className="font-editorial text-base sm:text-xl md:text-4xl lg:text-5xl font-bold tracking-[0.14em] md:tracking-[0.18em] text-[#33373f] block whitespace-nowrap drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)]">
                      UNVEIL
                    </span>
                    <span className="text-[8.5px] sm:text-[10px] md:text-xs lg:text-sm font-mono-tech tracking-[0.2em] md:tracking-[0.25em] text-[#5e636e] uppercase block mt-1 md:mt-1.5">
                      VOLUME I &bull; ARCHIVE
                    </span>
                  </div>
                </div>

                {/* CÁC DÒNG CHỮ MỤC LỤC PHÍA DƯỚI (NÂNG LÊN THÊM, TĂNG SIZE, CĂN LỀ MÉP TRONG) */}
                <div className="relative z-10 flex flex-col items-end text-right space-y-3.5 sm:space-y-4 lg:space-y-5 w-full">
                  <div style={getIndexItemStyle(0.18, 0.38)} className="text-right w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-base lg:text-lg font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      SONIC ARCHITECTURE
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.34, 0.54)} className="text-right w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-base lg:text-lg font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      132 BPM FREQUENCY
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.50, 0.70)} className="text-right w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-base lg:text-lg font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      RAW CONSCIOUSNESS
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.66, 0.86)} className="text-right w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-base lg:text-lg font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      PURE RESONANCE
                    </span>
                  </div>
                </div>

              </div>
            </div>
          </div>


          {/* --- RIGHT TYPOGRAPHY COLUMN (Căn lề trong mép kính tách ra) --- */}
          <div 
            className="absolute top-0 bottom-0 left-1/2 w-1/2 will-change-transform"
            style={{
              transform: `translateX(${splitPercent * 2}%)`,
            }}
          >
            <div className="w-full h-full relative flex flex-col justify-between pt-24 sm:pt-28 md:pt-32 pb-20 sm:pb-28 md:pb-32">
              <div className="w-full max-w-[280px] sm:max-w-[340px] md:max-w-[440px] lg:max-w-[520px] mr-auto h-full flex flex-col justify-between pl-3 sm:pl-5 md:pl-12">
                
                {/* TIÊU ĐỀ CHÍNH TRÊN CAO (HẠ XUỐNG THÊM, CĂN LỀ MÉP TRONG) */}
                <div className="relative z-10 flex flex-col items-start text-left">
                  <div style={getIndexItemStyle(0.0, 0.22)} className="pb-2 md:pb-3 border-b border-neutral-400/30 w-full text-left">
                    <span className="font-editorial text-base sm:text-xl md:text-4xl lg:text-5xl font-bold tracking-[0.11em] md:tracking-[0.14em] text-[#33373f] block whitespace-nowrap drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)]">
                      THE ARTIST
                    </span>
                    <span className="text-[8.5px] sm:text-[10px] md:text-xs lg:text-sm font-mono-tech tracking-[0.2em] md:tracking-[0.25em] text-[#5e636e] uppercase block mt-1 md:mt-1.5">
                      CATALOG &bull; MASTER
                    </span>
                  </div>
                </div>

                {/* CÁC DÒNG CHỮ MỤC LỤC PHÍA DƯỚI (NÂNG LÊN THÊM, TĂNG SIZE, CĂN LỀ MÉP TRONG) */}
                <div className="relative z-10 flex flex-col items-start text-left space-y-3.5 sm:space-y-4 lg:space-y-5 w-full">
                  <div style={getIndexItemStyle(0.18, 0.38)} className="text-left w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-base lg:text-lg font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      NOCTURNAL VISION
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.34, 0.54)} className="text-left w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-base lg:text-lg font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      STAGE PRECISION
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.50, 0.70)} className="text-left w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-base lg:text-lg font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      SOVEREIGN PRESENCE
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.66, 0.86)} className="text-left w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-base lg:text-lg font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      THE FINAL IMPACT
                    </span>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>

      </div>
      </div>

      {/* ================= PAGE 2: VISIONOS FROSTED GLASS LIBRARY ================= */}
      <div ref={page2Ref}>
        <MemoGlassLibraryPlayerSection lang={lang} />
      </div>

      {/* ================= PAGE 3: DJ INFO & BOOKING DOSSIER ================= */}
      <div ref={page3Ref}>
        <MemoDjInfoSection lang={lang} />
      </div>

      {/* ================= INTERLUDE + PAGE 4: STICKY PORTRAIT & FROSTED EVENTS ================= */}
      <div className="relative w-full bg-black">
        {/* Sticky Full-Screen Portrait between Info & Events */}
        <div className="sticky top-0 h-[calc(var(--app-vh,1lvh)*100)] w-full z-0 overflow-hidden bg-black">
          <img
            src="/criminel-wdz.webp"
            alt="WildDragonz"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-[center_22%] md:object-[center_12%] brightness-[1.12] contrast-[1.06]"
          />
          {/* Smooth top & bottom vignette fades (no blur so the portrait stays crisp) */}
          <div className="pointer-events-none absolute top-0 inset-x-0 h-32 md:h-20 bg-gradient-to-b from-black via-black/45 to-transparent" />
          <div className="pointer-events-none absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-black via-black/35 to-transparent" />
        </div>

        {/* Frosted Blur Layer + Events & Residencies sliding up over the pinned portrait */}
        <div ref={page4Ref} className="relative z-10">
          <MemoEventsResidenciesSection lang={lang} />
        </div>
      </div>

      {/* ================= PAGE 5: VISUAL ARCHIVE (ON STAGE & POSTERS) ================= */}
      <div ref={page5Ref}>
        <MemoGalleryArchiveSection lang={lang} />
      </div>

      {/* ================= PAGE 6: BOOKING & TECH RIDER ================= */}
      <div ref={page6Ref}>
        <MemoBookingSection lang={lang} onScrollToTop={scrollToHome} />
      </div>

    </div>
  );
}

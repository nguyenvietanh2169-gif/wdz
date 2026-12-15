import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import GlassLibraryPlayerSection from './components/GlassLibraryPlayerSection';
import DjInfoSection from './components/DjInfoSection';
import EventsResidenciesSection from './components/EventsResidenciesSection';
import GalleryArchiveSection from './components/GalleryArchiveSection';
import BookingSection from './components/BookingSection';

export default function App() {
  const [lang, setLang] = useState('en'); // 'en' (default) | 'vi'
  const [scrollProgress, setScrollProgress] = useState(0); // 0 -> 1 smooth interpolated progress
  const [isPage3Active, setIsPage3Active] = useState(false);
  const [isPage4Active, setIsPage4Active] = useState(false);
  const [isPage5Active, setIsPage5Active] = useState(false);
  const [isPage6Active, setIsPage6Active] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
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

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = window.innerHeight * 2.1;
      targetProgressRef.current = Math.min(Math.max(scrollY / maxScroll, 0), 1);

      let page6InView = false;
      if (page6Ref.current) {
        const rect6 = page6Ref.current.getBoundingClientRect();
        page6InView = rect6.top <= window.innerHeight * 0.45;
      }
      setIsPage6Active(page6InView);

      let page5InView = false;
      if (page5Ref.current) {
        const rect5 = page5Ref.current.getBoundingClientRect();
        page5InView = rect5.top <= window.innerHeight * 0.45 && !page6InView;
      }
      setIsPage5Active(page5InView);

      let page4InView = false;
      if (page4Ref.current) {
        const rect4 = page4Ref.current.getBoundingClientRect();
        page4InView = rect4.top <= window.innerHeight * 0.45 && !page5InView && !page6InView;
      }
      setIsPage4Active(page4InView);

      if (page3Ref.current) {
        const rect = page3Ref.current.getBoundingClientRect();
        setIsPage3Active(rect.top <= window.innerHeight * 0.45 && !page4InView && !page5InView && !page6InView);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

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

  // Phase 1: Text reveal progress (0 -> 1 within the first 34% of hero scroll)
  const textPhaseProgress = Math.min(Math.max(scrollProgress / 0.34, 0), 1);

  // Phase 2: Glass split progress (starts after table of contents is revealed, from 0.36 -> 0.74)
  const glassPhaseProgress = Math.min(Math.max((scrollProgress - 0.36) / 0.38, 0), 1);
  const maxSplitDistance = 165; // px travel on each side to frame the arms (+20% person scale)
  const currentSplit = glassPhaseProgress * maxSplitDistance;

  // Phase 3: Black half-screen gradient rising from bottom as glass opens (0.46 -> 0.96)
  // Finishes rising just before Page 2 scrolls into view at 1.0
  const rawDarkRise = Math.min(Math.max((scrollProgress - 0.46) / 0.50, 0), 1);
  const easeDarkRise = 1 - Math.pow(1 - rawDarkRise, 2.2);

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

  const scrollToHome = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToMusic = () => {
    if (page2Ref.current) {
      page2Ref.current.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: window.innerHeight * 2.15, behavior: 'smooth' });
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

  const isPage2Active = scrollProgress >= 0.92 && !isPage3Active && !isPage4Active && !isPage5Active && !isPage6Active;
  const isDarkNavActive = isPage2Active || isPage3Active || isPage4Active || isPage5Active || isPage6Active;
  const isEn = lang === 'en';

  return (
    <div className="relative w-full bg-black text-[#121212] selection:bg-neutral-900 selection:text-white">
      
      {/* ================= SLIM FROSTED GLASS TOP NAVBAR ================= */}
      <nav
        className={`fixed top-0 inset-x-0 z-50 h-12 px-2.5 sm:px-8 flex items-center justify-between gap-1.5 backdrop-blur-md border-b transition-colors duration-500 ${
          isDarkNavActive
            ? 'bg-black/35 border-white/10 text-white'
            : 'bg-white/15 border-white/25 text-neutral-900'
        }`}
      >
        {/* Brand */}
        <button
          onClick={scrollToHome}
          className="hidden sm:block font-editorial text-xs sm:text-sm font-bold tracking-[0.26em] lowercase cursor-pointer select-none hover:opacity-75 transition-opacity"
        >
          wilddragonz
        </button>

        {/* Page Switcher Pills */}
        <div
          className={`flex items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-full border transition-colors ${
            isDarkNavActive
              ? 'bg-white/10 border-white/15'
              : 'bg-black/[0.06] border-black/10'
          }`}
        >
          <button
            onClick={scrollToHome}
            className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
              !isDarkNavActive
                ? 'bg-neutral-900 text-white shadow-sm'
                : 'text-white/70 hover:text-white'
            }`}
          >
            {isEn ? 'Home' : 'Trang chủ'}
          </button>
          <button
            onClick={scrollToMusic}
            className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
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
            className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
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
            className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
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
            className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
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
            className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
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

        {/* Right Controls: Language Switcher (EN / VI) + Audio Toggle */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center p-0.5 rounded-full border transition-colors ${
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
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase transition-all cursor-pointer ${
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
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase transition-all cursor-pointer ${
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
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isDarkNavActive
                ? 'bg-white/10 hover:bg-white/20 text-white'
                : 'bg-white/40 hover:bg-white/70 text-neutral-800 hover:text-black'
            }`}
            title={isAudioPlaying ? 'Mute' : 'Audio Ambience'}
          >
            {isAudioPlaying ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </nav>

      {/* ================= PAGE 1: HERO SCROLL WRAPPER ================= */}
      <div ref={heroWrapperRef} className="relative h-[310vh] w-full bg-[#8f96a2]">
        {/* STICKY FULLSCREEN VIEWPORT CONTAINER */}
        <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between studio-background select-none">
        
        {/* ================= AUTHENTIC STUDIO CYCLORAMA LIGHTING & DEPTH ================= */}
        {/* 1. Seamless Studio Cyclorama Floor Sweep */}
        <div className="absolute inset-0 studio-cyclorama-sweep pointer-events-none" />

        {/* 2. Studio Vignette */}
        <div className="absolute inset-0 studio-vignette pointer-events-none" />

        {/* 3. Luminous Key Light behind the DJ & Glass */}
        <div className="absolute top-[35%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[580px] md:w-[750px] h-[460px] md:h-[580px] bg-gradient-to-b from-white via-white/60 to-transparent rounded-full blur-[90px] pointer-events-none opacity-95" />

        {/* 4. Subtle Studio Softbox stand on left edge */}
        <div className="absolute top-1/4 -left-10 md:left-2 w-32 h-80 pointer-events-none opacity-25 hidden md:block">
          <div className="w-20 h-48 bg-neutral-900/90 clip-softbox rounded-sm shadow-2xl" />
          <div className="w-1.5 h-64 bg-neutral-700 ml-9" />
          <div className="w-28 h-1.5 bg-neutral-600 ml-[-14px] rotate-[25deg]" />
        </div>

        {/* 5. Deep Studio Ground Contact Shadows */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[620px] h-14 bg-neutral-950/30 blur-2xl rounded-full pointer-events-none" />
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 w-[420px] h-6 bg-neutral-950/40 blur-md rounded-full pointer-events-none" />

        {/* 6. Rising Half-Screen Black Depth Gradient (Runs up from bottom as glass opens) */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[62vh] z-[5] pointer-events-none will-change-transform"
          style={{
            transform: `translateY(${(1 - easeDarkRise) * 100}%)`,
            opacity: Math.min(easeDarkRise * 1.4, 1),
            background:
              'linear-gradient(to top, #000000 0%, rgba(0, 0, 0, 0.96) 28%, rgba(8, 10, 14, 0.72) 56%, rgba(20, 24, 30, 0.28) 80%, transparent 100%)',
          }}
        />


        {/* Spacer for fixed navbar */}
        <div className="h-16 sm:h-20 pointer-events-none" />


        {/* ================= 1. THE DJ CENTERED ON STAGE (Behind the Glass) ================= */}
        <div className="absolute inset-0 z-10 flex items-end justify-center pointer-events-none pb-3 md:pb-5">
          <div 
            className="relative w-[420px] sm:w-[520px] md:w-[620px] h-[80vh] sm:h-[84vh] md:h-[88vh] max-h-[890px] flex items-end justify-center will-change-transform"
            style={{
              transform: `scale(${personScale})`,
              transformOrigin: 'bottom center',
            }}
          >
            {/* Back rim-light highlighting the DJ's contours */}
            <div className="absolute inset-0 bg-radial from-white/80 via-transparent to-transparent blur-xl pointer-events-none" />

            {/* DJ WD Cutout Image */}
            <img 
              src="/hero-dj.png" 
              alt="DJ WD"
              className="w-full h-full object-contain object-bottom select-none filter contrast-[1.06] brightness-[1.01] drop-shadow-[0_25px_45px_rgba(0,0,0,0.25)]"
            />

            {/* Foot contact shadow */}
            <div className="absolute -bottom-1 w-96 md:w-[460px] h-8 bg-neutral-950/45 blur-md rounded-full -z-10" />
          </div>
        </div>


        {/* ================= 2. PERSISTENT MONOLITHIC FROSTED GLASS SHEET ================= */}
        {/* Full-screen frosted glass that never unmounts, never fades opacity (ZERO flicker, ZERO blur loss) */}
        {/* Uses clip-path to open center window when sliding: 100% seamless when closed */}
        <div 
          className="absolute inset-0 z-20 pointer-events-none studio-frosted-glass-borderless"
          style={
            currentSplit > 0.5
              ? {
                  clipPath: `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, calc(50% - ${currentSplit}px) 0%, calc(50% + ${currentSplit}px) 0%, calc(50% + ${currentSplit}px) 100%, calc(50% - ${currentSplit}px) 100%, calc(50% - ${currentSplit}px) 0%)`,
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
        <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden">
          
          {/* --- LEFT TYPOGRAPHY COLUMN (Căn lề trong mép kính tách ra) --- */}
          <div 
            className="absolute top-0 bottom-0 left-0 w-1/2 will-change-transform"
            style={{
              transform: `translateX(-${currentSplit}px)`,
            }}
          >
            <div className="w-full h-full relative flex flex-col justify-between pt-24 sm:pt-28 md:pt-32 pb-20 sm:pb-28 md:pb-36">
              <div className="w-full max-w-[280px] sm:max-w-[340px] ml-auto h-full flex flex-col justify-between pr-3 sm:pr-5 md:pr-8">
                
                {/* TIÊU ĐỀ CHÍNH TRÊN CAO (HẠ XUỐNG THÊM, CĂN LỀ MÉP TRONG) */}
                <div className="relative z-10 flex flex-col items-end text-right">
                  <div style={getIndexItemStyle(0.0, 0.22)} className="pb-2 border-b border-neutral-400/30 w-full text-right">
                    <span className="font-editorial text-base sm:text-xl md:text-3xl font-bold tracking-[0.14em] md:tracking-[0.18em] text-[#33373f] block whitespace-nowrap drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)]">
                      UNVEIL
                    </span>
                    <span className="text-[8.5px] sm:text-[10px] md:text-[11px] font-mono-tech tracking-[0.2em] md:tracking-[0.25em] text-[#5e636e] uppercase block mt-1">
                      VOLUME I &bull; ARCHIVE
                    </span>
                  </div>
                </div>

                {/* CÁC DÒNG CHỮ MỤC LỤC PHÍA DƯỚI (NÂNG LÊN THÊM, TĂNG SIZE, CĂN LỀ MÉP TRONG) */}
                <div className="relative z-10 flex flex-col items-end text-right space-y-3.5 sm:space-y-4 w-full">
                  <div style={getIndexItemStyle(0.18, 0.38)} className="text-right w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-[13.5px] font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      SONIC ARCHITECTURE
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.34, 0.54)} className="text-right w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-[13.5px] font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      132 BPM FREQUENCY
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.50, 0.70)} className="text-right w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-[13.5px] font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      RAW CONSCIOUSNESS
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.66, 0.86)} className="text-right w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-[13.5px] font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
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
              transform: `translateX(${currentSplit}px)`,
            }}
          >
            <div className="w-full h-full relative flex flex-col justify-between pt-24 sm:pt-28 md:pt-32 pb-20 sm:pb-28 md:pb-36">
              <div className="w-full max-w-[280px] sm:max-w-[340px] mr-auto h-full flex flex-col justify-between pl-3 sm:pl-5 md:pl-8">
                
                {/* TIÊU ĐỀ CHÍNH TRÊN CAO (HẠ XUỐNG THÊM, CĂN LỀ MÉP TRONG) */}
                <div className="relative z-10 flex flex-col items-start text-left">
                  <div style={getIndexItemStyle(0.0, 0.22)} className="pb-2 border-b border-neutral-400/30 w-full text-left">
                    <span className="font-editorial text-base sm:text-xl md:text-3xl font-bold tracking-[0.11em] md:tracking-[0.14em] text-[#33373f] block whitespace-nowrap drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)]">
                      THE ARTIST
                    </span>
                    <span className="text-[8.5px] sm:text-[10px] md:text-[11px] font-mono-tech tracking-[0.2em] md:tracking-[0.25em] text-[#5e636e] uppercase block mt-1">
                      CATALOG &bull; MASTER
                    </span>
                  </div>
                </div>

                {/* CÁC DÒNG CHỮ MỤC LỤC PHÍA DƯỚI (NÂNG LÊN THÊM, TĂNG SIZE, CĂN LỀ MÉP TRONG) */}
                <div className="relative z-10 flex flex-col items-start text-left space-y-3.5 sm:space-y-4 w-full">
                  <div style={getIndexItemStyle(0.18, 0.38)} className="text-left w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-[13.5px] font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      NOCTURNAL VISION
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.34, 0.54)} className="text-left w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-[13.5px] font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      STAGE PRECISION
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.50, 0.70)} className="text-left w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-[13.5px] font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                      SOVEREIGN PRESENCE
                    </span>
                  </div>
                  <div style={getIndexItemStyle(0.66, 0.86)} className="text-left w-full">
                    <span className="font-editorial text-[10.5px] sm:text-[12px] md:text-[13.5px] font-semibold tracking-[0.06em] sm:tracking-[0.10em] md:tracking-[0.15em] text-[#c8ced8] uppercase whitespace-nowrap block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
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
        <GlassLibraryPlayerSection lang={lang} />
      </div>

      {/* ================= PAGE 3: DJ INFO & BOOKING DOSSIER ================= */}
      <div ref={page3Ref}>
        <DjInfoSection lang={lang} />
      </div>

      {/* ================= PAGE 4: EVENTS & RESIDENCIES ================= */}
      <div ref={page4Ref}>
        <EventsResidenciesSection lang={lang} />
      </div>

      {/* ================= PAGE 5: VISUAL ARCHIVE (ON STAGE & POSTERS) ================= */}
      <div ref={page5Ref}>
        <GalleryArchiveSection lang={lang} />
      </div>

      {/* ================= PAGE 6: BOOKING & TECH RIDER ================= */}
      <div ref={page6Ref}>
        <BookingSection lang={lang} onScrollToTop={scrollToHome} />
      </div>

      {/* Clip-path for studio softbox */}
      <style>{`
        .clip-softbox {
          clip-path: polygon(0% 15%, 85% 0%, 100% 100%, 0% 85%);
        }
      `}</style>

    </div>
  );
}

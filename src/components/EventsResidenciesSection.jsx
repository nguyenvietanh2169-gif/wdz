import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MapPin,
  Flame,
  Disc3,
  Calendar,
  ArrowUp,
  Radio,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const WORK_PLACES = [
  {
    id: 'weeknd-sgn',
    name: 'Weeknd SGN',
    city: 'Saigon',
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
  },
  {
    id: 'kisho-club',
    name: 'Kisho Club',
    city: 'Saigon',
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
  },
  {
    id: 'flux-club',
    name: 'Flux Club',
    city: 'Saigon',
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
  },
  {
    id: 'the-mix-bh',
    name: 'The Mix Bien Hoa',
    city: 'Bien Hoa',
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
  },
  {
    id: 'adm-dong-nai',
    name: 'ADM Dong Nai',
    city: 'Dong Nai',
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
  },
];

const FEATURED_EVENTS = [
  {
    numeral: 'I',
    name: 'DJ Vietnam 10th Anniversary',
    tag: { en: 'Milestone Showcase', vi: 'Sự kiện Kỷ niệm' },
    highlight: '10YR',
  },
  {
    numeral: 'II',
    name: 'DNTU Students By Night',
    tag: { en: 'Campus Festival', vi: 'Đại nhạc hội Sinh viên' },
    highlight: 'LIVE',
  },
  {
    numeral: 'III',
    name: 'AE VIETNAM #3',
    tag: { en: 'Electronic Series', vi: 'Chuỗi sự kiện Âm nhạc' },
    highlight: '#03',
  },
  {
    numeral: 'IV',
    name: 'Countdown at The Imperial Vung Tau',
    tag: { en: 'NYE Headliner', vi: 'Đêm giao thừa' },
    highlight: 'NYE',
  },
  {
    numeral: 'V',
    name: 'Criminél Takeover',
    tag: { en: 'Club Takeover', vi: 'Đêm nhạc Đặc biệt' },
    highlight: 'SET',
  },
];

const VENUES_PLAYED = [
  { name: 'PocPoc Garden', region: 'SGN' },
  { name: 'Ciné Saigon', region: 'SGN' },
  { name: 'Weeknd Hanoi', region: 'HAN' },
  { name: 'The Kollab', region: 'SGN' },
  { name: '11:11 Club', region: 'SGN' },
  { name: 'Canalis Club', region: 'SGN' },
  { name: 'Alpha Nha Trang', region: 'NHA TRANG' },
  { name: 'Dom Nha Trang', region: 'NHA TRANG' },
  { name: 'Human Club', region: 'SGN' },
  { name: 'Shield Saigon', region: 'SGN' },
  { name: 'Nation Pub', region: 'SGN' },
  { name: 'The KingsMan Theatre', region: 'SGN' },
  { name: 'The Mask Club', region: 'SGN' },
  { name: 'Kosho Bien Hoa', region: 'BIÊN HÒA' },
];

const REGION_FILTERS = [
  { key: 'ALL', label: { en: 'All Venues', vi: 'Tất cả' } },
  { key: 'SGN', label: { en: 'Saigon', vi: 'Sài Gòn' } },
  { key: 'HAN', label: { en: 'Hanoi', vi: 'Hà Nội' } },
  { key: 'NHA TRANG', label: { en: 'Nha Trang', vi: 'Nha Trang' } },
  { key: 'BIÊN HÒA', label: { en: 'Bien Hoa', vi: 'Biên Hòa' } },
];

export default function EventsResidenciesSection({ lang = 'en', onScrollToTop }) {
  const isEn = lang === 'en';
  const [activeRegion, setActiveRegion] = useState('ALL');
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const residenciesRef = useRef(null);
  const featuredRef = useRef(null);
  const venuesRef = useRef(null);

  const filteredVenues =
    activeRegion === 'ALL'
      ? VENUES_PLAYED
      : VENUES_PLAYED.filter((v) => v.region === activeRegion);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (residenciesRef.current) {
        const cards = residenciesRef.current.querySelectorAll('.residency-card');
        gsap.fromTo(
          cards,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: residenciesRef.current,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (featuredRef.current) {
        const rows = featuredRef.current.querySelectorAll('.featured-row');
        gsap.fromTo(
          rows,
          { x: -32, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: featuredRef.current,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (venuesRef.current) {
        const items = venuesRef.current.querySelectorAll('.venue-tile');
        gsap.fromTo(
          items,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.035,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: venuesRef.current,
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
      className="relative z-40 min-h-screen w-full bg-black text-white overflow-hidden pt-16 sm:pt-24 pb-10 sm:pb-16 px-3.5 sm:px-8"
    >
      {/* Matching Dark Teal-Slate Studio Atmosphere + Film Grain */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 60% at 50% 25%, #122b31 0%, #0a181c 45%, #050b0d 78%, #000000 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 45% at 75% 65%, rgba(56, 178, 172, 0.14) 0%, rgba(20, 72, 82, 0.08) 55%, transparent 85%)',
          }}
        />
        <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-black via-black/70 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black via-black/80 to-transparent" />
        <div className="absolute inset-0 glass-fine-micro-grain opacity-65" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* ================= HEADER ================= */}
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-5 sm:pb-8 border-b border-white/10"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/[0.06] border border-white/10 mb-2.5 sm:mb-4">
              <Radio className="w-3 h-3 text-teal-300 animate-pulse" />
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.22em] sm:tracking-[0.26em] uppercase text-teal-200/90">
                {isEn
                  ? 'Chapter IV · Stage & Circuit'
                  : 'Chương IV · Sân khấu & Dấu ấn'}
              </span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-5xl md:text-6xl font-bold tracking-[0.08em] uppercase text-white">
              {isEn ? 'Events & Residencies' : 'Sự Kiện & Điểm Diễn'}
            </h2>
            <p className="mt-2 sm:mt-3 max-w-xl text-[11px] sm:text-sm text-white/60 leading-relaxed">
              {isEn
                ? 'Selected club residencies, nationwide nightlife circuits, and headline festival appearances across Vietnam.'
                : 'Những điểm diễn resident, hành trình qua các club hàng đầu và các sự kiện âm nhạc nổi bật trên toàn quốc.'}
            </p>
          </div>

          {/* Summary Counters */}
          <div className="flex items-center gap-4 sm:gap-7 shrink-0">
            <div className="text-left">
              <span className="font-mono-tech text-xl sm:text-3xl font-semibold text-white block leading-none">
                0{WORK_PLACES.length}
              </span>
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.2em] uppercase text-white/45 mt-1 block">
                {isEn ? 'Residencies' : 'Resident'}
              </span>
            </div>
            <div className="h-6 sm:h-8 w-px bg-white/15" />
            <div className="text-left">
              <span className="font-mono-tech text-xl sm:text-3xl font-semibold text-white block leading-none">
                {VENUES_PLAYED.length}
              </span>
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.2em] uppercase text-white/45 mt-1 block">
                {isEn ? 'Venues' : 'Điểm diễn'}
              </span>
            </div>
            <div className="h-6 sm:h-8 w-px bg-white/15" />
            <div className="text-left">
              <span className="font-mono-tech text-xl sm:text-3xl font-semibold text-teal-300 block leading-none">
                0{FEATURED_EVENTS.length}
              </span>
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.2em] uppercase text-white/45 mt-1 block">
                {isEn ? 'Featured' : 'Tiêu điểm'}
              </span>
            </div>
          </div>
        </div>

        {/* ================= 1. WORK PLACES (RESIDENCIES) ================= */}
        <div ref={residenciesRef} className="mt-6 sm:mt-12">
          <div className="flex items-center justify-between mb-3 sm:mb-5">
            <div className="flex items-center gap-2">
              <Disc3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-300" />
              <h3 className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] uppercase text-white/80">
                {isEn ? 'Work Places · Residencies' : 'Nơi Làm Việc · Resident'}
              </h3>
            </div>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-white/40 hidden sm:inline">
              {isEn ? 'Core Club Roster' : 'Danh sách chính thức'}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-3.5">
            {WORK_PLACES.map((place, idx) => (
              <div
                key={place.id}
                className={`residency-card group relative rounded-xl sm:rounded-2xl p-3 sm:p-5 bg-white/[0.04] border border-white/10 backdrop-blur-md hover:bg-white/[0.08] hover:border-teal-300/35 transition-all duration-300 flex flex-col justify-between min-h-0 sm:min-h-[132px] ${
                  idx === WORK_PLACES.length - 1 ? 'col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.18em] text-white/35 group-hover:text-teal-300/80 transition-colors">
                    0{idx + 1}
                  </span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2 rounded-full bg-teal-400/10 border border-teal-300/20 text-[8px] sm:text-[9px] font-mono-tech tracking-[0.12em] sm:tracking-[0.15em] uppercase text-teal-200">
                    <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-teal-300" />
                    {isEn ? 'Resident' : 'Resident'}
                  </span>
                </div>

                <div className="mt-2 sm:mt-5">
                  <h4 className="font-editorial text-sm sm:text-lg font-semibold tracking-wide text-white group-hover:text-teal-100 transition-colors leading-snug">
                    {place.name}
                  </h4>
                  <div className="mt-1 sm:mt-1.5 flex items-center gap-1 text-[10px] sm:text-[11px] font-mono-tech text-white/50">
                    <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-teal-300/70 shrink-0" />
                    <span className="truncate">{place.city}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================= 2. FEATURED EVENTS & VENUES PLAYED (2-COLUMN EDITORIAL GRID) ================= */}
        <div className="mt-7 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
          {/* LEFT: FEATURED EVENTS (5 cols) */}
          <div ref={featuredRef} className="lg:col-span-5">
            <div className="flex items-center gap-2 mb-3 sm:mb-5">
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-300" />
              <h3 className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] uppercase text-white/80">
                {isEn ? 'Featured Events' : 'Sự Kiện Tiêu Biểu'}
              </h3>
            </div>

            <div className="rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md divide-y divide-white/10 overflow-hidden">
              {FEATURED_EVENTS.map((ev) => (
                <div
                  key={ev.name}
                  className="featured-row group px-3.5 py-2.5 sm:px-5 sm:py-4 hover:bg-white/[0.05] transition-colors flex items-center justify-between gap-2.5 sm:gap-4"
                >
                  <div className="flex items-center sm:items-start gap-2.5 sm:gap-4 min-w-0">
                    <span className="font-editorial text-xs sm:text-sm text-teal-300/80 w-4 sm:w-5 shrink-0">
                      {ev.numeral}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13px] sm:text-[15px] font-semibold text-white group-hover:text-teal-100 transition-colors truncate">
                        {ev.name}
                      </h4>
                      <span className="mt-0.5 sm:mt-1 inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-mono-tech tracking-wider uppercase text-white/45">
                        <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white/35" />
                        {isEn ? ev.tag.en : ev.tag.vi}
                      </span>
                    </div>
                  </div>

                  <span className="shrink-0 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-white/[0.06] border border-white/10 font-mono-tech text-[9px] sm:text-[10px] tracking-[0.16em] text-teal-200/90 group-hover:border-teal-300/35 transition-colors">
                    {ev.highlight}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: VENUES PLAYED (7 cols) */}
          <div ref={venuesRef} className="lg:col-span-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-3 sm:mb-5">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-300" />
                <h3 className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] uppercase text-white/80">
                  {isEn ? 'Venues Played' : 'Các Sân Khấu Đã Diễn'}
                </h3>
              </div>

              {/* Region Filter Pills */}
              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                {REGION_FILTERS.map((rf) => {
                  const isActive = activeRegion === rf.key;
                  return (
                    <button
                      key={rf.key}
                      type="button"
                      onClick={() => setActiveRegion(rf.key)}
                      className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-mono-tech tracking-wider uppercase transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-teal-300/20 border-teal-300/50 text-teal-100'
                          : 'bg-white/[0.04] border-white/10 text-white/55 hover:text-white hover:border-white/25'
                      }`}
                    >
                      {isEn ? rf.label.en : rf.label.vi}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5">
              {filteredVenues.map((venue, idx) => (
                <div
                  key={venue.name}
                  className="venue-tile group px-2.5 py-2 sm:px-4 sm:py-3.5 rounded-lg sm:rounded-xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.07] hover:border-white/25 transition-all duration-200 flex items-center justify-between gap-1.5 sm:gap-3"
                >
                  <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
                    <span className="hidden sm:inline font-mono-tech text-[10px] text-white/30 w-5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-white/90 group-hover:text-white truncate">
                      {venue.name}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono-tech text-[8px] sm:text-[9px] tracking-[0.12em] sm:tracking-[0.18em] uppercase px-1.5 py-0.5 sm:px-2 rounded bg-white/[0.05] text-white/50 group-hover:text-teal-200 transition-colors">
                    {venue.region}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ================= FOOTER SIGN-OFF ================= */}
        <div className="mt-8 sm:mt-16 pt-5 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-sm font-bold tracking-[0.26em] lowercase text-white/80">
              wilddragonz
            </span>
            <span className="text-white/25">&bull;</span>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] text-white/45">
              WDz ·{' '}
              <span className="uppercase">
                {isEn ? 'Booking & Press Archive' : 'Hồ sơ Biểu diễn'}
              </span>
            </span>
          </div>

          {onScrollToTop && (
            <button
              type="button"
              onClick={onScrollToTop}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.06] border border-white/15 text-[11px] font-mono-tech tracking-[0.18em] uppercase text-white/75 hover:text-white hover:bg-white/[0.12] transition-all cursor-pointer"
            >
              <span>{isEn ? 'Back to Top' : 'Lên đầu trang'}</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

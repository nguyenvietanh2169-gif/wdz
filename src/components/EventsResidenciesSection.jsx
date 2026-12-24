import React, { useState, useEffect, useRef, useMemo } from 'react';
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
    recordKey: 'SGN',
    coords: '10.776° N · 106.700° E',
    vibe: { en: 'Open-Format / Hip-Hop & Bass', vi: 'Open-Format / Hip-Hop & Bass' },
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
    schedule: { en: 'Fri & Sat · Peak Hours', vi: 'Thứ 6 & 7 · Khung giờ vàng' },
  },
  {
    id: 'kisho-club',
    name: 'Kisho Club',
    city: 'Saigon',
    recordKey: 'SGN',
    coords: '10.771° N · 106.698° E',
    vibe: { en: 'High-Energy Club & Vinahouse', vi: 'High-Energy Club & Vinahouse' },
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
    schedule: { en: 'Weekly Residency', vi: 'Diễn định kỳ hàng tuần' },
  },
  {
    id: 'flux-club',
    name: 'Flux Club',
    city: 'Saigon',
    recordKey: 'SGN',
    coords: '10.774° N · 106.703° E',
    vibe: { en: 'Electronic / Afro & Tech House', vi: 'Electronic / Afro & Tech House' },
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
    schedule: { en: 'Late Night Sessions', vi: 'Set nhạc đêm muộn' },
  },
  {
    id: 'the-mix-bh',
    name: 'The Mix Bien Hoa',
    city: 'Bien Hoa',
    recordKey: 'BIÊN HÒA',
    coords: '10.957° N · 106.842° E',
    vibe: { en: 'Mainstage Crossover', vi: 'Mainstage Crossover' },
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
    schedule: { en: 'Weekend Headliner', vi: 'Headliner cuối tuần' },
  },
  {
    id: 'adm-dong-nai',
    name: 'ADM Dong Nai',
    city: 'Dong Nai',
    recordKey: 'BIÊN HÒA',
    coords: '10.945° N · 106.824° E',
    vibe: { en: 'Festival Bass & Club Anthems', vi: 'Festival Bass & Club Anthems' },
    role: { en: 'Resident DJ', vi: 'DJ Resident' },
    schedule: { en: 'Special Circuit Nights', vi: 'Đêm nhạc đặc biệt' },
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
  { name: 'The Kollab', region: 'HAN' },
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
  { name: 'New Golden Pine', region: 'ĐÀ NẴNG' },
  { name: 'OQ Club', region: 'ĐÀ NẴNG' },
];

const REGION_FILTERS = [
  { key: 'ALL', label: { en: 'All Venues', vi: 'Tất cả' } },
  { key: 'SGN', label: { en: 'Saigon', vi: 'Sài Gòn' } },
  { key: 'HAN', label: { en: 'Hanoi', vi: 'Hà Nội' } },
  { key: 'ĐÀ NẴNG', label: { en: 'Da Nang', vi: 'Đà Nẵng' } },
  { key: 'NHA TRANG', label: { en: 'Nha Trang', vi: 'Nha Trang' } },
  { key: 'BIÊN HÒA', label: { en: 'Bien Hoa', vi: 'Biên Hòa' } },
];

const CLOUDINARY_CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'sm0rinld';

function getLivePhotoUrl(filename, width = 700) {
  if (CLOUDINARY_CLOUD) {
    return `https://res.cloudinary.com/${CLOUDINARY_CLOUD}/image/upload/f_auto,q_auto,w_${width}/wdz/live/${filename}`;
  }
  return '/hero-dj.webp';
}

// Vinyl LP Pressing Records per City
const CITY_RECORDS = [
  {
    key: 'SGN',
    labelText: 'SAIGON',
    catalog: 'WDZ-01',
    city: { en: 'Saigon', vi: 'Sài Gòn' },
    edition: { en: 'Home Base LP', vi: 'Đĩa Gốc · Sài Gòn' },
    coords: '10.776° N · 106.700° E',
    rpm: '33⅓ RPM',
    accent: '#C8A97E',
    photo: getLivePhotoUrl('live-07.jpg'),
    labelBg: 'radial-gradient(circle at 35% 35%, rgba(200,169,126,0.92) 0%, rgba(120,96,65,0.95) 55%, rgba(28,22,15,0.98) 100%)',
    filterKey: 'SGN',
    note: {
      en: '3 Club Residencies · 9 Premier Nightlife Stages',
      vi: '3 Điểm Resident · 9 Sân Khấu Nightlife Hàng Đầu',
    },
  },
  {
    key: 'BIÊN HÒA',
    labelText: 'BIEN HOA',
    catalog: 'WDZ-02',
    city: { en: 'Bien Hoa · Dong Nai', vi: 'Biên Hòa · Đồng Nai' },
    edition: { en: 'Mainstage EP', vi: 'EP Sân Khấu Lớn' },
    coords: '10.957° N · 106.842° E',
    rpm: '45 RPM',
    accent: '#D4B483',
    photo: getLivePhotoUrl('live-15.jpg'),
    labelBg: 'radial-gradient(circle at 35% 35%, rgba(168,142,108,0.92) 0%, rgba(88,72,52,0.95) 55%, rgba(22,18,14,0.98) 100%)',
    filterKey: 'BIÊN HÒA',
    note: {
      en: '2 Residencies + Campus & Club Headliner Sets',
      vi: '2 Điểm Resident & Đại Nhạc Hội Sinh Viên',
    },
  },
  {
    key: 'HAN',
    labelText: 'HANOI',
    catalog: 'WDZ-03',
    city: { en: 'Hanoi', vi: 'Hà Nội' },
    edition: { en: 'Northern Circuit', vi: 'Phiên Bản Hà Nội' },
    coords: '21.028° N · 105.854° E',
    rpm: '33⅓ RPM',
    accent: '#E5D3B3',
    photo: getLivePhotoUrl('live-13.jpg'),
    labelBg: 'radial-gradient(circle at 35% 35%, rgba(196,192,185,0.9) 0%, rgba(92,89,84,0.95) 55%, rgba(24,23,22,0.98) 100%)',
    filterKey: 'HAN',
    note: {
      en: 'Northern Capital Guest Appearances',
      vi: 'Chuỗi Đêm Nhạc Khách Mời Thủ Đô',
    },
  },
  {
    key: 'ĐÀ NẴNG',
    labelText: 'DA NANG',
    catalog: 'WDZ-04',
    city: { en: 'Da Nang', vi: 'Đà Nẵng' },
    edition: { en: 'Central Coast LP', vi: 'Đĩa Duyên Hải' },
    coords: '16.054° N · 108.202° E',
    rpm: '33⅓ RPM',
    accent: '#BFA074',
    photo: getLivePhotoUrl('live-14.jpg'),
    labelBg: 'radial-gradient(circle at 35% 35%, rgba(180,145,105,0.92) 0%, rgba(96,74,50,0.95) 55%, rgba(24,19,14,0.98) 100%)',
    filterKey: 'ĐÀ NẴNG',
    note: {
      en: 'Iconic Central Vietnam Club Takeovers',
      vi: 'Những Đêm Nhạc Bùng Nổ Tại Miền Trung',
    },
  },
  {
    key: 'NHA TRANG',
    labelText: 'NHA TRANG',
    catalog: 'WDZ-05',
    city: { en: 'Nha Trang', vi: 'Nha Trang' },
    edition: { en: 'Coastal Sessions', vi: 'Đĩa Nhạc Biển Đêm' },
    coords: '12.238° N · 109.196° E',
    rpm: '45 RPM',
    accent: '#D8C3A5',
    photo: getLivePhotoUrl('live-10.jpg'),
    labelBg: 'radial-gradient(circle at 35% 35%, rgba(175,160,140,0.92) 0%, rgba(82,74,64,0.95) 55%, rgba(20,18,16,0.98) 100%)',
    filterKey: 'NHA TRANG',
    note: {
      en: 'High-Energy Beachfront & Club Nights',
      vi: 'Chuỗi Club & Tiệc Đêm Thành Phố Biển',
    },
  },
  {
    key: 'VŨNG TÀU',
    labelText: 'VUNG TAU',
    catalog: 'WDZ-06',
    city: { en: 'Vung Tau', vi: 'Vũng Tàu' },
    edition: { en: 'NYE Special 12"', vi: 'Đĩa Đêm Giao Thừa' },
    coords: '10.346° N · 107.084° E',
    rpm: '45 RPM',
    accent: '#E6C280',
    photo: getLivePhotoUrl('live-27.jpg'),
    labelBg: 'radial-gradient(circle at 35% 35%, rgba(212,175,55,0.9) 0%, rgba(128,96,32,0.95) 55%, rgba(32,24,10,0.98) 100%)',
    filterKey: 'ALL',
    note: {
      en: 'The Imperial Countdown Headliner',
      vi: 'Headliner Đêm Giao Thừa The Imperial',
    },
  },
];

const BRAND_MARQUEE = ['WILDDRAGONZ', 'WILDDRAGONZ', 'WILDDRAGONZ', 'WILDDRAGONZ'];

const SCRAMBLE_CHARS = '0123456789';

function scrambleText(el, finalText, duration = 0.5) {
  if (!el) return;
  const obj = { progress: 0 };
  gsap.killTweensOf(obj);
  gsap.to(obj, {
    progress: 1,
    duration,
    ease: 'power2.out',
    onUpdate: () => {
      const revealCount = Math.floor(obj.progress * finalText.length);
      let out = '';
      for (let i = 0; i < finalText.length; i += 1) {
        if (finalText[i] === ' ') {
          out += ' ';
        } else if (i < revealCount) {
          out += finalText[i];
        } else {
          out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      el.textContent = out;
    },
    onComplete: () => {
      el.textContent = finalText;
    },
  });
}

export default function EventsResidenciesSection({ lang = 'en', onScrollToTop }) {
  const isEn = lang === 'en';
  const [activeRegion, setActiveRegion] = useState('ALL');
  const [activeResidencyId, setActiveResidencyId] = useState(WORK_PLACES[0].id);
  const [activeRecordKey, setActiveRecordKey] = useState('SGN');

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const turntableSectionRef = useRef(null);
  const stageVideoRef = useRef(null);
  const tracklistRef = useRef(null);
  const residenciesRef = useRef(null);
  const spotlightRef = useRef(null);
  const vinylDiscRef = useRef(null);
  const featuredRef = useRef(null);
  const timelineBeamRef = useRef(null);
  const venuesGridRef = useRef(null);
  const marqueeTopRef = useRef(null);
  const counterResRef = useRef(null);
  const counterVenRef = useRef(null);
  const counterEvtRef = useRef(null);

  const activeResidency =
    WORK_PLACES.find((w) => w.id === activeResidencyId) || WORK_PLACES[0];

  const activeRecord =
    CITY_RECORDS.find((r) => r.key === activeRecordKey) || CITY_RECORDS[0];

  const filteredVenues = useMemo(
    () =>
      activeRegion === 'ALL'
        ? VENUES_PLAYED
        : VENUES_PLAYED.filter((v) => v.region === activeRegion),
    [activeRegion]
  );

  const recordTracks = useMemo(() => {
    if (activeRecordKey === 'VŨNG TÀU') {
      return [
        { code: 'A1', name: 'Countdown at The Imperial Vung Tau', type: 'NYE Headliner' },
      ];
    }
    const resTracks = WORK_PLACES.filter((w) => w.recordKey === activeRecordKey).map(
      (w, i) => ({
        code: `A${i + 1}`,
        name: w.name,
        type: isEn ? 'Resident Stage' : 'Sân khấu Resident',
        isResident: true,
      })
    );
    const guestTracks = VENUES_PLAYED.filter((v) => v.region === activeRecordKey).map(
      (v, i) => ({
        code: `B${i + 1}`,
        name: v.name,
        type: isEn ? 'Guest / Circuit Set' : 'Sân khấu Đã Diễn',
        isResident: false,
      })
    );
    return [...resTracks, ...guestTracks];
  }, [activeRecordKey, isEn]);

  // Main ScrollTrigger & ambient GSAP animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Header reveal
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 2. Animated numeric counters
      const animateCounter = (el, target, pad = false) => {
        if (!el) return;
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 82%',
            once: true,
          },
          onUpdate: () => {
            const rounded = Math.round(obj.val);
            el.textContent = pad ? String(rounded).padStart(2, '0') : String(rounded);
          },
        });
      };

      animateCounter(counterResRef.current, WORK_PLACES.length, true);
      animateCounter(counterVenRef.current, VENUES_PLAYED.length, false);
      animateCounter(counterEvtRef.current, FEATURED_EVENTS.length, true);

      // 3. Equalizer & Dossier Spectrum bars loop
      gsap.to('.eq-bar', {
        scaleY: () => gsap.utils.random(0.25, 1),
        duration: 0.32,
        repeat: -1,
        yoyo: true,
        stagger: { each: 0.08, from: 'random' },
        ease: 'sine.inOut',
      });

      gsap.to('.dossier-wave-bar', {
        scaleY: () => gsap.utils.random(0.2, 1),
        duration: 0.38,
        repeat: -1,
        yoyo: true,
        stagger: { each: 0.06, from: 'center' },
        ease: 'sine.inOut',
      });

      // 4. Stage Reel Section entrance
      if (turntableSectionRef.current) {
        gsap.fromTo(
          turntableSectionRef.current,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: turntableSectionRef.current,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 5. Spinning Mini Disc in Dossier
      if (vinylDiscRef.current) {
        gsap.to(vinylDiscRef.current, {
          rotation: 360,
          duration: 6,
          repeat: -1,
          ease: 'none',
        });
      }

      // 6. Residency cards stagger + 3D reveal
      if (residenciesRef.current) {
        const cards = residenciesRef.current.querySelectorAll('.residency-card');
        gsap.fromTo(
          cards,
          { y: 38, opacity: 0, rotateX: 12 },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: residenciesRef.current,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 7. Featured events rows + Scroll-scrubbed vertical signal beam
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
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (timelineBeamRef.current && featuredRef.current) {
        gsap.fromTo(
          timelineBeamRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: featuredRef.current,
              start: 'top 75%',
              end: 'bottom 65%',
              scrub: 0.6,
            },
          }
        );
      }

      // 8. Slow Bold Brand Marquee + Subtle Scroll Velocity Boost
      let topAnim = null;

      if (marqueeTopRef.current) {
        topAnim = gsap.to(marqueeTopRef.current, {
          xPercent: -50,
          duration: 46,
          repeat: -1,
          ease: 'none',
        });
      }

      let velocityTween = null;
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = Math.min(Math.abs(self.getVelocity()) / 600, 2.2);
          const targetScale = 1 + v;
          if (topAnim) {
            gsap.to(topAnim, { timeScale: targetScale, duration: 0.3, overwrite: 'auto' });
          }
          if (velocityTween) velocityTween.kill();
          velocityTween = gsap.delayedCall(0.25, () => {
            if (topAnim) gsap.to(topAnim, { timeScale: 1, duration: 0.9, ease: 'power2.out' });
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Autoplay stage video when scrolled into view, pause when out of view
  useEffect(() => {
    const videoEl = stageVideoRef.current;
    if (!videoEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const playPromise = videoEl.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise.catch(() => {});
          }
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(videoEl);
    return () => observer.disconnect();
  }, []);

  // Animate Tracklist Fade when switching City Record
  useEffect(() => {
    if (tracklistRef.current) {
      const items = tracklistRef.current.querySelectorAll('.track-item');
      gsap.fromTo(
        items,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.32,
          stagger: 0.03,
          ease: 'power2.out',
        }
      );
    }
  }, [activeRecordKey]);

  // Animate spotlight dossier when active residency changes (no vertical shift)
  useEffect(() => {
    if (spotlightRef.current) {
      gsap.fromTo(
        spotlightRef.current,
        { opacity: 0.65 },
        { opacity: 1, duration: 0.3, ease: 'power2.out' }
      );
    }
  }, [activeResidencyId]);

  // Animate venue tiles whenever region filter changes
  useEffect(() => {
    if (!venuesGridRef.current) return;
    const items = venuesGridRef.current.querySelectorAll('.venue-tile');
    gsap.fromTo(
      items,
      { y: 18, rotateX: -14, scale: 0.94, opacity: 0 },
      {
        y: 0,
        rotateX: 0,
        scale: 1,
        opacity: 1,
        duration: 0.45,
        stagger: 0.032,
        ease: 'power3.out',
        transformPerspective: 600,
        clearProps: 'transform',
      }
    );
  }, [activeRegion]);

  const handleSelectResidency = (place) => {
    setActiveResidencyId(place.id);
    setActiveRecordKey(place.recordKey);
    if (!isSpinning) setIsSpinning(true);
  };

  const handleSelectRecord = (rec) => {
    setActiveRecordKey(rec.key);
    setActiveRegion(rec.filterKey);
    if (!isSpinning) setIsSpinning(true);
  };

  const handleSelectRegion = (key) => {
    setActiveRegion(key);
    if (key !== 'ALL') {
      setActiveRecordKey(key);
      if (!isSpinning) setIsSpinning(true);
    }
  };

  // 3D Tilt & Spotlight pointer handler for Residency Cards
  const handleCardMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((y - rect.height / 2) / rect.height) * -10;
    const ry = ((x - rect.width / 2) / rect.width) * 10;

    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);

    gsap.to(card, {
      rotateX: rx,
      rotateY: ry,
      transformPerspective: 700,
      duration: 0.28,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleCardMouseLeave = (e) => {
    gsap.to(e.currentTarget, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.55,
      ease: 'elastic.out(1, 0.5)',
      overwrite: 'auto',
    });
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-40 min-h-[calc(var(--app-vh,1lvh)*100)] w-full bg-[#0e0c0a]/58 border-t border-white/15 shadow-[0_-24px_80px_rgba(0,0,0,0.65)] text-white overflow-hidden pt-16 sm:pt-24 pb-10 sm:pb-16 px-3.5 sm:px-8"
    >
      {/* Translucent Frosted Obsidian & Champagne Studio Atmosphere + Film Grain */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 60% at 50% 25%, rgba(28, 24, 19, 0.16) 0%, rgba(14, 12, 10, 0.28) 48%, rgba(5, 5, 5, 0.52) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 45% at 75% 65%, rgba(200, 169, 126, 0.08) 0%, rgba(120, 96, 65, 0.03) 55%, transparent 85%)',
          }}
        />
        <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
        <div className="absolute inset-0 glass-fine-micro-grain opacity-50" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* ================= HEADER ================= */}
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-5 sm:pb-8 border-b border-white/10"
        >
          <div>
            <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 mb-2.5 sm:mb-4">
              <Radio className="w-3 h-3 text-[#C8A97E] animate-pulse" />
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.22em] sm:tracking-[0.26em] uppercase text-[#E5D3B3]/90">
                {isEn ? 'Chapter IV · Stage & Circuit' : 'Chương IV · Sân khấu & Dấu ấn'}
              </span>
              {/* Live Equalizer */}
              <span className="inline-flex items-end gap-[2px] h-3 ml-1" aria-hidden="true">
                <span className="eq-bar w-[2px] h-full bg-[#C8A97E] origin-bottom rounded-full" />
                <span className="eq-bar w-[2px] h-full bg-[#C8A97E] origin-bottom rounded-full" />
                <span className="eq-bar w-[2px] h-full bg-[#C8A97E] origin-bottom rounded-full" />
                <span className="eq-bar w-[2px] h-full bg-[#C8A97E] origin-bottom rounded-full" />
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
              <span
                ref={counterResRef}
                className="font-mono-tech text-xl sm:text-3xl font-semibold text-white block leading-none"
              >
                0{WORK_PLACES.length}
              </span>
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.2em] uppercase text-white/45 mt-1 block">
                {isEn ? 'Residencies' : 'Resident'}
              </span>
            </div>
            <div className="h-6 sm:h-8 w-px bg-white/15" />
            <div className="text-left">
              <span
                ref={counterVenRef}
                className="font-mono-tech text-xl sm:text-3xl font-semibold text-white block leading-none"
              >
                {VENUES_PLAYED.length}
              </span>
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.2em] uppercase text-white/45 mt-1 block">
                {isEn ? 'Venues' : 'Điểm diễn'}
              </span>
            </div>
            <div className="h-6 sm:h-8 w-px bg-white/15" />
            <div className="text-left">
              <span
                ref={counterEvtRef}
                className="font-mono-tech text-xl sm:text-3xl font-semibold text-[#C8A97E] block leading-none"
              >
                0{FEATURED_EVENTS.length}
              </span>
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.2em] uppercase text-white/45 mt-1 block">
                {isEn ? 'Featured' : 'Tiêu điểm'}
              </span>
            </div>
          </div>
        </div>

        {/* ================= 0. STAGE HIGHLIGHT VIDEO & CIRCUIT TRACKLIST ================= */}
        <div
          ref={turntableSectionRef}
          className="mt-6 sm:mt-10 rounded-2xl bg-white/[0.025] border border-white/10 backdrop-blur-md p-4 sm:p-6 overflow-hidden relative"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
            {/* LEFT: VERTICAL 9:16 AMBIENT LOOPING STAGE VIDEO */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-full max-w-[260px] sm:max-w-[285px] aspect-[9/16] rounded-2xl bg-black border border-[#C8A97E]/30 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden select-none pointer-events-none">
                <video
                  ref={stageVideoRef}
                  src="/stage-highlight.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* RIGHT: VINYL CRATE SPINES + TRACKLIST LINER NOTES */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              {/* Record Crate Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CITY_RECORDS.map((rec) => {
                  const isActive = rec.key === activeRecordKey;
                  return (
                    <button
                      key={rec.key}
                      type="button"
                      onClick={() => handleSelectRecord(rec)}
                      className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isActive
                          ? 'bg-[#C8A97E]/15 border-[#C8A97E]/55 text-white shadow-[0_0_20px_rgba(200,169,126,0.1)]'
                          : 'bg-white/[0.03] border-white/10 text-white/65 hover:text-white hover:border-white/25'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-mono-tech text-[8px] tracking-[0.2em] uppercase text-[#C8A97E]/80 block">
                          {rec.catalog}
                        </span>
                        <span className="font-editorial text-xs sm:text-sm font-semibold truncate block">
                          {isEn ? rec.city.en : rec.city.vi}
                        </span>
                      </div>
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 border border-black/40 ${
                          isActive ? 'animate-pulse' : 'opacity-60'
                        }`}
                        style={{ backgroundColor: rec.accent }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Album Liner Notes & Tracklist */}
              <div className="rounded-xl bg-black/45 border border-[#C8A97E]/25 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={activeRecord.photo}
                      alt={isEn ? activeRecord.city.en : activeRecord.city.vi}
                      onError={(e) => {
                        e.currentTarget.src = '/hero-dj.webp';
                      }}
                      className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg object-cover border border-[#C8A97E]/35 shrink-0 shadow-md"
                    />
                    <div className="min-w-0">
                      <span className="font-mono-tech text-[9px] tracking-[0.22em] uppercase text-[#C8A97E]/85 block">
                        {activeRecord.catalog} · {isEn ? activeRecord.edition.en : activeRecord.edition.vi}
                      </span>
                      <h4 className="font-editorial text-xl sm:text-2xl font-bold text-white mt-0.5 truncate">
                        {isEn ? activeRecord.city.en : activeRecord.city.vi}
                      </h4>
                    </div>
                  </div>
                </div>

                {/* Tracklist Rows (fixed height to prevent layout jump) */}
                <div ref={tracklistRef} className="mt-3.5 space-y-1.5 h-[196px] overflow-y-auto no-scrollbar pr-1">
                  {recordTracks.map((track) => (
                    <div
                      key={`${track.code}-${track.name}`}
                      className="track-item flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.07] hover:border-[#C8A97E]/35 hover:bg-[#C8A97E]/[0.06] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono-tech text-[10px] tracking-widest px-1.5 py-0.5 rounded ${
                            track.isResident
                              ? 'bg-[#C8A97E]/20 text-[#E5D3B3] border border-[#C8A97E]/35'
                              : 'bg-white/[0.06] text-white/60'
                          }`}
                        >
                          {track.code}
                        </span>
                        <span className="text-xs sm:text-sm font-medium text-white truncate">
                          {track.name}
                        </span>
                      </div>
                      <span className="font-mono-tech text-[9px] tracking-[0.14em] uppercase text-white/45 shrink-0">
                        {track.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= 1. WORK PLACES (INTERACTIVE 3D SPOTLIGHT DECK) ================= */}
        <div ref={residenciesRef} className="mt-7 sm:mt-11">
          <div className="flex items-center justify-between mb-3 sm:mb-5">
            <div className="flex items-center gap-2">
              <Disc3
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C8A97E] animate-spin"
                style={{ animationDuration: '8s' }}
              />
              <h3 className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] uppercase text-white/80">
                {isEn ? 'Work Places · Residencies' : 'Nơi Làm Việc · Resident'}
              </h3>
            </div>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#E5D3B3]/60 hidden sm:inline">
              {isEn
                ? 'Select a club to inspect stage dossier'
                : 'Chọn club để xem chi tiết sân khấu'}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
            {WORK_PLACES.map((place, idx) => {
              const isSelected = place.id === activeResidencyId;
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => handleSelectResidency(place)}
                  onMouseMove={handleCardMouseMove}
                  onMouseLeave={handleCardMouseLeave}
                  style={{
                    backgroundImage: isSelected
                      ? 'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(200, 169, 126, 0.14), transparent 70%)'
                      : 'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255, 255, 255, 0.08), transparent 70%)',
                  }}
                  className={`residency-card text-left group relative rounded-xl sm:rounded-2xl p-3.5 sm:p-5 backdrop-blur-md transition-colors duration-300 flex flex-col justify-between min-h-0 sm:min-h-[146px] cursor-pointer border ${
                    isSelected
                      ? 'bg-[#C8A97E]/[0.09] border-[#C8A97E]/55 shadow-[0_0_28px_rgba(200,169,126,0.08)]'
                      : 'bg-white/[0.04] border-white/10 hover:border-[#C8A97E]/35'
                  } ${
                    WORK_PLACES.length % 2 !== 0 && idx === WORK_PLACES.length - 1
                      ? 'col-span-2 lg:col-span-1'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span
                      className={`font-mono-tech text-[10px] sm:text-[11px] tracking-[0.18em] transition-colors ${
                        isSelected ? 'text-[#C8A97E]' : 'text-white/35 group-hover:text-[#C8A97E]/80'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2 rounded-full border text-[8px] sm:text-[9px] font-mono-tech tracking-[0.12em] sm:tracking-[0.15em] uppercase ${
                        isSelected
                          ? 'bg-[#C8A97E]/20 border-[#C8A97E]/45 text-[#F3E9D7]'
                          : 'bg-[#C8A97E]/10 border-[#C8A97E]/20 text-[#E5D3B3]/80'
                      }`}
                    >
                      <span
                        className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#C8A97E] ${
                          isSelected ? 'animate-ping' : ''
                        }`}
                      />
                      Resident
                    </span>
                  </div>

                  <div className="mt-3 sm:mt-5 w-full">
                    <h4 className="font-editorial text-sm sm:text-lg font-semibold tracking-wide text-white group-hover:text-[#F3E9D7] transition-colors leading-snug">
                      {place.name}
                    </h4>
                    <div className="mt-1 sm:mt-1.5 flex items-center gap-1 text-[10px] sm:text-[11px] font-mono-tech text-white/50">
                      <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#C8A97E]/70 shrink-0" />
                      <span className="truncate">{place.city}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ================= SLOW BOLD BRAND MARQUEE ================= */}
        <div className="mt-7 sm:mt-10 relative overflow-hidden border-y border-white/10 py-3.5 sm:py-5 select-none">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-[#090807] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-[#090807] to-transparent z-10" />
          <div ref={marqueeTopRef} className="flex items-center gap-10 sm:gap-14 w-max whitespace-nowrap">
            {[...BRAND_MARQUEE, ...BRAND_MARQUEE].map((brand, idx) => (
              <div key={`${brand}-${idx}`} className="flex items-center gap-10 sm:gap-14">
                <span className="font-editorial text-2xl sm:text-4xl md:text-5xl font-black tracking-[0.22em] uppercase text-white/85">
                  {brand}
                </span>
                <span className="text-[#C8A97E]/60 text-lg sm:text-2xl">✦</span>
              </div>
            ))}
          </div>
        </div>

        {/* ================= 2. FEATURED EVENTS & VENUES PLAYED (2-COLUMN EDITORIAL GRID) ================= */}
        <div className="mt-7 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
          {/* LEFT: FEATURED EVENTS (5 cols) WITH SCROLL-SCRUBBED LASER TIMELINE */}
          <div ref={featuredRef} className="lg:col-span-5">
            <div className="flex items-center gap-2 mb-3 sm:mb-5">
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C8A97E]" />
              <h3 className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] uppercase text-white/80">
                {isEn ? 'Featured Events' : 'Sự Kiện Tiêu Biểu'}
              </h3>
            </div>

            <div className="relative rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md divide-y divide-white/10 overflow-hidden">
              <div
                ref={timelineBeamRef}
                className="pointer-events-none absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#E5D3B3] via-[#C8A97E] to-[#8C704B] origin-top shadow-[0_0_12px_rgba(200,169,126,0.55)]"
              />

              {FEATURED_EVENTS.map((ev) => (
                <div
                  key={ev.name}
                  className="featured-row relative group px-3.5 py-2.5 sm:px-5 sm:py-4 hover:bg-[#C8A97E]/[0.06] transition-all duration-300 flex items-center justify-between gap-2.5 sm:gap-4 overflow-hidden"
                >
                  <span className="absolute left-0 top-0 bottom-0 w-1 bg-[#C8A97E] scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center" />

                  <div className="flex items-center sm:items-start gap-2.5 sm:gap-4 min-w-0">
                    <span className="font-editorial text-xs sm:text-sm text-[#C8A97E]/85 w-4 sm:w-5 shrink-0 group-hover:translate-x-0.5 transition-transform">
                      {ev.numeral}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13px] sm:text-[15px] font-semibold text-white group-hover:text-[#F3E9D7] transition-colors truncate">
                        {ev.name}
                      </h4>
                      <span className="mt-0.5 sm:mt-1 inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-mono-tech tracking-wider uppercase text-white/45">
                        <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white/35" />
                        {isEn ? ev.tag.en : ev.tag.vi}
                      </span>
                    </div>
                  </div>

                  <span className="shrink-0 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-white/[0.06] border border-white/10 font-mono-tech text-[9px] sm:text-[10px] tracking-[0.16em] text-[#E5D3B3]/90 group-hover:border-[#C8A97E]/50 group-hover:bg-[#C8A97E]/15 transition-colors">
                    {ev.highlight}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: VENUES PLAYED (7 cols) */}
          <div className="lg:col-span-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-3 sm:mb-5">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C8A97E]" />
                <h3 className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] uppercase text-white/80">
                  {isEn ? 'Venues Played' : 'Các Sân Khấu Đã Diễn'}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                {REGION_FILTERS.map((rf) => {
                  const isActive = activeRegion === rf.key;
                  return (
                    <button
                      key={rf.key}
                      type="button"
                      onClick={() => handleSelectRegion(rf.key)}
                      className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-mono-tech tracking-wider uppercase transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-[#C8A97E]/20 border-[#C8A97E]/50 text-[#F3E9D7] shadow-[0_0_14px_rgba(200,169,126,0.12)]'
                          : 'bg-white/[0.04] border-white/10 text-white/55 hover:text-white hover:border-white/25'
                      }`}
                    >
                      {isEn ? rf.label.en : rf.label.vi}
                    </button>
                  );
                })}
              </div>
            </div>

            <div ref={venuesGridRef} className="grid grid-cols-2 gap-1.5 sm:gap-2.5 content-start min-h-[240px] sm:min-h-[340px]">
              {filteredVenues.map((venue, idx) => (
                <div
                  key={venue.name}
                  className="venue-tile group relative overflow-hidden px-2.5 py-2 sm:px-4 sm:py-3.5 rounded-lg sm:rounded-xl bg-white/[0.03] border border-white/10 hover:bg-[#C8A97E]/[0.07] hover:border-[#C8A97E]/40 transition-all duration-200 flex items-center justify-between gap-1.5 sm:gap-3"
                >
                  <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
                    <span className="hidden sm:inline font-mono-tech text-[10px] text-white/30 group-hover:text-[#C8A97E]/75 w-5 shrink-0 transition-colors">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-white/90 group-hover:text-white truncate">
                      {venue.name}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono-tech text-[8px] sm:text-[9px] tracking-[0.12em] sm:tracking-[0.18em] uppercase px-1.5 py-0.5 sm:px-2 rounded bg-white/[0.05] text-white/50 group-hover:text-[#E5D3B3] transition-colors">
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

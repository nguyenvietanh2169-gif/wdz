import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Phone,
  Mail,
  Instagram,
  Disc3,
  ExternalLink,
  Copy,
  Check,
  AudioLines,
  ArrowUpRight,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const DJ_LETTERS = 'WildDragonz'.split('');
const BIRTHDATE_ROMAN_CHARS = 'XXIX · I · MCMXCVIII'.split('');

const STYLE_PROFILES = [
  {
    name: 'EDM',
    vibe: { en: 'Mainstage Peak Energy', vi: 'Bùng nổ sân khấu lớn' },
  },
  {
    name: 'HardDance',
    vibe: { en: 'High-Octane Drive', vi: 'Tốc độ cao đầy nội lực' },
  },
  {
    name: 'Techno',
    vibe: { en: 'Hypnotic Dark Pulse', vi: 'Nhịp điệu tối đầy mê hoặc' },
  },
  {
    name: 'Trap',
    vibe: { en: 'Heavy 808 Sub-Bass', vi: 'Sub-bass 808 cực nặng' },
  },
  {
    name: 'Hiphop',
    vibe: { en: 'Crisp Urban Bounce', vi: 'Nhịp điệu đường phố sắc nét' },
  },
  {
    name: 'Psy/Trance',
    vibe: { en: 'Rolling Euphoric Lift', vi: 'Cao trào thăng hoa liên tục' },
  },
];

const SOCIALS = [
  {
    label: 'Insta',
    handle: 'wilddragonz',
    href: 'https://instagram.com/wilddragonz',
    icon: Instagram,
  },
  {
    label: 'Facebook',
    handle: 'WildDragonz',
    href: 'https://facebook.com/WildDragonz',
    icon: ExternalLink,
  },
  {
    label: 'SoundCloud',
    handle: 'WildDragonz',
    href: 'https://soundcloud.com/wilddragonz',
    icon: Disc3,
  },
];

export default function DjInfoSection({ lang = 'en' }) {
  const isEn = lang === 'en';
  const [selectedStyle, setSelectedStyle] = useState(STYLE_PROFILES[0]);
  const [copiedField, setCopiedField] = useState(null);
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const letterRefs = useRef([]);
  const portraitImgRef = useRef(null);
  const cardsWrapRef = useRef(null);
  const cardLeftRef = useRef(null);
  const cardRightRef = useRef(null);
  const cardBottomRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Stationary Gothic "WildDragonz" letters behind the portrait: fast blink/flicker per letter on scroll
      if (stageRef.current && letterRefs.current.length > 0) {
        const prevLitStates = new Array(letterRefs.current.length).fill(null);
        const updateFlicker = (progress) => {
          letterRefs.current.forEach((el, idx) => {
            if (!el) return;
            // High-frequency staggered wave for rapid letter-by-letter blinking while scrolling
            const raw = Math.sin(progress * Math.PI * 22 + idx * 2.35);
            const isLit = raw > -0.1;
            if (prevLitStates[idx] === isLit) return;
            prevLitStates[idx] = isLit;
            const opacity = isLit ? 0.78 : 0.05;
            gsap.to(el, {
              opacity,
              duration: 0.08,
              ease: 'power1.out',
              overwrite: 'auto',
            });
          });
        };

        updateFlicker(0.25);

        ScrollTrigger.create({
          trigger: stageRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => updateFlicker(self.progress),
        });
      }

      // Keep portrait rock-solid while scrolling (no scroll-induced shift)

      // Sequential slide-in for the 3 info cards (Left -> Right -> Bottom)
      if (
        cardsWrapRef.current &&
        cardLeftRef.current &&
        cardRightRef.current &&
        cardBottomRef.current
      ) {
        const cardsTl = gsap.timeline({
          delay: 0.12,
          scrollTrigger: {
            trigger: cardsWrapRef.current,
            start: 'top 64%',
            toggleActions: 'play none none reverse',
          },
        });

        cardsTl
          .fromTo(
            cardLeftRef.current,
            { x: -72, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }
          )
          .fromTo(
            cardRightRef.current,
            { x: 72, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
            '-=0.35'
          )
          .fromTo(
            cardBottomRef.current,
            { y: 54, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
            '-=0.32'
          );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCopy = (value, field) => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    });
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-40 min-h-[calc(var(--app-vh,1lvh)*100)] w-full bg-black text-white overflow-hidden flex flex-col items-center justify-center pt-16 sm:pt-20 pb-16"
    >
      {/* Full-Width Matching Brighter Teal-Slate Studio Gradient + Film Grain (matches portrait texture) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 88% 64% at 50% 35%, #163339 0%, #0d1f24 44%, #071114 78%, #020506 100%)',
          }}
        />
        {/* Wide luminous cyan-teal studio mist extending the photo's smoke aura */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 78% 50% at 50% 36%, rgba(64, 178, 188, 0.28) 0%, rgba(28, 92, 102, 0.16) 52%, transparent 88%)',
          }}
        />
        <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-black/90 via-black/45 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black via-black/75 to-transparent" />
        {/* Richer film grain matching the portrait's studio noise */}
        <div className="absolute inset-0 glass-fine-micro-grain opacity-75" />
      </div>

      {/* ================= 1. FULL-WIDTH PORTRAIT STAGE WITH GSAP TEXT BEHIND PHOTO ================= */}
      <div
        ref={stageRef}
        className="relative w-full flex items-center justify-center py-2 sm:py-4 overflow-hidden"
      >
        {/* Asymmetric Streetwear / Festival Poster Layer — breaks tombstone symmetry */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] flex flex-col justify-between py-10 sm:py-14 px-4 sm:px-10 overflow-hidden select-none"
        >
          {/* Top-Left: "Wild" horizontal behind upper shoulder */}
          <div className="flex items-baseline justify-start pl-1 sm:pl-6">
            {DJ_LETTERS.slice(0, 4).map((char, idx) => {
              const isUpper = char === 'W';
              return (
                <span
                  key={idx}
                  ref={(el) => {
                    letterRefs.current[idx] = el;
                  }}
                  className="font-gothic text-[19vw] sm:text-[15vw] lg:text-[12.5vw] leading-none inline-block"
                  style={
                    isUpper
                      ? {
                          color: 'rgba(168, 36, 70, 0.95)',
                          textShadow: '0 0 28px rgba(168, 36, 70, 0.45)',
                        }
                      : {
                          color: 'rgba(255, 255, 255, 0.92)',
                          textShadow: '0 0 24px rgba(120, 225, 235, 0.35)',
                        }
                  }
                >
                  {char}
                </span>
              );
            })}
          </div>

          {/* Bottom-Right: "Dragonz" + Roman Birthdate tucked asymmetrically */}
          <div className="flex flex-col items-end gap-2 sm:gap-3 pr-1 sm:pr-6">
            <div className="flex items-baseline justify-end">
              {DJ_LETTERS.slice(4).map((char, idx) => {
                const refIndex = 4 + idx;
                const isUpper = char === 'D';
                return (
                  <span
                    key={refIndex}
                    ref={(el) => {
                      letterRefs.current[refIndex] = el;
                    }}
                    className="font-gothic text-[18vw] sm:text-[14.5vw] lg:text-[12vw] leading-none inline-block"
                    style={
                      isUpper
                        ? {
                            color: 'rgba(168, 36, 70, 0.95)',
                            textShadow: '0 0 28px rgba(168, 36, 70, 0.45)',
                          }
                        : {
                            color: 'rgba(255, 255, 255, 0.92)',
                            textShadow: '0 0 24px rgba(120, 225, 235, 0.35)',
                          }
                    }
                  >
                    {char}
                  </span>
                );
              })}
            </div>

            {/* Roman Birthdate floating cleanly without card */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              {BIRTHDATE_ROMAN_CHARS.map((char, idx) => {
                const refIndex = DJ_LETTERS.length + idx;
                if (char === ' ') {
                  return <span key={`roman-${idx}`} className="w-1.5 sm:w-2.5 inline-block" />;
                }
                const isDot = char === '·';
                return (
                  <span
                    key={`roman-${idx}`}
                    ref={(el) => {
                      letterRefs.current[refIndex] = el;
                    }}
                    className={`font-mono-tech font-semibold leading-none inline-block tracking-[0.14em] ${
                      isDot
                        ? 'text-xs sm:text-sm'
                        : 'text-xs sm:text-base lg:text-lg'
                    }`}
                    style={
                      isDot
                        ? {
                            color: 'rgba(168, 36, 70, 0.95)',
                          }
                        : {
                            color: 'rgba(195, 240, 245, 0.88)',
                            textShadow: '0 0 14px rgba(120, 225, 235, 0.35)',
                          }
                    }
                  >
                    {char}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Larger Borderless Portrait — wide soft X/Y edge fade (no oval cutout) */}
        <div className="group relative z-10 w-[390px] sm:w-[520px] lg:w-[640px] aspect-[3/4] flex items-end justify-center">
          <div
            className="w-full h-full overflow-hidden"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 14%, black 76%, transparent 100%)',
              WebkitMaskComposite: 'source-in',
              maskImage:
                'linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 14%, black 76%, transparent 100%)',
              maskComposite: 'intersect',
            }}
          >
            <img
              ref={portraitImgRef}
              src="/dj-info-portrait-blue.webp"
              alt="WildDragonz - Do Cong Danh"
              className="w-full h-full object-cover object-top will-change-transform transition-transform duration-700 ease-out group-hover:scale-[1.08]"
            />
          </div>
        </div>
      </div>

      {/* ================= 2. COMPACT FROSTED-GLASS INFO CARDS BELOW ================= */}
      <div ref={cardsWrapRef} className="relative z-10 w-full max-w-3xl mx-auto px-4 sm:px-6 mt-2 sm:mt-4 space-y-3">
        {/* Asymmetric Editorial Identity Bar (replaces centered epitaph) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-white/[0.045] backdrop-blur-xl border border-white/12">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <h2 className="font-editorial text-lg sm:text-xl font-bold tracking-[0.14em] text-white">
              WILDDRAGONZ
            </h2>
            <span className="text-white/30">&bull;</span>
            <span className="text-xs text-white/75 tracking-wide">
              Do Cong Danh
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.18em] uppercase text-white/65">
            <span className="px-2 py-0.5 rounded-md bg-white/[0.07] border border-white/10">
              Open Format
            </span>
            <span className="px-2 py-0.5 rounded-md bg-white/[0.07] border border-white/10">
              Since 2017
            </span>
          </div>
        </div>
        
        {/* Row 1: Bio + Interactive Style (2 compact columns) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Compact About Me Card (Slides from Left) */}
          <div
            ref={cardLeftRef}
            className="will-change-transform p-4 rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/12 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.22em] uppercase text-white/60">
                {isEn ? 'About Me' : 'Giới thiệu'}
              </span>
              <span className="font-mono-tech text-[9.5px] tracking-[0.16em] uppercase text-white/40">
                {isEn ? 'Est. 2017' : 'Từ 2017'}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-white/80 font-light">
              {isEn
                ? 'Wilddragonz began his career as a DJ and music producer in 2017. With his refined musical taste and outstanding technical skills, enabling him to master a wide variety of music genres, he always knows how to get the dance floor moving whenever he steps behind the DJ booth.'
                : 'Wilddragonz bắt đầu sự nghiệp DJ và nhà sản xuất âm nhạc từ năm 2017. Với gu âm nhạc tinh tế cùng kỹ thuật điêu luyện giúp làm chủ đa dạng các thể loại nhạc, anh luôn biết cách khuấy động sàn nhảy mỗi khi bước lên bàn DJ.'}
            </p>
          </div>

          {/* Compact My Style Card (Slides from Right) */}
          <div
            ref={cardRightRef}
            className="will-change-transform p-4 rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/12 flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <AudioLines className="w-3.5 h-3.5 text-white/65" />
                <span className="font-mono-tech text-[10px] tracking-[0.22em] uppercase text-white/60">
                  {isEn ? 'My Style' : 'Phong cách'}
                </span>
              </div>
              <span className="font-mono-tech text-[9.5px] tracking-[0.15em] uppercase text-white/45">
                Open Format
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {STYLE_PROFILES.map((style) => {
                const isActive = selectedStyle.name === style.name;
                return (
                  <button
                    key={style.name}
                    type="button"
                    onClick={() => setSelectedStyle(style)}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-medium tracking-wide transition-all cursor-pointer border text-center truncate ${
                      isActive
                        ? 'bg-white text-black border-white shadow-sm'
                        : 'bg-white/[0.06] hover:bg-white/[0.14] text-white/85 border-white/10'
                    }`}
                  >
                    {style.name}
                  </button>
                );
              })}
            </div>

            <div className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-300 shrink-0" />
                <span className="text-[11px] font-medium text-white truncate">
                  {selectedStyle.vibe[lang] || selectedStyle.vibe.en}
                </span>
              </div>
              <span className="font-mono-tech text-[9.5px] tracking-[0.16em] uppercase text-white/50 shrink-0">
                {selectedStyle.name}
              </span>
            </div>
          </div>
        </div>

        {/* Row 2: Slim Contact & Socials Glass Bar (Slides from Bottom) */}
        <div
          ref={cardBottomRef}
          className="will-change-transform p-3 sm:p-3.5 rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
        >
          {/* Phone & Email */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/30 border border-white/10">
              <a
                href="tel:+84933238310"
                className="flex items-center gap-1.5 text-[11px] text-white/90 hover:text-white"
              >
                <Phone className="w-3 h-3 text-white/60" />
                <span>+84 933238310</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy('+84 933238310', 'phone')}
                className="text-white/45 hover:text-white cursor-pointer ml-1"
                title="Copy phone"
              >
                {copiedField === 'phone' ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/30 border border-white/10">
              <a
                href="mailto:djwilddragonz@gmail.com"
                className="flex items-center gap-1.5 text-[11px] text-white/90 hover:text-white"
              >
                <Mail className="w-3 h-3 text-white/60" />
                <span>djwilddragonz@gmail.com</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy('djwilddragonz@gmail.com', 'email')}
                className="text-white/45 hover:text-white cursor-pointer ml-1"
                title="Copy email"
              >
                {copiedField === 'email' ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>

          {/* Socials */}
          <div className="flex items-center gap-1.5">
            {SOCIALS.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[11px] text-white/85 hover:text-white transition-colors"
                >
                  <Icon className="w-3 h-3 text-white/70" />
                  <span>{social.label}</span>
                  <ArrowUpRight className="w-3 h-3 text-white/40" />
                </a>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}

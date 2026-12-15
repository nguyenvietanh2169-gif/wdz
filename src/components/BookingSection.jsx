import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Phone,
  Mail,
  Send,
  Copy,
  Check,
  Calendar,
  MapPin,
  Sliders,
  ArrowUp,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const EVENT_TYPES = [
  { id: 'club', en: 'Club / Guest Set', vi: 'Club / Guest Set' },
  { id: 'festival', en: 'Festival / Mainstage', vi: 'Festival / Sân khấu lớn' },
  { id: 'private', en: 'Private / Brand Event', vi: 'Sự kiện Riêng / Thương hiệu' },
  { id: 'takeover', en: 'B2B / Takeover', vi: 'B2B / Takeover' },
];

const TECH_RIDER = [
  '2× – 4× Pioneer DJ CDJ-3000 (or CDJ-2000NXS2)',
  '1× Pioneer DJ DJM-A9 / DJM-900NXS2 Mixer',
  'Stereo Booth Monitors with independent level control',
];

export default function BookingSection({ lang = 'en', onScrollToTop }) {
  const isEn = lang === 'en';
  const sectionRef = useRef(null);
  const headerRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    contact: '',
    date: '',
    location: '',
    eventType: 'club',
    notes: '',
  });
  const [copiedField, setCopiedField] = useState(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending' | 'success' | 'fallback'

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

  const handleCopy = (value, field) => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  const selectedTypeLabel =
    EVENT_TYPES.find((t) => t.id === form.eventType)?.[isEn ? 'en' : 'vi'] ||
    'Club / Guest Set';

  const buildBriefText = () => {
    return [
      `BOOKING INQUIRY — WILDDRAGONZ (DJ WD)`,
      `----------------------------------------`,
      `Name / Organizer: ${form.name || '-'}`,
      `Contact (Phone/Email): ${form.contact || '-'}`,
      `Event Date: ${form.date || '-'}`,
      `City / Venue: ${form.location || '-'}`,
      `Format: ${selectedTypeLabel}`,
      `Notes: ${form.notes || '-'}`,
    ].join('\n');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');

    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          contact: form.contact,
          date: form.date,
          location: form.location,
          eventType: selectedTypeLabel,
          notes: form.notes,
        }),
      });

      if (res.ok) {
        setStatus('success');
        setForm({
          name: '',
          contact: '',
          date: '',
          location: '',
          eventType: 'club',
          notes: '',
        });
        return;
      }
      setStatus('fallback');
    } catch {
      setStatus('fallback');
    }
  };

  const mailtoHref = `mailto:djwilddragonz@gmail.com?subject=${encodeURIComponent(
    `[BOOKING] ${form.location || 'Event Inquiry'} — ${form.date || 'TBD'}`
  )}&body=${encodeURIComponent(buildBriefText())}`;

  return (
    <section
      ref={sectionRef}
      className="relative z-40 min-h-screen w-full bg-black text-white overflow-hidden pt-16 sm:pt-24 pb-12 sm:pb-16 px-3.5 sm:px-8"
    >
      {/* Matching Dark Teal-Slate Studio Atmosphere + Film Grain */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 60% at 50% 22%, #132e35 0%, #0a191d 45%, #040a0c 78%, #000000 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 45% at 75% 70%, rgba(56, 178, 172, 0.14) 0%, rgba(20, 72, 82, 0.08) 55%, transparent 85%)',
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
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.22em] sm:tracking-[0.26em] uppercase text-teal-200/90">
                {isEn
                  ? 'Chapter VI · Direct Booking'
                  : 'Chương VI · Đặt Lịch Diễn'}
              </span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-5xl md:text-6xl font-bold tracking-[0.08em] uppercase text-white">
              {isEn ? 'Book WildDragonz' : 'Đặt Lịch Biểu Diễn'}
            </h2>
            <p className="mt-2 sm:mt-3 max-w-xl text-[11px] sm:text-sm text-white/60 leading-relaxed">
              {isEn
                ? 'Available for club guest sets, festivals, brand activations, and private events across Vietnam and Asia.'
                : 'Nhận lịch biểu diễn tại club, festival, sự kiện thương hiệu và tiệc riêng trên toàn quốc & quốc tế.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-400/10 border border-teal-300/25 self-start md:self-auto shrink-0">
            <span className="w-2 h-2 rounded-full bg-teal-300" />
            <span className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-teal-100">
              {isEn ? '2026–2027 Dates Open' : 'Đang mở lịch 2026–2027'}
            </span>
          </div>
        </div>

        {/* ================= MAIN 2-COLUMN BOOKING LAYOUT ================= */}
        <div className="mt-7 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* LEFT: DIRECT CHANNELS & TECH RIDER (5 cols) */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            {/* Direct Contact Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md space-y-3.5">
              <span className="font-mono-tech text-[10px] tracking-[0.24em] uppercase text-white/55 block">
                {isEn ? 'Management & Direct Line' : 'Liên hệ trực tiếp'}
              </span>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-black/35 border border-white/10">
                  <a
                    href="tel:+84933238310"
                    className="flex items-center gap-2.5 text-xs sm:text-sm text-white/90 hover:text-white min-w-0"
                  >
                    <Phone className="w-4 h-4 text-teal-300 shrink-0" />
                    <span className="truncate font-mono-tech">+84 933 238 310</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('+84 933238310', 'phone')}
                    className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-white/60 hover:text-white transition-colors cursor-pointer shrink-0"
                    title="Copy phone"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-black/35 border border-white/10">
                  <a
                    href="mailto:djwilddragonz@gmail.com"
                    className="flex items-center gap-2.5 text-xs sm:text-sm text-white/90 hover:text-white min-w-0"
                  >
                    <Mail className="w-4 h-4 text-teal-300 shrink-0" />
                    <span className="truncate">djwilddragonz@gmail.com</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('djwilddragonz@gmail.com', 'email')}
                    className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-white/60 hover:text-white transition-colors cursor-pointer shrink-0"
                    title="Copy email"
                  >
                    {copiedField === 'email' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap gap-2">
                <a
                  href="https://instagram.com/wilddragonz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[11px] text-white/85 transition-colors"
                >
                  <span>Instagram DM</span>
                  <ArrowUpRight className="w-3 h-3 text-teal-300" />
                </a>
                <a
                  href="https://facebook.com/WildDragonz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[11px] text-white/85 transition-colors"
                >
                  <span>Facebook</span>
                  <ArrowUpRight className="w-3 h-3 text-teal-300" />
                </a>
              </div>
            </div>

            {/* Technical Rider Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md space-y-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-teal-300" />
                <span className="font-mono-tech text-[10px] tracking-[0.24em] uppercase text-white/70">
                  {isEn ? 'Standard Tech Rider' : 'Yêu cầu Kỹ thuật (Rider)'}
                </span>
              </div>
              <ul className="space-y-2">
                {TECH_RIDER.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs text-white/75 leading-relaxed"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-300/80 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* RIGHT: INTERACTIVE BOOKING FORM (7 cols) */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-white/[0.04] border border-white/12 backdrop-blur-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.24em] uppercase text-white/60">
                {isEn ? 'Event Inquiry Form' : 'Thông tin Đặt lịch'}
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase text-teal-300/80">
                {isEn ? 'Fast Response' : 'Phản hồi nhanh'}
              </span>
            </div>

            {/* Event Type Pills */}
            <div>
              <label className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-white/50 mb-2">
                {isEn ? 'Event Format' : 'Loại hình sự kiện'}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {EVENT_TYPES.map((type) => {
                  const active = form.eventType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setForm({ ...form, eventType: type.id })}
                      className={`px-2.5 py-2 rounded-xl text-[11px] font-medium transition-all cursor-pointer border text-center ${
                        active
                          ? 'bg-white text-black border-white shadow-sm'
                          : 'bg-white/[0.05] text-white/80 border-white/10 hover:bg-white/[0.12]'
                      }`}
                    >
                      {isEn ? type.en : type.vi}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name & Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-white/50 mb-1.5">
                  {isEn ? 'Your Name / Venue *' : 'Tên bạn / Đơn vị *'}
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={isEn ? 'e.g. Weeknd SGN / Alex' : 'VD: Weeknd SGN / Anh Minh'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/12 text-xs sm:text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-teal-300/60 transition-colors"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-white/50 mb-1.5">
                  {isEn ? 'Phone or Email *' : 'Số điện thoại / Email *'}
                </label>
                <input
                  type="text"
                  required
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  placeholder="+84 ... / email@domain.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/12 text-xs sm:text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-teal-300/60 transition-colors"
                />
              </div>
            </div>

            {/* Date & City/Venue */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-white/50 mb-1.5">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-teal-300/70" />
                    {isEn ? 'Event Date' : 'Ngày diễn'}
                  </span>
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/12 text-xs sm:text-sm text-white focus:outline-none focus:border-teal-300/60 transition-colors [color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-white/50 mb-1.5">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-teal-300/70" />
                    {isEn ? 'City / Venue' : 'Thành phố / Địa điểm'}
                  </span>
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder={isEn ? 'e.g. Ho Chi Minh City' : 'VD: TP. Hồ Chí Minh'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/12 text-xs sm:text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-teal-300/60 transition-colors"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-white/50 mb-1.5">
                {isEn ? 'Set Time & Details' : 'Thời lượng set & Ghi chú'}
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder={
                  isEn
                    ? 'Preferred music direction, set duration, lineup or budget...'
                    : 'Thời gian chơi nhạc, dòng nhạc mong muốn, quy mô sự kiện...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/12 text-xs sm:text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-teal-300/60 transition-colors resize-none"
              />
            </div>

            {/* Actions */}
            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="submit"
                disabled={status === 'sending'}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-black font-semibold text-xs sm:text-sm tracking-wide hover:bg-teal-100 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {status === 'sending'
                    ? isEn
                      ? 'Sending...'
                      : 'Đang gửi...'
                    : isEn
                      ? 'Send Booking Inquiry'
                      : 'Gửi Yêu Cầu Đặt Lịch'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleCopy(buildBriefText(), 'brief')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/12 text-xs font-mono-tech tracking-wider uppercase text-white/85 transition-colors cursor-pointer"
              >
                {copiedField === 'brief' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{isEn ? 'Brief Copied' : 'Đã chép'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Copy Brief' : 'Chép nội dung'}</span>
                  </>
                )}
              </button>
            </div>

            {status === 'success' && (
              <div className="px-3.5 py-2.5 rounded-xl bg-emerald-400/10 border border-emerald-400/30 text-[11px] text-emerald-200 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  {isEn
                    ? 'Booking inquiry sent directly to DJ WildDragonz! We will respond shortly.'
                    : 'Đã gửi yêu cầu đặt lịch thành công tới DJ WildDragonz! Chúng tôi sẽ phản hồi sớm.'}
                </span>
              </div>
            )}

            {status === 'fallback' && (
              <div className="px-3.5 py-2.5 rounded-xl bg-teal-400/10 border border-teal-300/25 text-[11px] text-teal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                  <span>
                    {isEn
                      ? 'Mailer is active on Vercel. Locally, you can send via your email app or Copy Brief.'
                      : 'API gửi mail hoạt động khi deploy Vercel. Ở local bạn có thể mở app Email hoặc bấm Chép nội dung.'}
                  </span>
                </div>
                <a
                  href={mailtoHref}
                  className="shrink-0 px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-mono-tech text-[10px] uppercase tracking-wider text-center"
                >
                  {isEn ? 'Open Email App' : 'Mở Email'}
                </a>
              </div>
            )}
          </form>
        </div>

        {/* ================= FINAL SITE FOOTER ================= */}
        <div className="mt-12 sm:mt-16 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-sm font-bold tracking-[0.26em] lowercase text-white/80">
              wilddragonz
            </span>
            <span className="text-white/25">&bull;</span>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] text-white/45">
              WDz ·{' '}
              <span className="uppercase">
                {isEn ? 'Official Portfolio & Booking' : 'Hồ sơ & Đặt lịch Chính thức'}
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

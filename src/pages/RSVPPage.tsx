import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  X,
  MapPin,
  Users,
  MessageSquare,
  Heart,
  User,
  CalendarPlus,
  ExternalLink,
  Navigation,
  Maximize2,
  CheckCircle2,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { submitRSVP } from '../services/guestService';
import { WEDDING_EVENT } from '../config/weddingEvent';
import { downloadWeddingCalendarICS, getGoogleCalendarUrl } from '../utils/calendar';

const INVITATION_PAPER_IMAGE = '/src/assets/images/wedding_invitation_paper_1796330500395.jpg';

// Two separate invitation slots:
// 1. src/invitation-preview.{png,jpg,jpeg,webp} -> shown normally on the page
// 2. src/invitation-full.{png,jpg,jpeg,webp}    -> shown when opening "ההזמנה המלאה"
const previewInviteAssets = import.meta.glob('../invitation-preview.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;
const fullInviteAssets = import.meta.glob('../invitation-full.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;
const legacyInviteAssets = import.meta.glob('../invitation.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const PREVIEW_INVITE_URL =
  Object.values(previewInviteAssets)[0] || Object.values(legacyInviteAssets)[0] || null;
const FULL_INVITE_URL =
  Object.values(fullInviteAssets)[0] || PREVIEW_INVITE_URL || null;

function InvitationCardArtwork({
  compact = false,
  customImageUrl,
  paperFailed,
  onPaperError,
}: {
  compact?: boolean;
  customImageUrl?: string | null;
  paperFailed: boolean;
  onPaperError: () => void;
}) {
  if (customImageUrl) {
    return (
      <img
        src={customImageUrl}
        alt="הזמנה לחתונה של ידידיה ושילת"
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain bg-linen-soft"
      />
    );
  }

  return (
    <div className="relative w-full h-full bg-linen-soft select-none overflow-hidden">
      {!paperFailed ? (
        <img
          src={INVITATION_PAPER_IMAGE}
          alt="כרטיס הזמנה לחתונה של ידידיה ושילת"
          referrerPolicy="no-referrer"
          onError={onPaperError}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-ivory-canvas via-linen-soft to-sage-soft" />
      )}

      {/* Centered typography aligned cleanly inside the cotton-paper card frame */}
      <div
        className={`absolute inset-x-[21%] inset-y-[20%] flex flex-col items-center justify-between text-center text-ink-primary ${
          compact ? 'px-3 py-4 sm:px-4 sm:py-5' : 'px-5 py-7 sm:px-8 sm:py-9'
        }`}
      >
        <div className="space-y-1">
          <p className="text-[10px] sm:text-xs tracking-widest text-ink-muted">בס״ד</p>
          <p
            className={`font-display tracking-wide text-bronze-accent ${
              compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            קול ששון וקול שמחה
          </p>
        </div>

        <div className="space-y-1.5 sm:space-y-2 my-auto">
          <h3
            className={`font-display font-normal text-ink-primary leading-tight ${
              compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl'
            }`}
          >
            ידידיה
            <span className="block text-bronze-accent text-xl sm:text-2xl my-0.5">&amp;</span>
            שילת
          </h3>

          <div className="w-12 h-px bg-bronze-accent/40 mx-auto my-2" aria-hidden="true" />

          <p
            className={`text-ink-muted leading-snug max-w-[19ch] mx-auto ${
              compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'
            }`}
          >
            שמחים ונרגשים להזמינכם לחגוג עימנו את יום שמחתנו
          </p>
        </div>

        <div className="space-y-1 pt-2 border-t border-bronze-accent/25 w-full max-w-[180px]">
          <p
            className={`font-display text-ink-primary tabular-nums ${
              compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
            }`}
          >
            {WEDDING_EVENT.displayDate} · {WEDDING_EVENT.startTime}
          </p>
          <p
            className={`text-ink-muted font-medium ${
              compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'
            }`}
          >
            {WEDDING_EVENT.location}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RSVPPage() {
  const [fullName, setFullName] = useState('');
  const [isComing, setIsComing] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [notes, setNotes] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [calendarSaved, setCalendarSaved] = useState(false);
  const [paperImgFailed, setPaperImgFailed] = useState(false);

  const googleCalendarUrl = useMemo(() => getGoogleCalendarUrl(), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('נא להזין שם מלא');
      return;
    }
    if (!fullName.trim().includes(' ')) {
      setError('נא לכתוב שם מלא (כולל משפחה)');
      return;
    }
    if (isComing === null) return;

    setIsSubmitting(true);
    setError(null);

    const payload = {
      name: fullName.trim(),
      status: isComing ? 'yes' : 'no',
      guests: isComing ? (guests || 1) : 0,
      dietary: notes || '',
    };

    try {
      await submitRSVP(payload);
      setCalendarSaved(false);
      setIsSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'אירעה שגיאה בלתי צפויה');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddToCalendar = () => {
    downloadWeddingCalendarICS();
    setCalendarSaved(true);
  };

  if (isSubmitted) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-ivory-canvas text-ink-primary font-body flex flex-col items-center justify-center px-4 py-10 sm:px-6"
      >
        <motion.main
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-xl bg-ivory-surface border border-sand-border rounded-3xl p-8 sm:p-12 shadow-[0_24px_60px_-24px_rgba(36,38,33,0.12)] text-center"
        >
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
              isComing
                ? 'bg-sage-soft text-sage-primary'
                : 'bg-linen-soft text-ink-muted'
            }`}
          >
            {isComing ? (
              <Heart className="w-8 h-8 fill-sage-primary/20 text-sage-primary" />
            ) : (
              <Heart className="w-8 h-8 text-ink-muted" />
            )}
          </div>

          <p className="text-xs font-medium tracking-wider text-bronze-accent mb-2">
            {WEDDING_EVENT.eventTitle}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl font-normal text-ink-primary mb-3 text-balance">
            תודה רבה, {fullName.trim()}!
          </h1>

          {isComing ? (
            <>
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-sm text-ink-muted mb-5">
                <span>אישרתם הגעה</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-medium text-ink-primary">
                  {guests === 1 ? 'אורח אחד' : `${guests} אורחים`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {WEDDING_EVENT.displayDate} ב-{WEDDING_EVENT.startTime}
                </span>
                <span aria-hidden="true">·</span>
                <span>{WEDDING_EVENT.location}</span>
              </div>

              <p className="text-ink-muted leading-relaxed text-base mb-8 max-w-md mx-auto">
                התשובה שלך התקבלה בהצלחה.
                <br />
                מחכים לחגוג איתכם! נשמח לראותכם בשמחתנו.
              </p>

              <div className="space-y-3 mb-8">
                <button
                  type="button"
                  onClick={handleAddToCalendar}
                  className="w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-sage-primary hover:bg-sage-hover active:scale-[0.99] text-white font-medium text-base transition-all duration-150 shadow-sm flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-primary/50 focus-visible:ring-offset-2"
                >
                  {calendarSaved ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span className="whitespace-nowrap">הקובץ ירד — הוסיפו ליומן</span>
                    </>
                  ) : (
                    <>
                      <CalendarPlus className="w-5 h-5 shrink-0" />
                      <span className="whitespace-nowrap">הוספה ליומן</span>
                    </>
                  )}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-sand-border bg-ivory-canvas/60 hover:bg-linen-soft text-ink-primary text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4 text-bronze-accent shrink-0" />
                    <span className="whitespace-nowrap">Google Calendar</span>
                  </a>

                  <a
                    href={WEDDING_EVENT.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-sand-border bg-ivory-canvas/60 hover:bg-linen-soft text-ink-primary text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Navigation className="w-4 h-4 text-bronze-accent shrink-0" />
                    <span className="whitespace-nowrap">ניווט ב-Waze</span>
                  </a>
                </div>
              </div>
            </>
          ) : (
            <p className="text-ink-muted leading-relaxed text-base mb-8 max-w-md mx-auto">
              התשובה שלך התקבלה בהצלחה.
              <br />
              תודה שעדכנת אותנו, נשמח לחגוג יחד בשמחות הבאות.
            </p>
          )}

          <div className="pt-6 border-t border-sand-border/80 flex items-center justify-center">
            <button
              type="button"
              onClick={() => setIsSubmitted(false)}
              className="min-h-[44px] px-5 py-2 text-sm font-medium text-sage-primary hover:text-sage-hover hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-primary/40 rounded-lg"
            >
              עדכון תשובה
            </button>
          </div>
        </motion.main>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-ivory-canvas text-ink-primary font-body relative"
    >
      {/* Loading Overlay */}
      <AnimatePresence>
        {isSubmitting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ivory-canvas/85 backdrop-blur-sm"
          >
            <div className="bg-ivory-surface border border-sand-border rounded-2xl p-8 text-center shadow-lg max-w-xs w-full mx-4 space-y-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                className="w-12 h-12 border-[3px] border-sage-soft border-t-sage-primary rounded-full mx-auto"
              />
              <div className="space-y-1">
                <h2 className="font-display text-3xl text-ink-primary">שולח את האישור...</h2>
                <p className="text-sm text-ink-muted">רק רגע, מעדכנים את רשימת האורחים</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {/* Editorial Header */}
        <header className="text-center mb-8 lg:mb-12">
          <div className="inline-flex items-center gap-3 text-xs font-medium tracking-widest text-bronze-accent mb-3">
            <span className="w-8 h-px bg-sand-border" aria-hidden="true" />
            <span>בשעה טובה ומוצלחת</span>
            <span className="w-8 h-px bg-sand-border" aria-hidden="true" />
          </div>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-normal text-ink-primary tracking-tight text-balance">
            {WEDDING_EVENT.eventTitle}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-ink-muted max-w-xl mx-auto">
            נשמח לראותכם חוגגים איתנו את היום המיוחד שלנו
          </p>
        </header>

        {/* Main Two-Column Editorial Split */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Right Column (RTL first): Invitation Card & Venue Details */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 bg-ivory-surface border border-sand-border rounded-3xl overflow-hidden flex flex-col justify-between"
          >
            <button
              type="button"
              onClick={() => setShowInviteModal(true)}
              aria-label="הגדלת ההזמנה המלאה"
              className="relative aspect-[3/4] w-full bg-linen-soft overflow-hidden group text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sage-primary"
            >
              <InvitationCardArtwork
                compact
                customImageUrl={PREVIEW_INVITE_URL}
                paperFailed={paperImgFailed}
                onPaperError={() => setPaperImgFailed(true)}
              />
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ivory-surface/90 border border-sand-border text-xs font-medium text-ink-primary shadow-sm group-hover:bg-white transition-colors">
                <Maximize2 className="w-3.5 h-3.5 text-bronze-accent" />
                <span>הגדלת ההזמנה</span>
              </span>
            </button>

            <div className="p-6 sm:p-7 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-ink-primary">
                  <Calendar className="w-4 h-4 text-bronze-accent shrink-0" />
                  <p className="text-sm font-medium tabular-nums">
                    {WEDDING_EVENT.displayDate} · קבלת פנים {WEDDING_EVENT.startTime}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 text-ink-primary">
                  <MapPin className="w-4 h-4 text-sage-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-base leading-snug">{WEDDING_EVENT.location}</p>
                    <p className="text-xs text-ink-muted mt-0.5">{WEDDING_EVENT.locationAddress}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-sand-border grid grid-cols-2 gap-3">
                <a
                  href={WEDDING_EVENT.wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3 py-2.5 rounded-xl border border-sand-border bg-ivory-canvas/60 hover:bg-linen-soft text-ink-primary text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Navigation className="w-4 h-4 text-sage-primary shrink-0" />
                  <span className="whitespace-nowrap">ניווט ב-Waze</span>
                </a>

                <button
                  type="button"
                  onClick={() => setShowInviteModal(true)}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl border border-sand-border bg-ivory-canvas/60 hover:bg-linen-soft text-ink-primary text-sm font-medium transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-primary/40"
                >
                  <Maximize2 className="w-4 h-4 text-bronze-accent shrink-0" />
                  <span className="whitespace-nowrap">ההזמנה המלאה</span>
                </button>
              </div>
            </div>
          </motion.section>

          {/* Left Column (RTL second): Interactive RSVP Form */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 bg-ivory-surface border border-sand-border rounded-3xl p-6 sm:p-9 lg:p-10 shadow-[0_20px_50px_-24px_rgba(36,38,33,0.1)] flex flex-col justify-center"
          >
            <div className="mb-7 pb-5 border-b border-sand-border/80">
              <h2 className="font-display text-4xl text-ink-primary font-normal">
                אישור הגעה
              </h2>
              <p className="text-sm sm:text-base text-ink-muted mt-1">
                מלאו את הפרטים ונשמח לדעת אם ניפגש ברחבה
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-7" noValidate>
              {/* Full Name */}
              <div className="space-y-2">
                <label
                  htmlFor="guest-full-name"
                  className="flex items-center gap-2 text-sm font-medium text-ink-primary"
                >
                  <User className="w-4 h-4 text-bronze-accent shrink-0" />
                  <span>שם מלא</span>
                </label>
                <input
                  id="guest-full-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="שם פרטי ושם משפחה..."
                  className="w-full min-h-[52px] px-4 py-3 rounded-xl border border-sand-border bg-ivory-canvas/50 text-base text-ink-primary placeholder:text-ink-muted/60 focus:bg-white focus:border-sage-primary focus:outline-none focus:ring-2 focus:ring-sage-primary/20 transition-all"
                />
              </div>

              {/* Attendance Selection */}
              <div className="space-y-3">
                <span className="block text-sm font-medium text-ink-primary">
                  האם תגיעו לחגוג איתנו?
                </span>
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4" role="group" aria-label="בחירת סטטוס הגעה">
                  <button
                    type="button"
                    aria-pressed={isComing === true}
                    onClick={() => {
                      setIsComing(true);
                      if (error) setError(null);
                    }}
                    className={`min-h-[112px] p-5 rounded-2xl border-2 transition-all duration-150 flex flex-col items-center justify-center gap-2.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-primary/50 ${
                      isComing === true
                        ? 'bg-sage-soft border-sage-primary text-ink-primary shadow-sm'
                        : 'bg-ivory-canvas/40 border-sand-border text-ink-muted hover:border-sage-primary/45 hover:bg-ivory-canvas'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                        isComing === true
                          ? 'bg-sage-primary text-white'
                          : 'bg-linen-soft text-ink-muted'
                      }`}
                    >
                      <Check className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-base text-ink-primary">מגיעים</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={isComing === false}
                    onClick={() => {
                      setIsComing(false);
                      if (error) setError(null);
                    }}
                    className={`min-h-[112px] p-5 rounded-2xl border-2 transition-all duration-150 flex flex-col items-center justify-center gap-2.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-muted/40 ${
                      isComing === false
                        ? 'bg-rose-soft border-rose-muted text-ink-primary shadow-sm'
                        : 'bg-ivory-canvas/40 border-sand-border text-ink-muted hover:border-rose-muted/35 hover:bg-ivory-canvas'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                        isComing === false
                          ? 'bg-rose-muted text-white'
                          : 'bg-linen-soft text-ink-muted'
                      }`}
                    >
                      <X className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-base text-ink-primary">לא מגיעים</span>
                  </button>
                </div>
              </div>

              {/* Conditional Fields when Attending */}
              <AnimatePresence initial={false}>
                {isComing === true && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6 overflow-hidden"
                  >
                    {/* Guest Count */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-ink-primary">
                        <Users className="w-4 h-4 text-bronze-accent shrink-0" />
                        <span>מספר אורחים</span>
                      </label>
                      <div className="flex items-center justify-between bg-ivory-canvas/60 p-1.5 rounded-xl border border-sand-border">
                        <button
                          type="button"
                          aria-label="הפחתת מספר אורחים"
                          onClick={() => setGuests(Math.max(1, guests - 1))}
                          className="w-12 h-12 flex items-center justify-center rounded-lg bg-ivory-surface border border-sand-border/70 text-xl text-ink-primary hover:bg-linen-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-primary/40"
                        >
                          -
                        </button>
                        <div className="text-center">
                          <span className="font-display text-3xl font-normal text-ink-primary tabular-nums leading-none">
                            {guests}
                          </span>
                          <span className="block text-xs text-ink-muted">
                            {guests === 1 ? 'אורח' : 'אורחים'}
                          </span>
                        </div>
                        <button
                          type="button"
                          aria-label="הוספת אורח"
                          onClick={() => setGuests(guests + 1)}
                          className="w-12 h-12 flex items-center justify-center rounded-lg bg-ivory-surface border border-sand-border/70 text-xl text-ink-primary hover:bg-linen-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-primary/40"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Dietary / Notes */}
                    <div className="space-y-2">
                      <label
                        htmlFor="guest-notes"
                        className="flex items-center gap-2 text-sm font-medium text-ink-primary"
                      >
                        <MessageSquare className="w-4 h-4 text-bronze-accent shrink-0" />
                        <span>הערות (אלרגיות, בקשות מיוחדות...)</span>
                      </label>
                      <textarea
                        id="guest-notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="נשמח לדעת על רגישויות למזון, מנות מיוחדות או כל בקשה אחרת..."
                        className="w-full p-4 rounded-xl border border-sand-border bg-ivory-canvas/50 text-base text-ink-primary placeholder:text-ink-muted/60 focus:bg-white focus:border-sage-primary focus:outline-none focus:ring-2 focus:ring-sage-primary/20 transition-all min-h-[108px] resize-none"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error Alert */}
              {error && (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3.5 bg-rose-soft border border-rose-muted/30 text-rose-muted rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isComing === null || isSubmitting}
                className={`w-full min-h-[56px] px-6 py-3.5 rounded-xl font-medium text-base sm:text-lg transition-all duration-150 flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-primary/50 focus-visible:ring-offset-2 ${
                  isComing === null || isSubmitting
                    ? 'bg-linen-soft text-ink-muted/60 cursor-not-allowed border border-sand-border/60'
                    : 'bg-sage-primary text-white hover:bg-sage-hover shadow-sm active:scale-[0.99]'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                    <span>שולח...</span>
                  </>
                ) : (
                  <span>שלח אישור הגעה</span>
                )}
              </button>
            </form>
          </motion.section>
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="mt-10 text-center text-sm text-ink-muted">
          <p>מחכים לשמוח איתכם · {WEDDING_EVENT.coupleNames}</p>
        </footer>
      </div>

      {/* Full Invitation Modal */}
      <AnimatePresence>
        {showInviteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowInviteModal(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="הזמנה לחתונה של ידידיה ושילת"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative max-w-md w-full bg-ivory-surface border border-sand-border rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="סגירת הזמנה"
                onClick={() => setShowInviteModal(false)}
                className="absolute top-3 left-3 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-ink-primary flex items-center justify-center shadow-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-[3/4] w-full bg-linen-soft overflow-hidden">
                <InvitationCardArtwork
                  customImageUrl={FULL_INVITE_URL}
                  paperFailed={paperImgFailed}
                  onPaperError={() => setPaperImgFailed(true)}
                />
              </div>

              <div className="p-4 sm:p-5 bg-ivory-surface border-t border-sand-border flex gap-3">
                <a
                  href={WEDDING_EVENT.wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-sand-border bg-ivory-canvas hover:bg-linen-soft text-ink-primary text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Navigation className="w-4 h-4 text-sage-primary shrink-0" />
                  <span>ניווט לאירוע</span>
                </a>
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-sage-primary hover:bg-sage-hover text-white text-sm font-medium transition-colors"
                >
                  חזרה לאישור הגעה
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

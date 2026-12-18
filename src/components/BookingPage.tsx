import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BOOKING_PLATFORM_FEE,
  CONSULTATION_FEE,
  ConsultationLanguage,
  EARLY_BIRD_LABEL,
  FOCUS_CHOICES,
  FocusOption,
  LANGUAGE_OPTIONS,
  ORIGINAL_FEE,
  TIME_PRESETS,
  TOTAL_PAYABLE_FEE,
  WARDROBE_OPTIONS,
  WINGED_IMAGES,
  WardrobePreference,
  addDays,
  addOneMonth,
  doesTimeOverlapOneHour,
  formatDisplayDate,
  formatIsoDate,
  formatTime12hIst,
  getDatePresetOptions,
  getIstTodayDate,
  isTimeWithinIstWindow,
} from '../data/wingedData';
import { ResilientImage } from './ResilientImage';
import { SlideToPay } from './SlideToPay';

const DHARA_EMAIL = 'dharathakker9@gmail.com';

export interface BookingConfirmation {
  referenceId: string;
  focusAreas: FocusOption[];
  dateIso?: string;
  date: string;
  time24?: string;
  time: string;
  language: ConsultationLanguage;
  wardrobe: WardrobePreference;
  fullName: string;
  email: string;
  goals: string;
  selfieVerified?: boolean;
  selfieFileName?: string;
  recipientEmail?: string;
  dispatchedVia?: 'resend' | 'logged';
  bookedAt: string;
}

interface PublicBookedSlot {
  slotKey: string;
  dateIso: string;
  date: string;
  time24: string;
  time: string;
  bookedAt: string;
}

interface BookingPageProps {
  initialFocus?: FocusOption;
  existingConfirmation: BookingConfirmation | null;
  onBackHome: () => void;
  onBookingConfirmed: (confirmation: BookingConfirmation) => void;
  onResetConfirmation: () => void;
}

type SelfieStatus = 'idle' | 'processing' | 'verified' | 'error';

async function prepareSelfiePayload(file: File): Promise<{
  previewUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid or unreadable image file.'));
      img.onload = () => {
        try {
          const maxDim = 900;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ previewUrl: dataUrl });
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
          resolve({ previewUrl: resizedDataUrl });
        } catch {
          resolve({ previewUrl: dataUrl });
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function buildMailtoHref(conf: BookingConfirmation): string {
  const subject = `New Winged Consultation Booking: ${conf.fullName} (${conf.date} · ${conf.time})`;
  const body = [
    `Hello Dhara,`,
    ``,
    `A new 1:1 online consultation has been booked on Winged:`,
    ``,
    `Reference ID: ${conf.referenceId}`,
    `Client Name: ${conf.fullName}`,
    `Client Email: ${conf.email}`,
    `Date & Time: ${conf.date} · ${conf.time}`,
    `Consultation Language: ${conf.language}`,
    `Focus Areas: ${conf.focusAreas.join(', ')}`,
    `Wardrobe Preference: ${conf.wardrobe}`,
    `Selfie Attached: ${conf.selfieFileName || 'Yes (attached in booking record)'}`,
    `Goals / Notes: ${conf.goals || 'None provided'}`,
    `Consultation Fee: ${CONSULTATION_FEE} (${EARLY_BIRD_LABEL} — ${ORIGINAL_FEE} waived)`,
    `Platform Fees: ${BOOKING_PLATFORM_FEE}`,
    `Total Paid: ${TOTAL_PAYABLE_FEE}`,
  ].join('\n');

  return `mailto:${DHARA_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function BookingPage({
  initialFocus,
  existingConfirmation,
  onBackHome,
  onBookingConfirmed,
  onResetConfirmation,
}: BookingPageProps) {
  const { todayIso, maxMonthIso, datePresets } = useMemo(() => {
    const today = getIstTodayDate();
    return {
      todayIso: formatIsoDate(today),
      maxMonthIso: formatIsoDate(addOneMonth(today)),
      datePresets: getDatePresetOptions(today),
    };
  }, []);

  const [selectedFocus, setSelectedFocus] = useState<FocusOption[]>(
    initialFocus ? [initialFocus] : ['Color Analysis']
  );
  const [selectedDateIso, setSelectedDateIso] = useState<string>(() =>
    formatIsoDate(addDays(getIstTodayDate(), 1))
  );
  const [selectedTime24, setSelectedTime24] = useState<string>('14:00');
  const [selectedLanguage, setSelectedLanguage] = useState<ConsultationLanguage>('English');
  const [selectedWardrobe, setSelectedWardrobe] = useState<WardrobePreference>('Gender-Neutral / Mix');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [goals, setGoals] = useState('');

  // Booked slots memory from server
  const [bookedSlots, setBookedSlots] = useState<PublicBookedSlot[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sliderResetKey, setSliderResetKey] = useState(0);
  const [copiedDetails, setCopiedDetails] = useState(false);

  // Selfie state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selfieStatus, setSelfieStatus] = useState<SelfieStatus>('idle');
  const [selfieMessage, setSelfieMessage] = useState<string | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [selfieFileName, setSelfieFileName] = useState<string>('');

  useEffect(() => {
    let active = true;
    const loadBookedSlots = async () => {
      try {
        const res = await fetch('/api/bookings');
        if (!res.ok) return;
        const data = (await res.json()) as { bookedSlots?: PublicBookedSlot[] };
        if (active && Array.isArray(data.bookedSlots)) {
          setBookedSlots(data.bookedSlots);
          // If the default initial slot overlaps an already-booked 1-hour slot, move to the first available preset on that date
          const defaultDateIso = formatIsoDate(addDays(getIstTodayDate(), 1));
          const isInitialTaken = data.bookedSlots.some(
            (s) => s.dateIso === defaultDateIso && doesTimeOverlapOneHour(s.time24, '14:00')
          );
          if (isInitialTaken) {
            const firstOpen = TIME_PRESETS.find(
              (preset) =>
                !data.bookedSlots?.some(
                  (s) =>
                    s.dateIso === defaultDateIso &&
                    doesTimeOverlapOneHour(s.time24, preset.value)
                )
            );
            if (firstOpen) {
              setSelectedTime24(firstOpen.value);
            }
          }
        }
      } catch {
        // Non-blocking if offline
      }
    };
    loadBookedSlots();
    return () => {
      active = false;
    };
  }, []);

  const bookedSlotMatch =
    bookedSlots.find(
      (s) => s.dateIso === selectedDateIso && doesTimeOverlapOneHour(s.time24, selectedTime24)
    ) || null;
  const slotsForSelectedDate = bookedSlots.filter((s) => s.dateIso === selectedDateIso);

  const isDateValid =
    Boolean(selectedDateIso) && selectedDateIso >= todayIso && selectedDateIso <= maxMonthIso;
  const isTimeValid = isTimeWithinIstWindow(selectedTime24);
  const isSlotTaken = Boolean(bookedSlotMatch);

  const trimmedName = fullName.trim();
  const trimmedEmail = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isNameValid = trimmedName.length > 0;
  const isEmailValid = emailRegex.test(trimmedEmail);
  const isSelfieAttached = selfieStatus === 'verified' && Boolean(selfiePreview);

  const isScheduleRejected = !isTimeValid || !isDateValid || isSlotTaken;
  const isSliderLocked =
    isScheduleRejected || !isSelfieAttached || !isNameValid || !isEmailValid || isSubmitting;

  let lockReason: string | null = null;
  let lockTone: 'error' | 'neutral' = 'neutral';

  if (!isDateValid) {
    lockTone = 'error';
    lockReason = 'Locked: Select a date from today up to 1 month in the future.';
  } else if (!isTimeValid) {
    lockTone = 'error';
    lockReason = 'Locked: Choose an IST time between 8:00 AM and 10:00 PM.';
  } else if (bookedSlotMatch) {
    lockTone = 'error';
    lockReason = 'Locked: Overlaps an already-booked 1-hour slot. Pick another time.';
  } else if (selfieStatus === 'error') {
    lockTone = 'error';
    lockReason = 'Locked: Please attach a valid selfie photo above.';
  } else if (!isSelfieAttached) {
    lockTone = 'neutral';
    lockReason =
      selfieStatus === 'processing'
        ? 'Preparing selfie preview…'
        : 'Attach a selfie in good lighting above to unlock swipe.';
  } else if (!isNameValid || !isEmailValid) {
    lockTone = 'neutral';
    lockReason = 'Enter your full name and valid email above to unlock swipe.';
  } else if (isSubmitting) {
    lockTone = 'neutral';
    lockReason = `Sending booking details to ${DHARA_EMAIL}…`;
  }

  const toggleFocus = (focus: FocusOption) => {
    setSelectedFocus((prev) => {
      if (prev.includes(focus)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== focus);
      }
      return [...prev, focus];
    });
  };

  const handleSelfieSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setSelfieStatus('error');
      setSelfiePreview(null);
      setSelfieMessage('Please select an image file (JPEG, PNG, or WebP).');
      return;
    }

    setSelfieStatus('processing');
    setSelfieFileName(file.name);
    setSelfieMessage('Preparing your selfie…');

    try {
      const payload = await prepareSelfiePayload(file);
      setSelfieStatus('verified');
      setSelfiePreview(payload.previewUrl);
      setSelfieMessage(
        `Selfie attached (${file.name}). Your photo will be sent to Dhara (${DHARA_EMAIL}) with your booking.`
      );
    } catch (err) {
      setSelfieStatus('error');
      setSelfiePreview(null);
      setSelfieMessage(
        err instanceof Error ? err.message : 'Unable to read that image file. Please try another image.'
      );
    }
  };

  const clearSelfie = () => {
    setSelfieStatus('idle');
    setSelfieMessage(null);
    setSelfiePreview(null);
    setSelfieFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConfirm = async () => {
    if (isSliderLocked) return;

    setSubmitError(null);
    setIsSubmitting(true);

    const displayDate = formatDisplayDate(selectedDateIso);
    const displayTime = formatTime12hIst(selectedTime24);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          focusAreas: selectedFocus,
          dateIso: selectedDateIso,
          date: displayDate,
          time24: selectedTime24,
          time: displayTime,
          language: selectedLanguage,
          wardrobe: selectedWardrobe,
          fullName: trimmedName,
          email: trimmedEmail,
          goals: goals.trim(),
          selfieFileName: selfieFileName || 'selfie.jpg',
          selfieDataUrl: selfiePreview || undefined,
        }),
      });

      const data = (await res.json()) as {
        booking?: BookingConfirmation;
        bookedSlots?: PublicBookedSlot[];
        error?: string;
      };

      if (Array.isArray(data.bookedSlots)) {
        setBookedSlots(data.bookedSlots);
      }

      if (!res.ok || !data.booking) {
        setSubmitError(data.error || 'Could not complete your booking. Please try again.');
        setSliderResetKey((k) => k + 1);
        setIsSubmitting(false);
        return;
      }

      onBookingConfirmed(data.booking);
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError('Network error while saving your booking. Please try again.');
      setSliderResetKey((k) => k + 1);
      setIsSubmitting(false);
    }
  };

  const handleCopyBookingDetails = async (conf: BookingConfirmation) => {
    const text = [
      'Winged Consultation Booking',
      `To: ${DHARA_EMAIL}`,
      `Client: ${conf.fullName} (${conf.email})`,
      `Date & Time: ${conf.date} · ${conf.time}`,
      `Language: ${conf.language}`,
      `Focus: ${conf.focusAreas.join(', ')}`,
      `Wardrobe: ${conf.wardrobe}`,
      `Fee: ${CONSULTATION_FEE} + ${BOOKING_PLATFORM_FEE} Platform Fees = ${TOTAL_PAYABLE_FEE} Total (${EARLY_BIRD_LABEL})`,
      `Selfie: ${conf.selfieFileName || 'Attached'}`,
      `Notes: ${conf.goals || 'None'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedDetails(true);
      window.setTimeout(() => setCopiedDetails(false), 2500);
    } catch {
      setCopiedDetails(false);
    }
  };

  const focusSummaryText = selectedFocus.length > 0 ? selectedFocus.join(', ') : 'General Styling';
  const displayDate = selectedDateIso ? formatDisplayDate(selectedDateIso) : 'Select date';
  const displayTime = selectedTime24 ? formatTime12hIst(selectedTime24) : 'Select time';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-5 md:px-gutter-xl py-3 md:py-gutter-md flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to Winged home"
              className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-150 ease-out hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary shrink-0"
            >
              <span className="material-symbols-outlined text-title-md md:text-title-lg" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Winged Home"
              className="flex items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <ResilientImage
                src={WINGED_IMAGES.logo}
                alt="Winged logo"
                fallbackLabel="Winged"
                fallbackVariant="logo"
                className="h-9 md:h-10 w-auto object-contain rounded-sm"
              />
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container px-3 py-1 md:px-4 md:py-1.5 font-label text-label-sm tabular-nums whitespace-nowrap shrink-0">
            <span className="material-symbols-outlined hidden sm:inline text-body-md" aria-hidden="true">
              videocam
            </span>
            <span className="sm:hidden">
              <span className="line-through opacity-65 mr-1">{ORIGINAL_FEE}</span>
              {CONSULTATION_FEE}
            </span>
            <span className="hidden sm:inline">
              1:1 Consultation · <span className="line-through opacity-65 mr-1">{ORIGINAL_FEE}</span>
              {CONSULTATION_FEE} ({EARLY_BIRD_LABEL})
            </span>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 md:px-gutter-xl py-6 md:py-gutter-xl">
        {existingConfirmation ? (
          /* Confirmation State */
          <section
            id="booking-confirmed"
            className="max-w-xl mx-auto my-2 md:my-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col items-center text-center gap-gutter-md"
          >
            <div className="relative">
              <ResilientImage
                src={WINGED_IMAGES.stylistDharaAvatar}
                alt="Dhara, Personal Stylist"
                fallbackLabel="Dhara"
                fallbackVariant="avatar"
                className="w-16 h-16 rounded-full object-cover object-top border-2 border-sage-pastel"
              />
              <span className="absolute -bottom-1 -right-1 inline-flex items-center justify-center w-6 h-6 rounded-full bg-sage-pastel text-light-secondary border border-light-surface-container-lowest">
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  check
                </span>
              </span>
            </div>

            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
              Your session with Dhara is booked
            </h1>

            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Your slot for{' '}
              <span className="font-medium text-light-on-surface tabular-nums">
                {existingConfirmation.date} · {existingConfirmation.time}
              </span>{' '}
              is now reserved for <span className="font-medium text-light-on-surface">{existingConfirmation.fullName}</span>. All booking details and your attached selfie have been recorded for{' '}
              <span className="font-medium text-light-primary">{DHARA_EMAIL}</span>.
            </p>

            <div className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md text-left flex flex-col gap-gutter-sm">
              <div className="flex items-start justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">Client</span>
                <span className="font-body text-body-md text-light-on-surface text-right">
                  {existingConfirmation.fullName} ({existingConfirmation.email})
                </span>
              </div>
              <div className="flex items-start justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Session Language
                </span>
                <span className="font-body text-body-md text-light-on-surface text-right">
                  {existingConfirmation.language || 'English'}
                </span>
              </div>
              <div className="flex items-start justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">Wardrobe</span>
                <span className="font-body text-body-md text-light-on-surface text-right">
                  {existingConfirmation.wardrobe}
                </span>
              </div>
              <div className="flex items-start justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">Focus</span>
                <span className="font-body text-body-md text-light-on-surface text-right">
                  {existingConfirmation.focusAreas.join(', ')}
                </span>
              </div>
              <div className="flex items-start justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Selfie Attached
                </span>
                <span className="font-body text-body-md text-light-secondary text-right">
                  Attached{existingConfirmation.selfieFileName ? ` (${existingConfirmation.selfieFileName})` : ''}
                </span>
              </div>
              <div className="flex items-start justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Sent To
                </span>
                <span className="font-body text-body-md text-light-on-surface text-right">
                  {DHARA_EMAIL}
                </span>
              </div>
              <div className="flex items-start justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Fee Paid
                </span>
                <span className="font-body text-body-md text-light-primary text-right tabular-nums">
                  <span className="line-through text-light-on-surface-variant mr-1.5">
                    {ORIGINAL_FEE}
                  </span>
                  {CONSULTATION_FEE} + {BOOKING_PLATFORM_FEE} Platform Fees = <strong>{TOTAL_PAYABLE_FEE}</strong>
                </span>
              </div>
              {existingConfirmation.goals && (
                <div className="flex items-start justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Notes</span>
                  <span className="font-body text-body-md text-light-on-surface text-right max-w-xs">
                    {existingConfirmation.goals}
                  </span>
                </div>
              )}
            </div>

            <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-gutter-sm pt-1">
              <a
                href={buildMailtoHref(existingConfirmation)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-light-secondary text-light-on-secondary px-5 py-2.5 font-label text-label-sm transition-colors duration-150 hover:opacity-90 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  mail
                </span>
                <span>Email Details to {DHARA_EMAIL}</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopyBookingDetails(existingConfirmation)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-2.5 font-label text-label-sm transition-colors duration-150 hover:bg-light-surface-container-low whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {copiedDetails ? 'check' : 'content_copy'}
                </span>
                <span>{copiedDetails ? 'Copied' : 'Copy Summary'}</span>
              </button>
            </div>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center justify-center gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={onBackHome}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-150 hover:bg-light-primary-container whitespace-nowrap"
              >
                Back to Winged
              </button>
              <button
                type="button"
                onClick={onResetConfirmation}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-6 py-3 font-label text-label-lg transition-colors duration-150 hover:bg-light-surface-container-low whitespace-nowrap"
              >
                Book another session
              </button>
            </div>
          </section>
        ) : (
          /* Booking Form Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
            {/* Left: Booking Steps */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg md:gap-gutter-xl">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                  Book your online session with Dhara
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Choose the styling areas you want to focus on, pick an available date (up to 1 month ahead) and an IST slot between 8:00 AM and 10:00 PM, select your preferred language, and attach a well-lit selfie.
                </p>
              </div>

              {/* Step 1: Focus Areas */}
              <section className="flex flex-col gap-gutter-sm md:gap-gutter-md">
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <h2 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                    1. What should we focus on?
                  </h2>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Select one or more
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm md:gap-gutter-md">
                  {FOCUS_CHOICES.map((choice) => {
                    const isActive = selectedFocus.includes(choice.id);
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => toggleFocus(choice.id)}
                        aria-pressed={isActive}
                        className={`text-left rounded-lg p-3.5 md:p-gutter-md flex items-center sm:flex-col sm:items-stretch justify-between gap-gutter-sm sm:gap-gutter-xs transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                          isActive
                            ? 'bg-blush-pastel border-2 border-light-primary'
                            : `bg-light-surface-container-lowest border border-light-outline-variant ${choice.hoverBgClass}`
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-gutter-xs min-w-0">
                          <span className="font-title text-title-md text-light-on-surface">
                            {choice.title}
                          </span>
                          <span className="sm:hidden font-body text-body-md text-light-on-surface-variant">
                            {choice.subtitle}
                          </span>
                          <span
                            className={`hidden sm:inline-block material-symbols-outlined text-title-lg shrink-0 ${
                              isActive ? 'text-light-primary' : 'text-light-on-surface-variant'
                            }`}
                            aria-hidden="true"
                          >
                            {isActive ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                        </div>
                        <span className="hidden sm:block font-body text-body-md text-light-on-surface-variant">
                          {choice.subtitle}
                        </span>
                        <span
                          className={`sm:hidden material-symbols-outlined text-title-lg shrink-0 ${
                            isActive ? 'text-light-primary' : 'text-light-on-surface-variant'
                          }`}
                          aria-hidden="true"
                        >
                          {isActive ? 'check_circle' : 'radio_button_unchecked'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Step 2: Date & Time (Up to 1 month future, 8 AM - 10 PM IST) */}
              <section className="flex flex-col gap-gutter-sm md:gap-gutter-md">
                <div className="flex flex-wrap items-baseline justify-between gap-gutter-xs">
                  <h2 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                    2. Pick a date &amp; time (IST)
                  </h2>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    8:00 AM – 10:00 PM IST · Up to 1 month ahead
                  </span>
                </div>

                {/* Date Presets + Calendar Picker */}
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap gap-gutter-xs md:gap-gutter-sm">
                    {datePresets.map((preset) => {
                      const isActive = selectedDateIso === preset.iso;
                      return (
                        <button
                          key={preset.iso}
                          type="button"
                          onClick={() => setSelectedDateIso(preset.iso)}
                          aria-pressed={isActive}
                          className={`rounded-full px-3.5 md:px-4 py-2 font-label text-label-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                            isActive
                              ? 'bg-light-primary text-light-on-primary'
                              : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-blush-pastel'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm md:gap-gutter-md">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Choose any date (next 1 month)
                      </span>
                      <input
                        id="booking-date"
                        type="date"
                        min={todayIso}
                        max={maxMonthIso}
                        value={selectedDateIso}
                        onChange={(e) => setSelectedDateIso(e.target.value)}
                        className={`w-full rounded-md border px-4 py-2.5 font-body text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-1 tabular-nums ${
                          isDateValid
                            ? 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                            : 'border-light-error focus:border-light-error focus:ring-light-error'
                        }`}
                      />
                    </label>

                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Custom time (IST · 8:00 AM – 10:00 PM)
                      </span>
                      <input
                        id="booking-time"
                        type="time"
                        value={selectedTime24}
                        onChange={(e) => setSelectedTime24(e.target.value)}
                        className={`w-full rounded-md border px-4 py-2.5 font-body text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-1 tabular-nums ${
                          isTimeValid && !isSlotTaken
                            ? 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                            : 'border-light-error focus:border-light-error focus:ring-light-error'
                        }`}
                      />
                    </label>
                  </div>
                </div>

                {/* Quick Time Presets (marks already-booked slots unavailable) */}
                <div className="flex flex-wrap gap-gutter-xs md:gap-gutter-sm">
                  {TIME_PRESETS.map((preset) => {
                    const presetTaken = bookedSlots.find(
                      (s) =>
                        s.dateIso === selectedDateIso &&
                        doesTimeOverlapOneHour(s.time24, preset.value)
                    );
                    const isActive = selectedTime24 === preset.value && !presetTaken;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        disabled={Boolean(presetTaken)}
                        onClick={() => setSelectedTime24(preset.value)}
                        aria-pressed={isActive}
                        title={
                          presetTaken ? 'Already booked' : `Select ${preset.label}`
                        }
                        className={`rounded-full px-3.5 md:px-4 py-2 font-label text-label-sm tabular-nums transition-colors duration-150 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                          presetTaken
                            ? 'border border-light-outline-variant bg-light-surface-container text-light-on-surface-variant/70 line-through cursor-not-allowed'
                            : isActive
                              ? 'bg-light-primary text-light-on-primary'
                              : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-blush-pastel'
                        }`}
                      >
                        {preset.label}
                        {presetTaken ? ` · Booked` : ''}
                      </button>
                    );
                  })}
                </div>

                {/* Reserved / Already Booked Slots Ledger */}
                {bookedSlots.length > 0 && (
                  <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant px-4 py-3 flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface">
                      {slotsForSelectedDate.length > 0
                        ? `Already booked on ${displayDate} (unavailable):`
                        : 'Already booked slots (unavailable):'}
                    </span>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {(slotsForSelectedDate.length > 0 ? slotsForSelectedDate : bookedSlots).map(
                        (slot) => (
                          <span
                            key={slot.slotKey}
                            className="font-body text-body-md text-light-on-surface-variant tabular-nums"
                          >
                            {slot.date} · {slot.time} —{' '}
                            <span className="font-medium text-light-on-surface">Booked</span>
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Red Auto-Rejection Messages */}
                {!isDateValid && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container border border-light-error text-light-on-error-container px-4 py-3 font-body text-body-md flex items-start gap-gutter-sm"
                  >
                    <span className="material-symbols-outlined text-title-md mt-0.5 shrink-0" aria-hidden="true">
                      error
                    </span>
                    <span>
                      Booking rejected: Please pick a date between {formatDisplayDate(todayIso)} and{' '}
                      {formatDisplayDate(maxMonthIso)} (up to 1 month ahead). Payment swipe is locked.
                    </span>
                  </div>
                )}

                {!isTimeValid && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container border border-light-error text-light-on-error-container px-4 py-3 font-body text-body-md flex items-start gap-gutter-sm"
                  >
                    <span className="material-symbols-outlined text-title-md mt-0.5 shrink-0" aria-hidden="true">
                      block
                    </span>
                    <span>
                      Booking rejected: Selected time ({displayTime || 'invalid'}) is outside Dhara&apos;s consultation hours (8:00 AM – 10:00 PM IST). Payment swipe is locked until you select an IST time between 8:00 AM and 10:00 PM.
                    </span>
                  </div>
                )}

                {isDateValid && isTimeValid && bookedSlotMatch && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container border border-light-error text-light-on-error-container px-4 py-3 font-body text-body-md flex items-start gap-gutter-sm"
                  >
                    <span className="material-symbols-outlined text-title-md mt-0.5 shrink-0" aria-hidden="true">
                      event_busy
                    </span>
                    <span>
                      Slot unavailable: {bookedSlotMatch.date} at {bookedSlotMatch.time} is already booked (full 1-hour session window blocked). Please choose another time at least 1 hour apart or pick another date.
                    </span>
                  </div>
                )}
              </section>

              {/* Step 3: Client Details, Language, Wardrobe & Selfie Upload */}
              <section className="flex flex-col gap-gutter-sm md:gap-gutter-md">
                <h2 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                  3. Your details, language &amp; selfie
                </h2>

                {/* Consultation Language Selector */}
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm md:text-label-lg text-light-on-surface">
                    Consultation language
                  </span>
                  <div className="flex flex-wrap gap-gutter-xs md:gap-gutter-sm">
                    {LANGUAGE_OPTIONS.map((lang) => {
                      const isActive = selectedLanguage === lang;
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setSelectedLanguage(lang)}
                          aria-pressed={isActive}
                          className={`rounded-full px-4 py-2 font-label text-label-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                            isActive
                              ? 'bg-light-primary text-light-on-primary'
                              : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-blush-pastel'
                          }`}
                        >
                          {lang}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Wardrobe Preference */}
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm md:text-label-lg text-light-on-surface">
                    Wardrobe preference
                  </span>
                  <div className="flex flex-wrap gap-gutter-xs md:gap-gutter-sm">
                    {WARDROBE_OPTIONS.map((option) => {
                      const isActive = selectedWardrobe === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setSelectedWardrobe(option)}
                          aria-pressed={isActive}
                          className={`rounded-full px-4 py-2 font-label text-label-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary ${
                            isActive
                              ? 'bg-light-secondary text-light-on-secondary'
                              : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-sage-pastel'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm md:gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm md:text-label-lg text-light-on-surface">
                      Full name
                    </span>
                    <input
                      id="client-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Rohan Kulkarni"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm md:text-label-lg text-light-on-surface">
                      Email address
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-title-lg pointer-events-none"
                        aria-hidden="true"
                      >
                        mail
                      </span>
                      <input
                        id="client-email"
                        type="email"
                        inputMode="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="rohan@example.com"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest pl-11 pr-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </div>
                  </label>
                </div>

                {/* Required Good-Lighting Selfie Upload */}
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-gutter-xs">
                    <span className="font-label text-label-sm md:text-label-lg text-light-on-surface">
                      Attach a selfie in good lighting <span className="text-light-primary">*</span>
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Required for color &amp; face analysis
                    </span>
                  </div>

                  <div
                    className={`rounded-lg border p-gutter-md flex flex-col gap-gutter-sm transition-colors duration-150 ${
                      selfieStatus === 'verified'
                        ? 'bg-sage-pastel/40 border-light-secondary'
                        : selfieStatus === 'error'
                          ? 'bg-light-error-container/35 border-light-error'
                          : 'bg-light-surface-container-lowest border-light-outline-variant'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        {selfiePreview ? (
                          <img
                            src={selfiePreview}
                            alt="Uploaded selfie preview"
                            className="w-14 h-14 rounded-lg object-cover border border-light-outline-variant shrink-0"
                          />
                        ) : (
                          <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-blush-pastel text-light-primary shrink-0">
                            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                              photo_camera
                            </span>
                          </span>
                        )}

                        <div className="flex flex-col">
                          <span className="font-title text-title-md text-light-on-surface">
                            {selfieStatus === 'verified'
                              ? 'Selfie attached'
                              : selfieStatus === 'processing'
                                ? 'Preparing selfie…'
                                : 'Upload a clear, well-lit selfie'}
                          </span>
                          <span className="font-body text-body-md text-light-on-surface-variant">
                            Face natural window or bright indoor light without heavy filters.
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-gutter-xs shrink-0">
                        <input
                          ref={fileInputRef}
                          id="selfie-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleSelfieSelect}
                          className="sr-only"
                        />
                        <label
                          htmlFor="selfie-upload"
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-sm cursor-pointer transition-colors duration-150 hover:bg-light-primary-container whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            upload
                          </span>
                          <span>{selfiePreview ? 'Change Photo' : 'Upload Selfie'}</span>
                        </label>
                        {selfieStatus !== 'idle' && selfieStatus !== 'processing' && (
                          <button
                            type="button"
                            onClick={clearSelfie}
                            aria-label="Remove selfie"
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              close
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      Safety notice: Uploading inappropriate, explicit, or abusive images is strictly prohibited. Any inappropriate images found will be reported to the authorities.
                    </p>

                    {selfieStatus === 'verified' && selfieMessage && (
                      <div className="rounded-md bg-sage-pastel text-light-on-secondary-container px-3.5 py-2.5 font-body text-body-md flex items-center gap-gutter-sm">
                        <span className="material-symbols-outlined text-title-md text-light-secondary shrink-0" aria-hidden="true">
                          verified
                        </span>
                        <span>{selfieMessage}</span>
                      </div>
                    )}

                    {selfieStatus === 'error' && selfieMessage && (
                      <div
                        role="alert"
                        className="rounded-md bg-light-error-container border border-light-error text-light-on-error-container px-3.5 py-2.5 font-body text-body-md flex items-start gap-gutter-sm"
                      >
                        <span className="material-symbols-outlined text-title-md mt-0.5 shrink-0" aria-hidden="true">
                          warning
                        </span>
                        <span>{selfieMessage}</span>
                      </div>
                    )}
                  </div>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm md:text-label-lg text-light-on-surface">
                    Goals or upcoming occasion (optional)
                  </span>
                  <textarea
                    rows={2}
                    value={goals}
                    onChange={(e) => setGoals(e.target.value)}
                    placeholder="Building a breathable workwear capsule and finding colors that suit my undertone."
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container border border-light-error text-light-on-error-container px-4 py-3 font-body text-body-md flex items-start gap-gutter-sm"
                  >
                    <span className="material-symbols-outlined text-title-md mt-0.5 shrink-0" aria-hidden="true">
                      error
                    </span>
                    <span>{submitError}</span>
                  </div>
                )}
              </section>
            </div>

            {/* Right: Summary Card */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <article className="rounded-xl bg-light-surface-container-low lg:bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
                <header className="flex items-center justify-between lg:justify-start gap-gutter-sm lg:gap-gutter-md pb-0 lg:pb-gutter-md lg:border-b lg:border-light-outline-variant">
                  <div className="flex items-center gap-gutter-sm lg:gap-gutter-md">
                    <ResilientImage
                      src={WINGED_IMAGES.stylistDharaAvatar}
                      alt="Dhara, Personal Stylist"
                      fallbackLabel="Dhara"
                      fallbackVariant="avatar"
                      className="w-10 h-10 lg:w-14 lg:h-14 rounded-full object-cover object-top border border-light-outline-variant shrink-0"
                    />
                    <div>
                      <h2 className="font-title text-title-md lg:text-title-lg text-light-on-surface">
                        Session with Dhara
                      </h2>
                      <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                        <span className="lg:hidden">
                          {displayDate} · {displayTime}
                        </span>
                        <span className="hidden lg:inline">60 min · Virtual Google Meet</span>
                      </p>
                    </div>
                  </div>
                  <div className="lg:hidden flex flex-col items-end shrink-0 tabular-nums">
                    <span className="font-label text-label-sm text-light-on-surface-variant line-through">
                      {ORIGINAL_FEE}
                    </span>
                    <span className="font-headline text-headline-md text-light-primary">
                      {TOTAL_PAYABLE_FEE}
                    </span>
                  </div>
                </header>

                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Focus</span>
                    <span className="font-body text-body-md text-light-on-surface text-right">
                      {focusSummaryText}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Date &amp; Time
                    </span>
                    <span
                      className={`font-body text-body-md text-right tabular-nums ${
                        isScheduleRejected ? 'text-light-error font-medium' : 'text-light-on-surface'
                      }`}
                    >
                      {displayDate} · {displayTime}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Language
                    </span>
                    <span className="font-body text-body-md text-light-on-surface text-right">
                      {selectedLanguage}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Wardrobe
                    </span>
                    <span className="font-body text-body-md text-light-on-surface text-right">
                      {selectedWardrobe}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Lighting Selfie
                    </span>
                    <span
                      className={`font-body text-body-md text-right ${
                        isSelfieAttached
                          ? 'text-light-secondary font-medium'
                          : selfieStatus === 'error'
                            ? 'text-light-error font-medium'
                            : 'text-light-on-surface-variant'
                      }`}
                    >
                      {isSelfieAttached
                        ? 'Attached'
                        : selfieStatus === 'processing'
                          ? 'Processing…'
                          : 'Required'}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Sent To
                    </span>
                    <span className="font-body text-body-md text-light-on-surface text-right truncate max-w-[200px]">
                      {DHARA_EMAIL}
                    </span>
                  </div>
                </div>

                <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-xs">
                  <div className="flex items-baseline justify-between gap-gutter-sm tabular-nums">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Consultation Fee ({EARLY_BIRD_LABEL})
                    </span>
                    <span className="font-body text-body-md text-light-on-surface">
                      <span className="line-through text-light-on-surface-variant mr-1.5">
                        {ORIGINAL_FEE}
                      </span>
                      {CONSULTATION_FEE}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-gutter-sm tabular-nums">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Platform Fees
                    </span>
                    <span className="font-body text-body-md text-light-on-surface">
                      +{BOOKING_PLATFORM_FEE}
                    </span>
                  </div>
                  <div className="pt-gutter-xs border-t border-light-outline-variant/60 flex items-baseline justify-between gap-gutter-sm tabular-nums">
                    <span className="font-title text-title-md text-light-on-surface">
                      Total Payable
                    </span>
                    <span className="font-headline text-headline-md text-light-primary">
                      {TOTAL_PAYABLE_FEE}
                    </span>
                  </div>
                </div>

                <footer className="flex flex-col gap-gutter-sm">
                  <SlideToPay
                    amountLabel={TOTAL_PAYABLE_FEE}
                    originalAmountLabel={ORIGINAL_FEE}
                    locked={isSliderLocked}
                    lockReason={lockReason}
                    lockTone={lockTone}
                    resetKey={sliderResetKey}
                    onComplete={handleConfirm}
                  />
                  <p className="font-label text-label-sm text-light-on-surface-variant text-center">
                    Free reschedule up to 24 hours before your session
                  </p>
                </footer>
              </article>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

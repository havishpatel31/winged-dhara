export interface ServiceItem {
  id: FocusOption;
  title: string;
  subtitle: string;
  descriptionDesktop: string;
  descriptionMobile: string;
  icon: string;
  cardBgClass: string;
  iconBgClass: string;
  iconTextClass: string;
}

export type FocusOption =
  | 'Color Analysis'
  | 'Body & Face Shape'
  | 'Wardrobe Audit'
  | 'Personal Shopping';

export type WardrobePreference = 'Menswear' | 'Womenswear' | 'Gender-Neutral / Mix';

export type ConsultationLanguage = 'English' | 'Gujarati' | 'Hindi';

export interface FocusChoice {
  id: FocusOption;
  title: string;
  subtitle: string;
  hoverBgClass: string;
}

export interface ProcessStep {
  number: number;
  title: string;
  description: string;
  icon: string;
  iconColorClass: string;
}

export const WINGED_IMAGES = {
  logo: 'https://lh3.googleusercontent.com/aida/ALJJyrBEZhuKq2Zajrdyr1B6c6yga2WntoG1K4zKHFa_dfLhPJC7xDaGFFJtpwKcAJ9yqoMaLTX3Lcmvu7xPDHXfrRyOGjUcWKeM5MKIjOyuqeMlBoYC7yY0efIeThrTOPF2ypswMGMKRgKwXeg2gHH4xPtb49NaHf-pARTowMpAp6dXZPJtln_NXHsK7i2bcFR4u543Ma64v0_HRmTyybYuVtFTFAdkDMHA7rJpo330JNGwSeg4QiErGG2RVzbo',
  heroFlatlay:
    'https://lh3.googleusercontent.com/aida/ALJJyrBnifwQ-1-JEfsGiUMLb-V6J8j4Gc84Sk4e9tnKkdk865t-9hj3b1KnWR4xU3hHzDpxwKB6-XoeMee5Y-COZDQF35I_MfX06STwTC3Mbf5JRDsDNuO7yj3NEyVBvK34HbTs6wtxzRy4cfxC8c_F6d_6XeBwoFXWoq1QWWp4k5ZuMfQg2cFF38zECouyKxEpdKi1TClBlyre3FLHQSJEc7dA09jSfBMxF-rqdhCdr4KWe9Tjz71K3lhVJwNnY2HBaQ',
  stylistDhara: '/assets/aistudio/IMG-20260513-WA0002_c5f026b7.jpg',
  stylistDharaAvatar: '/assets/aistudio/IMG-20260513-WA0002_c5f026b7.jpg',
} as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'Color Analysis',
    title: 'Color Analysis',
    subtitle: 'Undertone & Shade Mapping',
    descriptionDesktop:
      'Finding out which specific color palette and shades match your skin undertone — so clothing, accessories, and grooming naturally brighten your complexion.',
    descriptionMobile:
      'Finding out which specific color palette and shades match your skin undertone.',
    icon: 'palette',
    cardBgClass: 'bg-blush-pastel',
    iconBgClass: 'bg-light-surface-container-lowest',
    iconTextClass: 'text-light-primary',
  },
  {
    id: 'Body & Face Shape',
    title: 'Body & Face Shape Analysis',
    subtitle: 'Proportions, Cuts & Grooming',
    descriptionDesktop:
      'Identifying silhouettes, cuts, necklines, eyewear, and hairstyles that flatter your build and proportions across casual, formal, and ethnic wear.',
    descriptionMobile:
      'Identifying silhouettes, cuts, and hairstyles that flatter your build.',
    icon: 'accessibility_new',
    cardBgClass: 'bg-sage-pastel',
    iconBgClass: 'bg-light-surface-container-lowest',
    iconTextClass: 'text-light-secondary',
  },
  {
    id: 'Wardrobe Audit',
    title: 'Wardrobe Audit / Decluttering',
    subtitle: 'Closet Curation & Outfits',
    descriptionDesktop:
      'Sorting through your existing closet together to keep what works, suggest tailoring tweaks, and build effortless mix-and-match outfits.',
    descriptionMobile:
      'Sorting through your existing closet to build mix-and-match outfits.',
    icon: 'checkroom',
    cardBgClass: 'bg-lavender-pastel',
    iconBgClass: 'bg-light-surface-container-lowest',
    iconTextClass: 'text-light-tertiary',
  },
  {
    id: 'Personal Shopping',
    title: 'Personal Shopping',
    subtitle: 'Intentional Store & Online Picks',
    descriptionDesktop:
      'Guiding you through local boutiques or curated online stores with direct links and a focused shopping list tailored to your budget and career needs.',
    descriptionMobile:
      'Guiding you through local boutiques or online stores to make intentional purchases.',
    icon: 'shopping_bag',
    cardBgClass: 'bg-light-surface-container-lowest',
    iconBgClass: 'bg-blush-pastel',
    iconTextClass: 'text-light-primary',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: 1,
    title: '1. Pick your focus & time',
    description:
      'Select your priority areas — color, silhouette, closet audit, or shopping — and reserve a 60-minute video slot.',
    icon: 'edit_note',
    iconColorClass: 'text-light-primary',
  },
  {
    number: 2,
    title: '2. Live 1:1 session with Dhara',
    description:
      'Meet online via Google Meet for undertone assessment, live closet review, and tailored outfit recommendations.',
    icon: 'video_chat',
    iconColorClass: 'text-light-secondary',
  },
  {
    number: 3,
    title: '3. Your personal style guide',
    description:
      'Walk away with your custom color swatch palette, flattering cut notes, and curated shopping links.',
    icon: 'auto_awesome',
    iconColorClass: 'text-light-tertiary',
  },
];

export const FOCUS_CHOICES: FocusChoice[] = [
  {
    id: 'Color Analysis',
    title: 'Color Analysis',
    subtitle: 'Undertone & personal palette',
    hoverBgClass: 'hover:bg-blush-pastel',
  },
  {
    id: 'Body & Face Shape',
    title: 'Body & Face Shape',
    subtitle: 'Silhouettes, cuts & hairstyles',
    hoverBgClass: 'hover:bg-sage-pastel',
  },
  {
    id: 'Wardrobe Audit',
    title: 'Wardrobe Audit',
    subtitle: 'Closet declutter & outfit pairings',
    hoverBgClass: 'hover:bg-lavender-pastel',
  },
  {
    id: 'Personal Shopping',
    title: 'Personal Shopping',
    subtitle: 'Curated store & online picks',
    hoverBgClass: 'hover:bg-blush-pastel',
  },
];

export const TIME_PRESETS = [
  { value: '09:00', label: '9:00 AM IST' },
  { value: '11:00', label: '11:00 AM IST' },
  { value: '14:00', label: '2:00 PM IST' },
  { value: '16:30', label: '4:30 PM IST' },
  { value: '19:00', label: '7:00 PM IST' },
  { value: '21:30', label: '9:30 PM IST' },
] as const;

export const WARDROBE_OPTIONS: WardrobePreference[] = [
  'Menswear',
  'Womenswear',
  'Gender-Neutral / Mix',
];

export const LANGUAGE_OPTIONS: ConsultationLanguage[] = ['English', 'Gujarati', 'Hindi'];

export const ORIGINAL_FEE = '₹10,000';
export const CONSULTATION_FEE = '₹3,000';
export const BOOKING_PLATFORM_FEE = '₹75';
export const TOTAL_PAYABLE_FEE = '₹3,075';
export const EARLY_BIRD_LABEL = 'Early Bird Offer';

export const MIN_IST_MINUTES = 8 * 60; // 08:00 AM IST
export const MAX_IST_MINUTES = 22 * 60; // 10:00 PM IST

export function getIstTodayDate(): Date {
  const now = new Date();
  const istString = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const [year, month, day] = istString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(base: Date, days: number): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function addOneMonth(base: Date): Date {
  const targetMonth = base.getMonth() + 1;
  const copy = new Date(base.getFullYear(), targetMonth, base.getDate());
  // Clamp if target month has fewer days (e.g. Jan 31 -> Feb 28)
  if (copy.getMonth() !== targetMonth % 12) {
    return new Date(base.getFullYear(), targetMonth + 1, 0);
  }
  return copy;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function formatTime12hIst(time24: string): string {
  if (!time24 || !time24.includes(':')) return '';
  const [hStr, mStr] = time24.split(':');
  const hours = Number(hStr);
  const minutes = Number(mStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time24;
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${String(minutes).padStart(2, '0')} ${period} IST`;
}

export function parseTimeToMinutes(time24: string): number | null {
  if (!time24 || !time24.includes(':')) return null;
  const [hStr, mStr] = time24.split(':');
  const hours = Number(hStr);
  const minutes = Number(mStr);
  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return hours * 60 + minutes;
}

export function isTimeWithinIstWindow(time24: string): boolean {
  const mins = parseTimeToMinutes(time24);
  if (mins === null) return false;
  return mins >= MIN_IST_MINUTES && mins <= MAX_IST_MINUTES;
}

export function doesTimeOverlapOneHour(time24A: string, time24B: string): boolean {
  const minsA = parseTimeToMinutes(time24A);
  const minsB = parseTimeToMinutes(time24B);
  if (minsA === null || minsB === null) return false;
  return Math.abs(minsA - minsB) < 60;
}

export function getDatePresetOptions(today: Date) {
  return [1, 2, 3, 7].map((offset) => {
    const dt = addDays(today, offset);
    const iso = formatIsoDate(dt);
    return {
      iso,
      label: formatDisplayDate(iso),
    };
  });
}

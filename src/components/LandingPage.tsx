import {
  CONSULTATION_FEE,
  EARLY_BIRD_LABEL,
  FocusOption,
  ORIGINAL_FEE,
  PROCESS_STEPS,
  SERVICES,
  WINGED_IMAGES,
} from '../data/wingedData';
import { ResilientImage } from './ResilientImage';

interface LandingPageProps {
  onStartBooking: (initialFocus?: FocusOption) => void;
  hasExistingBooking?: boolean;
  onViewConfirmation?: () => void;
}

export function LandingPage({
  onStartBooking,
  hasExistingBooking = false,
  onViewConfirmation,
}: LandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Site Navigation — 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-5 md:px-gutter-xl py-3 md:py-gutter-md flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
          <a
            href="#top"
            className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm"
            aria-label="Winged Home"
          >
            <ResilientImage
              src={WINGED_IMAGES.logo}
              alt="Winged logo"
              fallbackLabel="Winged"
              fallbackVariant="logo"
              className="h-10 md:h-12 w-auto object-contain rounded-sm"
            />
          </a>

          <nav className="hidden md:flex items-center gap-gutter-lg" aria-label="Primary">
            <a
              href="#services"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Services
            </a>
            <a
              href="#about-dhara"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              About Dhara
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-4 py-2 md:px-6 md:py-3 font-label text-label-sm md:text-label-lg transition-colors duration-150 ease-out hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary tabular-nums whitespace-nowrap shrink-0"
            >
              <span className="md:hidden">Book · {CONSULTATION_FEE}</span>
              <span className="hidden md:inline">Book Consultation — {CONSULTATION_FEE}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 flex flex-col">
        {/* Existing Booking Banner (shown only after a confirmed booking in this browser) */}
        {hasExistingBooking && onViewConfirmation && (
          <div className="bg-sage-pastel border-b border-light-outline-variant">
            <div className="max-w-6xl mx-auto px-5 md:px-gutter-xl py-2.5 flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm font-label text-label-sm md:text-label-lg text-light-on-surface">
                <span className="material-symbols-outlined text-light-secondary text-title-md" aria-hidden="true">
                  event_available
                </span>
                <span>You have a confirmed online consultation with Dhara.</span>
              </div>
              <button
                type="button"
                onClick={onViewConfirmation}
                className="font-label text-label-sm md:text-label-lg text-light-primary underline underline-offset-4 hover:text-light-primary-container whitespace-nowrap shrink-0"
              >
                View booking
              </button>
            </div>
          </div>
        )}

        {/* Hero Section */}
        <section className="max-w-6xl w-full mx-auto px-5 md:px-gutter-xl py-8 md:py-section">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg md:gap-gutter-xl md:items-center">
            <div className="md:col-span-6 flex flex-col items-start gap-gutter-md md:gap-gutter-lg">
              <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container px-3.5 py-1.5 md:px-4 md:py-2 font-label text-label-sm">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  videocam
                </span>
                <span className="md:hidden">Online Styling · All Genders</span>
                <span className="hidden md:inline">Online Personal Styling · All Genders</span>
              </span>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                Personal style, tailored to your life.
              </h1>

              <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Work 1:1 online with Dhara to discover your best colors, flattering silhouettes, and an intentional wardrobe you feel confident wearing every day.
              </p>

              {/* Desktop CTAs */}
              <div className="hidden md:flex flex-col items-start gap-gutter-xs pt-2">
                <div className="flex flex-wrap items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => onStartBooking()}
                    className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-150 ease-out hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary tabular-nums whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      calendar_month
                    </span>
                    <span>
                      Book Online Session —{' '}
                      <span className="line-through opacity-75 mr-1">{ORIGINAL_FEE}</span>
                      {CONSULTATION_FEE}
                    </span>
                  </button>

                  <a
                    href="#services"
                    className="inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-6 py-3 font-label text-label-lg transition-colors duration-150 ease-out hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0"
                  >
                    Explore Services
                  </a>
                </div>
                <span className="font-label text-label-sm text-light-primary pl-2 tabular-nums">
                  {EARLY_BIRD_LABEL} · Save ₹7,000 on 60-min 1:1 video consultations
                </span>
              </div>
            </div>

            <div className="md:col-span-6">
              <div className="rounded-xl bg-blush-pastel p-3 md:p-gutter-md border border-light-outline-variant">
                <ResilientImage
                  src={WINGED_IMAGES.heroFlatlay}
                  alt="Curated gender-neutral linen wardrobe and pastel fabric swatches in Dhara's studio"
                  fallbackLabel="Curated Wardrobe & Color Swatches"
                  className="w-full h-56 md:h-96 object-cover rounded-lg"
                />
              </div>
            </div>

            {/* Mobile CTAs */}
            <div className="flex md:hidden flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => onStartBooking()}
                className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-6 py-3.5 font-label text-label-lg transition-colors duration-150 ease-out hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary tabular-nums whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  calendar_month
                </span>
                <span>
                  Book Session — <span className="line-through opacity-75 mr-1">{ORIGINAL_FEE}</span>
                  {CONSULTATION_FEE}
                </span>
              </button>
              <span className="font-label text-label-sm text-light-primary text-center tabular-nums">
                {EARLY_BIRD_LABEL} · Save ₹7,000
              </span>

              <a
                href="#services"
                className="w-full inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-6 py-3 font-label text-label-lg transition-colors duration-150 ease-out hover:bg-light-surface-container-low whitespace-nowrap"
              >
                Explore Services
              </a>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section
          id="services"
          className="bg-light-surface-container-low border-y border-light-outline-variant py-8 md:py-section"
        >
          <div className="max-w-6xl mx-auto px-5 md:px-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm md:gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm max-w-prose">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                  Four pillars of your personal style
                </h2>
                <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty">
                  <span className="md:hidden">
                    Tailored guidance in a 60-minute virtual consultation ({EARLY_BIRD_LABEL}:{' '}
                    <span className="line-through">{ORIGINAL_FEE}</span> {CONSULTATION_FEE}).
                  </span>
                  <span className="hidden md:inline">
                    Every online consultation covers the areas you need most — whether you are refreshing a work wardrobe, dressing for an occasion, or starting from scratch.
                  </span>
                </p>
              </div>
              <span className="hidden md:inline font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                60 MIN VIDEO · <span className="line-through opacity-70">{ORIGINAL_FEE}</span>{' '}
                <span className="text-light-primary">{CONSULTATION_FEE}</span> ({EARLY_BIRD_LABEL})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md md:gap-gutter-lg items-stretch">
              {SERVICES.map((service) => (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => onStartBooking(service.id)}
                  className={`group h-full text-left rounded-xl ${service.cardBgClass} border border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-sm md:gap-gutter-md transition-[transform,border-color] duration-150 ease-out hover:-translate-y-0.5 hover:border-light-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary`}
                >
                  <div className="w-full flex items-start justify-between gap-gutter-sm">
                    <div>
                      <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                        {service.title}
                      </h3>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {service.subtitle}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full ${service.iconBgClass} ${service.iconTextClass} shrink-0`}
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        {service.icon}
                      </span>
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    <span className="md:hidden">{service.descriptionMobile}</span>
                    <span className="hidden md:inline">{service.descriptionDesktop}</span>
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Meet Dhara Section */}
        <section
          id="about-dhara"
          className="max-w-6xl w-full mx-auto px-5 md:px-gutter-xl py-8 md:py-section"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md md:gap-gutter-xl items-center">
            <div className="md:col-span-5">
              <div className="rounded-xl bg-light-surface-container p-3 md:p-gutter-md border border-light-outline-variant">
                <ResilientImage
                  src={WINGED_IMAGES.stylistDhara}
                  alt="Dhara, Personal Stylist and Image Consultant at Winged"
                  fallbackLabel="Dhara · Personal Stylist"
                  className="w-full h-72 md:h-96 object-cover object-top rounded-lg"
                />
              </div>
            </div>

            <div className="md:col-span-7 flex flex-col items-start gap-gutter-md">
              <span className="inline-flex items-center rounded-full bg-blush-pastel text-light-primary px-3.5 py-1 md:px-4 md:py-1.5 font-label text-label-sm">
                <span className="md:hidden">Personal &amp; Image Consultant</span>
                <span className="hidden md:inline">Your Fashion &amp; Image Consultant</span>
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                <span className="md:hidden">Meet Dhara</span>
                <span className="hidden md:inline">Meet Dhara, founder of Winged</span>
              </h2>
              <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty">
                As a personal stylist and image consultant, Dhara works closely with clients across all genders to align how they dress with their personality, body type, and career goals — from outfits and accessories to personal grooming and hairstyles.
              </p>
              <p className="hidden md:block font-body text-body-md text-light-on-surface-variant text-pretty">
                Rather than chasing fleeting trends, every consultation starts by understanding your real wardrobe and lifestyle so getting dressed feels calm, clear, and unmistakably yours.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works + Consultation Pricing */}
        <section
          id="how-it-works"
          className="bg-light-surface-container border-t border-light-outline-variant py-8 md:py-section"
        >
          <div className="max-w-6xl mx-auto px-5 md:px-gutter-xl grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-start">
            <div className="md:col-span-7 flex flex-col gap-gutter-lg">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                How your online consultation works
              </h2>
              <div className="flex flex-col gap-gutter-md">
                {PROCESS_STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-start gap-gutter-md"
                  >
                    <span
                      className={`material-symbols-outlined ${step.iconColorClass} text-title-lg mt-0.5 shrink-0`}
                      aria-hidden="true"
                    >
                      {step.icon}
                    </span>
                    <div>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {step.title}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-5">
              <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md">
                <header className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      Online Consultation
                    </h3>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      60-minute 1:1 Google Meet session
                    </p>
                  </div>
                  <div className="flex flex-col items-end shrink-0 tabular-nums">
                    <div className="flex items-baseline gap-2">
                      <span className="font-body text-body-md text-light-on-surface-variant line-through">
                        {ORIGINAL_FEE}
                      </span>
                      <span className="font-headline text-headline-md text-light-primary">
                        {CONSULTATION_FEE}
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-light-secondary">
                      {EARLY_BIRD_LABEL}
                    </span>
                  </div>
                </header>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Includes personalized color &amp; silhouette guidance, wardrobe review, and a follow-up summary with curated shopping picks.
                </p>
                <footer className="pt-1 md:pt-2">
                  <button
                    type="button"
                    onClick={() => onStartBooking()}
                    className="w-full inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-150 ease-out hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary tabular-nums whitespace-nowrap"
                  >
                    Book Online Session — {CONSULTATION_FEE}
                  </button>
                </footer>
              </article>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-5 md:px-gutter-xl py-gutter-md md:py-gutter-lg flex items-center justify-between gap-gutter-md">
          <span className="font-label text-label-sm md:font-body md:text-body-md text-light-on-surface-variant">
            <span className="md:hidden">Winged · Dhara</span>
            <span className="hidden md:inline">Winged · Online Personal Styling by Dhara</span>
          </span>
          <span className="font-label text-label-sm md:font-mono md:text-mono-sm text-light-on-surface-variant tabular-nums">
            <span className="line-through opacity-70 mr-1.5">{ORIGINAL_FEE}</span>
            <span className="text-light-primary">{CONSULTATION_FEE}</span> · {EARLY_BIRD_LABEL}
          </span>
        </div>
      </footer>
    </div>
  );
}

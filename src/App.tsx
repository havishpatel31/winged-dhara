import { useEffect, useState } from 'react';
import { BookingConfirmation, BookingPage } from './components/BookingPage';
import { LandingPage } from './components/LandingPage';
import { PinkCursorFollower } from './components/PinkCursorFollower';
import { FocusOption } from './data/wingedData';

type ActiveRoute = 'landing' | 'booking';

const STORAGE_KEY = 'winged_latest_booking';

function readStoredConfirmation(): BookingConfirmation | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BookingConfirmation;
    if (parsed && parsed.referenceId && parsed.date && parsed.time) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>(() =>
    window.location.hash === '#/book' ? 'booking' : 'landing'
  );
  const [initialFocus, setInitialFocus] = useState<FocusOption | undefined>(undefined);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(() =>
    readStoredConfirmation()
  );

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash === '#/book' ? 'booking' : 'landing');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    document.title =
      route === 'booking'
        ? 'Book Online Consultation — Winged'
        : 'Winged — Personal Styling by Dhara';
  }, [route]);

  const navigateToBooking = (focus?: FocusOption, showConfirmation = false) => {
    if (!showConfirmation) {
      setInitialFocus(focus);
    }
    if (!showConfirmation && confirmation) {
      setConfirmation(null);
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    }
    window.location.hash = '#/book';
    setRoute('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = () => {
    window.location.hash = '';
    setRoute('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookingConfirmed = (nextConfirmation: BookingConfirmation) => {
    setConfirmation(nextConfirmation);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextConfirmation));
    } catch {
      // ignore storage errors
    }
  };

  const handleResetConfirmation = () => {
    setConfirmation(null);
    setInitialFocus(undefined);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <>
      <PinkCursorFollower />
      {route === 'booking' ? (
        <BookingPage
          initialFocus={initialFocus}
          existingConfirmation={confirmation}
          onBackHome={navigateHome}
          onBookingConfirmed={handleBookingConfirmed}
          onResetConfirmation={handleResetConfirmation}
        />
      ) : (
        <LandingPage
          onStartBooking={(focus) => navigateToBooking(focus, false)}
          hasExistingBooking={Boolean(confirmation)}
          onViewConfirmation={() => navigateToBooking(undefined, true)}
        />
      )}
    </>
  );
}

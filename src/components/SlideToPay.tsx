import React, { useEffect, useRef, useState } from 'react';

interface SlideToPayProps {
  amountLabel: string;
  originalAmountLabel: string;
  locked: boolean;
  lockReason: string | null;
  lockTone?: 'error' | 'neutral';
  resetKey?: number;
  onComplete: () => void;
}

export function SlideToPay({
  amountLabel,
  originalAmountLabel,
  locked,
  lockReason,
  lockTone = 'neutral',
  resetKey = 0,
  onComplete,
}: SlideToPayProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 1
  const [completed, setCompleted] = useState(false);
  const dragStartX = useRef(0);
  const maxTravelRef = useRef(0);

  const THUMB_SIZE = 48;
  const TRACK_PADDING = 4;

  useEffect(() => {
    if (locked || resetKey > 0) {
      setDragging(false);
      setProgress(0);
      setCompleted(false);
    }
  }, [locked, resetKey]);

  const computeMaxTravel = () => {
    if (!trackRef.current) return 200;
    return Math.max(1, trackRef.current.clientWidth - THUMB_SIZE - TRACK_PADDING * 2);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (locked || completed) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    maxTravelRef.current = computeMaxTravel();
    dragStartX.current = e.clientX - progress * maxTravelRef.current;
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || locked || completed) return;
    const delta = e.clientX - dragStartX.current;
    const next = Math.max(0, Math.min(1, delta / maxTravelRef.current));
    setProgress(next);
  };

  const finishDrag = () => {
    if (!dragging) return;
    setDragging(false);
    if (progress >= 0.85 && !locked) {
      setProgress(1);
      setCompleted(true);
      window.setTimeout(() => {
        onComplete();
      }, 180);
    } else {
      setProgress(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (locked || completed) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
      e.preventDefault();
      setProgress(1);
      setCompleted(true);
      window.setTimeout(() => {
        onComplete();
      }, 180);
    }
  };

  const maxTravel = trackRef.current
    ? Math.max(1, trackRef.current.clientWidth - THUMB_SIZE - TRACK_PADDING * 2)
    : 220;

  return (
    <div className="flex flex-col gap-gutter-xs">
      <div
        ref={trackRef}
        role="slider"
        tabIndex={locked ? -1 : 0}
        aria-label={`Slide to pay ${amountLabel}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-disabled={locked}
        onKeyDown={handleKeyDown}
        className={`relative h-14 w-full rounded-full border select-none overflow-hidden flex items-center transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
          locked
            ? lockTone === 'error'
              ? 'bg-light-error-container/50 border-light-error/50 cursor-not-allowed'
              : 'bg-light-surface-container border-light-outline-variant cursor-not-allowed'
            : 'bg-blush-pastel border-light-primary/40 cursor-grab active:cursor-grabbing'
        }`}
      >
        {/* Active swipe progress fill */}
        {!locked && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-light-primary/15 pointer-events-none"
            style={{
              width: `calc(${progress * 100}% + ${THUMB_SIZE / 2}px)`,
              transition: dragging ? 'none' : 'width 200ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        )}

        {/* Track label */}
        <div
          className="w-full px-14 flex items-center justify-center gap-1.5 pointer-events-none text-center"
          style={{
            opacity: locked ? 0.85 : Math.max(0.15, 1 - progress * 1.15),
          }}
        >
          <span
            className={`font-label text-label-lg whitespace-nowrap tabular-nums ${
              locked
                ? lockTone === 'error'
                  ? 'text-light-on-error-container'
                  : 'text-light-on-surface-variant'
                : 'text-light-primary'
            }`}
          >
            {completed ? (
              'Booking confirmed…'
            ) : locked ? (
              'Swipe locked'
            ) : (
              <>
                Slide to Pay{' '}
                <span className="line-through opacity-60 text-label-sm mr-1">
                  {originalAmountLabel}
                </span>
                <span className="font-semibold">{amountLabel}</span>
              </>
            )}
          </span>
        </div>

        {/* Draggable Thumb */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{
            width: `${THUMB_SIZE}px`,
            height: `${THUMB_SIZE}px`,
            left: `${TRACK_PADDING}px`,
            transform: `translate3d(${progress * maxTravel}px, 0, 0)`,
            transition: dragging ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            touchAction: 'none',
          }}
          className={`absolute top-1 rounded-full flex items-center justify-center shadow-sm ${
            locked
              ? lockTone === 'error'
                ? 'bg-light-error text-light-on-error'
                : 'bg-light-surface-container-highest text-light-on-surface-variant'
              : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
          }`}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {locked ? 'lock' : completed ? 'check' : 'arrow_forward'}
          </span>
        </div>
      </div>

      {locked && lockReason && (
        <p
          className={`font-label text-label-sm text-center ${
            lockTone === 'error' ? 'text-light-error font-medium' : 'text-light-on-surface-variant'
          }`}
        >
          {lockReason}
        </p>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

export function PinkCursorFollower() {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [overHeading, setOverHeading] = useState(false);

  const visibleRef = useRef(false);
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    let active = true;

    const checkHeadingAtPoint = (x: number, y: number) => {
      if (x < 0 || y < 0) return;
      const el = document.elementFromPoint(x, y);
      const isHeading = Boolean(el && el.closest('h1, h2, h3, h4, h5, h6'));
      setOverHeading(isHeading);
    };

    const tick = () => {
      if (!active) return;
      const ease = 0.24;
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * ease;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * ease;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      rafId.current = window.requestAnimationFrame(tick);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!visibleRef.current) {
        currentPos.current.x = e.clientX;
        currentPos.current.y = e.clientY;
        visibleRef.current = true;
        setVisible(true);
      }

      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      checkHeadingAtPoint(e.clientX, e.clientY);
    };

    const handleScroll = () => {
      if (visibleRef.current) {
        checkHeadingAtPoint(targetPos.current.x, targetPos.current.y);
      }
    };

    const handleTouchStart = () => {
      visibleRef.current = false;
      setVisible(false);
      setOverHeading(false);
    };

    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
      setOverHeading(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafId.current = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (rafId.current !== null) {
        window.cancelAnimationFrame(rafId.current);
      }
    };
  }, []);

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none select-none will-change-transform"
      style={{
        zIndex: 9999,
        opacity: visible ? 1 : 0,
        transition: 'opacity 150ms ease-out',
      }}
    >
      <div
        className="w-6 h-6 rounded-full"
        style={{
          backgroundColor: overHeading
            ? 'rgba(236, 127, 152, 0.30)'
            : 'rgba(236, 127, 152, 0.25)',
          transform: overHeading ? 'scale(3.1)' : 'scale(1)',
          transition:
            'transform 260ms cubic-bezier(0.16, 1, 0.3, 1), background-color 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
    </div>
  );
}

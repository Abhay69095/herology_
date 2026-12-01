import { useEffect, useRef, useState } from 'react';

export function LuxuryCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const hoverLabelRef = useRef<string | null>(null);
  const isPointerHoverRef = useRef(false);
  const isPressedRef = useRef(false);
  const isVisibleRef = useRef(false);

  const [enabled, setEnabled] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isPointerHover, setIsPointerHover] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    document.documentElement.classList.add('has-luxury-cursor');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let currentScale = 1;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        currentX = targetX;
        currentY = targetY;
        setIsVisible(true);
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorZone = target.closest('[data-cursor-label]') as HTMLElement | null;
      if (cursorZone) {
        const nextLabel = cursorZone.getAttribute('data-cursor-label');
        if (hoverLabelRef.current !== nextLabel) {
          hoverLabelRef.current = nextLabel;
          setHoverLabel(nextLabel);
        }
        if (!isPointerHoverRef.current) {
          isPointerHoverRef.current = true;
          setIsPointerHover(true);
        }
        return;
      }

      if (hoverLabelRef.current !== null) {
        hoverLabelRef.current = null;
        setHoverLabel(null);
      }

      const interactive = Boolean(
        target.closest('a, button, input, select, textarea, [role="button"]')
      );
      if (isPointerHoverRef.current !== interactive) {
        isPointerHoverRef.current = interactive;
        setIsPointerHover(interactive);
      }
    };

    const onLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
    };
    const onDown = () => {
      isPressedRef.current = true;
    };
    const onUp = () => {
      isPressedRef.current = false;
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;

      const targetScale = isPressedRef.current
        ? 0.82
        : hoverLabelRef.current
        ? 1.75
        : isPointerHoverRef.current
        ? 1.38
        : 1;
      currentScale += (targetScale - currentScale) * 0.22;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${
          isPressedRef.current ? 1.5 : 1
        })`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${currentScale})`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    rafId = requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove('has-luxury-cursor');
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-200 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Trailing Precision Reticle Ring */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex h-9 w-9 items-center justify-center rounded-full border transition-[background-color,border-color,box-shadow] duration-200 will-change-transform ${
          hoverLabel
            ? 'border-[#790B13] bg-[#790B13]/92 text-[#FFF0DC] shadow-sm'
            : isPointerHover
            ? 'border-[#790B13]/90 bg-[#790B13]/12'
            : 'border-[#790B13]/45 bg-transparent'
        }`}
      >
        {hoverLabel ? (
          <span className="text-[5.5px] font-semibold tracking-[0.11em] uppercase">
            {hoverLabel}
          </span>
        ) : (
          <span className="h-full w-full rounded-full border border-dashed border-[#B5945B]/25" />
        )}
      </div>

      {/* Exact Center Pinpoint Dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[#790B13] transition-opacity duration-150 will-change-transform ${
          hoverLabel ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
}

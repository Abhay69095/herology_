import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Compass, Layers, RotateCcw } from 'lucide-react';
import { Watch3DCanvas } from '../components/Watch3DCanvas';
import { useLuxuryScroll } from '../components/LuxurySmoothScroll';
import type { FinishPreset } from '../data/watches';
import {
  ATELIER_CHAPTERS,
  ATELIER_FINISH_OPTIONS,
  getActiveChapterIndex,
  getInitialAtelierState,
  type AtelierScrollState,
} from '../utils/atelierChoreography';

gsap.registerPlugin(ScrollTrigger);

export function AtelierPage() {
  const { scrollTo } = useLuxuryScroll();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const storyContainerRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);

  const [finish, setFinish] = useState<FinishPreset>('cobalt-rose');
  const [activeChapter, setActiveChapter] = useState(0);
  const [freeOrbit, setFreeOrbit] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);

  // Continuous GSAP ScrollTrigger target state consumed by Three.js render loop
  const scrollStateRef = useRef<AtelierScrollState | null>(getInitialAtelierState());

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!storyContainerRef.current || !scrollStateRef.current) return;

    const ctx = gsap.context(() => {
      const state = scrollStateRef.current!;

      // Master scrubbed GSAP timeline synchronized with Lenis smooth scroll across 5 chapters
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: storyContainerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: prefersReduced ? false : 0.45,
          onUpdate: (self) => {
            setScrollPercent(Math.round(self.progress * 100));
            setActiveChapter(getActiveChapterIndex(self.progress, ATELIER_CHAPTERS.length));
          },
        },
      });

      for (let i = 1; i < ATELIER_CHAPTERS.length; i++) {
        tl.to(state, {
          ...ATELIER_CHAPTERS[i].cameraState,
          ease: 'power2.inOut',
          duration: 1,
        });
      }

      // Subtle card entrance reveals per chapter
      chapterRefs.current.forEach((el) => {
        if (!el) return;
        const card = el.querySelector('.atelier-chapter-card');
        if (!card) return;
        gsap.fromTo(
          card,
          { y: prefersReduced ? 0 : 28, opacity: 0.65 },
          {
            y: 0,
            opacity: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 74%',
              end: 'top 34%',
              scrub: prefersReduced ? false : 0.6,
            },
          }
        );
      });
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const jumpToChapter = (index: number) => {
    setFreeOrbit(false);
    const el = chapterRefs.current[index];
    if (el) {
      scrollTo(el, { offset: -96, duration: 1.35 });
    }
  };

  return (
    <div ref={rootRef} className="bg-[#FFF9F0]">
      {/* Pinned Three.js Stage + GSAP ScrollTrigger Chapter Choreography */}
      <div ref={storyContainerRef} className="relative">
        {/* Sticky Full-Viewport 3D Three.js Stage aligned below Navbar */}
        <div className="sticky top-24 z-0 h-[calc(100vh-96px)] min-h-[540px] w-full overflow-hidden border-b border-[#1E1918]/10 bg-[#F7F4F0]">
          <Watch3DCanvas
            initialFinish={finish}
            watchTitle="Sovereign Chronographe — Calibre H-01"
            scrollDriven
            externalStateRef={scrollStateRef}
            freeOrbit={freeOrbit}
            onUserOrbitChange={setFreeOrbit}
          />

          <h1 className="sr-only">Sovereign Chronographe — Calibre H-01</h1>

          {/* Top-Right Studio Mode & Finish Switcher */}
          <div className="pointer-events-none absolute top-4 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-3 sm:left-auto">
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 border border-[#1E1918]/12 bg-[#FFF9F0]/95 p-1.5 shadow-xs">
              {ATELIER_FINISH_OPTIONS.map((item) => {
                const active = finish === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFinish(item.id)}
                    aria-label={`Select ${item.label} finish`}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition-colors ${
                      active
                        ? 'bg-[#790B13] text-[#FFF0DC]'
                        : 'text-[#1E1918] hover:bg-[#FFF0DC]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: item.swatch }}
                    />
                    <span className="hidden md:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              {freeOrbit ? (
                <button
                  type="button"
                  onClick={() => setFreeOrbit(false)}
                  className="inline-flex items-center gap-1.5 border border-[#790B13] bg-[#790B13] px-3.5 py-2 text-[11px] font-semibold tracking-wider text-[#FFF0DC] uppercase shadow-xs transition-colors hover:bg-[#5A070D]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Resume Scroll Story</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setFreeOrbit(true)}
                  className="inline-flex items-center gap-1.5 border border-[#1E1918]/15 bg-[#FFF9F0]/95 px-3.5 py-2 text-[11px] font-semibold tracking-wider text-[#1E1918] uppercase shadow-xs transition-colors hover:border-[#790B13] hover:text-[#790B13]"
                >
                  <Compass className="h-3.5 w-3.5 text-[#790B13]" />
                  <span>Free 3D Orbit</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Vertical Chapter Navigation Rail */}
          <div className="pointer-events-none absolute top-1/2 right-4 z-20 hidden -translate-y-1/2 flex-col gap-2 lg:flex">
            <div className="pointer-events-auto border border-[#1E1918]/12 bg-[#FFF9F0]/95 p-2 shadow-xs">
              <div className="mb-2 border-b border-[#1E1918]/10 pb-1.5 text-center font-mono text-[10px] font-semibold text-[#790B13] tabular-nums">
                {String(scrollPercent).padStart(2, '0')}%
              </div>
              <div className="flex flex-col gap-1.5">
                {ATELIER_CHAPTERS.map((chap, idx) => {
                  const active = activeChapter === idx;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      onClick={() => jumpToChapter(idx)}
                      aria-label={`Jump to ${chap.title}`}
                      className={`flex items-center gap-2 px-2.5 py-1.5 text-left text-[11px] font-medium tracking-wider uppercase transition-colors ${
                        active
                          ? 'bg-[#790B13] text-[#FFF0DC]'
                          : 'text-[#5C524E] hover:bg-[#FFF0DC] hover:text-[#1E1918]'
                      }`}
                    >
                      <span className="font-mono">{chap.number}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Scroll Prompt */}
          <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 border border-[#1E1918]/12 bg-[#FFF9F0]/95 px-4 py-1.5 text-[11px] font-medium tracking-[0.16em] text-[#5C524E] uppercase lg:flex">
            <Layers className="h-3.5 w-3.5 text-[#790B13]" />
            <span>
              {freeOrbit
                ? 'Free Orbit Active · Drag to inspect · Scroll continues tour'
                : 'Scroll gently through all 5 chronograph views · Drag anytime to orbit'}
            </span>
          </div>
        </div>

        {/* GSAP ScrollTrigger Chapters Column overlaid cleanly over left margin */}
        <div className="pointer-events-none relative z-10 -mt-[calc(100vh-96px)] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {ATELIER_CHAPTERS.map((chapter, idx) => (
            <section
              key={chapter.id}
              ref={(el) => {
                chapterRefs.current[idx] = el;
              }}
              aria-label={chapter.title}
              className="flex min-h-[calc(100vh-96px)] items-end pb-12 lg:items-center lg:pb-0"
            >
              <article className="atelier-chapter-card pointer-events-auto w-full max-w-md border border-[#1E1918]/15 bg-[#FFF9F0]/96 p-6 shadow-lg sm:p-8">
                <div className="flex items-center justify-between border-b border-[#1E1918]/10 pb-3">
                  <span className="text-[11px] font-semibold tracking-[0.2em] text-[#790B13] uppercase">
                    {chapter.kicker}
                  </span>
                  <span className="font-mono text-xs text-[#5C524E]">
                    {chapter.number} / 0{ATELIER_CHAPTERS.length}
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-3xl font-medium text-[#1E1918] text-balance">
                  {chapter.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5C524E]">
                  {chapter.description}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-[#1E1918]/10 pt-4">
                  {chapter.specs.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-[10px] font-semibold tracking-[0.16em] text-[#5C524E] uppercase">
                        {spec.label}
                      </dt>
                      <dd className="mt-1 font-serif text-lg font-medium text-[#1E1918]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6 flex items-center justify-between border-t border-[#1E1918]/10 pt-4">
                  {idx < ATELIER_CHAPTERS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => jumpToChapter(idx + 1)}
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#790B13] uppercase hover:underline underline-offset-4"
                    >
                      <span>Next Chapter</span>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <Link
                      to="/collections"
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#790B13] uppercase hover:underline underline-offset-4"
                    >
                      <span>Explore Full Collection</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => setFreeOrbit((prev) => !prev)}
                    className="text-xs font-medium text-[#5C524E] underline underline-offset-4 hover:text-[#1E1918]"
                  >
                    {freeOrbit ? 'Lock Camera' : 'Inspect Angle'}
                  </button>
                </div>
              </article>
            </section>
          ))}
        </div>
      </div>

      {/* Calibre Technical Summary Band Below Pinned Story */}
      <section className="border-t border-[#1E1918]/12 bg-[#FFF0DC]/65 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
              Manufacture Caliber H-01
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#1E1918] sm:text-4xl">
              Regulated in Five Positions. Finished by Hand.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5C524E]">
              Reserve a private viewing at our Mumbai flagship salon or configure your preferred precious-metal case and hand-stitched alligator strap online.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/watch/sovereign-chronometre-noir"
              className="bg-[#790B13] px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#FFF0DC] uppercase transition-colors hover:bg-[#5A070D]"
            >
              Configure Sovereign
            </Link>
            <Link
              to="/collections"
              className="border border-[#1E1918]/25 bg-[#FFF9F0] px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#1E1918] uppercase transition-colors hover:border-[#790B13] hover:text-[#790B13]"
            >
              All Timepieces
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

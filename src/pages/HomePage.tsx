import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, Compass, Gem, ShoppingBag, Star } from 'lucide-react';
import { COLLECTION_DETAILS, WATCHES } from '../data/watches';
import { WatchCard } from '../components/WatchCard';
import { LUXURY_EASE, ScrollReveal } from '../components/MotionPrimitives';
import { formatINR } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { validateEmail } from '../utils/catalog';

export function HomePage() {
  const { addToCart, showToast } = useStore();
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const storyRef = useRef<HTMLElement | null>(null);
  const bestsellersTrackRef = useRef<HTMLDivElement | null>(null);
  const [bestsellerProgress, setBestsellerProgress] = useState(0);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothHeroProgress = useSpring(heroProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.7,
  });
  const heroImgY = useTransform(smoothHeroProgress, [0, 1], [0, prefersReduced ? 0 : 52]);
  const heroImgScale = useTransform(smoothHeroProgress, [0, 1], [1.02, prefersReduced ? 1.02 : 1.09]);

  const { scrollYProgress: storyProgress } = useScroll({
    target: storyRef,
    offset: ['start end', 'end start'],
  });
  const smoothStoryProgress = useSpring(storyProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.7,
  });
  const storyImgY = useTransform(
    smoothStoryProgress,
    [0, 1],
    [prefersReduced ? 0 : -28, prefersReduced ? 0 : 28]
  );

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const featuredWatches = WATCHES.filter((w) => w.isFeatured);
  const bestsellers = WATCHES.filter((w) => w.isBestseller);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(newsletterEmail);
    if (err) {
      setNewsletterError(err);
      return;
    }
    setNewsletterError(null);
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    showToast('Welcome to the HOROLOGY Collectors Dispatch.', 'success');
  };

  return (
    <div>
      {/* 3. HERO SECTION */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-[#1E1918]/10 bg-[#FFF0DC]"
      >
        <div className="mx-auto grid max-w-7xl items-stretch lg:grid-cols-12">
          {/* Editorial Copy with Staggered Choreography */}
          <div className="flex flex-col justify-center px-4 py-14 sm:px-8 lg:col-span-6 lg:py-24 lg:pr-12">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: LUXURY_EASE }}
              className="text-xs font-semibold tracking-[0.24em] text-[#790B13] uppercase"
            >
              Maison de Haute Horlogerie
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: LUXURY_EASE }}
              className="mt-4 font-serif text-5xl leading-[1.03] font-medium tracking-tight text-[#1E1918] text-balance sm:text-6xl xl:text-[4.25rem]"
            >
              TIMELESS BY DESIGN.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: LUXURY_EASE }}
              className="mt-5 max-w-lg text-base leading-relaxed text-[#5C524E]"
            >
              Discover exceptional timepieces crafted for those who appreciate every second. Architectural precious-metal cases, hand-finished calibres, and enduring proportion.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34, ease: LUXURY_EASE }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/collections"
                className="inline-flex items-center gap-2.5 bg-[#790B13] px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#FFF0DC] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5A070D]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center border border-[#790B13] bg-transparent px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#790B13] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#790B13] hover:text-[#FFF0DC]"
              >
                Discover Our Story
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.45, ease: LUXURY_EASE }}
              className="mt-10 flex flex-wrap items-center gap-6 border-t border-[#1E1918]/12 pt-6 text-xs text-[#5C524E]"
            >
              <span>In-House Mechanical Calibres</span>
              <span aria-hidden="true">·</span>
              <span>5-Year International Warranty</span>
              <span aria-hidden="true">·</span>
              <Link
                to="/atelier"
                className="font-semibold text-[#790B13] underline underline-offset-4 hover:text-[#5A070D]"
              >
                Inspect in 3D Atelier
              </Link>
            </motion.div>
          </div>

          {/* Large Editorial Product Photography with Scroll Parallax */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: LUXURY_EASE }}
            data-cursor-label="Explore"
            className="relative min-h-[340px] overflow-hidden bg-[#5A070D] lg:col-span-6 lg:min-h-[580px]"
          >
            <motion.img
              style={{ y: heroImgY, scale: heroImgScale }}
              src="/src/assets/images/hero_burgundy_chronometre_1796109481398.jpg"
              alt="HOROLOGY Sovereign Chronomètre in 18k rose gold resting on crimson burgundy leather and warm ivory stone"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover will-change-transform lg:h-full"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E1918]/75 via-[#1E1918]/20 to-transparent p-6 text-[#FFF0DC]">
              <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#FFF0DC]/85">
                Featured Reference · Sovereign Chronomètre
              </p>
              <p className="mt-1 font-serif text-xl">{formatINR(485000)}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. FEATURED COLLECTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#1E1918]/10 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
                Curated Timepieces
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#1E1918] sm:text-4xl">
                THE ART OF TIMEKEEPING
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#790B13] uppercase hover:underline underline-offset-4"
            >
              <span>View All Timepieces</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featuredWatches.map((watch, idx) => (
            <ScrollReveal key={watch.id} delay={idx * 0.08}>
              <WatchCard watch={watch} />
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 5. COLLECTION CATEGORIES */}
      <section className="border-y border-[#1E1918]/10 bg-[#F5E8D5]/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
              Signatures
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#1E1918] sm:text-4xl">
              Four Distinct Horological Chapters
            </h2>
          </ScrollReveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COLLECTION_DETAILS.map((col, idx) => (
              <ScrollReveal key={col.id} delay={idx * 0.08}>
                <Link
                  to={`/collections?collection=${encodeURIComponent(col.id)}`}
                  data-cursor-label="Explore"
                  className="group relative block aspect-[3/4] overflow-hidden bg-[#1E1918]"
                >
                  <img
                    src={col.image}
                    alt={col.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E1918]/90 via-[#1E1918]/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-[#FFF0DC]">
                    <span className="block h-[2px] w-8 bg-[#790B13] transition-all duration-300 group-hover:w-14" />
                    <p className="mt-3 text-[11px] font-medium tracking-[0.16em] text-[#B5945B] uppercase">
                      {col.subtitle}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-[#FFF0DC]">
                      {col.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#FFF0DC]/80">
                      {col.description}
                    </p>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BESTSELLERS HORIZONTAL SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
                Collector Favorites
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-[#1E1918] sm:text-4xl">
                Bestselling References
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-[#5C524E] sm:inline">
                Swipe or browse references
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Scroll bestsellers left"
                  onClick={() =>
                    bestsellersTrackRef.current?.scrollBy({ left: -344, behavior: 'smooth' })
                  }
                  className="flex h-10 w-10 items-center justify-center border border-[#1E1918]/20 bg-[#FFF9F0] text-[#1E1918] transition-colors hover:border-[#790B13] hover:text-[#790B13]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Scroll bestsellers right"
                  onClick={() =>
                    bestsellersTrackRef.current?.scrollBy({ left: 344, behavior: 'smooth' })
                  }
                  className="flex h-10 w-10 items-center justify-center border border-[#1E1918]/20 bg-[#FFF9F0] text-[#1E1918] transition-colors hover:border-[#790B13] hover:text-[#790B13]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <div
            ref={bestsellersTrackRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              const max = el.scrollWidth - el.clientWidth;
              setBestsellerProgress(max > 0 ? el.scrollLeft / max : 0);
            }}
            className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-6 overflow-x-auto overflow-y-hidden py-3"
          >
            {bestsellers.map((watch) => (
              <div
                key={watch.id}
                className="w-[290px] shrink-0 snap-start border border-[#1E1918]/10 bg-[#FFF9F0] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#790B13]/35 hover:shadow-md sm:w-[320px]"
              >
                <Link
                  to={`/watch/${watch.slug}`}
                  data-cursor-label="View"
                  className="block aspect-[4/3] overflow-hidden bg-[#F5E8D5]"
                >
                  <img
                    src={watch.primaryImage}
                    alt={watch.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </Link>
                <div className="p-5">
                  <div className="flex items-center justify-between text-xs text-[#5C524E]">
                    <span className="uppercase tracking-wider">{watch.collection}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#1E1918] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-[#B5945B] text-[#B5945B]" />
                      {watch.rating.toFixed(1)} ({watch.reviewCount})
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-xl font-medium text-[#1E1918]">
                    <Link to={`/watch/${watch.slug}`} className="hover:text-[#790B13]">
                      {watch.name}
                    </Link>
                  </h3>
                  <div className="mt-4 flex items-center justify-between border-t border-[#1E1918]/10 pt-3">
                    <span className="text-sm font-semibold text-[#1E1918] tabular-nums">
                      {formatINR(watch.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(watch.id, watch.variants[0].id, 1, true)}
                      className="inline-flex items-center gap-1.5 bg-[#790B13] px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#FFF0DC] uppercase transition-colors hover:bg-[#5A070D]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Minimal Editorial Scroll Indicator */}
          <div className="mt-3 h-[2px] w-full bg-[#1E1918]/10">
            <div
              aria-hidden="true"
              className="h-full bg-[#790B13] transition-transform duration-200"
              style={{
                width: '34%',
                transform: `translate3d(${bestsellerProgress * 194}%, 0, 0)`,
              }}
            />
          </div>
        </ScrollReveal>
      </section>

      {/* 7. BRAND STORY SECTION */}
      <section ref={storyRef} className="border-y border-[#1E1918]/10 bg-[#FFF0DC]/65">
        <div className="mx-auto grid max-w-7xl items-stretch lg:grid-cols-12">
          <div className="min-h-[320px] overflow-hidden bg-[#E9DBC7] lg:col-span-6">
            <motion.img
              style={{ y: storyImgY, scale: 1.08 }}
              src="/src/assets/images/story_atelier_flatlay_1796109481984.jpg"
              alt="HOROLOGY atelier flat-lay with mechanical chronograph, archival cotton papers, and brass loupe"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover will-change-transform lg:h-full"
            />
          </div>

          <ScrollReveal className="flex flex-col justify-center px-4 py-16 sm:px-10 lg:col-span-6 lg:px-14 lg:py-20">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
              Maison Philosophy
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium text-[#1E1918] text-balance sm:text-5xl">
              MORE THAN JUST TIME.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#5C524E]">
              Every HOROLOGY timepiece begins on cotton drafting paper—calibrated for balanced symmetry, legible light play, and tactile stillness on the wrist.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#5C524E]">
              Our watchmakers hand-bevel bridges, regulate free-sprung balances across five positions, and pair grand feu enamel or engine-turned guilloché dials with vegetable-tanned leathers meant to patina across decades.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/about"
                className="bg-[#790B13] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-[#FFF0DC] uppercase transition-colors hover:bg-[#5A070D]"
              >
                Explore the Maison
              </Link>
              <Link
                to="/atelier"
                className="border border-[#1E1918]/25 px-6 py-3 text-xs font-semibold tracking-[0.16em] text-[#1E1918] uppercase transition-colors hover:border-[#790B13] hover:text-[#790B13]"
              >
                Open 3D Calibre Studio
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 8. CRAFTSMANSHIP SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
            Savoir-Faire
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#1E1918] sm:text-4xl">
            Built to Outlast Generations
          </h2>
        </ScrollReveal>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          <ScrollReveal
            delay={0.05}
            className="border border-[#1E1918]/12 bg-[#FFF9F0] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#790B13]/35 hover:shadow-sm"
          >
            <Compass className="h-7 w-7 stroke-[1.5] text-[#790B13]" />
            <h3 className="mt-5 font-serif text-2xl font-medium text-[#1E1918]">
              Precision Engineering
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#5C524E]">
              Five-position chronometer regulation and column-wheel architectures tested for daily variance within -2/+3 seconds.
            </p>
          </ScrollReveal>

          <ScrollReveal
            delay={0.14}
            className="border border-[#1E1918]/12 bg-[#FFF9F0] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#790B13]/35 hover:shadow-sm"
          >
            <Clock className="h-7 w-7 stroke-[1.5] text-[#790B13]" />
            <h3 className="mt-5 font-serif text-2xl font-medium text-[#1E1918]">
              Timeless Craftsmanship
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#5C524E]">
              Hand-chamfered anglage, rose-engine guilloché dials, and mirror-polished lug bevels executed by senior artisans.
            </p>
          </ScrollReveal>

          <ScrollReveal
            delay={0.23}
            className="border border-[#1E1918]/12 bg-[#FFF9F0] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#790B13]/35 hover:shadow-sm"
          >
            <Gem className="h-7 w-7 stroke-[1.5] text-[#790B13]" />
            <h3 className="mt-5 font-serif text-2xl font-medium text-[#1E1918]">
              Exceptional Materials
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#5C524E]">
              Ethically refined 18k rose and champagne gold, surgical 316L steel, box-domed sapphire crystal, and hand-stitched alligator.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* 9. NEWSLETTER SECTION */}
      <section className="bg-[#790B13] py-20 text-[#FFF0DC]">
        <ScrollReveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#FFF0DC]/80 uppercase">
            Private Dispatches
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium text-[#FFF0DC] sm:text-5xl">
            BE FIRST TO KNOW.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#FFF0DC]/85">
            Subscribe for new collections, exclusive salon allocations, and private previews from the HOROLOGY atelier.
          </p>

          {newsletterSubscribed ? (
            <div className="mx-auto mt-8 max-w-md border border-[#FFF0DC]/30 bg-[#5A070D] px-6 py-4 text-sm text-[#FFF0DC]">
              Thank you. You are now registered for private HOROLOGY collector releases.
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              noValidate
              className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address for newsletter
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterError) setNewsletterError(null);
                }}
                placeholder="Enter your email address"
                className="flex-1 border border-[#FFF0DC]/30 bg-[#5A070D]/60 px-4 py-3 text-sm text-[#FFF0DC] outline-none placeholder:text-[#FFF0DC]/60 focus:border-[#FFF0DC]"
              />
              <button
                type="submit"
                className="bg-[#FFF0DC] px-7 py-3 text-xs font-semibold tracking-[0.16em] text-[#790B13] uppercase transition-colors hover:bg-white whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          )}
          {newsletterError && (
            <p role="alert" className="mt-2 text-xs text-[#FFF0DC]">
              {newsletterError}
            </p>
          )}
        </ScrollReveal>
      </section>
    </div>
  );
}

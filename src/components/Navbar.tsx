import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { LUXURY_EASE, ScrollProgressRule } from './MotionPrimitives';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/collections', label: 'Collections' },
  { to: '/men', label: 'Men' },
  { to: '/women', label: 'Women' },
  { to: '/atelier', label: '3D Atelier' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { totals, wishlist, setCartOpen, setSearchOpen } = useStore();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="sticky top-0 z-40">
      {/* Slim Burgundy Announcement Bar (<= 34px) */}
      <AnimatePresence initial={false}>
        {bannerVisible && (
          <motion.div
            initial={{ height: 32, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            className="relative flex h-8 items-center justify-center overflow-hidden bg-[#790B13] px-8 text-[11px] font-medium tracking-[0.16em] text-[#FFF0DC]"
          >
            <p className="truncate text-center">
              {BRAND_CONFIG.tagline}
              <span className="hidden sm:inline"> · {BRAND_CONFIG.announcementOffer}</span>
            </p>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Dismiss announcement bar"
              className="absolute right-3 p-1 text-[#FFF0DC]/80 hover:text-[#FFF0DC]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Sticky Header */}
      <header
        className={`relative border-b transition-colors duration-200 ${
          scrolled
            ? 'border-[#1E1918]/12 bg-[#FFF9F0]/98 shadow-xs'
            : 'border-[#1E1918]/8 bg-[#FFF9F0]/92'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-6 lg:px-8">
          {/* Mobile menu toggle + Brand Wordmark */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center text-[#1E1918] hover:text-[#790B13] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link
              to="/"
              className="font-serif text-lg font-semibold tracking-[0.16em] text-[#1E1918] whitespace-nowrap shrink-0 sm:text-2xl sm:tracking-[0.22em]"
            >
              {BRAND_CONFIG.name}
            </Link>
          </div>

          {/* Center Navigation Links (Single-line, shared layoutId underline) */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.to === '/' ? pathname === '/' : pathname.startsWith(link.to);
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={`relative py-1 text-xs font-medium tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#790B13]' : 'text-[#1E1918]/80 hover:text-[#790B13]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#790B13]"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search watches"
              className="inline-flex h-9 w-9 items-center justify-center text-[#1E1918] transition-colors hover:text-[#790B13] sm:h-10 sm:w-10"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <Link
              to="/account"
              aria-label="Client account and Google Chat concierge"
              className="inline-flex h-9 w-9 items-center justify-center text-[#1E1918] transition-colors hover:text-[#790B13] sm:h-10 sm:w-10"
            >
              <User className="h-[18px] w-[18px]" />
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlist.length} saved)`}
              className="relative inline-flex h-9 w-9 items-center justify-center text-[#1E1918] transition-colors hover:text-[#790B13] sm:h-10 sm:w-10"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#790B13] px-1 text-[10px] font-semibold text-[#FFF0DC] tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping bag (${totals.itemCount} items)`}
              data-testid="header-cart-button"
              className="relative inline-flex h-9 items-center gap-1 px-1.5 text-[#1E1918] transition-colors hover:text-[#790B13] sm:h-10 sm:gap-1.5 sm:px-2"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              <span
                data-testid="cart-count"
                className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#790B13] px-1.5 text-[11px] font-semibold text-[#FFF0DC] tabular-nums"
              >
                {totals.itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Dynamic Scroll Progress Rule */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <ScrollProgressRule />
        </div>

        {/* Mobile Drawer Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: LUXURY_EASE }}
              aria-label="Mobile navigation"
              className="overflow-hidden border-t border-[#1E1918]/10 bg-[#FFF9F0] px-4 py-4 lg:hidden"
            >
              <div className="flex flex-col space-y-1">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `px-3 py-2.5 text-sm font-medium tracking-wider uppercase ${
                        isActive ? 'bg-[#FFF0DC] text-[#790B13]' : 'text-[#1E1918]'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <Link
                  to="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 text-sm font-medium tracking-wider text-[#1E1918] uppercase"
                >
                  Shopping Bag ({totals.itemCount})
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}

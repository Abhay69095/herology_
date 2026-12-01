import { Link } from 'react-router-dom';
import { CreditCard, Globe, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';

export function Footer() {
  return (
    <footer className="border-t border-[#1E1918]/10 bg-[#1E1918] text-[#FFF0DC]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link
              to="/"
              className="font-serif text-2xl font-semibold tracking-[0.22em] text-[#FFF0DC]"
            >
              {BRAND_CONFIG.name}
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#FFF0DC]/75">
              Independent mechanical watchmaking rooted in architectural proportion, grand feu enamel dials, and quiet permanence.
            </p>
            <div className="mt-5 flex items-center gap-4 text-xs tracking-wider text-[#B5945B] uppercase">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FFF0DC] transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FFF0DC] transition-colors"
              >
                Journal
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FFF0DC] transition-colors"
              >
                Maison
              </a>
            </div>
          </div>

          {/* Shop Navigation */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.18em] text-[#B5945B] uppercase">
              Timepieces
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FFF0DC]/80">
              <li>
                <Link to="/collections" className="hover:text-[#FFF0DC] transition-colors">
                  All Collections
                </Link>
              </li>
              <li>
                <Link to="/men" className="hover:text-[#FFF0DC] transition-colors">
                  Men&apos;s Watches
                </Link>
              </li>
              <li>
                <Link to="/women" className="hover:text-[#FFF0DC] transition-colors">
                  Women&apos;s Watches
                </Link>
              </li>
              <li>
                <Link to="/atelier" className="hover:text-[#FFF0DC] transition-colors">
                  3D Watch Atelier
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#FFF0DC] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.18em] text-[#B5945B] uppercase">
              Client Services
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FFF0DC]/80">
              <li>
                <Link to="/about" className="hover:text-[#FFF0DC] transition-colors">
                  Our Story &amp; Craft
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#FFF0DC] transition-colors">
                  Boutique Concierge (Google Chat)
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#FFF0DC] transition-colors">
                  Book a Salon Viewing
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#FFF0DC] transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#FFF0DC] transition-colors">
                  Insured Delivery &amp; Care
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.18em] text-[#B5945B] uppercase">
              Flagship Salon
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#FFF0DC]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B5945B]" />
                <span>{BRAND_CONFIG.boutiqueAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#B5945B]" />
                <span className="tabular-nums">{BRAND_CONFIG.supportPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#B5945B]" />
                <span>{BRAND_CONFIG.supportEmail}</span>
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#FFF0DC]/65">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#B5945B]" />
                <span>{BRAND_CONFIG.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Payment Methods */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#FFF0DC]/12 pt-8 text-xs text-[#FFF0DC]/65 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {BRAND_CONFIG.name} Maison. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-[11px] tracking-wider uppercase">
            <span className="inline-flex items-center gap-1.5 text-[#FFF0DC]/80">
              <ShieldCheck className="h-3.5 w-3.5 text-[#B5945B]" />
              5-Year Warranty
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#FFF0DC]/80">
              <CreditCard className="h-3.5 w-3.5 text-[#B5945B]" />
              Visa · Mastercard · UPI · RuPay · COD
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { Link } from 'react-router-dom';
import { Award, Compass, ShieldCheck } from 'lucide-react';

export function AboutPage() {
  return (
    <div>
      {/* Editorial Header */}
      <section className="border-b border-[#1E1918]/10 bg-[#FFF0DC]">
        <div className="mx-auto grid max-w-7xl items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center px-4 py-16 sm:px-8 lg:col-span-6 lg:py-24">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#790B13] uppercase">
              Our Heritage
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium text-[#1E1918] text-balance sm:text-5xl">
              Crafted for Permanence, Not Seasons.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#5C524E]">
              Founded between Geneva’s Rue du Rhône and Mumbai’s Horniman Circle, HOROLOGY unites traditional mechanical chronometry with warm architectural restraint.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#5C524E]">
              Every timepiece is produced in numbered allocations, assembled by a single master watchmaker from mainplate to final casing, and accompanied by a signed archival specification folio.
            </p>
          </div>
          <div className="min-h-[320px] overflow-hidden bg-[#E8D9C3] lg:col-span-6">
            <img
              src="/src/assets/images/story_atelier_flatlay_1796109481984.jpg"
              alt="HOROLOGY atelier flat-lay specification documents and chronograph"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="border border-[#1E1918]/12 bg-[#FFF9F0] p-8">
            <Compass className="h-7 w-7 stroke-[1.5] text-[#790B13]" />
            <h2 className="mt-5 font-serif text-2xl font-medium text-[#1E1918]">
              Independent Calibres
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5C524E]">
              We machine our own bridges, gold chatons, and column wheels in small annual batches for lifelong serviceability.
            </p>
          </div>
          <div className="border border-[#1E1918]/12 bg-[#FFF9F0] p-8">
            <Award className="h-7 w-7 stroke-[1.5] text-[#790B13]" />
            <h2 className="mt-5 font-serif text-2xl font-medium text-[#1E1918]">
              Observatory Testing
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5C524E]">
              Each movement undergoes 360 hours of thermal and five-position timing verification prior to leaving our bench.
            </p>
          </div>
          <div className="border border-[#1E1918]/12 bg-[#FFF9F0] p-8">
            <ShieldCheck className="h-7 w-7 stroke-[1.5] text-[#790B13]" />
            <h2 className="mt-5 font-serif text-2xl font-medium text-[#1E1918]">
              Heirloom Stewardship
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5C524E]">
              All HOROLOGY creations include a 5-year warranty and lifetime archival parts preservation for future generations.
            </p>
          </div>
        </div>

        <div className="mt-16 border border-[#1E1918]/10 bg-[#790B13] p-10 text-center text-[#FFF0DC] sm:p-14">
          <h2 className="font-serif text-3xl font-medium sm:text-4xl">
            Experience Our Timepieces in 3D or in Person
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#FFF0DC]/85">
            Inspect every bevel in our interactive 3D Atelier or book a private consultation at our Kala Ghoda salon.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              to="/atelier"
              className="bg-[#FFF0DC] px-6 py-3 text-xs font-semibold tracking-wider text-[#790B13] uppercase hover:bg-white"
            >
              Launch 3D Atelier
            </Link>
            <Link
              to="/contact"
              className="border border-[#FFF0DC]/50 px-6 py-3 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#FFF0DC]/10"
            >
              Book Salon Viewing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

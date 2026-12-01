import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { WATCHES } from '../data/watches';
import { filterAndSortWatches } from '../utils/catalog';
import { formatINR } from '../config/brand';
import { LUXURY_EASE } from './MotionPrimitives';

export function SearchModal() {
  const { isSearchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState('');

  const results = useMemo(
    () => filterAndSortWatches(WATCHES, { searchQuery: query }),
    [query]
  );

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search HOROLOGY timepieces"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#1E1918]/60 p-4 pt-16 sm:pt-24"
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="w-full max-w-2xl border border-[#1E1918]/15 bg-[#FFF9F0] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[#1E1918]/12 px-5 py-4">
              <Search className="h-5 w-5 text-[#790B13]" />
              <label htmlFor="global-watch-search" className="sr-only">
                Search watches by name, collection, or reference
              </label>
              <input
                id="global-watch-search"
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by timepiece, collection (Classic, Sport, Heritage), or reference..."
                className="flex-1 bg-transparent text-sm text-[#1E1918] outline-none placeholder:text-[#5C524E]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1 text-[#5C524E] hover:text-[#790B13]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-4">
              {results.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="font-serif text-xl text-[#1E1918]">No matching timepieces</p>
                  <p className="mt-1 text-xs text-[#5C524E]">
                    Try searching for Sovereign, Aurelia, Regatta, Ligne, or Guilloché.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#1E1918]/10">
                  {results.map((watch) => (
                    <li key={watch.id}>
                      <Link
                        to={`/watch/${watch.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-4 px-2 py-3 transition-colors hover:bg-[#FFF0DC]/60"
                      >
                        <img
                          src={watch.primaryImage}
                          alt={watch.name}
                          referrerPolicy="no-referrer"
                          className="h-14 w-20 shrink-0 bg-[#F5E8D5] object-cover"
                        />
                        <div className="flex-1">
                          <p className="text-[11px] font-medium tracking-wider text-[#790B13] uppercase">
                            {watch.collection} · {watch.gender}
                          </p>
                          <p className="font-serif text-lg font-medium text-[#1E1918]">{watch.name}</p>
                        </div>
                        <span className="text-sm font-semibold text-[#1E1918] tabular-nums">
                          {formatINR(watch.price)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { WATCHES, type WatchCollection, type WatchGender } from '../data/watches';
import { filterAndSortWatches, type SortOption } from '../utils/catalog';
import { WatchCard } from '../components/WatchCard';

interface CatalogPageProps {
  defaultGender?: WatchGender | 'All';
  title?: string;
  subtitle?: string;
}

const COLLECTIONS: Array<WatchCollection | 'All'> = [
  'All',
  'Classic',
  'Sport',
  'Minimalist',
  'Heritage',
];

export function CatalogPage({
  defaultGender = 'All',
  title = 'All Timepieces',
  subtitle = 'Explore mechanical watches calibrated in Geneva and finished for collectors worldwide.',
}: CatalogPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCollection = (searchParams.get('collection') as WatchCollection | null) || 'All';

  const [collection, setCollection] = useState<WatchCollection | 'All'>(
    COLLECTIONS.includes(initialCollection) ? initialCollection : 'All'
  );
  const [gender, setGender] = useState<WatchGender | 'All'>(defaultGender);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  useEffect(() => {
    setGender(defaultGender);
  }, [defaultGender]);

  useEffect(() => {
    const paramCol = searchParams.get('collection') as WatchCollection | null;
    if (paramCol && COLLECTIONS.includes(paramCol)) {
      setCollection(paramCol);
    }
  }, [searchParams]);

  const handleCollectionChange = (col: WatchCollection | 'All') => {
    setCollection(col);
    if (col === 'All') {
      searchParams.delete('collection');
    } else {
      searchParams.set('collection', col);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredWatches = useMemo(
    () =>
      filterAndSortWatches(WATCHES, {
        collection,
        gender,
        searchQuery,
        sortBy,
      }),
    [collection, gender, searchQuery, sortBy]
  );

  const resetFilters = () => {
    setCollection('All');
    setGender(defaultGender);
    setSearchQuery('');
    setSortBy('featured');
    searchParams.delete('collection');
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-[#1E1918]/10 pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
          HOROLOGY Catalogue
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#1E1918] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C524E]">{subtitle}</p>
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="mt-8 flex flex-col gap-4 border-b border-[#1E1918]/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Collection Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {COLLECTIONS.map((col) => {
            const active = collection === col;
            return (
              <button
                key={col}
                type="button"
                onClick={() => handleCollectionChange(col)}
                aria-pressed={active}
                className={`border px-4 py-2 text-xs font-semibold tracking-wider uppercase whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[#790B13] bg-[#790B13] text-[#FFF0DC]'
                    : 'border-[#1E1918]/15 bg-[#FFF9F0] text-[#1E1918] hover:border-[#790B13]'
                }`}
              >
                {col}
              </button>
            );
          })}
        </div>

        {/* Search, Gender & Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C524E]" />
            <label htmlFor="catalog-search" className="sr-only">
              Filter watches by keyword
            </label>
            <input
              id="catalog-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search models..."
              className="w-full border border-[#1E1918]/20 bg-white py-2 pr-3 pl-9 text-xs text-[#1E1918] outline-none focus:border-[#790B13]"
            />
          </div>

          {defaultGender === 'All' && (
            <div className="flex items-center gap-1.5">
              <label htmlFor="gender-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="gender-filter"
                value={gender}
                onChange={(e) => setGender(e.target.value as WatchGender | 'All')}
                className="border border-[#1E1918]/20 bg-white px-3 py-2 text-xs font-medium text-[#1E1918] outline-none focus:border-[#790B13]"
              >
                <option value="All">All Styles</option>
                <option value="Men">Men&apos;s</option>
                <option value="Women">Women&apos;s</option>
              </select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#5C524E]" />
            <label htmlFor="sort-select" className="sr-only">
              Sort watches
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="border border-[#1E1918]/20 bg-white px-3 py-2 text-xs font-medium text-[#1E1918] outline-none focus:border-[#790B13]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-[#5C524E]">
        <span className="tabular-nums">
          Showing {filteredWatches.length} {filteredWatches.length === 1 ? 'timepiece' : 'timepieces'}
        </span>
        {(collection !== 'All' || searchQuery || gender !== defaultGender) && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-medium text-[#790B13] hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Results Grid */}
      {filteredWatches.length === 0 ? (
        <div className="mt-10 border border-[#1E1918]/12 bg-[#FFF0DC]/45 py-16 text-center">
          <h2 className="font-serif text-2xl text-[#1E1918]">No matching timepieces found</h2>
          <p className="mt-2 text-sm text-[#5C524E]">
            Try clearing your active collection filter or search term.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 bg-[#790B13] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
          >
            Show All Watches
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredWatches.map((watch) => (
            <WatchCard key={watch.id} watch={watch} />
          ))}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag, Watch } from 'lucide-react';
import type { WatchProduct } from '../data/watches';
import { formatINR } from '../config/brand';
import { useStore } from '../context/StoreContext';

interface WatchCardProps {
  watch: WatchProduct;
  compact?: boolean;
}

export function WatchCard({ watch, compact = false }: WatchCardProps) {
  const { toggleWishlist, isInWishlist, openQuickView, addToCart } = useStore();
  const [imgError, setImgError] = useState(false);
  const wishlisted = isInWishlist(watch.id);

  return (
    <article className="group flex flex-col border border-[#1E1918]/10 bg-[#FFF9F0] transition-all duration-300 hover:-translate-y-1 hover:border-[#790B13]/40 hover:shadow-lg">
      {/* Product Image Area */}
      <div
        data-cursor-label="View"
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5E8D5]"
      >
        <Link
          to={`/watch/${watch.slug}`}
          aria-label={`View details for ${watch.name}`}
          className="block h-full w-full"
        >
          {!imgError ? (
            <img
              src={watch.primaryImage}
              alt={`${watch.name} luxury watch`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FFF0DC] to-[#E8D5BC] p-6 text-center">
              <Watch className="h-10 w-10 text-[#790B13]" />
              <p className="mt-2 font-serif text-lg text-[#1E1918]">{watch.name}</p>
            </div>
          )}
        </Link>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(watch.id)}
          aria-label={wishlisted ? `Remove ${watch.name} from wishlist` : `Save ${watch.name} to wishlist`}
          aria-pressed={wishlisted}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center border border-[#1E1918]/10 bg-[#FFF9F0]/95 text-[#1E1918] transition-colors hover:border-[#790B13] hover:text-[#790B13]"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#790B13] text-[#790B13]' : ''}`} />
        </button>

        {/* Quick View Hover Bar */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-end opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => openQuickView(watch)}
            aria-label={`Quick view ${watch.name}`}
            className="pointer-events-auto inline-flex items-center gap-1.5 border border-[#1E1918]/15 bg-[#FFF9F0]/95 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#1E1918] uppercase transition-colors hover:border-[#790B13] hover:bg-[#790B13] hover:text-[#FFF0DC]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Unboxed clean metadata kicker (Zero-pill rule) */}
          <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.14em] text-[#5C524E] uppercase">
            <span>{watch.collection}</span>
            <span aria-hidden="true">·</span>
            <span>{watch.gender}</span>
            {watch.availability === 'Limited Allocation' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#790B13]">Limited</span>
              </>
            )}
          </div>

          <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#1E1918]">
            <Link to={`/watch/${watch.slug}`} className="hover:text-[#790B13] transition-colors">
              {watch.name}
            </Link>
          </h3>

          {!compact && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5C524E]">
              {watch.shortDescription}
            </p>
          )}
        </div>

        <div className="mt-4 border-t border-[#1E1918]/10 pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base font-semibold text-[#1E1918] tabular-nums">
              {formatINR(watch.price)}
            </span>
            <span className="font-mono text-[11px] text-[#5C524E]">{watch.reference}</span>
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <Link
              to={`/watch/${watch.slug}`}
              className="flex-1 border border-[#1E1918]/20 py-2 text-center text-xs font-semibold tracking-wider text-[#1E1918] uppercase transition-colors hover:border-[#790B13] hover:text-[#790B13] whitespace-nowrap"
            >
              View Details
            </Link>
            <button
              type="button"
              onClick={() => addToCart(watch.id, watch.variants[0].id, 1, true)}
              aria-label={`Add ${watch.name} to bag`}
              className="inline-flex items-center justify-center gap-1.5 bg-[#790B13] px-3.5 py-2 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase transition-colors hover:bg-[#5A070D] whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

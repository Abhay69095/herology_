import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { WATCHES } from '../data/watches';
import { formatINR } from '../config/brand';

export function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const savedWatches = WATCHES.filter((w) => wishlist.includes(w.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#1E1918]/10 pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
          Personal Curation
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#1E1918] sm:text-5xl">
          Saved Wishlist
        </h1>
        <p className="mt-2 text-sm text-[#5C524E] tabular-nums">
          {savedWatches.length} {savedWatches.length === 1 ? 'timepiece' : 'timepieces'} saved
        </p>
      </div>

      {savedWatches.length === 0 ? (
        <div className="mt-12 border border-[#1E1918]/12 bg-[#FFF0DC]/45 py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#790B13]/60" />
          <h2 className="mt-4 font-serif text-2xl text-[#1E1918]">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-[#5C524E]">
            Save your favored references as you explore the HOROLOGY collections.
          </p>
          <Link
            to="/collections"
            className="mt-6 inline-block bg-[#790B13] px-7 py-3 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
          >
            Explore Timepieces
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {savedWatches.map((watch) => (
            <div key={watch.id} className="border border-[#1E1918]/12 bg-[#FFF9F0]">
              <Link to={`/watch/${watch.slug}`} className="block aspect-[4/3] bg-[#F5E8D5]">
                <img
                  src={watch.primaryImage}
                  alt={watch.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="p-5">
                <p className="text-[11px] font-medium tracking-wider text-[#790B13] uppercase">
                  {watch.collection} · {watch.gender}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-[#1E1918]">
                  <Link to={`/watch/${watch.slug}`} className="hover:text-[#790B13]">
                    {watch.name}
                  </Link>
                </h2>
                <p className="mt-2 text-base font-semibold text-[#1E1918] tabular-nums">
                  {formatINR(watch.price)}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => addToCart(watch.id, watch.variants[0].id, 1, true)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#790B13] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Move to Bag</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(watch.id)}
                    aria-label={`Remove ${watch.name} from wishlist`}
                    className="flex h-10 w-10 items-center justify-center border border-[#1E1918]/20 text-[#5C524E] hover:border-[#790B13] hover:text-[#790B13]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

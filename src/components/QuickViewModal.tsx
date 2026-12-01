import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../config/brand';
import { getItemUnitPrice } from '../utils/catalog';
import { LUXURY_EASE } from './MotionPrimitives';

export function QuickViewModal() {
  const { quickViewWatch, openQuickView, addToCart, toggleWishlist, isInWishlist } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState('');

  useEffect(() => {
    if (quickViewWatch) {
      setSelectedVariantId(quickViewWatch.variants[0].id);
    }
  }, [quickViewWatch]);

  const activeVariant = quickViewWatch
    ? quickViewWatch.variants.find((v) => v.id === selectedVariantId) ||
      quickViewWatch.variants[0]
    : null;
  const price =
    quickViewWatch && activeVariant ? getItemUnitPrice(quickViewWatch, activeVariant.id) : 0;
  const wishlisted = quickViewWatch ? isInWishlist(quickViewWatch.id) : false;

  return (
    <AnimatePresence>
      {quickViewWatch && activeVariant && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) openQuickView(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1918]/60 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
            className="relative grid w-full max-w-3xl overflow-hidden border border-[#1E1918]/15 bg-[#FFF9F0] shadow-2xl md:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => openQuickView(null)}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center border border-[#1E1918]/15 bg-[#FFF9F0] text-[#1E1918] hover:border-[#790B13] hover:text-[#790B13]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[4/3] bg-[#F5E8D5] md:aspect-auto md:h-full">
              <img
                src={quickViewWatch.primaryImage}
                alt={quickViewWatch.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 md:p-8">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-[#790B13] uppercase">
                  {quickViewWatch.collection} · {quickViewWatch.gender} · {quickViewWatch.reference}
                </p>
                <h2 id="quick-view-title" className="mt-2 font-serif text-3xl font-medium text-[#1E1918]">
                  {quickViewWatch.name}
                </h2>
                <p className="mt-2 text-xl font-semibold text-[#1E1918] tabular-nums">
                  {formatINR(price)}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#5C524E]">
                  {quickViewWatch.shortDescription}
                </p>

                {/* Variants */}
                <div className="mt-5">
                  <p className="text-xs font-semibold tracking-wider text-[#1E1918] uppercase">
                    Dial &amp; Strap
                  </p>
                  <div className="mt-2 space-y-2">
                    {quickViewWatch.variants.map((variant) => {
                      const active = variant.id === activeVariant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => setSelectedVariantId(variant.id)}
                          className={`flex w-full items-center gap-2.5 border px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'border-[#790B13] bg-[#FFF0DC] font-semibold text-[#1E1918]'
                              : 'border-[#1E1918]/15 bg-white text-[#5C524E] hover:border-[#790B13]'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/20"
                            style={{ backgroundColor: variant.swatchHex }}
                          />
                          <span>{variant.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-[#1E1918]/10 pt-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(quickViewWatch.id, activeVariant.id, 1, true);
                      openQuickView(null);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 bg-[#790B13] px-5 py-3 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Add to Bag</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(quickViewWatch.id)}
                    aria-label="Toggle wishlist"
                    className="flex h-11 w-11 items-center justify-center border border-[#1E1918]/20 text-[#1E1918] hover:border-[#790B13] hover:text-[#790B13]"
                  >
                    <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#790B13] text-[#790B13]' : ''}`} />
                  </button>
                </div>
                <Link
                  to={`/watch/${quickViewWatch.slug}`}
                  onClick={() => openQuickView(null)}
                  className="block border border-[#1E1918]/20 py-2.5 text-center text-xs font-semibold tracking-wider text-[#1E1918] uppercase hover:border-[#790B13] hover:text-[#790B13]"
                >
                  View Full Specifications
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

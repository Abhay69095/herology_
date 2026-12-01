import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { WATCHES } from '../data/watches';
import { getItemUnitPrice } from '../utils/catalog';
import { BRAND_CONFIG, formatINR } from '../config/brand';
import { LUXURY_EASE } from './MotionPrimitives';

export function CartDrawer() {
  const {
    cart,
    totals,
    isCartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setCartOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 bg-[#1E1918]/50"
          />

          {/* Drawer Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#1E1918]/15 bg-[#FFF9F0] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1E1918]/10 px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl font-medium text-[#1E1918]">Shopping Bag</h2>
                <p className="text-xs text-[#5C524E] tabular-nums">
                  {totals.itemCount} {totals.itemCount === 1 ? 'timepiece' : 'timepieces'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping bag"
                className="flex h-9 w-9 items-center justify-center border border-[#1E1918]/15 text-[#1E1918] hover:border-[#790B13] hover:text-[#790B13]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-10 w-10 text-[#790B13]/60" />
                  <p className="mt-4 font-serif text-xl text-[#1E1918]">Your shopping bag is empty</p>
                  <p className="mt-1.5 max-w-xs text-xs text-[#5C524E]">
                    Explore our handcrafted mechanical collections to select your timepiece.
                  </p>
                  <Link
                    to="/collections"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 bg-[#790B13] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
                  >
                    Explore Watches
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#1E1918]/10">
                  {cart.map((item) => {
                    const watch = WATCHES.find((w) => w.id === item.watchId);
                    if (!watch) return null;
                    const variant =
                      watch.variants.find((v) => v.id === item.variantId) || watch.variants[0];
                    const unitPrice = getItemUnitPrice(watch, item.variantId);

                    return (
                      <li key={`${item.watchId}-${item.variantId}`} className="flex gap-4 py-4">
                        <Link
                          to={`/watch/${watch.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="h-20 w-24 shrink-0 overflow-hidden bg-[#F5E8D5]"
                        >
                          <img
                            src={watch.primaryImage}
                            alt={watch.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link
                                to={`/watch/${watch.slug}`}
                                onClick={() => setCartOpen(false)}
                                className="font-serif text-lg font-medium text-[#1E1918] hover:text-[#790B13]"
                              >
                                {watch.name}
                              </Link>
                              <p className="text-xs text-[#5C524E]">{variant.name}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.watchId, item.variantId)}
                              aria-label={`Remove ${watch.name} from bag`}
                              className="p-1 text-[#5C524E] hover:text-[#790B13]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#1E1918]/20">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(item.watchId, item.variantId, item.quantity - 1)
                                }
                                aria-label={`Decrease quantity for ${watch.name}`}
                                className="flex h-7 w-7 items-center justify-center text-[#1E1918] hover:bg-[#FFF0DC]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(item.watchId, item.variantId, item.quantity + 1)
                                }
                                aria-label={`Increase quantity for ${watch.name}`}
                                className="flex h-7 w-7 items-center justify-center text-[#1E1918] hover:bg-[#FFF0DC]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-sm font-semibold text-[#1E1918] tabular-nums">
                              {formatINR(unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && (
              <div className="border-t border-[#1E1918]/12 bg-[#FFF0DC]/60 px-6 py-5">
                <div className="flex items-center justify-between text-xs text-[#5C524E]">
                  <span>Insured Delivery</span>
                  <span className="font-medium text-[#1E1918]">
                    {totals.shipping === 0 ? 'Complimentary' : formatINR(totals.shipping)}
                  </span>
                </div>
                {!totals.qualifiesForFreeShipping && (
                  <p className="mt-1 text-[11px] text-[#790B13]">
                    Complimentary insured shipping above {formatINR(BRAND_CONFIG.freeShippingThresholdINR)}.
                  </p>
                )}
                <div className="mt-3 flex items-baseline justify-between border-t border-[#1E1918]/10 pt-3">
                  <span className="text-sm font-medium text-[#1E1918]">Subtotal</span>
                  <span className="font-serif text-2xl font-semibold text-[#1E1918] tabular-nums">
                    {formatINR(totals.total)}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setCartOpen(false)}
                    className="border border-[#1E1918]/25 bg-white py-3 text-center text-xs font-semibold tracking-wider text-[#1E1918] uppercase hover:border-[#790B13] hover:text-[#790B13]"
                  >
                    View Bag
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/checkout');
                    }}
                    className="bg-[#790B13] py-3 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

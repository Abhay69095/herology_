import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { WATCHES } from '../data/watches';
import { getItemUnitPrice } from '../utils/catalog';
import { formatINR } from '../config/brand';

export function CartPage() {
  const { cart, totals, updateCartQuantity, removeFromCart } = useStore();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#1E1918]/10 pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
          Your Selection
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#1E1918] sm:text-5xl">
          Shopping Bag
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="mt-12 border border-[#1E1918]/12 bg-[#FFF0DC]/45 py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#790B13]/60" />
          <h2 className="mt-4 font-serif text-2xl text-[#1E1918]">Your shopping bag is empty</h2>
          <p className="mt-2 text-sm text-[#5C524E]">
            Discover our classic, sport, minimalist, and heritage mechanical watches.
          </p>
          <Link
            to="/collections"
            className="mt-6 inline-block bg-[#790B13] px-7 py-3 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Items List */}
          <div className="lg:col-span-8">
            <ul className="divide-y divide-[#1E1918]/10 border-y border-[#1E1918]/10">
              {cart.map((item) => {
                const watch = WATCHES.find((w) => w.id === item.watchId);
                if (!watch) return null;
                const variant =
                  watch.variants.find((v) => v.id === item.variantId) || watch.variants[0];
                const unitPrice = getItemUnitPrice(watch, item.variantId);

                return (
                  <li key={`${item.watchId}-${item.variantId}`} className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center">
                    <Link
                      to={`/watch/${watch.slug}`}
                      className="h-28 w-36 shrink-0 overflow-hidden bg-[#F5E8D5]"
                    >
                      <img
                        src={watch.primaryImage}
                        alt={watch.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex-1">
                      <p className="text-[11px] font-medium tracking-wider text-[#790B13] uppercase">
                        {watch.collection} · {watch.reference}
                      </p>
                      <Link
                        to={`/watch/${watch.slug}`}
                        className="mt-1 block font-serif text-2xl font-medium text-[#1E1918] hover:text-[#790B13]"
                      >
                        {watch.name}
                      </Link>
                      <p className="mt-1 text-xs text-[#5C524E]">{variant.name}</p>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:justify-end">
                      <div className="inline-flex items-center border border-[#1E1918]/20 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.watchId, item.variantId, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity for ${watch.name}`}
                          className="flex h-9 w-9 items-center justify-center hover:bg-[#FFF0DC]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.watchId, item.variantId, item.quantity + 1)
                          }
                          aria-label={`Increase quantity for ${watch.name}`}
                          className="flex h-9 w-9 items-center justify-center hover:bg-[#FFF0DC]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-semibold text-[#1E1918] tabular-nums">
                          {formatINR(unitPrice * item.quantity)}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.watchId, item.variantId)}
                          className="mt-1 inline-flex items-center gap-1 text-xs text-[#5C524E] hover:text-[#790B13]"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="border border-[#1E1918]/12 bg-[#FFF0DC]/60 p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-medium text-[#1E1918]">Order Summary</h2>
              <dl className="mt-5 space-y-3 border-b border-[#1E1918]/10 pb-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#5C524E]">Subtotal ({totals.itemCount} items)</dt>
                  <dd className="font-medium text-[#1E1918] tabular-nums">
                    {formatINR(totals.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5C524E]">Insured Shipping</dt>
                  <dd className="font-medium text-[#1E1918]">
                    {totals.shipping === 0 ? 'Complimentary' : formatINR(totals.shipping)}
                  </dd>
                </div>
                <div className="flex justify-between text-xs text-[#5C524E]">
                  <dt>Included 18% GST</dt>
                  <dd className="tabular-nums">{formatINR(totals.estimatedTax)}</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#1E1918]">Total</span>
                <span className="font-serif text-3xl font-semibold text-[#1E1918] tabular-nums">
                  {formatINR(totals.total)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="mt-6 w-full bg-[#790B13] py-3.5 text-xs font-semibold tracking-[0.16em] text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

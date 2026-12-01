import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { useStore, type OrderRecord } from '../context/StoreContext';
import { WATCHES } from '../data/watches';
import { getItemUnitPrice, validateCheckoutForm, type CheckoutFormInput } from '../utils/catalog';
import { formatINR } from '../config/brand';

export function CheckoutPage() {
  const { cart, totals, placeOrder } = useStore();
  const [form, setForm] = useState<CheckoutFormInput>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'UPI' | 'Cash on Delivery'>('Card');
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormInput, string>>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="border border-[#790B13]/25 bg-[#FFF9F0] p-8 sm:p-12">
          <div className="flex items-center gap-3 text-[#790B13]">
            <CheckCircle2 className="h-7 w-7" />
            <span className="text-xs font-semibold tracking-[0.2em] uppercase">
              Order Confirmed — Preparing Insured Dispatch
            </span>
          </div>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#1E1918]">
            Thank You, {confirmedOrder.customerName}
          </h1>
          <p className="mt-2 text-sm text-[#5C524E]">
            Your order <strong className="font-mono text-[#1E1918]">{confirmedOrder.id}</strong> has been registered. A confirmation dossier has been dispatched to{' '}
            <strong className="text-[#1E1918]">{confirmedOrder.email}</strong>.
          </p>

          <div className="mt-8 border-y border-[#1E1918]/12 py-5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#5C524E]">Payment Method</span>
              <span className="font-medium text-[#1E1918]">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-[#5C524E]">Delivery Destination</span>
              <span className="font-medium text-[#1E1918]">
                {confirmedOrder.city}, {confirmedOrder.state} — {confirmedOrder.postalCode}
              </span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-[#5C524E]">Total Amount</span>
              <span className="font-serif text-xl font-semibold text-[#1E1918] tabular-nums">
                {formatINR(confirmedOrder.totals.total)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/collections"
              className="bg-[#790B13] px-6 py-3 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
            >
              Continue Exploring
            </Link>
            <Link
              to="/account"
              className="border border-[#1E1918]/25 px-6 py-3 text-xs font-semibold tracking-wider text-[#1E1918] uppercase hover:border-[#790B13]"
            >
              View Order Archive
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl text-[#1E1918]">Your shopping bag is empty</h1>
        <p className="mt-2 text-sm text-[#5C524E]">
          Select a timepiece before proceeding to checkout.
        </p>
        <Link
          to="/collections"
          className="mt-6 inline-block bg-[#790B13] px-7 py-3 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
        >
          Browse Watches
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    const orderItems = cart
      .map((item) => {
        const watch = WATCHES.find((w) => w.id === item.watchId);
        if (!watch) return null;
        const variant =
          watch.variants.find((v) => v.id === item.variantId) || watch.variants[0];
        return {
          watchId: watch.id,
          variantId: variant.id,
          name: watch.name,
          variantName: variant.name,
          unitPrice: getItemUnitPrice(watch, variant.id),
          quantity: item.quantity,
          image: watch.primaryImage,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const record = placeOrder({
      customerName: form.fullName,
      email: form.email,
      phone: form.phone,
      address: form.address,
      city: form.city,
      state: form.state,
      postalCode: form.postalCode,
      paymentMethod,
      items: orderItems,
      totals,
    });
    setConfirmedOrder(record);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#1E1918]/10 pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
          Private Acquisition
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#1E1918] sm:text-5xl">
          Checkout
        </h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Left: Shipping & Payment */}
        <div className="space-y-8 lg:col-span-7">
          <div className="border border-[#1E1918]/12 bg-[#FFF9F0] p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-medium text-[#1E1918]">
              Insured Delivery Details
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="chk-name" className="block text-xs font-semibold tracking-wider uppercase">
                  Full Name
                </label>
                <input
                  id="chk-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                />
                {errors.fullName && <p className="mt-1 text-xs text-[#790B13]">{errors.fullName}</p>}
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-xs font-semibold tracking-wider uppercase">
                  Email Address
                </label>
                <input
                  id="chk-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                />
                {errors.email && <p className="mt-1 text-xs text-[#790B13]">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-xs font-semibold tracking-wider uppercase">
                  Phone Number
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98200 11223"
                  className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                />
                {errors.phone && <p className="mt-1 text-xs text-[#790B13]">{errors.phone}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-address" className="block text-xs font-semibold tracking-wider uppercase">
                  Street Address
                </label>
                <input
                  id="chk-address"
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                />
                {errors.address && <p className="mt-1 text-xs text-[#790B13]">{errors.address}</p>}
              </div>

              <div>
                <label htmlFor="chk-city" className="block text-xs font-semibold tracking-wider uppercase">
                  City
                </label>
                <input
                  id="chk-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                />
                {errors.city && <p className="mt-1 text-xs text-[#790B13]">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="chk-state" className="block text-xs font-semibold tracking-wider uppercase">
                  State
                </label>
                <input
                  id="chk-state"
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                />
                {errors.state && <p className="mt-1 text-xs text-[#790B13]">{errors.state}</p>}
              </div>

              <div>
                <label htmlFor="chk-postal" className="block text-xs font-semibold tracking-wider uppercase">
                  Postal PIN Code
                </label>
                <input
                  id="chk-postal"
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  placeholder="400001"
                  className="mt-1.5 w-full border border-[#1E1918]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#790B13]"
                />
                {errors.postalCode && <p className="mt-1 text-xs text-[#790B13]">{errors.postalCode}</p>}
              </div>
            </div>
          </div>

          <div className="border border-[#1E1918]/12 bg-[#FFF9F0] p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-medium text-[#1E1918]">Payment Method</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(['Card', 'UPI', 'Cash on Delivery'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  aria-pressed={paymentMethod === method}
                  className={`border px-4 py-3 text-xs font-semibold tracking-wider uppercase transition-colors ${
                    paymentMethod === method
                      ? 'border-[#790B13] bg-[#790B13] text-[#FFF0DC]'
                      : 'border-[#1E1918]/20 bg-white text-[#1E1918] hover:border-[#790B13]'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
            {paymentMethod === 'Cash on Delivery' && (
              <p className="mt-3 text-xs text-[#5C524E]">
                Pay via insured courier hand-delivery verification upon arrival. Total payable:{' '}
                <strong className="text-[#1E1918] tabular-nums">{formatINR(totals.total)}</strong>.
              </p>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="border border-[#1E1918]/12 bg-[#FFF0DC]/60 p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-medium text-[#1E1918]">Your Order</h2>
            <ul className="mt-5 divide-y divide-[#1E1918]/10">
              {cart.map((item) => {
                const watch = WATCHES.find((w) => w.id === item.watchId);
                if (!watch) return null;
                const variant =
                  watch.variants.find((v) => v.id === item.variantId) || watch.variants[0];
                const price = getItemUnitPrice(watch, variant.id);
                return (
                  <li key={`${item.watchId}-${item.variantId}`} className="flex justify-between gap-4 py-3 text-sm">
                    <div>
                      <p className="font-medium text-[#1E1918]">
                        {item.quantity}× {watch.name}
                      </p>
                      <p className="text-xs text-[#5C524E]">{variant.name}</p>
                    </div>
                    <span className="font-semibold text-[#1E1918] tabular-nums">
                      {formatINR(price * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-[#1E1918]/12 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#5C524E]">Subtotal</dt>
                <dd className="tabular-nums">{formatINR(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5C524E]">Insured Courier</dt>
                <dd>{totals.shipping === 0 ? 'Complimentary' : formatINR(totals.shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#1E1918]/10 pt-3">
                <dt className="font-semibold text-[#1E1918]">Total Payable</dt>
                <dd className="font-serif text-2xl font-semibold text-[#1E1918] tabular-nums">
                  {formatINR(totals.total)}
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              className="mt-6 w-full bg-[#790B13] py-3.5 text-xs font-semibold tracking-[0.16em] text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
            >
              Confirm &amp; Place Order
            </button>

            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-[#5C524E]">
              <ShieldCheck className="h-4 w-4 text-[#790B13]" />
              <span>Armored &amp; insured transit with 5-year warranty</span>
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

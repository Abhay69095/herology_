import type { WatchCollection, WatchGender, WatchProduct } from '../data/watches';
import { BRAND_CONFIG } from '../config/brand';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';

export interface CatalogFilter {
  collection?: WatchCollection | 'All';
  gender?: WatchGender | 'All';
  searchQuery?: string;
  maxPrice?: number;
  sortBy?: SortOption;
}

export interface CartItem {
  watchId: string;
  variantId: string;
  quantity: number;
}

export function filterAndSortWatches(
  watches: WatchProduct[],
  filter: CatalogFilter
): WatchProduct[] {
  const query = (filter.searchQuery ?? '').trim().toLowerCase();

  const filtered = watches.filter((watch) => {
    if (filter.collection && filter.collection !== 'All' && watch.collection !== filter.collection) {
      return false;
    }
    if (filter.gender && filter.gender !== 'All' && watch.gender !== filter.gender) {
      return false;
    }
    if (typeof filter.maxPrice === 'number' && watch.price > filter.maxPrice) {
      return false;
    }
    if (query.length > 0) {
      const haystack = `${watch.name} ${watch.collection} ${watch.gender} ${watch.reference} ${watch.shortDescription}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const sortBy = filter.sortBy ?? 'featured';
  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating-desc') return b.rating - a.rating || b.reviewCount - a.reviewCount;
    return Number(b.isFeatured) - Number(a.isFeatured) || Number(b.isBestseller) - Number(a.isBestseller);
  });
}

export function getItemUnitPrice(watch: WatchProduct, variantId: string): number {
  const variant = watch.variants.find((v) => v.id === variantId);
  return watch.price + (variant ? variant.priceDelta : 0);
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  shipping: number;
  estimatedTax: number;
  total: number;
  qualifiesForFreeShipping: boolean;
}

export function calculateCartTotals(
  items: CartItem[],
  watches: WatchProduct[]
): CartTotals {
  let itemCount = 0;
  let subtotal = 0;

  for (const item of items) {
    if (item.quantity <= 0) continue;
    const watch = watches.find((w) => w.id === item.watchId);
    if (!watch) continue;
    itemCount += item.quantity;
    subtotal += getItemUnitPrice(watch, item.variantId) * item.quantity;
  }

  const qualifiesForFreeShipping =
    subtotal === 0 || subtotal >= BRAND_CONFIG.freeShippingThresholdINR;
  const shipping = qualifiesForFreeShipping ? 0 : BRAND_CONFIG.standardShippingFeeINR;
  // Luxury watches in India include 18% GST in MRP; expose included tax breakdown cleanly
  const estimatedTax = Math.round((subtotal * 18) / 118);
  const total = subtotal + shipping;

  return {
    itemCount,
    subtotal,
    shipping,
    estimatedTax,
    total,
    qualifiesForFreeShipping,
  };
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Please enter your email address.';
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function validateContactForm(
  input: ContactFormInput
): Partial<Record<keyof ContactFormInput, string>> {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }
  const emailErr = validateEmail(input.email);
  if (emailErr) {
    errors.email = emailErr;
  }
  if (input.subject.trim().length < 3) {
    errors.subject = 'Please provide an inquiry subject.';
  }
  if (input.message.trim().length < 10) {
    errors.message = 'Please share a brief message (at least 10 characters).';
  }
  return errors;
}

export interface CheckoutFormInput {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

export function validateCheckoutForm(
  input: CheckoutFormInput
): Partial<Record<keyof CheckoutFormInput, string>> {
  const errors: Partial<Record<keyof CheckoutFormInput, string>> = {};
  if (input.fullName.trim().length < 2) errors.fullName = 'Full name is required.';
  const emailErr = validateEmail(input.email);
  if (emailErr) errors.email = emailErr;
  if (!/^\+?[0-9\s-]{8,15}$/.test(input.phone.trim())) {
    errors.phone = 'Enter a valid phone number.';
  }
  if (input.address.trim().length < 6) errors.address = 'Street address is required.';
  if (input.city.trim().length < 2) errors.city = 'City is required.';
  if (input.state.trim().length < 2) errors.state = 'State is required.';
  if (!/^[0-9]{5,6}$/.test(input.postalCode.trim())) {
    errors.postalCode = 'Enter a valid 6-digit PIN code.';
  }
  return errors;
}

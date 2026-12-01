export const BRAND_CONFIG = {
  name: 'HOROLOGY',
  tagline: 'TIMELESS DESIGN. EXCEPTIONAL CRAFTSMANSHIP.',
  announcementOffer: 'COMPLIMENTARY INSURED DELIVERY ACROSS INDIA',
  atelierLocation: 'Geneva · Mumbai',
  supportEmail: 'concierge@horology-maison.com',
  supportPhone: '+91 22 4890 1928',
  boutiqueAddress: '14 Horniman Circle, Kala Ghoda, Fort, Mumbai 400001',
  hours: 'Monday – Saturday, 10:30 AM – 7:30 PM IST',
  freeShippingThresholdINR: 150000,
  standardShippingFeeINR: 2500,
  currencyLocale: 'en-IN',
} as const;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat(BRAND_CONFIG.currencyLocale, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

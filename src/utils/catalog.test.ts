import test from 'node:test';
import assert from 'node:assert/strict';
import { WATCHES } from '../data/watches';
import {
  calculateCartTotals,
  filterAndSortWatches,
  validateCheckoutForm,
  validateContactForm,
  validateEmail,
} from './catalog';

test('filterAndSortWatches filters by collection and gender', () => {
  const classicMen = filterAndSortWatches(WATCHES, {
    collection: 'Classic',
    gender: 'Men',
  });
  assert.equal(classicMen.length, 1);
  assert.equal(classicMen[0].id, 'hr-01');
});

test('filterAndSortWatches searches by keyword and sorts ascending by price', () => {
  const sorted = filterAndSortWatches(WATCHES, { sortBy: 'price-asc' });
  assert.ok(sorted.length >= 6);
  for (let i = 1; i < sorted.length; i++) {
    assert.ok(sorted[i].price >= sorted[i - 1].price);
  }

  const searchChrono = filterAndSortWatches(WATCHES, { searchQuery: 'chronograph' });
  assert.ok(searchChrono.some((w) => w.id === 'hr-03'));
});

test('calculateCartTotals computes subtotal, variant delta, and free shipping threshold', () => {
  const totals = calculateCartTotals(
    [
      { watchId: 'hr-01', variantId: 'hr-01-ivory', quantity: 1 }, // 485000 + 25000 = 510000
      { watchId: 'hr-04', variantId: 'hr-04-ivory', quantity: 2 }, // 295000 * 2 = 590000
    ],
    WATCHES
  );
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.subtotal, 1100000);
  assert.equal(totals.shipping, 0);
  assert.equal(totals.total, 1100000);
  assert.equal(totals.qualifiesForFreeShipping, true);
});

test('validateEmail and forms reject invalid inputs and accept valid ones', () => {
  assert.ok(validateEmail('') !== null);
  assert.ok(validateEmail('not-an-email') !== null);
  assert.equal(validateEmail('collector@horology.in'), null);

  const contactErr = validateContactForm({
    name: 'A',
    email: 'bad',
    subject: '',
    message: 'hi',
  });
  assert.ok(contactErr.name && contactErr.email && contactErr.subject && contactErr.message);

  const validCheckout = validateCheckoutForm({
    fullName: 'Vikramaditya Rao',
    email: 'vikram@example.com',
    phone: '+91 98200 11223',
    address: '42 Altamount Road',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400026',
  });
  assert.deepEqual(validCheckout, {});
});

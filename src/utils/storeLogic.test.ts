import test from 'node:test';
import assert from 'node:assert/strict';
import { CUSTOMER_REVIEWS, FLAVORS } from '../data/flavors';
import {
  addItemToCart,
  calculateCartSummary,
  calculateReviewStats,
  filterAndSortReviews,
  filterFlavorsByCategory,
  FREE_DELIVERY_THRESHOLD,
  getCarouselSlots,
  getNextSlideIndex,
  getSizePricing,
  removeCartItem,
  STANDARD_DELIVERY_FEE,
  updateCartQuantity,
  validateCheckoutForm,
  validateContactForm,
  validateNewsletterEmail,
  validateReviewForm,
} from './storeLogic';

test('getCarouselSlots wraps circularly in both directions', () => {
  assert.deepEqual(getCarouselSlots(0, 5), { active: 0, next: 1, third: 2, prev: 4 });
  assert.deepEqual(getCarouselSlots(4, 5), { active: 4, next: 0, third: 1, prev: 3 });
  assert.deepEqual(getCarouselSlots(-1, 5), { active: 4, next: 0, third: 1, prev: 3 });
});

test('getNextSlideIndex advances and wraps cleanly across slideshow frames', () => {
  assert.equal(getNextSlideIndex(0, 4, 1), 1);
  assert.equal(getNextSlideIndex(3, 4, 1), 0);
  assert.equal(getNextSlideIndex(0, 4, -1), 3);
});

test('getSizePricing scales prices and calories accurately across 150g, 300g, and 500g', () => {
  const mint = FLAVORS[0];
  const small = getSizePricing(mint, '150g');
  const med = getSizePricing(mint, '300g');
  const pint = getSizePricing(mint, '500g');

  assert.equal(pint.price, 9.5);
  assert.equal(pint.calories, 270);
  assert.ok(small.price < med.price && med.price < pint.price);
  assert.ok(small.calories < med.calories && med.calories < pint.calories);
});

test('cart reducers add, merge identical flavor+size, update quantity, and remove items', () => {
  let cart = addItemToCart([], 'mint-chip', '500g', 1);
  cart = addItemToCart(cart, 'mint-chip', '500g', 2);
  cart = addItemToCart(cart, 'mint-chip', '150g', 1);
  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 3);
  assert.equal(cart[1].quantity, 1);

  cart = updateCartQuantity(cart, 'mint-chip', '150g', -1);
  assert.equal(cart.length, 1);

  cart = removeCartItem(cart, 'mint-chip', '500g');
  assert.equal(cart.length, 0);
});

test('calculateCartSummary computes subtotal and free cold-pack delivery threshold', () => {
  const empty = calculateCartSummary([], FLAVORS);
  assert.equal(empty.itemCount, 0);
  assert.equal(empty.deliveryFee, 0);
  assert.equal(empty.total, 0);

  const twoPints = addItemToCart([], 'salted-caramel', '500g', 2); // $20.00
  const below = calculateCartSummary(twoPints, FLAVORS);
  assert.equal(below.subtotal, 20);
  assert.equal(below.deliveryFee, STANDARD_DELIVERY_FEE);
  assert.equal(below.freeDeliveryRemaining, FREE_DELIVERY_THRESHOLD - 20);
  assert.equal(below.qualifiesForFreeDelivery, false);

  const fourPints = addItemToCart(twoPints, 'cookies-cream', '500g', 2); // $40.00
  const above = calculateCartSummary(fourPints, FLAVORS);
  assert.equal(above.subtotal, 40);
  assert.equal(above.deliveryFee, 0);
  assert.equal(above.freeDeliveryRemaining, 0);
  assert.equal(above.qualifiesForFreeDelivery, true);
  assert.equal(above.total, 40);
});

test('filterFlavorsByCategory returns all or category-matched flavors', () => {
  assert.equal(filterFlavorsByCategory(FLAVORS, 'All').length, FLAVORS.length);
  const fruit = filterFlavorsByCategory(FLAVORS, 'Fruit & Berry');
  assert.equal(fruit.length, 1);
  assert.equal(fruit[0].id, 'berry-swirl');
});

test('filterAndSortReviews filters by flavor and sorts by helpful, newest, and rating', () => {
  const mintOnly = filterAndSortReviews(CUSTOMER_REVIEWS, 'Mint Chip', 'helpful');
  assert.equal(mintOnly.length, 2);
  assert.ok(mintOnly[0].helpfulCount >= mintOnly[1].helpfulCount);

  const newestAll = filterAndSortReviews(CUSTOMER_REVIEWS, 'All', 'newest');
  assert.equal(newestAll[0].id, 'rev-4');

  const stats = calculateReviewStats(CUSTOMER_REVIEWS);
  assert.equal(stats.count, CUSTOMER_REVIEWS.length);
  assert.ok(stats.average >= 4.5 && stats.average <= 5);
});

test('validateCheckoutForm rejects empty or malformed fields and passes valid payloads', () => {
  const invalid = validateCheckoutForm({
    fullName: '',
    email: 'not-an-email',
    address: '12',
    cityPostal: '',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.address);
  assert.ok(invalid.cityPostal);

  const valid = validateCheckoutForm({
    fullName: 'Linnea Berg',
    email: 'linnea@example.com',
    address: '42 Nordic Harbor Way',
    cityPostal: 'Stockholm 111 22',
  });
  assert.deepEqual(valid, {});
});

test('validateContactForm validates name, email, and message length', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'bad',
    topic: 'Catering',
    message: 'Hi',
  });
  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.message);

  const valid = validateContactForm({
    name: 'Anders Holm',
    email: 'anders@creamery.se',
    topic: 'Event Catering',
    message: 'We would love 60 assorted cups for a summer studio launch.',
  });
  assert.deepEqual(valid, {});
});

test('validateReviewForm and validateNewsletterEmail catch invalid inputs and accept valid ones', () => {
  const badReview = validateReviewForm({
    author: '',
    role: '',
    flavorName: 'Mint Chip',
    rating: 0,
    quote: 'Too short',
  });
  assert.ok(badReview.author);
  assert.ok(badReview.rating);
  assert.ok(badReview.quote);

  const goodReview = validateReviewForm({
    author: 'Nils Ek',
    role: 'Malmö',
    flavorName: 'Mint Chip',
    rating: 5,
    quote: 'Crisp chocolate flakes and genuinely fresh mint aroma.',
  });
  assert.deepEqual(goodReview, {});

  assert.ok(validateNewsletterEmail('not-valid'));
  assert.equal(validateNewsletterEmail('holiday@creamy.se'), null);
});

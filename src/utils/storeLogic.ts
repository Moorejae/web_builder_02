import { CustomerReview, FlavorCategory, FlavorItem, PINT_SIZES, PintSize } from '../data/flavors';

export const FREE_DELIVERY_THRESHOLD = 35;
export const STANDARD_DELIVERY_FEE = 5.95;

export type ReviewSortOption = 'helpful' | 'newest' | 'rating';

export interface ReviewFormInput {
  author: string;
  role: string;
  flavorName: string;
  rating: number;
  quote: string;
}

export interface CartItem {
  flavorId: string;
  size: PintSize;
  quantity: number;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  freeDeliveryRemaining: number;
  qualifiesForFreeDelivery: boolean;
}

export interface CarouselSlots {
  active: number;
  next: number;
  third: number;
  prev: number;
}

export interface CheckoutFormInput {
  fullName: string;
  email: string;
  address: string;
  cityPostal: string;
  notes?: string;
}

export interface ContactFormInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export function getCarouselSlots(activeIndex: number, total: number): CarouselSlots {
  if (total <= 0) {
    return { active: 0, next: 0, third: 0, prev: 0 };
  }
  const normalized = ((activeIndex % total) + total) % total;
  return {
    active: normalized,
    next: (normalized + 1) % total,
    third: (normalized + 2) % total,
    prev: (normalized - 1 + total) % total,
  };
}

export function getNextSlideIndex(current: number, total: number, delta = 1): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}

export function getSizePricing(flavor: Pick<FlavorItem, 'basePrice500g' | 'baseCalories500g'>, size: PintSize) {
  const tier = PINT_SIZES.find((s) => s.id === size) ?? PINT_SIZES[2];
  const price = Math.round(flavor.basePrice500g * tier.priceMultiplier * 100) / 100;
  const calories = Math.round(flavor.baseCalories500g * tier.calorieMultiplier);
  return {
    price,
    calories,
    servings: tier.servings,
  };
}

export function addItemToCart(cart: CartItem[], flavorId: string, size: PintSize, quantity = 1): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const existingIndex = cart.findIndex((item) => item.flavorId === flavorId && item.size === size);
  if (existingIndex >= 0) {
    return cart.map((item, idx) =>
      idx === existingIndex ? { ...item, quantity: item.quantity + safeQty } : item
    );
  }
  return [...cart, { flavorId, size, quantity: safeQty }];
}

export function updateCartQuantity(cart: CartItem[], flavorId: string, size: PintSize, delta: number): CartItem[] {
  return cart
    .map((item) => {
      if (item.flavorId === flavorId && item.size === size) {
        return { ...item, quantity: item.quantity + delta };
      }
      return item;
    })
    .filter((item) => item.quantity > 0);
}

export function removeCartItem(cart: CartItem[], flavorId: string, size: PintSize): CartItem[] {
  return cart.filter((item) => !(item.flavorId === flavorId && item.size === size));
}

export function calculateCartSummary(cart: CartItem[], catalog: FlavorItem[]): CartSummary {
  const flavorMap = new Map(catalog.map((f) => [f.id, f]));
  let itemCount = 0;
  let subtotal = 0;

  for (const item of cart) {
    const flavor = flavorMap.get(item.flavorId);
    if (!flavor) continue;
    const { price } = getSizePricing(flavor, item.size);
    itemCount += item.quantity;
    subtotal += price * item.quantity;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const qualifiesForFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = itemCount === 0 || qualifiesForFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const total = Math.round((subtotal + deliveryFee) * 100) / 100;
  const freeDeliveryRemaining =
    subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : Math.round((FREE_DELIVERY_THRESHOLD - subtotal) * 100) / 100;

  return {
    itemCount,
    subtotal,
    deliveryFee,
    total,
    freeDeliveryRemaining,
    qualifiesForFreeDelivery,
  };
}

export function filterFlavorsByCategory(catalog: FlavorItem[], category: FlavorCategory): FlavorItem[] {
  if (category === 'All') return catalog;
  return catalog.filter((flavor) => flavor.category === category);
}

export function filterAndSortReviews(
  reviews: CustomerReview[],
  flavorFilter: string,
  sortBy: ReviewSortOption
): CustomerReview[] {
  const filtered =
    flavorFilter === 'All'
      ? [...reviews]
      : reviews.filter((r) => r.flavorName === flavorFilter);

  return filtered.sort((a, b) => {
    if (sortBy === 'newest') {
      return b.dateIso.localeCompare(a.dateIso);
    }
    if (sortBy === 'rating') {
      return b.rating - a.rating || b.helpfulCount - a.helpfulCount;
    }
    return b.helpfulCount - a.helpfulCount;
  });
}

export function calculateReviewStats(reviews: CustomerReview[]) {
  if (reviews.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const average = Math.round((sum / reviews.length) * 10) / 10;
  return { average, count: reviews.length };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCheckoutForm(input: CheckoutFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!input.address.trim() || input.address.trim().length < 5) {
    errors.address = 'Please enter a street delivery address.';
  }
  if (!input.cityPostal.trim() || input.cityPostal.trim().length < 3) {
    errors.cityPostal = 'Please enter your city and postal code.';
  }
  return errors;
}

export function validateContactForm(input: ContactFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (!EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!input.message.trim() || input.message.trim().length < 10) {
    errors.message = 'Please share a few details (at least 10 characters).';
  }
  return errors;
}

export function validateReviewForm(input: ReviewFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.author.trim() || input.author.trim().length < 2) {
    errors.author = 'Please enter your name.';
  }
  if (input.rating < 1 || input.rating > 5) {
    errors.rating = 'Please select a star rating from 1 to 5.';
  }
  if (!input.quote.trim() || input.quote.trim().length < 12) {
    errors.quote = 'Please share a brief tasting note (at least 12 characters).';
  }
  return errors;
}

export function validateNewsletterEmail(email: string): string | null {
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

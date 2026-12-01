import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Gift, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { FlavorItem, PintSize } from '../data/flavors';
import {
  calculateCartSummary,
  CartItem,
  formatCurrency,
  FREE_DELIVERY_THRESHOLD,
  getSizePricing,
  validateCheckoutForm,
} from '../utils/storeLogic';

export interface CompletedOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  address: string;
  cityPostal: string;
  holidayGiftWrap?: boolean;
  giftNote?: string;
  items: {
    flavorName: string;
    size: PintSize;
    quantity: number;
    lineTotal: number;
  }[];
  total: number;
}

export type DrawerMode = 'bag' | 'checkout' | 'confirmed' | 'orders';

interface CartDrawerProps {
  isOpen: boolean;
  mode: DrawerMode;
  cart: CartItem[];
  catalog: FlavorItem[];
  orders: CompletedOrder[];
  onClose: () => void;
  onChangeMode: (mode: DrawerMode) => void;
  onUpdateQty: (flavorId: string, size: PintSize, delta: number) => void;
  onRemoveItem: (flavorId: string, size: PintSize) => void;
  onQuickAdd: (flavor: FlavorItem, size: PintSize) => void;
  onCompleteOrder: (order: CompletedOrder) => void;
}

export function CartDrawer({
  isOpen,
  mode,
  cart,
  catalog,
  orders,
  onClose,
  onChangeMode,
  onUpdateQty,
  onRemoveItem,
  onQuickAdd,
  onCompleteOrder,
}: CartDrawerProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [cityPostal, setCityPostal] = useState('');
  const [notes, setNotes] = useState('');
  const [holidayGiftWrap, setHolidayGiftWrap] = useState(true);
  const [giftNote, setGiftNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [latestOrder, setLatestOrder] = useState<CompletedOrder | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const summary = calculateCartSummary(cart, catalog);
  const flavorMap = new Map(catalog.map((f) => [f.id, f]));
  const progressPct = Math.min(100, Math.round((summary.subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm({ fullName, email, address, cityPostal, notes });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const orderItems = cart
      .map((item) => {
        const flavor = flavorMap.get(item.flavorId);
        if (!flavor) return null;
        const { price } = getSizePricing(flavor, item.size);
        return {
          flavorName: flavor.name,
          size: item.size,
          quantity: item.quantity,
          lineTotal: Math.round(price * item.quantity * 100) / 100,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const newOrder: CompletedOrder = {
      orderNumber: `CRM-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      customerName: fullName.trim(),
      email: email.trim(),
      address: address.trim(),
      cityPostal: cityPostal.trim(),
      holidayGiftWrap,
      giftNote: holidayGiftWrap ? giftNote.trim() : '',
      items: orderItems,
      total: summary.total,
    };

    setLatestOrder(newOrder);
    onCompleteOrder(newOrder);
    setFullName('');
    setEmail('');
    setAddress('');
    setCityPostal('');
    setNotes('');
    setGiftNote('');
    setErrors({});
    onChangeMode('confirmed');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'orders' ? 'Past orders' : 'Shopping bag and checkout'}
      className="fixed inset-0 z-50 flex justify-end bg-[#1D1B18]/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md bg-[#FFF8E7] h-full shadow-2xl flex flex-col border-l border-[#1D1B18]/10">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#1D1B18]/10 flex items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2.5">
            {mode === 'checkout' && (
              <button
                type="button"
                onClick={() => onChangeMode('bag')}
                aria-label="Back to shopping bag"
                className="h-9 w-9 rounded-full hover:bg-[#FFF8E7] flex items-center justify-center text-[#1D1B18]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <h2 className="font-display text-xl font-bold text-[#1D1B18]">
              {mode === 'bag' && `Your Scoop Bag (${summary.itemCount})`}
              {mode === 'checkout' && 'Cold-Pack Delivery'}
              {mode === 'confirmed' && 'Order Confirmed'}
              {mode === 'orders' && `Order History (${orders.length})`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="h-10 w-10 rounded-full hover:bg-[#FFF8E7] flex items-center justify-center text-[#1D1B18]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Switcher Tabs (Bag vs Past Orders) */}
        {(mode === 'bag' || mode === 'orders') && (
          <div className="px-6 pt-3 pb-2 bg-white border-b border-[#1D1B18]/8 flex gap-2">
            <button
              type="button"
              onClick={() => onChangeMode('bag')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                mode === 'bag'
                  ? 'bg-[#1D1B18] text-[#FFF8E7]'
                  : 'text-[#5C564D] hover:text-[#1D1B18]'
              }`}
            >
              Bag ({summary.itemCount})
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('orders')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                mode === 'orders'
                  ? 'bg-[#1D1B18] text-[#FFF8E7]'
                  : 'text-[#5C564D] hover:text-[#1D1B18]'
              }`}
            >
              Orders ({orders.length})
            </button>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {mode === 'bag' && (
            <>
              {cart.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="w-14 h-14 rounded-full bg-[#F3E8CE] text-[#1D1B18] flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#1D1B18]">
                    Your bag is empty
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5C564D]">
                    Add a fresh pint to unlock dry-ice insulated doorstep delivery.
                  </p>

                  <div className="mt-7 text-left space-y-2.5">
                    <p className="text-xs font-bold text-[#5C564D]">Quick-add favorites (500g)</p>
                    {catalog.slice(0, 3).map((flavor) => (
                      <div
                        key={flavor.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-[#1D1B18]/8"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={flavor.image}
                            alt={flavor.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 object-contain shrink-0"
                          />
                          <div className="truncate">
                            <p className="text-sm font-bold text-[#1D1B18] truncate">{flavor.name}</p>
                            <p className="text-xs text-[#5C564D] tabular-nums">
                              {formatCurrency(flavor.basePrice500g)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(flavor, '500g')}
                          className="px-3.5 py-2 rounded-full bg-[#1D1B18] text-[#FFF8E7] text-xs font-bold whitespace-nowrap shrink-0"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Free Cold-Pack Delivery Progress */}
                  <div className="p-4 rounded-2xl bg-white border border-[#1D1B18]/8">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1B18]">
                      <Truck className="w-4 h-4 text-[#2E7549] shrink-0" aria-hidden="true" />
                      {summary.qualifiesForFreeDelivery ? (
                        <span>Unlocked: Free dry-ice insulated delivery!</span>
                      ) : (
                        <span>
                          Add{' '}
                          <span className="font-bold tabular-nums">
                            {formatCurrency(summary.freeDeliveryRemaining)}
                          </span>{' '}
                          more for free insulated delivery
                        </span>
                      )}
                    </div>
                    <div className="mt-2.5 h-2 rounded-full bg-[#F3E8CE] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2E7549] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Line Items */}
                  <ul className="space-y-3" data-testid="cart-items-list">
                    {cart.map((item) => {
                      const flavor = flavorMap.get(item.flavorId);
                      if (!flavor) return null;
                      const { price } = getSizePricing(flavor, item.size);

                      return (
                        <li
                          key={`${item.flavorId}-${item.size}`}
                          className="p-3.5 rounded-2xl bg-white border border-[#1D1B18]/8 flex items-center gap-3.5"
                        >
                          <div
                            className="w-16 h-16 rounded-xl flex items-center justify-center p-1.5 shrink-0"
                            style={{ backgroundColor: flavor.theme.cardTint }}
                          >
                            <img
                              src={flavor.image}
                              alt={flavor.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-auto object-contain"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="truncate">
                                <p className="text-sm font-bold text-[#1D1B18] truncate">
                                  {flavor.name}
                                </p>
                                <p className="text-xs text-[#5C564D] tabular-nums">
                                  {item.size} · {formatCurrency(price)} each
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.flavorId, item.size)}
                                aria-label={`Remove ${flavor.name} (${item.size})`}
                                className="p-1.5 text-[#7A7368] hover:text-[#B91C1C] transition-colors"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between">
                              <div className="flex items-center gap-1.5 bg-[#FFF8E7] rounded-full border border-[#1D1B18]/10 p-0.5">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.flavorId, item.size, -1)}
                                  aria-label={`Decrease quantity of ${flavor.name} (${item.size})`}
                                  className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-white text-[#1D1B18]"
                                >
                                  <Minus className="w-3 h-3" aria-hidden="true" />
                                </button>
                                <span className="w-6 text-center text-xs font-bold tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.flavorId, item.size, 1)}
                                  aria-label={`Increase quantity of ${flavor.name} (${item.size})`}
                                  className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-white text-[#1D1B18]"
                                >
                                  <Plus className="w-3 h-3" aria-hidden="true" />
                                </button>
                              </div>

                              <span className="text-sm font-bold text-[#1D1B18] tabular-nums">
                                {formatCurrency(price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Complimentary Christmas Gift Ribbon Option */}
                  <div className="p-4 rounded-2xl bg-[#E9F5EC]/75 border border-[#2E7549]/20 space-y-2.5">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={holidayGiftWrap}
                        onChange={(e) => setHolidayGiftWrap(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-[#2E7549]"
                      />
                      <div className="text-xs">
                        <span className="font-bold text-[#1E4D31] flex items-center gap-1.5">
                          <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Complimentary Christmas Ribbon & Card (Free)
                        </span>
                        <span className="block text-[#3A5A46] mt-0.5">
                          Wrapped in forest-green woven ribbon with a fresh cedar sprig.
                        </span>
                      </div>
                    </label>
                    {holidayGiftWrap && (
                      <div>
                        <label htmlFor="bag-gift-note" className="sr-only">
                          Holiday gift card message
                        </label>
                        <input
                          id="bag-gift-note"
                          type="text"
                          value={giftNote}
                          onChange={(e) => setGiftNote(e.target.value)}
                          placeholder="Optional Christmas card note (e.g. Warmest wishes!)"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#2E7549]/20 text-xs text-[#1D1B18] placeholder:text-[#7A7368] focus:outline-none focus:border-[#2E7549]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {mode === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} noValidate className="space-y-4">
              <p className="text-xs text-[#5C564D] leading-relaxed">
                Cash on delivery or invoice upon dry-ice drop-off. No upfront payment card needed.
              </p>

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-bold text-[#1D1B18] mb-1">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                  }}
                  placeholder="Linnea Berg"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#1D1B18]"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs font-bold text-[#1D1B18] mb-1">
                  Email for Delivery Tracking
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="linnea@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#1D1B18]"
                />
                {errors.email && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-bold text-[#1D1B18] mb-1">
                  Street Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                  }}
                  placeholder="42 Nordic Harbor Way, Apt 3B"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#1D1B18]"
                />
                {errors.address && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.address}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-city" className="block text-xs font-bold text-[#1D1B18] mb-1">
                  City & Postal Code
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  value={cityPostal}
                  onChange={(e) => {
                    setCityPostal(e.target.value);
                    if (errors.cityPostal) setErrors((prev) => ({ ...prev, cityPostal: '' }));
                  }}
                  placeholder="Stockholm 111 22"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#1D1B18]"
                />
                {errors.cityPostal && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.cityPostal}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-notes" className="block text-xs font-bold text-[#1D1B18] mb-1">
                  Doorbell / Drop-off Note (Optional)
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Leave inside shaded porch"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#1D1B18]"
                />
              </div>
            </form>
          )}

          {mode === 'confirmed' && latestOrder && (
            <div data-testid="order-confirmation" className="py-6 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#2E7549] mx-auto mb-3" aria-hidden="true" />
              <p className="text-xs font-bold tracking-wide text-[#2E7549] tabular-nums">
                Order #{latestOrder.orderNumber} Confirmed
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#1D1B18]">
                Packing Your Cold Box!
              </h3>
              <p className="mt-2 text-sm text-[#5C564D] leading-relaxed">
                We’ve queued your pints for dry-ice dispatch to{' '}
                <span className="font-semibold text-[#1D1B18]">{latestOrder.address}</span>,{' '}
                {latestOrder.cityPostal}.
              </p>

              <div className="mt-6 text-left bg-white rounded-2xl p-4 border border-[#1D1B18]/8 space-y-2">
                {latestOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-[#1D1B18]">
                    <span>
                      {item.quantity} × {item.flavorName} ({item.size})
                    </span>
                    <span className="font-semibold tabular-nums">{formatCurrency(item.lineTotal)}</span>
                  </div>
                ))}
                {latestOrder.holidayGiftWrap && (
                  <div className="flex justify-between text-xs text-[#2E7549] font-medium">
                    <span>Christmas Evergreen Ribbon Wrap</span>
                    <span>Included</span>
                  </div>
                )}
                {latestOrder.giftNote && (
                  <p className="text-xs italic text-[#5C564D] pt-1">
                    Card note: “{latestOrder.giftNote}”
                  </p>
                )}
                <div className="pt-2 mt-2 border-t border-[#1D1B18]/10 flex justify-between text-sm font-bold text-[#1D1B18]">
                  <span>Total Due</span>
                  <span className="tabular-nums">{formatCurrency(latestOrder.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="mt-6 w-full py-3.5 rounded-full bg-[#1D1B18] text-[#FFF8E7] text-sm font-bold hover:bg-[#33302B] transition-colors"
              >
                Continue Exploring Flavors
              </button>
            </div>
          )}

          {mode === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="font-display text-lg font-bold text-[#1D1B18]">No orders yet</p>
                  <p className="mt-1.5 text-sm text-[#5C564D]">
                    Completed cold-pack orders appear here with tracking numbers and receipts.
                  </p>
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.orderNumber}
                    className="p-4 rounded-2xl bg-white border border-[#1D1B18]/8 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#1D1B18] tabular-nums">
                        #{order.orderNumber}
                      </span>
                      <span className="text-xs font-medium text-[#2E7549]">
                        Preparing cold pack · {order.createdAt}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C564D]">
                      {order.customerName} · {order.address}, {order.cityPostal}
                    </p>
                    <div className="pt-2 border-t border-[#1D1B18]/8 space-y-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-[#4A463F]">
                          <span>
                            {item.quantity} × {item.flavorName} ({item.size})
                          </span>
                          <span className="tabular-nums">{formatCurrency(item.lineTotal)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-[#1D1B18]/8 flex justify-between text-xs font-bold text-[#1D1B18]">
                      <span>Order Total</span>
                      <span className="tabular-nums">{formatCurrency(order.total)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer Totals & CTA */}
        {(mode === 'bag' || mode === 'checkout') && cart.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#1D1B18]/10 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C564D]">
                <span>Subtotal</span>
                <span data-testid="cart-subtotal" className="font-semibold text-[#1D1B18] tabular-nums">
                  {formatCurrency(summary.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#5C564D]">
                <span>Insulated Cold-Pack Delivery</span>
                <span className="font-semibold text-[#1D1B18] tabular-nums">
                  {summary.deliveryFee === 0 ? 'Free' : formatCurrency(summary.deliveryFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#1D1B18]/10 flex justify-between text-base font-bold text-[#1D1B18]">
                <span>Total</span>
                <span data-testid="cart-total" className="tabular-nums">
                  {formatCurrency(summary.total)}
                </span>
              </div>
            </div>

            {mode === 'bag' ? (
              <button
                type="button"
                onClick={() => onChangeMode('checkout')}
                data-testid="proceed-checkout-btn"
                className="w-full py-3.5 px-6 rounded-full bg-[#1D1B18] hover:bg-[#33302B] text-[#FFF8E7] text-sm font-bold transition-colors"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                data-testid="place-order-btn"
                className="w-full py-3.5 px-6 rounded-full bg-[#2E7549] hover:bg-[#245E3A] text-white text-sm font-bold transition-colors"
              >
                Place Cold-Pack Order — {formatCurrency(summary.total)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

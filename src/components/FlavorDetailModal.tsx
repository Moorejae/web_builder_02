import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { FlavorItem, PINT_SIZES, PintSize } from '../data/flavors';
import { formatCurrency, getSizePricing } from '../utils/storeLogic';

interface FlavorDetailModalProps {
  flavor: FlavorItem | null;
  initialSize: PintSize;
  onClose: () => void;
  onAddToBag: (flavor: FlavorItem, size: PintSize, quantity: number) => void;
}

export function FlavorDetailModal({
  flavor,
  initialSize,
  onClose,
  onAddToBag,
}: FlavorDetailModalProps) {
  const [size, setSize] = useState<PintSize>(initialSize);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSize(initialSize);
    setQuantity(1);
  }, [flavor, initialSize]);

  useEffect(() => {
    if (!flavor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flavor, onClose]);

  if (!flavor) return null;

  const pricing = getSizePricing(flavor, size);
  const lineTotal = pricing.price * quantity;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="flavor-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1D1B18]/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl bg-[#FFF8E7] rounded-3xl overflow-hidden shadow-2xl border border-[#1D1B18]/10 grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close flavor details"
          className="absolute top-4 right-4 z-10 h-10 w-10 rounded-full bg-white/90 hover:bg-white text-[#1D1B18] flex items-center justify-center shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Left Pint Preview */}
        <div
          className="md:col-span-5 p-8 flex flex-col items-center justify-center"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${flavor.theme.bgCenter} 0%, ${flavor.theme.bgEdge} 100%)`,
          }}
        >
          <img
            src={flavor.image}
            alt={`Creamy ${flavor.name} pint`}
            referrerPolicy="no-referrer"
            className="max-h-[290px] w-auto object-contain drop-shadow-[0_24px_28px_rgba(0,0,0,0.28)]"
          />
          <p className="mt-4 text-xs font-medium text-white/90 text-center">
            {flavor.tastingNotes}
          </p>
        </div>

        {/* Right Details & Contiguous Purchase Module */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-[#FFF8E7]">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5C564D] mb-1.5">
              <span>{flavor.category}</span>
              <span aria-hidden="true">·</span>
              <span>In stock for dry-ice dispatch</span>
            </div>

            <h2
              id="flavor-modal-title"
              className="font-display text-3xl font-bold text-[#1D1B18]"
            >
              {flavor.name}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#4A463F]">
              {flavor.description}
            </p>

            {/* Nutrition Row */}
            <div className="mt-5 grid grid-cols-3 gap-3 py-3.5 border-y border-[#1D1B18]/10">
              <div>
                <p className="text-xs text-[#5C564D]">Energy ({size})</p>
                <p className="text-base font-bold text-[#1D1B18] tabular-nums">{pricing.calories} kcal</p>
              </div>
              <div>
                <p className="text-xs text-[#5C564D]">Protein (pint)</p>
                <p className="text-base font-bold text-[#1D1B18] tabular-nums">{flavor.proteinGrams}g</p>
              </div>
              <div>
                <p className="text-xs text-[#5C564D]">Natural Sugar</p>
                <p className="text-base font-bold text-[#1D1B18] tabular-nums">{flavor.sugarGrams}g</p>
              </div>
            </div>

            {/* Ingredients */}
            <div className="mt-4">
              <h3 className="text-xs font-bold text-[#1D1B18] mb-1.5">Real ingredients</h3>
              <p className="text-xs leading-relaxed text-[#5C564D]">
                {flavor.ingredients.join(', ')}.
              </p>
            </div>
          </div>

          {/* Purchase Controls */}
          <div className="mt-6 pt-5 border-t border-[#1D1B18]/10 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5" role="group" aria-label="Choose pint size">
                {PINT_SIZES.map((tier) => {
                  const active = size === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSize(tier.id)}
                      aria-pressed={active}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold tabular-nums transition-colors ${
                        active
                          ? 'bg-[#1D1B18] text-[#FFF8E7]'
                          : 'bg-white text-[#1D1B18] border border-[#1D1B18]/12 hover:bg-[#F3E8CE]'
                      }`}
                    >
                      {tier.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 bg-white rounded-full border border-[#1D1B18]/12 p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-[#FFF8E7] text-[#1D1B18]"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="w-6 text-center text-sm font-bold tabular-nums" data-testid="modal-quantity">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(12, q + 1))}
                  aria-label="Increase quantity"
                  className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-[#FFF8E7] text-[#1D1B18]"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToBag(flavor, size, quantity);
                onClose();
              }}
              className="w-full py-3.5 px-6 rounded-full bg-[#1D1B18] hover:bg-[#33302B] text-[#FFF8E7] text-sm font-bold transition-colors tabular-nums"
            >
              Add {quantity} × {flavor.name} ({size}) — {formatCurrency(lineTotal)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

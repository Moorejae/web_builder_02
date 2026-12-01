import { Check, Plus } from 'lucide-react';
import { FlavorCategory, FlavorItem, PintSize } from '../data/flavors';
import { filterFlavorsByCategory, formatCurrency, getSizePricing } from '../utils/storeLogic';

interface MenuSectionProps {
  flavors: FlavorItem[];
  selectedCategory: FlavorCategory;
  selectedSize: PintSize;
  recentlyAddedId: string | null;
  onSelectCategory: (category: FlavorCategory) => void;
  onSelectSize: (size: PintSize) => void;
  onQuickAdd: (flavor: FlavorItem, size: PintSize) => void;
  onOpenDetail: (flavor: FlavorItem) => void;
  onFocusInHero: (flavorId: string) => void;
}

const CATEGORIES: FlavorCategory[] = ['All', 'Classic Cream', 'Fruit & Berry', 'Chocolate & Cookie'];

export function MenuSection({
  flavors,
  selectedCategory,
  selectedSize,
  recentlyAddedId,
  onSelectCategory,
  onQuickAdd,
  onOpenDetail,
  onFocusInHero,
}: MenuSectionProps) {
  const filtered = filterFlavorsByCategory(flavors, selectedCategory);

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="py-16 sm:py-24 bg-[#FFF8E7] border-t border-[#1D1B18]/8"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* Header & Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wider text-[#5C564D] mb-2">
              Small-batch creamery catalog
            </p>
            <h2
              id="menu-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1D1B18] leading-tight text-balance"
            >
              Five Signature Pints, Churned Fresh Daily
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter flavors by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F3E8CE] rounded-full self-start lg:self-auto"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(category)}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18] ${
                    isActive
                      ? 'bg-[#1D1B18] text-[#FFF8E7] shadow-xs'
                      : 'text-[#4A463F] hover:text-[#1D1B18]'
                  }`}
                >
                  {category === 'All' ? 'All Flavors' : category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div
          data-testid="menu-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
        >
          {filtered.map((flavor) => {
            const pricing = getSizePricing(flavor, selectedSize);
            const justAdded = recentlyAddedId === flavor.id;

            return (
              <article
                key={flavor.id}
                data-testid={`menu-card-${flavor.id}`}
                className="group bg-white rounded-3xl border border-[#1D1B18]/8 p-5 flex flex-col transition-transform duration-200 hover:-translate-y-0.5 shadow-[0_6px_24px_rgba(29,27,24,0.04)]"
              >
                {/* Studio Pint Stage */}
                <div
                  className="relative rounded-2xl overflow-hidden aspect-[4/3] flex items-center justify-center p-5 mb-5"
                  style={{ backgroundColor: flavor.theme.cardTint }}
                >
                  <button
                    type="button"
                    onClick={() => onFocusInHero(flavor.id)}
                    aria-label={`Preview ${flavor.name} in hero stage`}
                    className="w-full h-full flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18] rounded-xl"
                  >
                    <img
                      src={flavor.image}
                      alt={`Creamy ${flavor.name} ice cream pint`}
                      referrerPolicy="no-referrer"
                      className="h-full max-h-[215px] w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_14px_18px_rgba(0,0,0,0.16)]"
                    />
                  </button>
                </div>

                {/* Clean Unboxed Metadata */}
                <div className="flex items-center gap-2 text-xs text-[#5C564D] font-medium mb-1.5">
                  <span>{flavor.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{pricing.calories} kcal ({selectedSize})</span>
                </div>

                {/* Title & Price */}
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-bold text-[#1D1B18]">
                    {flavor.name}
                  </h3>
                  <span className="text-base font-bold text-[#1D1B18] tabular-nums shrink-0">
                    {formatCurrency(pricing.price)}
                  </span>
                </div>

                <p className="mt-2 text-sm text-[#5C564D] leading-relaxed flex-1">
                  {flavor.shortTagline}
                </p>

                {/* Actions */}
                <div className="mt-5 pt-4 border-t border-[#1D1B18]/8 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(flavor)}
                    aria-label={`View nutrition and details for ${flavor.name}`}
                    className="px-4 py-2.5 rounded-full text-xs font-semibold text-[#1D1B18] bg-[#FFF8E7] hover:bg-[#F3E8CE] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18]"
                  >
                    Details
                  </button>

                  <button
                    type="button"
                    onClick={() => onQuickAdd(flavor, selectedSize)}
                    aria-label={`Add ${flavor.name} (${selectedSize}) to bag`}
                    className="flex-1 px-4 py-2.5 rounded-full text-xs font-bold text-white transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18]"
                    style={{
                      backgroundColor: justAdded ? '#2E7549' : '#1D1B18',
                    }}
                  >
                    {justAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Added ({selectedSize})
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Add to Bag
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Snowflake, Star } from 'lucide-react';
import { CUSTOMER_REVIEWS, FlavorItem, PINT_SIZES, PintSize } from '../data/flavors';
import { formatCurrency, getCarouselSlots, getSizePricing } from '../utils/storeLogic';
import { HeroFlavorParticles } from './HeroFlavorParticles';

const SNOW_MOTES = [
  { left: '6%', size: 5, delay: '0s', duration: '13s' },
  { left: '14%', size: 3, delay: '3.2s', duration: '16s' },
  { left: '22%', size: 6, delay: '1.4s', duration: '14s' },
  { left: '31%', size: 4, delay: '5.5s', duration: '17s' },
  { left: '41%', size: 5, delay: '2.1s', duration: '15s' },
  { left: '52%', size: 3, delay: '6.8s', duration: '18s' },
  { left: '61%', size: 6, delay: '0.8s', duration: '13.5s' },
  { left: '70%', size: 4, delay: '4.1s', duration: '16.5s' },
  { left: '79%', size: 5, delay: '2.6s', duration: '14.5s' },
  { left: '87%', size: 3, delay: '7.4s', duration: '17.5s' },
  { left: '94%', size: 5, delay: '1.9s', duration: '15.5s' },
];

interface HeroCarouselProps {
  flavors: FlavorItem[];
  activeIndex: number;
  selectedSize: PintSize;
  onSelectIndex: (index: number, direction: 1 | -1) => void;
  onSelectSize: (size: PintSize) => void;
  onOrderActive: (flavor: FlavorItem, size: PintSize) => void;
  onSeeMenu: () => void;
}

export function HeroCarousel({
  flavors,
  activeIndex,
  selectedSize,
  onSelectIndex,
  onSelectSize,
  onOrderActive,
  onSeeMenu,
}: HeroCarouselProps) {
  const [direction, setDirection] = useState<1 | -1>(1);
  const [exitingFlavor, setExitingFlavor] = useState<FlavorItem | null>(null);
  const [transitionKey, setTransitionKey] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const prevIndexRef = useRef(activeIndex);
  const exitTimerRef = useRef<number | null>(null);

  const slots = getCarouselSlots(activeIndex, flavors.length);
  const activeFlavor = flavors[slots.active];
  const nextFlavor = flavors[slots.next];
  const thirdFlavor = flavors[slots.third];
  const pricing = getSizePricing(activeFlavor, selectedSize);

  // Trigger drop-into-wave / slide-in choreography whenever activeIndex changes
  useEffect(() => {
    if (prevIndexRef.current !== activeIndex) {
      const outgoing = flavors[prevIndexRef.current];
      setExitingFlavor(outgoing);
      setTransitionKey((k) => k + 1);
      prevIndexRef.current = activeIndex;

      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current);
      }
      exitTimerRef.current = window.setTimeout(() => {
        setExitingFlavor(null);
      }, 560);
    }
  }, [activeIndex, flavors]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  const handleNext = () => {
    setDirection(1);
    onSelectIndex(slots.next, 1);
  };

  const handlePrev = () => {
    setDirection(-1);
    onSelectIndex(slots.prev, -1);
  };

  const handleJump = (targetIdx: number) => {
    if (targetIdx === slots.active) return;
    const nextDir: 1 | -1 = targetIdx > slots.active ? 1 : -1;
    setDirection(nextDir);
    onSelectIndex(targetIdx, nextDir);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setDirection(1);
        onSelectIndex(slots.next, 1);
      } else if (e.key === 'ArrowLeft') {
        setDirection(-1);
        onSelectIndex(slots.prev, -1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slots.next, slots.prev, onSelectIndex]);

  const sizeScale = selectedSize === '150g' ? 0.92 : selectedSize === '300g' ? 0.97 : 1.02;

  return (
    <section
      id="home"
      aria-label="Featured artisanal ice cream showcase"
      data-testid="hero-section"
      data-active-flavor={activeFlavor.id}
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX;
        if (delta < -45) handleNext();
        if (delta > 45) handlePrev();
        setTouchStartX(null);
      }}
      className="relative isolate overflow-hidden min-h-[760px] lg:min-h-[840px] xl:min-h-[880px] flex flex-col justify-between pt-24 sm:pt-28"
    >
      {/* Layered Smooth Crossfade Radial Gradient Backdrops (One Per Flavor) */}
      {flavors.map((flavor, idx) => (
        <div
          key={flavor.id}
          aria-hidden="true"
          className="absolute inset-0 z-0 transition-opacity duration-700 ease-out"
          style={{
            opacity: idx === slots.active ? 1 : 0,
            background: `radial-gradient(circle at 58% 45%, ${flavor.theme.bgCenter} 0%, ${flavor.theme.bgMid} 48%, ${flavor.theme.bgEdge} 100%)`,
          }}
        />
      ))}

      {/* Delicate Seasonal Winter Snowfall Motes (Ambient, Non-Blocking) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
        {SNOW_MOTES.map((mote, i) => (
          <span
            key={i}
            className="snow-mote absolute -top-4 rounded-full bg-white/75"
            style={{
              left: mote.left,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
              animationDuration: mote.duration,
            }}
          />
        ))}
      </div>

      {/* Dynamic Flavor-Specific Falling Particles (Mint leaves, berry bits, caramel drops, etc.) */}
      <HeroFlavorParticles activeFlavorId={activeFlavor.id} transitionKey={transitionKey} />

      {/* Subtle ambient highlight glow behind active pint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] left-[44%] w-[480px] h-[480px] rounded-full bg-white/14 blur-3xl z-[1]"
      />

      {/* Main Hero Grid */}
      <div className="relative z-30 mx-auto w-full max-w-[1320px] px-5 sm:px-8 flex-1 flex flex-col justify-center">
        {/* Top-Right Size Selector Circles (matching Pinterest reference) */}
        <div className="flex justify-end mb-4 lg:mb-0 lg:absolute lg:top-6 lg:right-8 z-30">
          <div role="group" aria-label="Select cup size" className="flex items-center gap-2.5">
            {PINT_SIZES.map((tier) => {
              const isSelected = selectedSize === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => onSelectSize(tier.id)}
                  aria-pressed={isSelected}
                  className={`h-12 w-12 rounded-full text-xs font-bold tabular-nums transition-all duration-200 whitespace-nowrap shrink-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isSelected
                      ? 'bg-[#FFF8E7] text-[#1D1B18] scale-105 shadow-md ring-2 ring-white/80'
                      : 'bg-white/24 text-white hover:bg-white/38 backdrop-blur-xs border border-white/35'
                  }`}
                >
                  {tier.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-4 pb-16 sm:pb-20 lg:pb-12">
          {/* Left Copy Column */}
          <div className="lg:col-span-5 relative z-30 text-left">
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#FFF8E7]/95">
              <Snowflake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Christmas Edition · Complimentary evergreen gift wrap through Dec 24</span>
            </p>

            <h1 className="font-display font-bold text-white text-[clamp(2.65rem,4.7vw,4.35rem)] leading-[1.03] tracking-tight text-balance drop-shadow-[0_3px_14px_rgba(0,0,0,0.16)]">
              Taste Joy in Every Bite
            </h1>

            <div key={`${activeFlavor.id}-${selectedSize}`} className="mt-5 anim-copy-in">
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#FFF8E7]">
                <span data-testid="hero-active-flavor-name">{activeFlavor.name}</span>
                <span aria-hidden="true" className="opacity-65">·</span>
                <span data-testid="hero-active-price" className="tabular-nums">
                  {formatCurrency(pricing.price)}
                </span>
                <span aria-hidden="true" className="opacity-65">·</span>
                <span data-testid="hero-active-calories" className="tabular-nums opacity-95">
                  {pricing.calories} kcal ({selectedSize})
                </span>
              </div>

              <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-white/95 max-w-[44ch]">
                {activeFlavor.description}
              </p>
            </div>

            {/* Primary & Secondary Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onOrderActive(activeFlavor, selectedSize)}
                data-testid="hero-order-now"
                className="tactile-btn-light px-6 py-3.5 rounded-full bg-[#FFF8E7] text-[#1D1B18] text-sm font-bold tracking-wide whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Order Now — {formatCurrency(pricing.price)}
              </button>

              <button
                type="button"
                onClick={onSeeMenu}
                className="tactile-btn-dark px-6 py-3.5 rounded-full bg-[#1D1B18]/80 hover:bg-[#1D1B18]/94 text-white text-sm font-bold tracking-wide border border-white/20 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                See Menu Items
              </button>
            </div>
          </div>

          {/* Center-Right Depth-of-Field 3-Pint Stage */}
          <div className="lg:col-span-7 relative h-[360px] sm:h-[430px] lg:h-[510px] flex items-end justify-center lg:justify-start select-none">
            {/* Slot 3: Far Background Pint (deepest blur) */}
            <button
              type="button"
              onClick={() => handleJump(slots.third)}
              aria-label={`Select ${thirdFlavor.name}`}
              className="hidden sm:block absolute right-0 lg:right-[-12px] xl:right-[-4px] bottom-[92px] lg:bottom-[120px] w-[115px] lg:w-[144px] z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-2xl group transition-transform duration-300 hover:scale-105"
            >
              <img
                src={thirdFlavor.image}
                alt={`${thirdFlavor.name} pint preview`}
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain blur-[2.5px] opacity-82 group-hover:blur-[1px] group-hover:opacity-95 transition-all duration-200 drop-shadow-[0_18px_22px_rgba(0,0,0,0.22)]"
              />
            </button>

            {/* Slot 2: Next Upcoming Pint (medium scale, subtle optical blur) */}
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Select ${nextFlavor.name}`}
              className="hidden sm:block absolute right-[98px] lg:right-[112px] xl:right-[132px] bottom-[52px] lg:bottom-[72px] w-[188px] lg:w-[240px] xl:w-[260px] z-20 cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-3xl group transition-transform duration-300 hover:-translate-y-1.5"
            >
              <img
                src={nextFlavor.image}
                alt={`${nextFlavor.name} pint preview`}
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain blur-[1.2px] opacity-94 group-hover:blur-0 group-hover:opacity-100 transition-all duration-200 drop-shadow-[0_24px_28px_rgba(0,0,0,0.25)]"
              />
            </button>

            {/* Outgoing Pint Layer (drops behind the cream wave during transition) */}
            {exitingFlavor && (
              <div
                key={`exit-${exitingFlavor.id}-${transitionKey}`}
                aria-hidden="true"
                className={`pointer-events-none absolute lg:left-[1%] xl:left-[3%] bottom-[-48px] sm:bottom-[-56px] lg:bottom-[-64px] w-[270px] sm:w-[330px] lg:w-[395px] xl:w-[425px] z-[15] origin-bottom ${
                  direction >= 0 ? 'anim-pint-out-next' : 'anim-pint-out-prev'
                }`}
              >
                <img
                  src={exitingFlavor.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.25)]"
                />
              </div>
            )}

            {/* Slot 1: Active Hero Centerpiece Pint (sits proudly above the cream wave valley) */}
            <div className="relative lg:absolute lg:left-[1%] xl:left-[3%] bottom-[-54px] sm:bottom-[-64px] lg:bottom-[-74px] w-[270px] sm:w-[330px] lg:w-[395px] xl:w-[425px] z-30 pointer-events-none">
              <div
                key={`active-${activeFlavor.id}-${transitionKey}`}
                className={`origin-bottom transition-transform duration-300 ${
                  transitionKey > 0
                    ? direction >= 0
                      ? 'anim-pint-in-next'
                      : 'anim-pint-in-prev'
                    : ''
                }`}
              >
                <div
                  className="transition-transform duration-300 origin-bottom"
                  style={{ transform: `scale(${sizeScale})` }}
                >
                  <img
                    src={activeFlavor.image}
                    alt={`Creamy ${activeFlavor.name} artisanal ice cream pint`}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain drop-shadow-[0_26px_34px_rgba(0,0,0,0.28)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Melted Vanilla Cream Wave & Controls Bar */}
      <div className="relative z-20 w-full mt-auto">
        {/* Organic Melted Cream Scalloped Wave SVG */}
        <div className="relative w-full h-[90px] sm:h-[120px] lg:h-[140px] -mb-px pointer-events-none">
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="w-full h-full block"
            aria-hidden="true"
          >
            <path
              d="M0,126 C70,60 155,44 235,88 C305,126 365,128 425,74 C480,24 535,18 605,74 C670,124 745,134 830,86 C905,44 980,48 1055,96 C1130,144 1215,122 1295,62 C1350,20 1405,36 1440,68 L1440,160 L0,160 Z"
              fill="#FFF8E7"
            />
          </svg>
        </div>

        {/* Cream Wave Bottom Footer Strip */}
        <div className="relative z-30 bg-[#FFF8E7] pb-6 pt-2">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Left: Social Proof Stack */}
            <a
              href="#reviews"
              className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D1B18] rounded-xl"
            >
              <div className="flex -space-x-2.5" aria-hidden="true">
                {CUSTOMER_REVIEWS.map((rev) => (
                  <span
                    key={rev.id}
                    style={{ backgroundColor: rev.avatarBg }}
                    className="w-9 h-9 rounded-full border-2 border-[#FFF8E7] text-white text-xs font-bold flex items-center justify-center shadow-xs"
                  >
                    {rev.initials}
                  </span>
                ))}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-[#1D1B18] tabular-nums group-hover:underline">
                    10K+ Reviews
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#9C6D3B] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    4.9
                  </span>
                </div>
                <p className="text-xs text-[#5C564D]">Verified scoop lovers</p>
              </div>
            </a>

            {/* Center: Circular Prev / Next Carousel Controls */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                data-testid="carousel-prev"
                aria-label="Previous flavor"
                className="h-11 w-11 rounded-full bg-white border border-[#1D1B18]/14 text-[#1D1B18] hover:bg-[#1D1B18] hover:text-white transition-colors shadow-xs flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                data-testid="carousel-next"
                aria-label="Next flavor"
                className="h-11 w-11 rounded-full bg-white border border-[#1D1B18]/14 text-[#1D1B18] hover:bg-[#1D1B18] hover:text-white transition-colors shadow-xs flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18]"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Right: Flavor Step Indicators */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose flavor">
                {flavors.map((flavor, idx) => {
                  const isCurrent = idx === slots.active;
                  return (
                    <button
                      key={flavor.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Show ${flavor.name}`}
                      onClick={() => handleJump(idx)}
                      className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18] ${
                        isCurrent ? 'w-7' : 'w-2.5 opacity-35 hover:opacity-70'
                      }`}
                      style={{ backgroundColor: flavor.theme.bgEdge }}
                    />
                  );
                })}
              </div>
              <span className="text-xs font-semibold text-[#5C564D] tabular-nums">
                {String(slots.active + 1).padStart(2, '0')} /{' '}
                {String(flavors.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

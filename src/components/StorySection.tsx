import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { CRAFT_GALLERY_SLIDES } from '../data/flavors';
import { getNextSlideIndex } from '../utils/storeLogic';
import { ReviewsSection } from './ReviewsSection';

const SLIDE_INTERVAL_MS = 4500;

export function StorySection() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const slides = CRAFT_GALLERY_SLIDES;
  const activeSlide = slides[slideIndex];
  const timerRunning = !isPaused && !isHovered;

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSlideIndex((prev) => getNextSlideIndex(prev, slides.length, 1));
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [timerRunning, slides.length]);

  const handleStep = (delta: 1 | -1) => {
    setSlideIndex((prev) => getNextSlideIndex(prev, slides.length, delta));
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-16 sm:py-24 bg-[#F6ECD4]/65 border-t border-[#1D1B18]/8"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* 2-Column Craftsmanship Split (items-stretch for balanced alignment) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* 4-Photo Auto-Advancing Editorial Slideshow */}
          <div
            data-testid="craft-slideshow"
            data-slide-index={slideIndex}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="lg:col-span-6 relative rounded-3xl overflow-hidden bg-[#1F3528] min-h-[380px] sm:min-h-[440px] lg:min-h-[500px] shadow-[0_12px_36px_rgba(29,27,24,0.08)]"
          >
            {slides.map((slide, idx) => {
              const isCurrent = idx === slideIndex;
              return (
                <div
                  key={slide.id}
                  aria-hidden={!isCurrent}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  {!failedIds[slide.id] ? (
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedIds((prev) => ({ ...prev, [slide.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#2E7549] to-[#1A3D2B] text-white">
                      <span className="font-display text-3xl font-bold">{slide.title}</span>
                      <p className="mt-2 text-sm text-white/85 max-w-sm">{slide.caption}</p>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Measured Contrast Scrim & Editorial Caption */}
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/82 via-black/45 to-transparent p-5 sm:p-6 pt-16 text-white">
              <div className="flex items-end justify-between gap-4">
                <div className="max-w-md">
                  <p className="text-xs font-semibold text-[#F6ECD4] tabular-nums">
                    {activeSlide.step} · Nordic Creamery Process
                  </p>
                  <h3
                    data-testid="craft-slide-title"
                    className="mt-1 font-display text-xl sm:text-2xl font-bold text-white leading-snug"
                  >
                    {activeSlide.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-white/88 leading-relaxed">
                    {activeSlide.caption}
                  </p>
                </div>

                {/* Prev / Play-Pause / Next Controls */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous creamery photo"
                    className="h-10 w-10 rounded-full bg-white/16 hover:bg-white/28 backdrop-blur-xs text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    data-testid="craft-slideshow-toggle"
                    aria-label={isPaused ? 'Resume slideshow timer' : 'Pause slideshow timer'}
                    aria-pressed={isPaused}
                    className="h-10 w-10 rounded-full bg-white/16 hover:bg-white/28 backdrop-blur-xs text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
                  >
                    {isPaused ? (
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    ) : (
                      <Pause className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    data-testid="craft-slideshow-next"
                    aria-label="Next creamery photo"
                    className="h-10 w-10 rounded-full bg-white/16 hover:bg-white/28 backdrop-blur-xs text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Animated Segmented Timer Progress Bars */}
              <div className="mt-4 grid grid-cols-4 gap-2" role="tablist" aria-label="Select creamery photo">
                {slides.map((slide, idx) => {
                  const isCurrent = idx === slideIndex;
                  const isPast = idx < slideIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`View photo ${idx + 1}: ${slide.title}`}
                      onClick={() => setSlideIndex(idx)}
                      className="py-2 group focus-visible:outline-2 focus-visible:outline-white rounded-sm"
                    >
                      <span className="block h-1 w-full rounded-full bg-white/28 overflow-hidden">
                        {isPast && <span className="block h-full w-full bg-[#FFF8E7]" />}
                        {isCurrent && (
                          <span
                            key={`bar-${slideIndex}-${timerRunning}`}
                            className={`block h-full w-full bg-[#FFF8E7] ${
                              timerRunning ? 'slide-timer-fill' : ''
                            }`}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Craftsmanship Narrative */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#5C564D] mb-2">
                Our Swedish-style craft · Winter Creamery Batch
              </p>
              <h2
                id="about-heading"
                className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1D1B18] leading-tight text-balance"
              >
                Half the Calories, Every Ounce of Velvet Creaminess
              </h2>
              <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#4A463F]">
                Traditional light ice cream whips in extra air and gums. We rest pasture-raised
                alpine cream overnight with whole vanilla pods, real crushed berries, and fresh
                mint, then churn slowly so every spoonful stays dense, glossy, and deeply flavorful.
              </p>
            </div>

            <ol className="mt-8 space-y-5 border-t border-[#1D1B18]/10 pt-7">
              <li className="flex gap-4">
                <span className="font-display text-lg font-bold text-[#2E7549] tabular-nums shrink-0">
                  01.
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#1D1B18]">
                    Overnight Whole-Ingredient Infusion
                  </h3>
                  <p className="mt-1 text-sm text-[#5C564D] leading-relaxed">
                    Whole peppermint sprigs and scraped Madagascar vanilla beans steep for 14 hours
                    before freezing—zero synthetic flavor oils.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="font-display text-lg font-bold text-[#9E314D] tabular-nums shrink-0">
                  02.
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#1D1B18]">
                    230–290 kcal Per Full 500g Pint
                  </h3>
                  <p className="mt-1 text-sm text-[#5C564D] leading-relaxed">
                    Naturally sweetened with birch xylitol and fruit fiber for balanced sweetness
                    without the heavy sugar crash.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="font-display text-lg font-bold text-[#7D562D] tabular-nums shrink-0">
                  03.
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#1D1B18]">
                    Dry-Ice Holiday Dispatch & Gift Ribbon
                  </h3>
                  <p className="mt-1 text-sm text-[#5C564D] leading-relaxed">
                    Packed in recyclable thermal liners guaranteed frozen for 48 hours—now with
                    complimentary evergreen Christmas ribbon wrap on every gift box.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </div>

        {/* Interactive Customer Reviews Module */}
        <ReviewsSection />
      </div>
    </section>
  );
}

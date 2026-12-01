import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, PenLine, Star, ThumbsUp, X } from 'lucide-react';
import { CUSTOMER_REVIEWS, CustomerReview, FLAVORS } from '../data/flavors';
import {
  calculateReviewStats,
  filterAndSortReviews,
  ReviewSortOption,
  validateReviewForm,
} from '../utils/storeLogic';

const REVIEWS_STORAGE_KEY = 'creamy_reviews_v1';
const VOTED_STORAGE_KEY = 'creamy_helpful_votes_v1';
const BASE_REVIEW_COUNT = 10414; // + 6 featured verified reviews = 10,420 baseline

const AVATAR_COLORS = ['#2E7549', '#9E314D', '#7D562D', '#326F8D', '#683A28'];

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState<CustomerReview[]>(() =>
    readStored<CustomerReview[]>(REVIEWS_STORAGE_KEY, CUSTOMER_REVIEWS)
  );
  const [votedIds, setVotedIds] = useState<string[]>(() =>
    readStored<string[]>(VOTED_STORAGE_KEY, [])
  );
  const [flavorFilter, setFlavorFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<ReviewSortOption>('helpful');
  const [composerOpen, setComposerOpen] = useState(false);

  // Composer state
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [flavorName, setFlavorName] = useState(FLAVORS[0].name);
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [justPublished, setJustPublished] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VOTED_STORAGE_KEY, JSON.stringify(votedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [votedIds]);

  const visibleReviews = filterAndSortReviews(reviews, flavorFilter, sortBy);
  const stats = calculateReviewStats(reviews);
  const totalDisplayCount = (BASE_REVIEW_COUNT + stats.count).toLocaleString();

  const toggleHelpful = (reviewId: string) => {
    const alreadyVoted = votedIds.includes(reviewId);
    setVotedIds((prev) =>
      alreadyVoted ? prev.filter((id) => id !== reviewId) : [...prev, reviewId]
    );
    setReviews((prev) =>
      prev.map((rev) =>
        rev.id === reviewId
          ? { ...rev, helpfulCount: Math.max(0, rev.helpfulCount + (alreadyVoted ? -1 : 1)) }
          : rev
      )
    );
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateReviewForm({ author, role, flavorName, rating, quote });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const today = new Date();
    const newReview: CustomerReview = {
      id: `rev-user-${Date.now()}`,
      author: author.trim(),
      role: role.trim() || 'Verified Scoop Lover',
      flavorName,
      quote: quote.trim(),
      rating,
      helpfulCount: 1,
      dateLabel: today.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      dateIso: today.toISOString().slice(0, 10),
      initials: getInitials(author),
      avatarBg: AVATAR_COLORS[reviews.length % AVATAR_COLORS.length],
    };

    setReviews((prev) => [newReview, ...prev]);
    setFlavorFilter('All');
    setSortBy('newest');
    setAuthor('');
    setRole('');
    setRating(5);
    setQuote('');
    setErrors({});
    setComposerOpen(false);
    setJustPublished(true);
    window.setTimeout(() => setJustPublished(false), 3500);
  };

  const flavorOptions = ['All', ...FLAVORS.map((f) => f.name)];

  return (
    <div id="reviews" className="mt-16 sm:mt-20 pt-14 border-t border-[#1D1B18]/10">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#5C564D] mb-1.5 tabular-nums">
            Verified tasting notes · {stats.average.toFixed(1)} average across {totalDisplayCount} reviews
          </p>
          <h3 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold text-[#1D1B18]">
            Why Freezers Stay Stocked With Creamy
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="review-sort" className="sr-only">
            Sort reviews
          </label>
          <select
            id="review-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ReviewSortOption)}
            className="px-4 py-2.5 rounded-full bg-white border border-[#1D1B18]/12 text-xs font-semibold text-[#1D1B18] focus:outline-none focus:border-[#1D1B18]"
          >
            <option value="helpful">Sort: Most Helpful</option>
            <option value="newest">Sort: Newest First</option>
            <option value="rating">Sort: Highest Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setComposerOpen((prev) => !prev)}
            aria-expanded={composerOpen}
            data-testid="toggle-review-form"
            className="px-5 py-2.5 rounded-full bg-[#1D1B18] hover:bg-[#33302B] text-[#FFF8E7] text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            {composerOpen ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Close Form
              </>
            ) : (
              <>
                <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                Write a Review
              </>
            )}
          </button>
        </div>
      </div>

      {/* Flavor Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter reviews by flavor"
        className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EDE1C4] rounded-2xl sm:rounded-full mb-8 w-fit"
      >
        {flavorOptions.map((flavor) => {
          const active = flavorFilter === flavor;
          return (
            <button
              key={flavor}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFlavorFilter(flavor)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18] ${
                active
                  ? 'bg-[#1D1B18] text-[#FFF8E7] shadow-xs'
                  : 'text-[#4A463F] hover:text-[#1D1B18]'
              }`}
            >
              {flavor === 'All' ? 'All Flavors' : flavor}
            </button>
          );
        })}
      </div>

      {/* Success Banner After Publishing */}
      {justPublished && (
        <div
          role="status"
          data-testid="review-published-banner"
          className="mb-6 p-4 rounded-2xl bg-[#E9F5EC] border border-[#2E7549]/25 text-[#1E4D31] text-sm font-semibold flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          Thank you! Your tasting note is live at the top of the reviews below.
        </div>
      )}

      {/* Interactive Write a Review Panel */}
      {composerOpen && (
        <form
          onSubmit={handleReviewSubmit}
          noValidate
          data-testid="review-composer-form"
          className="mb-8 bg-white rounded-3xl p-6 sm:p-7 border border-[#1D1B18]/12 shadow-xs space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h4 className="font-display text-xl font-bold text-[#1D1B18]">
              Share Your Tasting Note
            </h4>
            <div className="flex items-center gap-1.5" role="group" aria-label="Choose star rating">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const filled = starValue <= rating;
                return (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setRating(starValue)}
                    aria-label={`Rate ${starValue} ${starValue === 1 ? 'star' : 'stars'}`}
                    aria-pressed={rating === starValue}
                    className="p-1.5 rounded-full hover:bg-[#FFF8E7] transition-colors focus-visible:outline-2 focus-visible:outline-[#1D1B18]"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        filled ? 'fill-[#C07F2E] text-[#C07F2E]' : 'text-[#C8BFA9]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
              <span className="ml-1 text-xs font-bold text-[#5C564D] tabular-nums">
                {rating} / 5
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="review-author" className="block text-xs font-bold text-[#1D1B18] mb-1.5">
                Your Name
              </label>
              <input
                id="review-author"
                type="text"
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  if (errors.author) setErrors((prev) => ({ ...prev, author: '' }));
                }}
                placeholder="Nils Ek"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8E7]/60 border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#1D1B18]"
              />
              {errors.author && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                  {errors.author}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="review-role" className="block text-xs font-bold text-[#1D1B18] mb-1.5">
                City or Role (Optional)
              </label>
              <input
                id="review-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Home Baker, Malmö"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8E7]/60 border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#1D1B18]"
              />
            </div>

            <div>
              <label htmlFor="review-flavor" className="block text-xs font-bold text-[#1D1B18] mb-1.5">
                Flavor Tasted
              </label>
              <select
                id="review-flavor"
                value={flavorName}
                onChange={(e) => setFlavorName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8E7]/60 border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#1D1B18]"
              >
                {FLAVORS.map((f) => (
                  <option key={f.id} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="review-quote" className="block text-xs font-bold text-[#1D1B18] mb-1.5">
              Your Tasting Note
            </label>
            <textarea
              id="review-quote"
              rows={3}
              value={quote}
              onChange={(e) => {
                setQuote(e.target.value);
                if (errors.quote) setErrors((prev) => ({ ...prev, quote: '' }));
              }}
              placeholder="Tell us about texture, sweetness, or your favorite holiday pairing..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8E7]/60 border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#1D1B18] resize-none"
            />
            {errors.quote && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {errors.quote}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#5C564D] hover:text-[#1D1B18]"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="submit-review-btn"
              className="px-6 py-2.5 rounded-full bg-[#2E7549] hover:bg-[#245E3A] text-white text-xs font-bold transition-colors"
            >
              Publish Review
            </button>
          </div>
        </form>
      )}

      {/* Review Cards Grid */}
      {visibleReviews.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#1D1B18]/8">
          <p className="font-display text-xl font-bold text-[#1D1B18]">
            No reviews for {flavorFilter} yet
          </p>
          <p className="mt-1.5 text-sm text-[#5C564D]">
            Be the first to leave a tasting note for this flavor.
          </p>
          <button
            type="button"
            onClick={() => {
              setFlavorName(flavorFilter === 'All' ? FLAVORS[0].name : flavorFilter);
              setComposerOpen(true);
            }}
            className="mt-5 px-5 py-2.5 rounded-full bg-[#1D1B18] text-[#FFF8E7] text-xs font-bold"
          >
            Write the First Review
          </button>
        </div>
      ) : (
        <div data-testid="reviews-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleReviews.map((review) => {
            const hasVoted = votedIds.includes(review.id);
            return (
              <figure
                key={review.id}
                data-testid={`review-card-${review.id}`}
                className="bg-white rounded-3xl p-6 border border-[#1D1B18]/8 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 shadow-[0_4px_18px_rgba(29,27,24,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className="flex items-center gap-0.5 text-[#C07F2E]"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-4 h-4 ${
                            idx < review.rating ? 'fill-current' : 'text-[#E3DAC6]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-[#5C564D]">
                      {review.flavorName} · {review.dateLabel}
                    </span>
                  </div>
                  <blockquote className="text-sm leading-relaxed text-[#2D2A26]">
                    “{review.quote}”
                  </blockquote>
                </div>

                <figcaption className="mt-6 pt-4 border-t border-[#1D1B18]/8 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      style={{ backgroundColor: review.avatarBg }}
                      aria-hidden="true"
                      className="w-10 h-10 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      {review.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#1D1B18] truncate">
                        {review.author}
                      </div>
                      <div className="text-xs text-[#5C564D] truncate">{review.role}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleHelpful(review.id)}
                    aria-pressed={hasVoted}
                    aria-label={`Mark ${review.author}'s review helpful (${review.helpfulCount})`}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18] ${
                      hasVoted
                        ? 'bg-[#2E7549] text-white'
                        : 'bg-[#FFF8E7] text-[#4A463F] hover:bg-[#F3E8CE] hover:text-[#1D1B18]'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{review.helpfulCount}</span>
                  </button>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Gift,
  Mail,
  MapPin,
  Snowflake,
  Truck,
} from 'lucide-react';
import { CATERING_PACKAGES, FLAVORS } from '../data/flavors';
import { validateContactForm, validateNewsletterEmail } from '../utils/storeLogic';

interface ContactFooterProps {
  onFocusInHero: (flavorId: string) => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
}

export function ContactFooter({
  onFocusInHero,
  onOpenCart,
  onOpenOrders,
}: ContactFooterProps) {
  const [selectedPackageId, setSelectedPackageId] = useState<string>(CATERING_PACKAGES[0].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [quantityNote, setQuantityNote] = useState('1–2 gift boxes');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  // Footer newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const selectedPackage =
    CATERING_PACKAGES.find((pkg) => pkg.id === selectedPackageId) ?? CATERING_PACKAGES[0];

  const handleSelectPackage = (pkgId: string) => {
    setSelectedPackageId(pkgId);
    if (pkgId === 'holiday-box') setQuantityNote('1–2 gift boxes');
    if (pkgId === 'studio-social') setQuantityNote('40–60 individual cups');
    if (pkgId === 'scoop-cart') setQuantityNote('100–150 event guests');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm({
      name,
      email,
      topic: selectedPackage.topic,
      message,
    });
    setErrors(validation);
    if (Object.keys(validation).length === 0) {
      setSubmitted(true);
    }
  };

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateNewsletterEmail(newsletterEmail);
    setNewsletterError(err);
    if (!err) {
      setNewsletterSubscribed(true);
    }
  };

  return (
    <div id="contact" className="relative bg-[#193B2A] text-[#FFF8E7]">
      {/* Subtle Scalloped Cream-to-Pine Top Transition */}
      <div className="w-full h-12 sm:h-16 bg-[#F6ECD4]/65 overflow-hidden">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <path
            d="M0,36 C180,72 360,0 540,36 C720,72 900,0 1080,36 C1260,72 1350,18 1440,36 L1440,72 L0,72 Z"
            fill="#193B2A"
          />
        </svg>
      </div>

      {/* Redesigned Holiday Gatherings & Custom Pint Box Studio */}
      <section aria-labelledby="contact-heading" className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          {/* Editorial Top Intro */}
          <div className="max-w-2xl mb-12">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#E6C27A] mb-3">
              <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Winter gatherings, Christmas gift boxes & scoop carts</span>
            </p>
            <h2
              id="contact-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold text-[#FFF8E7] leading-[1.08] text-balance"
            >
              Planning a Gathering or Custom Pint Box?
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#E3EFE8]/90 max-w-[58ch]">
              From studio holiday socials and cozy Christmas gift boxes to weddings and neighborhood
              stockists, our creamery prepares custom cup packs and insulated scoop carts on 48
              hours notice.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Interactive Selectable Packages + Creamery Details */}
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-semibold text-[#D6E7DD]/80">
                1. Choose a package to pre-fill your inquiry
              </p>

              <div role="radiogroup" aria-label="Select catering or gift box package" className="space-y-3.5">
                {CATERING_PACKAGES.map((pkg) => {
                  const isSelected = pkg.id === selectedPackageId;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      data-testid={`catering-pkg-${pkg.id}`}
                      onClick={() => handleSelectPackage(pkg.id)}
                      className={`w-full text-left p-5 rounded-3xl border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C27A] ${
                        isSelected
                          ? 'bg-[#214C37] border-[#E6C27A] shadow-[0_10px_30px_rgba(0,0,0,0.18)]'
                          : 'bg-white/[0.05] border-white/12 hover:bg-white/[0.09] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-[#E6C27A] border-[#E6C27A] text-[#14291E]'
                                  : 'border-white/40'
                              }`}
                              aria-hidden="true"
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </span>
                            <h3 className="font-display text-xl font-bold text-[#FFF8E7]">
                              {pkg.name}
                            </h3>
                          </div>
                          <p className="mt-1.5 text-xs font-medium text-[#E6C27A]/95 pl-7">
                            {pkg.servingLabel} · {pkg.leadTime}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-[#FFF8E7] tabular-nums whitespace-nowrap shrink-0">
                          {pkg.priceEstimate}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#DCE9E2]/88 pl-7">
                        {pkg.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Quiet Flagship & Holiday Cutoff Strip */}
              <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#DCE9E2]/90">
                <div className="p-4 rounded-2xl bg-white/[0.05] border border-white/10 flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#E6C27A] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-[#FFF8E7]">Stockholm Flagship</p>
                    <p className="mt-0.5 text-[#DCE9E2]/80">240 Harbor Market Ln · Open 11:00–22:00</p>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.05] border border-white/10 flex items-start gap-3">
                  <Snowflake className="w-4 h-4 text-[#E6C27A] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-[#FFF8E7]">Christmas Dispatch Cutoff</p>
                    <p className="mt-0.5 text-[#DCE9E2]/80">Order by Dec 22 for Dec 24 frozen delivery</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Elevated Warm-Cream Inquiry Card */}
            <div className="lg:col-span-6 bg-[#FFF8E7] text-[#1D1B18] rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.22)]">
              {submitted ? (
                <div data-testid="contact-confirmation" className="py-10 text-center max-w-md mx-auto">
                  <CheckCircle2 className="w-12 h-12 text-[#2E7549] mx-auto mb-3" aria-hidden="true" />
                  <p className="text-xs font-bold tracking-wide text-[#2E7549]">
                    {selectedPackage.name}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[#1D1B18]">
                    Creamery Inquiry Received
                  </h3>
                  <p className="mt-2.5 text-sm text-[#5C564D] leading-relaxed">
                    Thank you, {name}. Our Nordic catering desk will send a custom flavor plan and
                    cold-pack quote to <span className="font-semibold text-[#1D1B18]">{email}</span>{' '}
                    within 4 business hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setEventDate('');
                      setMessage('');
                      setErrors({});
                    }}
                    className="mt-6 px-6 py-3 rounded-full bg-[#193B2A] text-[#FFF8E7] text-xs font-bold hover:bg-[#214C37] transition-colors"
                  >
                    Plan Another Gathering
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="pb-4 border-b border-[#1D1B18]/10 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#5C564D]">Selected package</p>
                      <p
                        data-testid="selected-package-summary"
                        className="font-display text-xl font-bold text-[#1D1B18]"
                      >
                        {selectedPackage.name}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#2E7549] tabular-nums">
                      {selectedPackage.priceEstimate} · {selectedPackage.leadTime}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-bold text-[#1D1B18] mb-1.5">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                        }}
                        placeholder="Astrid Lind"
                        aria-invalid={Boolean(errors.name)}
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] placeholder:text-[#8A8378] focus:outline-none focus:border-[#193B2A]"
                      />
                      {errors.name && (
                        <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-bold text-[#1D1B18] mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                        }}
                        placeholder="astrid@example.com"
                        aria-invalid={Boolean(errors.email)}
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] placeholder:text-[#8A8378] focus:outline-none focus:border-[#193B2A]"
                      />
                      {errors.email && (
                        <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-quantity" className="block text-xs font-bold text-[#1D1B18] mb-1.5">
                        Estimated Size
                      </label>
                      <select
                        id="contact-quantity"
                        value={quantityNote}
                        onChange={(e) => setQuantityNote(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#193B2A]"
                      >
                        <option value="1–2 gift boxes">1–2 holiday gift boxes</option>
                        <option value="3–10 gift boxes">3–10 corporate gift boxes</option>
                        <option value="40–60 individual cups">40–60 individual cups</option>
                        <option value="100–150 event guests">100–150 event guests</option>
                        <option value="Retail / wholesale inquiry">Retail / grocery stockist</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="contact-date" className="block text-xs font-bold text-[#1D1B18] mb-1.5">
                        Preferred Date (Optional)
                      </label>
                      <div className="relative">
                        <input
                          id="contact-date"
                          type="date"
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] focus:outline-none focus:border-[#193B2A]"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-bold text-[#1D1B18] mb-1.5">
                      Flavor Mix & Event Notes
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                      }}
                      placeholder="Share your favorite flavors, dietary notes, or holiday gift card message..."
                      aria-invalid={Boolean(errors.message)}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#1D1B18]/14 text-sm text-[#1D1B18] placeholder:text-[#8A8378] focus:outline-none focus:border-[#193B2A] resize-none"
                    />
                    {errors.message && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto tactile-btn-dark px-7 py-3.5 rounded-full bg-[#193B2A] hover:bg-[#132E20] text-[#FFF8E7] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Request Custom Quote</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Redesigned Multi-Column Nordic Holiday Editorial Footer */}
      <footer className="bg-[#11281C] border-t border-white/10">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 pt-14 pb-10">
          {/* Top Band: Seasonal Batch Drop Newsletter */}
          <div className="pb-12 border-b border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold text-[#E6C27A] flex items-center gap-1.5 mb-1.5">
                <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Winter Creamery Dispatch</span>
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FFF8E7]">
                First Scoop on Limited Holiday Batches
              </h3>
              <p className="mt-1.5 text-sm text-[#CFE0D6]/85 max-w-lg">
                Get early access to December Gingerbread Swirl & Spiced Pear drops plus free
                insulated shipping alerts.
              </p>
            </div>

            <div className="lg:col-span-6">
              {newsletterSubscribed ? (
                <div
                  data-testid="newsletter-confirmation"
                  className="p-4 rounded-2xl bg-[#1D4430] border border-[#E6C27A]/40 text-sm font-semibold text-[#FFF8E7] flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#E6C27A] shrink-0" aria-hidden="true" />
                  <span>
                    You’re on the winter batch list! Watch{' '}
                    <span className="underline">{newsletterEmail}</span> for early scoops.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleNewsletterSubmit}
                  noValidate
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <div className="flex-1">
                    <label htmlFor="footer-newsletter" className="sr-only">
                      Email for seasonal batch alerts
                    </label>
                    <input
                      id="footer-newsletter"
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterError) setNewsletterError(null);
                      }}
                      placeholder="Enter your email for winter batch alerts"
                      aria-invalid={Boolean(newsletterError)}
                      className="w-full px-5 py-3.5 rounded-full bg-white/10 border border-white/18 text-sm text-[#FFF8E7] placeholder:text-[#CFE0D6]/60 focus:outline-none focus:border-[#E6C27A]"
                    />
                    {newsletterError && (
                      <p role="alert" className="mt-1.5 pl-4 text-xs font-medium text-[#FCA5A5]">
                        {newsletterError}
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    data-testid="newsletter-submit-btn"
                    className="px-6 py-3.5 rounded-full bg-[#FFF8E7] hover:bg-[#F3E8CE] text-[#11281C] text-sm font-bold whitespace-nowrap shrink-0 transition-colors self-start"
                  >
                    Join Batch List
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* 4-Column Editorial Footer Directory */}
          <div className="py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Col 1: Brand & Craft */}
            <div className="lg:col-span-4 space-y-4">
              <a
                href="#home"
                className="font-display text-3xl font-bold text-[#FFF8E7] tracking-tight inline-block"
              >
                Creamy
              </a>
              <p className="text-sm leading-relaxed text-[#CFE0D6]/82 max-w-xs">
                Small-batch Swedish-style artisanal ice cream churned with pasture-raised alpine
                cream, whole botanicals, and half the calories.
              </p>
              <div className="pt-1 flex items-center gap-2 text-xs text-[#E6C27A] font-medium">
                <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>48h dry-ice frozen arrival guarantee</span>
              </div>
            </div>

            {/* Col 2: Explore */}
            <div className="lg:col-span-2">
              <h4 className="font-display text-sm font-bold text-[#FFF8E7] mb-4">Explore</h4>
              <ul className="space-y-2.5 text-sm text-[#CFE0D6]/82">
                <li>
                  <a href="#home" className="hover:text-[#FFF8E7] transition-colors">
                    Flavor Showcase
                  </a>
                </li>
                <li>
                  <a href="#menu" className="hover:text-[#FFF8E7] transition-colors">
                    Five Signature Pints
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-[#FFF8E7] transition-colors">
                    Nordic Craftsmanship
                  </a>
                </li>
                <li>
                  <a href="#reviews" className="hover:text-[#FFF8E7] transition-colors">
                    Customer Reviews
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-[#FFF8E7] transition-colors">
                    Holiday Catering
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Direct Flavor Jump Links */}
            <div className="lg:col-span-3">
              <h4 className="font-display text-sm font-bold text-[#FFF8E7] mb-4">
                Signature Pints
              </h4>
              <ul className="space-y-2.5 text-sm text-[#CFE0D6]/82">
                {FLAVORS.map((flavor) => (
                  <li key={flavor.id}>
                    <button
                      type="button"
                      onClick={() => onFocusInHero(flavor.id)}
                      className="hover:text-[#FFF8E7] transition-colors text-left"
                    >
                      {flavor.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4: Creamery Visit & Quick Actions */}
            <div className="lg:col-span-3 space-y-4">
              <h4 className="font-display text-sm font-bold text-[#FFF8E7]">
                Creamery & Orders
              </h4>
              <ul className="space-y-2.5 text-sm text-[#CFE0D6]/82">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E6C27A] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>240 Harbor Market Ln, Stockholm</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#E6C27A] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="tabular-nums">Daily 11:00 – 22:00 (Dec 24 till 16:00)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#E6C27A] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>hello@creamycreamery.com</span>
                </li>
              </ul>

              <div className="pt-2 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/18 text-xs font-semibold text-[#FFF8E7] transition-colors whitespace-nowrap shrink-0"
                >
                  Open Scoop Bag
                </button>
                <button
                  type="button"
                  onClick={onOpenOrders}
                  className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/18 text-xs font-semibold text-[#FFF8E7] transition-colors whitespace-nowrap shrink-0"
                >
                  Track Past Orders
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Legal Hairline */}
          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#CFE0D6]/70">
            <p>© {new Date().getFullYear()} Creamy Creamery Stockholm. Churned fresh daily.</p>
            <p className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#E6C27A]" aria-hidden="true" />
              <span>Season’s Greetings · Free evergreen ribbon wrap on all holiday orders</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useState } from 'react';
import { Menu, ReceiptText, ShoppingBag, X } from 'lucide-react';

export type NavSection = 'home' | 'menu' | 'about' | 'contact';

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  cartCount: number;
  orderCount: number;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  isScrolled: boolean;
}

const NAV_ITEMS: { id: NavSection; label: string; href: string }[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'menu', label: 'Menu', href: '#menu' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Navbar({
  activeSection,
  onNavigate,
  cartCount,
  orderCount,
  onOpenCart,
  onOpenOrders,
  isScrolled,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (section: NavSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        isScrolled
          ? 'bg-[#FFF8E7]/95 backdrop-blur-md border-b border-[#1D1B18]/10 py-3 shadow-xs'
          : 'bg-transparent py-5 lg:py-6'
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={() => handleLinkClick('home')}
          className={`font-display text-2xl sm:text-[28px] font-bold tracking-tight whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-md ${
            isScrolled ? 'text-[#1D1B18]' : 'text-white drop-shadow-xs'
          }`}
        >
          Creamy
        </a>

        {/* Zone 2: Centered Pill Nav Bar (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center bg-white rounded-full p-1.5 shadow-sm border border-[#1D1B18]/8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleLinkClick(item.id)}
                className={`px-5 py-2 text-xs font-semibold tracking-wide rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D1B18] ${
                  isActive
                    ? 'bg-[#1D1B18] text-white shadow-xs'
                    : 'text-[#4A463F] hover:text-[#1D1B18] hover:bg-[#FFF8E7]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Cart & Orders Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenOrders}
            aria-label={orderCount > 0 ? `View past orders (${orderCount})` : 'View past orders'}
            className={`relative h-11 w-11 rounded-full flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isScrolled
                ? 'bg-[#1D1B18]/8 text-[#1D1B18] hover:bg-[#1D1B18]/14 focus-visible:outline-[#1D1B18]'
                : 'bg-white/18 text-white hover:bg-white/28 backdrop-blur-xs focus-visible:outline-white'
            }`}
          >
            <ReceiptText className="w-5 h-5" aria-hidden="true" />
            {orderCount > 0 && (
              <span className="sr-only">{orderCount} completed orders</span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            data-testid="open-cart-button"
            aria-label={`Open shopping bag (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
            className={`relative h-11 px-4 rounded-full flex items-center gap-2 font-semibold text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isScrolled
                ? 'bg-[#1D1B18] text-[#FFF8E7] hover:bg-[#33302B] focus-visible:outline-[#1D1B18]'
                : 'bg-white text-[#1D1B18] hover:bg-[#FFF8E7] shadow-sm focus-visible:outline-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span
              data-testid="cart-badge-count"
              className={`min-w-5 h-5 px-1.5 rounded-full text-xs font-bold flex items-center justify-center tabular-nums ${
                cartCount > 0
                  ? 'bg-[#D93848] text-white'
                  : isScrolled
                    ? 'bg-white/15 text-[#FFF8E7]'
                    : 'bg-[#1D1B18]/10 text-[#1D1B18]'
              }`}
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className={`md:hidden h-11 w-11 rounded-full flex items-center justify-center transition-colors ${
              isScrolled
                ? 'bg-[#1D1B18]/8 text-[#1D1B18]'
                : 'bg-white/20 text-white backdrop-blur-xs'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden mx-4 mt-3 bg-white rounded-2xl p-2 shadow-xl border border-[#1D1B18]/10 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleLinkClick(item.id)}
                className={`px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#1D1B18] text-white'
                    : 'text-[#1D1B18] hover:bg-[#FFF8E7]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}

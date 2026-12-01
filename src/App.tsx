import { useEffect, useState } from 'react';
import { CartDrawer, CompletedOrder, DrawerMode } from './components/CartDrawer';
import { ContactFooter } from './components/ContactFooter';
import { FlavorDetailModal } from './components/FlavorDetailModal';
import { HeroCarousel } from './components/HeroCarousel';
import { MenuSection } from './components/MenuSection';
import { Navbar, NavSection } from './components/Navbar';
import { StorySection } from './components/StorySection';
import { FlavorCategory, FlavorItem, FLAVORS, PintSize } from './data/flavors';
import {
  addItemToCart,
  calculateCartSummary,
  CartItem,
  removeCartItem,
  updateCartQuantity,
} from './utils/storeLogic';

const CART_STORAGE_KEY = 'creamy_bag_v1';
const ORDERS_STORAGE_KEY = 'creamy_orders_v1';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<PintSize>('500g');
  const [selectedCategory, setSelectedCategory] = useState<FlavorCategory>('All');
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [isScrolled, setIsScrolled] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => readStored<CartItem[]>(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<CompletedOrder[]>(() =>
    readStored<CompletedOrder[]>(ORDERS_STORAGE_KEY, [])
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('bag');
  const [detailFlavor, setDetailFlavor] = useState<FlavorItem | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues in private mode
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota issues in private mode
    }
  }, [orders]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 48);

      const sections: { id: NavSection; el: HTMLElement | null }[] = [
        { id: 'home', el: document.getElementById('home') },
        { id: 'menu', el: document.getElementById('menu') },
        { id: 'about', el: document.getElementById('about') },
        { id: 'contact', el: document.getElementById('contact') },
      ];

      const scrollMid = window.scrollY + 260;
      for (let i = sections.length - 1; i >= 0; i--) {
        const s = sections[i];
        if (s.el && scrollMid >= s.el.offsetTop) {
          setActiveSection(s.id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const summary = calculateCartSummary(cart, FLAVORS);

  const handleAddToCart = (flavor: FlavorItem, size: PintSize, quantity = 1, openDrawer = false) => {
    setCart((prev) => addItemToCart(prev, flavor.id, size, quantity));
    setRecentlyAddedId(flavor.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === flavor.id ? null : curr));
    }, 1400);
    if (openDrawer) {
      setDrawerMode('bag');
      setDrawerOpen(true);
    }
  };

  const handleSeeMenu = () => {
    setActiveSection('menu');
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFocusInHero = (flavorId: string) => {
    const idx = FLAVORS.findIndex((f) => f.id === flavorId);
    if (idx >= 0) {
      setActiveIndex(idx);
      setActiveSection('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#1D1B18]">
      <Navbar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        cartCount={summary.itemCount}
        orderCount={orders.length}
        onOpenCart={() => {
          setDrawerMode('bag');
          setDrawerOpen(true);
        }}
        onOpenOrders={() => {
          setDrawerMode('orders');
          setDrawerOpen(true);
        }}
        isScrolled={isScrolled}
      />

      <main>
        <HeroCarousel
          flavors={FLAVORS}
          activeIndex={activeIndex}
          selectedSize={selectedSize}
          onSelectIndex={(idx) => setActiveIndex(idx)}
          onSelectSize={setSelectedSize}
          onOrderActive={(flavor, size) => handleAddToCart(flavor, size, 1, true)}
          onSeeMenu={handleSeeMenu}
        />

        <MenuSection
          flavors={FLAVORS}
          selectedCategory={selectedCategory}
          selectedSize={selectedSize}
          recentlyAddedId={recentlyAddedId}
          onSelectCategory={setSelectedCategory}
          onSelectSize={setSelectedSize}
          onQuickAdd={(flavor, size) => handleAddToCart(flavor, size, 1, false)}
          onOpenDetail={setDetailFlavor}
          onFocusInHero={handleFocusInHero}
        />

        <StorySection />

        <ContactFooter
          onFocusInHero={handleFocusInHero}
          onOpenCart={() => {
            setDrawerMode('bag');
            setDrawerOpen(true);
          }}
          onOpenOrders={() => {
            setDrawerMode('orders');
            setDrawerOpen(true);
          }}
        />
      </main>

      <FlavorDetailModal
        flavor={detailFlavor}
        initialSize={selectedSize}
        onClose={() => setDetailFlavor(null)}
        onAddToBag={(flavor, size, qty) => handleAddToCart(flavor, size, qty, true)}
      />

      <CartDrawer
        isOpen={drawerOpen}
        mode={drawerMode}
        cart={cart}
        catalog={FLAVORS}
        orders={orders}
        onClose={() => setDrawerOpen(false)}
        onChangeMode={setDrawerMode}
        onUpdateQty={(flavorId, size, delta) =>
          setCart((prev) => updateCartQuantity(prev, flavorId, size, delta))
        }
        onRemoveItem={(flavorId, size) =>
          setCart((prev) => removeCartItem(prev, flavorId, size))
        }
        onQuickAdd={(flavor, size) => handleAddToCart(flavor, size, 1, false)}
        onCompleteOrder={(order) => {
          setOrders((prev) => [order, ...prev]);
          setCart([]);
        }}
      />
    </div>
  );
}

export type FlavorCategory = 'All' | 'Classic Cream' | 'Fruit & Berry' | 'Chocolate & Cookie';

export type PintSize = '150g' | '300g' | '500g';

export interface FlavorItem {
  id: string;
  name: string;
  shortTagline: string;
  description: string;
  category: Exclude<FlavorCategory, 'All'>;
  image: string;
  basePrice500g: number;
  baseCalories500g: number;
  proteinGrams: number;
  sugarGrams: number;
  ingredients: string[];
  tastingNotes: string;
  theme: {
    bgCenter: string;
    bgMid: string;
    bgEdge: string;
    accentDeep: string;
    cardTint: string;
    ringTint: string;
  };
}

export interface CustomerReview {
  id: string;
  author: string;
  role: string;
  flavorName: string;
  quote: string;
  rating: number;
  helpfulCount: number;
  dateLabel: string;
  dateIso: string;
  initials: string;
  avatarBg: string;
}

export interface CraftGallerySlide {
  id: string;
  src: string;
  alt: string;
  step: string;
  title: string;
  caption: string;
}

export interface CateringPackage {
  id: string;
  name: string;
  servingLabel: string;
  priceEstimate: string;
  leadTime: string;
  summary: string;
  topic: string;
}

export const PINT_SIZES: { id: PintSize; label: string; servings: string; priceMultiplier: number; calorieMultiplier: number }[] = [
  { id: '150g', label: '150g', servings: 'Single cup', priceMultiplier: 0.45, calorieMultiplier: 0.3 },
  { id: '300g', label: '300g', servings: '2 generous scoops', priceMultiplier: 0.72, calorieMultiplier: 0.6 },
  { id: '500g', label: '500g', servings: 'Full sharing pint', priceMultiplier: 1.0, calorieMultiplier: 1.0 },
];

export const FLAVORS: FlavorItem[] = [
  {
    id: 'mint-chip',
    name: 'Mint Chip',
    shortTagline: 'Cool garden peppermint & crisp dark chocolate flakes',
    description:
      'Slow-churned sweet alpine cream steeped with fresh garden mint leaves and folded with hand-shattered 70% dark chocolate shards for a bright, crisp finish.',
    category: 'Chocolate & Cookie',
    image: '/src/assets/images/pint_mint_chip.png',
    basePrice500g: 9.5,
    baseCalories500g: 270,
    proteinGrams: 14,
    sugarGrams: 8,
    ingredients: [
      'Pasture-raised cream',
      'Skim alpine milk',
      'Fresh steeped spearmint & peppermint',
      '70% single-origin dark chocolate flakes',
      'Birch xylitol & Madagascar vanilla extract',
    ],
    tastingNotes: 'Crisp garden mint · Bittersweet cocoa snap · Velvety cream',
    theme: {
      bgCenter: '#68C483',
      bgMid: '#469A62',
      bgEdge: '#2E7549',
      accentDeep: '#1E4D31',
      cardTint: '#E9F5EC',
      ringTint: '#3B8A57',
    },
  },
  {
    id: 'berry-swirl',
    name: 'Berry Swirl',
    shortTagline: 'Sun-ripened strawberries marbled with ruby jam',
    description:
      'Silky Nordic strawberry cream ribboned with slow-simmered summer strawberry compote and a touch of lemon zest for vibrant, jammy fruit brightness.',
    category: 'Fruit & Berry',
    image: '/src/assets/images/pint_strawberry_swirl.png',
    basePrice500g: 9.5,
    baseCalories500g: 230,
    proteinGrams: 12,
    sugarGrams: 9,
    ingredients: [
      'Pasture-raised cream',
      'Crushed Nordic summer strawberries (28%)',
      'Ruby berry reduction ribbon',
      'Organic lemon peel oil',
      'Natural fruit fiber',
    ],
    tastingNotes: 'Lush ripe berry · Tangy ruby compote · Silky pink cream',
    theme: {
      bgCenter: '#E8738E',
      bgMid: '#C94B6A',
      bgEdge: '#9E314D',
      accentDeep: '#6A1E32',
      cardTint: '#FCECEF',
      ringTint: '#B93E5D',
    },
  },
  {
    id: 'salted-caramel',
    name: 'Salted Caramel',
    shortTagline: 'Copper-kettle amber caramel & flaky Nordic sea salt',
    description:
      'Rich caramelized brown-butter base swirled with warm amber salted caramel ribbons and finished with delicate hand-harvested sea salt crystals.',
    category: 'Classic Cream',
    image: '/src/assets/images/pint_salted_caramel.png',
    basePrice500g: 10.0,
    baseCalories500g: 290,
    proteinGrams: 13,
    sugarGrams: 10,
    ingredients: [
      'Pasture-raised cream',
      'Browned cultured butter',
      'Slow-cooked amber caramel sauce',
      'Flaky Læsø sea salt',
      'Toasted cane notes',
    ],
    tastingNotes: 'Toasted amber toffee · Cultured butter · Delicate sea salt',
    theme: {
      bgCenter: '#CE9F66',
      bgMid: '#A67845',
      bgEdge: '#7D562D',
      accentDeep: '#52371B',
      cardTint: '#F8EFE3',
      ringTint: '#9C6D3B',
    },
  },
  {
    id: 'swedish-vanilla',
    name: 'Swedish Vanilla',
    shortTagline: 'Whole Madagascar vanilla pods in pure alpine cream',
    description:
      'Our signature slow-rested custard infused overnight with scraped whole Madagascar Bourbon vanilla beans for a lush, floral, golden-ivory scoop.',
    category: 'Classic Cream',
    image: '/src/assets/images/pint_swedish_vanilla.png',
    basePrice500g: 9.0,
    baseCalories500g: 240,
    proteinGrams: 14,
    sugarGrams: 7,
    ingredients: [
      'Pasture-raised cream',
      'Fresh Swedish whole milk',
      'Whole scraped Madagascar Bourbon vanilla beans',
      'Free-range egg yolk custard base',
      'Pinch of sea salt',
    ],
    tastingNotes: 'Aromatic vanilla pod · Sweet meadow cream · Clean finish',
    theme: {
      bgCenter: '#75BDD9',
      bgMid: '#4C93B3',
      bgEdge: '#326F8D',
      accentDeep: '#1E4A60',
      cardTint: '#E9F4F9',
      ringTint: '#3D84A5',
    },
  },
  {
    id: 'cookies-cream',
    name: 'Cookies & Cream',
    shortTagline: 'Crunchy dark cocoa wafer crumbles & fudge ribbons',
    description:
      'Velvety sweet-cream base loaded generously with oven-baked dark Dutch-cocoa sandwich cookies and subtle ribbons of dark chocolate fudge.',
    category: 'Chocolate & Cookie',
    image: '/src/assets/images/pint_cookies_cream.png',
    basePrice500g: 10.0,
    baseCalories500g: 280,
    proteinGrams: 15,
    sugarGrams: 9,
    ingredients: [
      'Pasture-raised cream',
      'Dutch-process cocoa wafer cookies',
      'Dark fudge swirl',
      'Sweet vanilla cream base',
      'Roasted cocoa nibs',
    ],
    tastingNotes: 'Crunchy cocoa biscuit · Sweet dairy cream · Rich dark fudge',
    theme: {
      bgCenter: '#B6775C',
      bgMid: '#8F563E',
      bgEdge: '#683A28',
      accentDeep: '#452417',
      cardTint: '#F4EAE5',
      ringTint: '#814C36',
    },
  },
];

export const CRAFT_STUDIO_IMAGE = '/src/assets/images/craft_churning_studio_1796098034334.jpg';

export const CRAFT_GALLERY_SLIDES: CraftGallerySlide[] = [
  {
    id: 'slide-churning',
    src: '/src/assets/images/craft_churning_studio_1796098034334.jpg',
    alt: 'Creamy artisanal stainless steel batch churner with fresh mint leaves, vanilla pods, and strawberries on travertine marble',
    step: '01 / 04',
    title: 'Small-Batch Slow Churning',
    caption: 'Tight 18% overrun gives every pint dense, gelato-like velvet texture straight from the freezer.',
  },
  {
    id: 'slide-vanilla',
    src: '/src/assets/images/craft_vanilla_infusion_1796100508887.jpg',
    alt: 'Scraping whole Madagascar vanilla pods into warm golden cream in a copper saucepan with cinnamon and pine sprigs',
    step: '02 / 04',
    title: '14-Hour Whole Botanical Steep',
    caption: 'Scraped Madagascar vanilla pods and winter spices infuse overnight in warm alpine cream.',
  },
  {
    id: 'slide-berries',
    src: '/src/assets/images/craft_winter_berries_1796100509553.jpg',
    alt: 'Swirling glossy ruby berry compote into freshly churned pastel pink ice cream with winter berries and mint',
    step: '03 / 04',
    title: 'Hand-Folded Ruby Compote',
    caption: 'Slow-simmered summer strawberries and winter currants folded gently by hand for bright jam ribbons.',
  },
  {
    id: 'slide-giftbox',
    src: '/src/assets/images/craft_holiday_giftbox_1796100509932.jpg',
    alt: 'Recyclable kraft holiday gift box filled with four artisanal ice cream pints tied with a deep green ribbon and pine sprig',
    step: '04 / 04',
    title: 'Christmas Cold-Pack Gift Boxes',
    caption: 'Tied with forest-green woven ribbon and insulated dry-ice liners for guaranteed frozen arrival.',
  },
];

export const CATERING_PACKAGES: CateringPackage[] = [
  {
    id: 'holiday-box',
    name: 'Holiday 6-Pint Gift Box',
    servingLabel: 'Serves 12–18 · Custom flavor mix',
    priceEstimate: 'From $54',
    leadTime: '24h cold-pack dispatch',
    summary: 'Six 500g pints wrapped with deep-evergreen cotton ribbon, cedar sprig, and handwritten Christmas note card.',
    topic: 'Holiday 6-Pint Gift Box',
  },
  {
    id: 'studio-social',
    name: 'Studio & Office Social Pack',
    servingLabel: '40 × 150g individual cups',
    priceEstimate: 'From $165',
    leadTime: '48h creamery prep',
    summary: 'Pre-portioned tasting cups across all five flavors with compostable wooden spoons and 6-hour thermal totes.',
    topic: 'Studio & Office Social Pack',
  },
  {
    id: 'scoop-cart',
    name: 'Winter Wedding & Scoop Cart',
    servingLabel: '100+ guests · Dedicated scooper',
    priceEstimate: 'From $520',
    leadTime: '5 days advance booking',
    summary: 'Brushed-steel Nordic scoop cart stocked with five deep tubs, warm spiced waffle cones, and festive toppings.',
    topic: 'Winter Wedding & Scoop Cart',
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Maja Lindqvist',
    role: 'Pastry Chef, Stockholm',
    flavorName: 'Swedish Vanilla',
    quote:
      'You can actually taste real scraped vanilla pods instead of synthetic syrup. The overrun is so tight it scoops like fresh gelato straight from the freezer.',
    rating: 5,
    helpfulCount: 34,
    dateLabel: 'Nov 24, 2026',
    dateIso: '2026-11-24',
    initials: 'ML',
    avatarBg: '#2E7549',
  },
  {
    id: 'rev-2',
    author: 'Devon Harper',
    role: 'Verified Subscriber · 14 orders',
    flavorName: 'Mint Chip',
    quote:
      'Every mint ice cream I tried tasted like toothpaste until Creamy. Steeped real mint leaves with crisp dark chocolate flakes made it our Friday staple.',
    rating: 5,
    helpfulCount: 27,
    dateLabel: 'Nov 21, 2026',
    dateIso: '2026-11-21',
    initials: 'DH',
    avatarBg: '#9E314D',
  },
  {
    id: 'rev-3',
    author: 'Sora Takahashi',
    role: 'Food Stylist, Copenhagen',
    flavorName: 'Salted Caramel',
    quote:
      'Arrived rock-solid in dry-ice insulated packaging. The sea salt flecks against the browned-butter caramel are unreal—best winter dessert pairing with espresso.',
    rating: 5,
    helpfulCount: 22,
    dateLabel: 'Nov 18, 2026',
    dateIso: '2026-11-18',
    initials: 'ST',
    avatarBg: '#7D562D',
  },
  {
    id: 'rev-4',
    author: 'Freja Nyström',
    role: 'Event Host, Gothenburg',
    flavorName: 'Berry Swirl',
    quote:
      'Ordered the holiday 6-pint box for our early December dinner party. Everyone asked where the ruby berry swirl came from—tastes like summer jam.',
    rating: 5,
    helpfulCount: 19,
    dateLabel: 'Nov 27, 2026',
    dateIso: '2026-11-27',
    initials: 'FN',
    avatarBg: '#B93E5D',
  },
  {
    id: 'rev-5',
    author: 'Marcus Alverez',
    role: 'Verified Buyer · 6 orders',
    flavorName: 'Cookies & Cream',
    quote:
      'Actual crunchy dark cocoa cookie chunks all the way to the bottom of the pint, not soggy crumbs. Hard to believe the whole pint is only 280 calories.',
    rating: 5,
    helpfulCount: 16,
    dateLabel: 'Nov 15, 2026',
    dateIso: '2026-11-15',
    initials: 'MA',
    avatarBg: '#683A28',
  },
  {
    id: 'rev-6',
    author: 'Clara Østergaard',
    role: 'Nutritionist, Oslo',
    flavorName: 'Mint Chip',
    quote:
      'Clean ingredient list with genuine pasture cream and zero chalky aftertaste. My clients love the 300g cup size for a balanced evening treat.',
    rating: 4,
    helpfulCount: 11,
    dateLabel: 'Nov 12, 2026',
    dateIso: '2026-11-12',
    initials: 'CØ',
    avatarBg: '#326F8D',
  },
];

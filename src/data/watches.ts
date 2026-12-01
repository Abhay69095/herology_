export type WatchCollection = 'Classic' | 'Sport' | 'Minimalist' | 'Heritage';
export type WatchGender = 'Men' | 'Women';
export type FinishPreset = 'cobalt-rose' | 'rose-gold' | 'steel' | 'champagne-gold';

export interface WatchVariant {
  id: string;
  name: string;
  dialColor: string;
  strapMaterial: string;
  swatchHex: string;
  priceDelta: number;
  finishPreset: FinishPreset;
}

export interface WatchReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
}

export interface WatchProduct {
  id: string;
  slug: string;
  reference: string;
  name: string;
  collection: WatchCollection;
  gender: WatchGender;
  price: number;
  rating: number;
  reviewCount: number;
  isBestseller: boolean;
  isFeatured: boolean;
  availability: 'In Stock' | 'Limited Allocation';
  shortDescription: string;
  description: string;
  primaryImage: string;
  gallery: string[];
  defaultFinish: FinishPreset;
  variants: WatchVariant[];
  specs: {
    calibre: string;
    movement: string;
    powerReserve: string;
    caseDiameter: string;
    caseThickness: string;
    caseMaterial: string;
    crystal: string;
    waterResistance: string;
    strapWidth: string;
  };
  reviews: WatchReview[];
}

export const COLLECTION_DETAILS: Array<{
  id: WatchCollection;
  title: string;
  subtitle: string;
  description: string;
  image: string;
}> = [
  {
    id: 'Classic',
    title: 'Classic Collection',
    subtitle: 'Architectural Dress Chronométrie',
    description: 'Grand feu enamel dials, hand-applied numerals, and sculpted precious cases designed for quiet permanence.',
    image: '/src/assets/images/watch_classic_aurelia_1796109482367.jpg',
  },
  {
    id: 'Sport',
    title: 'Sport Collection',
    subtitle: 'Column-Wheel Precision',
    description: 'Brushed 316L steel bezels, recessed twin registers, and rugged hand-stitched calfskin built for motion.',
    image: '/src/assets/images/watch_sport_regatta_1796109484073.jpg',
  },
  {
    id: 'Minimalist',
    title: 'Minimalist Collection',
    subtitle: 'Ultra-Thin Purity',
    description: '6.8mm slender profiles, warm ivory matte dials, and unhurried baton proportions stripped to essence.',
    image: '/src/assets/images/watch_minimalist_ligne_1796109484065.jpg',
  },
  {
    id: 'Heritage',
    title: 'Heritage Collection',
    subtitle: 'Guilloché Atelier Editions',
    description: 'Engine-turned burgundy and silver dials honoring early twentieth-century observatory pocket chronometers.',
    image: '/src/assets/images/watch_heritage_calibre_1796109483764.jpg',
  },
];

export const WATCHES: WatchProduct[] = [
  {
    id: 'hr-01',
    slug: 'sovereign-chronometre-noir',
    reference: 'REF. HR-1901',
    name: 'Sovereign Chronomètre',
    collection: 'Classic',
    gender: 'Men',
    price: 485000,
    rating: 4.9,
    reviewCount: 42,
    isBestseller: true,
    isFeatured: true,
    availability: 'In Stock',
    shortDescription: '18k rose gold case with obsidian dial, gilded Roman numerals, and small seconds.',
    description:
      'The Sovereign Chronomètre embodies the founding code of HOROLOGY. Housed in a hand-finished 39mm 18k rose gold case, its deep obsidian lacquer dial frames applied gilt Roman numerals and a recessed small-seconds register at six o’clock.',
    primaryImage: '/src/assets/images/hero_burgundy_chronometre_1796109481398.jpg',
    gallery: [
      '/src/assets/images/hero_burgundy_chronometre_1796109481398.jpg',
      '/src/assets/images/watch_classic_aurelia_1796109482367.jpg',
      '/src/assets/images/story_atelier_flatlay_1796109481984.jpg',
    ],
    defaultFinish: 'rose-gold',
    variants: [
      {
        id: 'hr-01-obsidian',
        name: 'Obsidian Dial / Espresso Calfskin',
        dialColor: 'Obsidian Matte',
        strapMaterial: 'Espresso Barenia Calfskin',
        swatchHex: '#1E1918',
        priceDelta: 0,
        finishPreset: 'rose-gold',
      },
      {
        id: 'hr-01-ivory',
        name: 'Warm Ivory Dial / Burgundy Alligator',
        dialColor: 'Warm Ivory Enamel',
        strapMaterial: 'Crimson Burgundy Alligator',
        swatchHex: '#790B13',
        priceDelta: 25000,
        finishPreset: 'champagne-gold',
      },
    ],
    specs: {
      calibre: 'Calibre H-01 Manual',
      movement: 'Hand-wound mechanical, 21,600 vph',
      powerReserve: '72 Hours',
      caseDiameter: '39.0 mm',
      caseThickness: '9.4 mm',
      caseMaterial: '18k Rose Gold',
      crystal: 'Domed sapphire with dual anti-reflective coating',
      waterResistance: '50 Meters (5 ATM)',
      strapWidth: '20 mm / 16 mm pin buckle',
    },
    reviews: [
      {
        id: 'rev-1',
        author: 'Vikramaditya Rao',
        location: 'Mumbai',
        rating: 5,
        date: 'October 2026',
        comment: 'The contrast between the rose gold lugs and matte black dial is extraordinary in person. Keeps time within +1 second per day.',
      },
      {
        id: 'rev-2',
        author: 'Arjun Malhotra',
        location: 'New Delhi',
        rating: 5,
        date: 'September 2026',
        comment: 'Wears effortlessly under a cuff. The winding crown action feels crisp and substantial.',
      },
    ],
  },
  {
    id: 'hr-02',
    slug: 'aurelia-petit-enamel',
    reference: 'REF. HR-2044',
    name: 'Aurelia Petit Enamel',
    collection: 'Classic',
    gender: 'Women',
    price: 365000,
    rating: 4.9,
    reviewCount: 31,
    isBestseller: true,
    isFeatured: true,
    availability: 'In Stock',
    shortDescription: 'Warm ivory enamel dial paired with 18k rose gold and deep burgundy alligator strap.',
    description:
      'Proportioned at 34.5mm for refined elegance, the Aurelia Petit Enamel pairs a creamy grand feu dial with slender gilt leaf hands and a hand-sewn burgundy alligator leather strap.',
    primaryImage: '/src/assets/images/watch_classic_aurelia_1796109482367.jpg',
    gallery: [
      '/src/assets/images/watch_classic_aurelia_1796109482367.jpg',
      '/src/assets/images/watch_minimalist_ligne_1796109484065.jpg',
      '/src/assets/images/watch_heritage_calibre_1796109483764.jpg',
    ],
    defaultFinish: 'rose-gold',
    variants: [
      {
        id: 'hr-02-burgundy',
        name: 'Ivory Enamel / Burgundy Alligator',
        dialColor: 'Warm Ivory Enamel',
        strapMaterial: 'Deep Burgundy Alligator',
        swatchHex: '#790B13',
        priceDelta: 0,
        finishPreset: 'rose-gold',
      },
      {
        id: 'hr-02-sand',
        name: 'Champagne Enamel / Espresso Calfskin',
        dialColor: 'Champagne Ivory',
        strapMaterial: 'Espresso Calfskin',
        swatchHex: '#B5945B',
        priceDelta: 15000,
        finishPreset: 'champagne-gold',
      },
    ],
    specs: {
      calibre: 'Calibre H-02 Automatic',
      movement: 'Self-winding micro-rotor, 28,800 vph',
      powerReserve: '56 Hours',
      caseDiameter: '34.5 mm',
      caseThickness: '8.2 mm',
      caseMaterial: '18k Rose Gold',
      crystal: 'Box-domed sapphire crystal',
      waterResistance: '30 Meters (3 ATM)',
      strapWidth: '18 mm / 14 mm buckle',
    },
    reviews: [
      {
        id: 'rev-3',
        author: 'Meera Singhania',
        location: 'Bengaluru',
        rating: 5,
        date: 'November 2026',
        comment: 'The burgundy strap against the warm ivory dial feels unmistakably tailored. An heirloom piece.',
      },
    ],
  },
  {
    id: 'hr-03',
    slug: 'regatta-twin-subdial',
    reference: 'REF. HR-3108',
    name: 'Regatta Twin-Subdial',
    collection: 'Sport',
    gender: 'Men',
    price: 540000,
    rating: 4.8,
    reviewCount: 28,
    isBestseller: true,
    isFeatured: true,
    availability: 'In Stock',
    shortDescription: 'Brushed 316L steel chronograph with charcoal sunray dial and cognac saddle leather.',
    description:
      'Engineered around an integrated column-wheel chronograph calibre, the Regatta Twin-Subdial pairs a satin-brushed steel case and chamfered pushers with a high-contrast charcoal sunray dial and subtle six o’clock date aperture.',
    primaryImage: '/src/assets/images/watch_sport_regatta_1796109484073.jpg',
    gallery: [
      '/src/assets/images/watch_sport_regatta_1796109484073.jpg',
      '/src/assets/images/story_atelier_flatlay_1796109481984.jpg',
    ],
    defaultFinish: 'steel',
    variants: [
      {
        id: 'hr-03-charcoal',
        name: 'Charcoal Sunray / Cognac Leather',
        dialColor: 'Charcoal Sunray',
        strapMaterial: 'Cognac Saddle Calfskin',
        swatchHex: '#4A3D36',
        priceDelta: 0,
        finishPreset: 'steel',
      },
      {
        id: 'hr-03-silver',
        name: 'Silver Sunburst / Espresso Leather',
        dialColor: 'Silver Sunburst',
        strapMaterial: 'Espresso Stitched Calfskin',
        swatchHex: '#A6A4A0',
        priceDelta: 12000,
        finishPreset: 'steel',
      },
    ],
    specs: {
      calibre: 'Calibre H-08 Chronograph',
      movement: 'Column-wheel automatic chronograph, 28,800 vph',
      powerReserve: '65 Hours',
      caseDiameter: '40.5 mm',
      caseThickness: '11.6 mm',
      caseMaterial: 'Brushed 316L Stainless Steel',
      crystal: 'Flat sapphire with inner AR coating',
      waterResistance: '100 Meters (10 ATM)',
      strapWidth: '20 mm / deployant clasp',
    },
    reviews: [
      {
        id: 'rev-4',
        author: 'Kabir Mehta',
        location: 'Hyderabad',
        rating: 5,
        date: 'October 2026',
        comment: 'Crisp pusher actuation and zero visual clutter. Looks equally sharp with linen tailoring or travel wear.',
      },
    ],
  },
  {
    id: 'hr-04',
    slug: 'ligne-ultra-thin',
    reference: 'REF. HR-4012',
    name: 'Ligne Ultra-Thin',
    collection: 'Minimalist',
    gender: 'Women',
    price: 295000,
    rating: 4.8,
    reviewCount: 37,
    isBestseller: true,
    isFeatured: true,
    availability: 'In Stock',
    shortDescription: 'Ultra-slender 6.8mm champagne gold dress piece with clean ivory dial and baton markers.',
    description:
      'Reduced to pure architectural line and balance, the Ligne Ultra-Thin measures just 6.8mm in height. Twelve faceted champagne baton markers hover over a warm ivory matte surface.',
    primaryImage: '/src/assets/images/watch_minimalist_ligne_1796109484065.jpg',
    gallery: [
      '/src/assets/images/watch_minimalist_ligne_1796109484065.jpg',
      '/src/assets/images/watch_classic_aurelia_1796109482367.jpg',
    ],
    defaultFinish: 'champagne-gold',
    variants: [
      {
        id: 'hr-04-ivory',
        name: 'Warm Ivory / Espresso Calfskin',
        dialColor: 'Warm Ivory Matte',
        strapMaterial: 'Espresso Pebble Calfskin',
        swatchHex: '#FFF0DC',
        priceDelta: 0,
        finishPreset: 'champagne-gold',
      },
      {
        id: 'hr-04-burgundy',
        name: 'Warm Ivory / Crimson Alligator',
        dialColor: 'Warm Ivory Matte',
        strapMaterial: 'Crimson Burgundy Alligator',
        swatchHex: '#790B13',
        priceDelta: 18000,
        finishPreset: 'rose-gold',
      },
    ],
    specs: {
      calibre: 'Calibre H-04 Ultra-Thin',
      movement: 'Manual-wind ultra-thin calibre, 21,600 vph',
      powerReserve: '48 Hours',
      caseDiameter: '36.0 mm',
      caseThickness: '6.8 mm',
      caseMaterial: '18k Champagne Gold',
      crystal: 'Sapphire crystal front and exhibition back',
      waterResistance: '30 Meters (3 ATM)',
      strapWidth: '18 mm / 16 mm pin buckle',
    },
    reviews: [
      {
        id: 'rev-5',
        author: 'Ananya Deshmukh',
        location: 'Pune',
        rating: 5,
        date: 'September 2026',
        comment: 'Remarkably light on the wrist yet unmistakably luxurious. The brushed champagne gold catches soft evening light beautifully.',
      },
    ],
  },
  {
    id: 'hr-05',
    slug: 'calibre-guilloche-1928',
    reference: 'REF. HR-1928',
    name: 'Calibre Guilloché 1928',
    collection: 'Heritage',
    gender: 'Men',
    price: 690000,
    rating: 5.0,
    reviewCount: 19,
    isBestseller: true,
    isFeatured: true,
    availability: 'Limited Allocation',
    shortDescription: 'Coin-edge rose gold bezel framing a deep crimson burgundy engine-turned guilloché dial.',
    description:
      'Crafted in tribute to our signature crimson aesthetic, the Calibre Guilloché 1928 features a hand-turned rose-engine burgundy wave dial, fluted coin-edge bezel, and COSC-certified chronometer regulation.',
    primaryImage: '/src/assets/images/watch_heritage_calibre_1796109483764.jpg',
    gallery: [
      '/src/assets/images/watch_heritage_calibre_1796109483764.jpg',
      '/src/assets/images/hero_burgundy_chronometre_1796109481398.jpg',
    ],
    defaultFinish: 'rose-gold',
    variants: [
      {
        id: 'hr-05-burgundy',
        name: 'Crimson Guilloché / Chocolate Saddle',
        dialColor: 'Crimson Burgundy Guilloché',
        strapMaterial: 'Dark Chocolate Saddle Leather',
        swatchHex: '#790B13',
        priceDelta: 0,
        finishPreset: 'rose-gold',
      },
      {
        id: 'hr-05-noir',
        name: 'Obsidian Guilloché / Espresso Calfskin',
        dialColor: 'Obsidian Guilloché',
        strapMaterial: 'Espresso Calfskin',
        swatchHex: '#1E1918',
        priceDelta: 20000,
        finishPreset: 'rose-gold',
      },
    ],
    specs: {
      calibre: 'Calibre H-28 Chronomètre',
      movement: 'Automatic chronometer, free-sprung balance, 28,800 vph',
      powerReserve: '70 Hours',
      caseDiameter: '39.5 mm',
      caseThickness: '9.9 mm',
      caseMaterial: '18k Rose Gold with Coin-Edge Bezel',
      crystal: 'High-dome sapphire crystal',
      waterResistance: '50 Meters (5 ATM)',
      strapWidth: '20 mm / 18k rose gold clasp',
    },
    reviews: [
      {
        id: 'rev-6',
        author: 'Rohan Oberoi',
        location: 'Mumbai',
        rating: 5,
        date: 'November 2026',
        comment: 'The burgundy guilloché shifts from deep oxblood to rich ruby depending on sunlight. True haute horlogerie.',
      },
    ],
  },
  {
    id: 'hr-06',
    slug: 'archival-column-wheel',
    reference: 'REF. HR-2470',
    name: 'Archival Column-Wheel',
    collection: 'Heritage',
    gender: 'Women',
    price: 575000,
    rating: 4.9,
    reviewCount: 24,
    isBestseller: false,
    isFeatured: true,
    availability: 'Limited Allocation',
    shortDescription: 'Silver sunburst three-register chronograph paired with hand-stitched cognac vachetta leather.',
    description:
      'Presented in a crisp 38mm brushed steel case, the Archival Column-Wheel pays homage to mid-century timing instruments with a silvered sunburst dial, tachymeter scale, and numbered archival certificate.',
    primaryImage: '/src/assets/images/story_atelier_flatlay_1796109481984.jpg',
    gallery: [
      '/src/assets/images/story_atelier_flatlay_1796109481984.jpg',
      '/src/assets/images/watch_sport_regatta_1796109484073.jpg',
    ],
    defaultFinish: 'steel',
    variants: [
      {
        id: 'hr-06-silver',
        name: 'Silver Sunburst / Cognac Vachetta',
        dialColor: 'Silver Sunburst',
        strapMaterial: 'Cognac Vachetta Calfskin',
        swatchHex: '#8C5230',
        priceDelta: 0,
        finishPreset: 'steel',
      },
      {
        id: 'hr-06-charcoal',
        name: 'Charcoal Sunray / Burgundy Calfskin',
        dialColor: 'Charcoal Sunray',
        strapMaterial: 'Crimson Burgundy Calfskin',
        swatchHex: '#790B13',
        priceDelta: 15000,
        finishPreset: 'steel',
      },
    ],
    specs: {
      calibre: 'Calibre H-47 Column-Wheel',
      movement: 'Automatic column-wheel chronograph, 28,800 vph',
      powerReserve: '62 Hours',
      caseDiameter: '38.0 mm',
      caseThickness: '10.8 mm',
      caseMaterial: 'Brushed 316L Stainless Steel',
      crystal: 'Box-shaped sapphire crystal',
      waterResistance: '50 Meters (5 ATM)',
      strapWidth: '19 mm / steel pin buckle',
    },
    reviews: [
      {
        id: 'rev-7',
        author: 'Tara Kapoor',
        location: 'Jaipur',
        rating: 5,
        date: 'October 2026',
        comment: 'The 38mm proportion sits gracefully on a smaller wrist while delivering real mechanical presence.',
      },
    ],
  },
];

export type RealityCategory =
  | 'Dairy Industry'
  | 'Fashion'
  | 'Poultry'
  | 'Leather Industry'
  | 'Premium Shoes';

export const CATEGORY_SYMBOLS: Record<RealityCategory, string> = {
  'Dairy Industry': '🐄',
  Fashion: '🧵',
  Poultry: '🐔',
  'Leather Industry': '👜',
  'Premium Shoes': '👞',
};

export type RealityArticle = {
  id: string;
  category: RealityCategory;
  title: string;
  summary: string;
  fact: string;
};

export const FILTERS: ('All' | RealityCategory)[] = [
  'All',
  'Dairy Industry',
  'Fashion',
  'Poultry',
  'Leather Industry',
  'Premium Shoes',
];

export const REALITY_ARTICLES: RealityArticle[] = [
  {
    id: 'dairy-1',
    category: 'Dairy Industry',
    title: 'Dairy Industry: The Calf Separation Cycle',
    summary: 'Many calves are separated from their mothers shortly after birth to keep milk in commercial supply chains.',
    fact: 'Most dairy cows are repeatedly impregnated to continue milk production.',
  },
  {
    id: 'dairy-2',
    category: 'Dairy Industry',
    title: 'Dairy Industry: Short Production Lives',
    summary: 'High milk-output systems can place repeated physical stress on cows and shorten their productive lifespan.',
    fact: 'Commercial dairy herds often replace cows much earlier than their natural lifespan.',
  },
  {
    id: 'fashion-1',
    category: 'Fashion',
    title: 'Fast Fashion and Animal-Based Materials',
    summary: 'Wool, silk, and fur production are often linked with intensive farming and chemical-heavy processing.',
    fact: 'Low-cost fashion cycles can hide animal welfare and pollution costs.',
  },
  {
    id: 'fashion-2',
    category: 'Fashion',
    title: 'Fashion Supply Chains and Leather Trims',
    summary: 'Belts, patches, linings, and trims can include animal-derived materials even in low-cost apparel ranges.',
    fact: 'Material labels on accessories are often easy to overlook during shopping.',
  },
  {
    id: 'poultry-1',
    category: 'Poultry',
    title: 'Poultry Industry: Egg and Meat Systems',
    summary: 'Industrial poultry systems prioritize output, often at the cost of animal space, natural behavior, and welfare.',
    fact: 'Most broiler chickens are bred for very rapid growth in a short time.',
  },
  {
    id: 'poultry-2',
    category: 'Poultry',
    title: 'Poultry Industry: Hatchery Culling',
    summary: 'In egg production systems, hatcheries may sort chicks immediately and discard those not suited for laying operations.',
    fact: 'Selective breeding separates birds by commercial use from the first day of life.',
  },
  {
    id: 'leather-1',
    category: 'Leather Industry',
    title: 'Leather Industry: Hidden Environmental Toll',
    summary: 'Tanning and chemical treatment processes can pollute water sources when waste systems are weak.',
    fact: 'Conventional leather tanning commonly uses chromium-based chemicals.',
  },
  {
    id: 'leather-2',
    category: 'Leather Industry',
    title: 'Leather Industry: Wastewater and Worker Exposure',
    summary: 'Weak treatment infrastructure can expose workers and nearby communities to chemical residues from tanning operations.',
    fact: 'Tannery pollution concerns often combine labor safety and local water quality issues.',
  },
  {
    id: 'shoes-1',
    category: 'Premium Shoes',
    title: 'Premium Shoes and Exotic Materials',
    summary: 'Some luxury footwear relies on high-impact materials where supply chains are difficult to audit clearly.',
    fact: '“Premium” labeling does not always mean transparent sourcing.',
  },
  {
    id: 'shoes-2',
    category: 'Premium Shoes',
    title: 'Premium Shoes: Luxury Branding vs. Material Traceability',
    summary: 'High-end footwear marketing can emphasize craftsmanship while leaving sourcing details vague for hides, glues, and trims.',
    fact: 'Brand positioning and supply-chain transparency are not the same thing.',
  },
];

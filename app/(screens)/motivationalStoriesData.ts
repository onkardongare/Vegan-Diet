import type { ScanMode } from '../../store/slices/scanHistorySlice';

export type MotivationalStory = {
  id: string;
  title: string;
  hook: string;
  body: string;
  footer: string;
  emoji: string;
  accent: string;
  relatedModes: ScanMode[];
};

export const MOTIVATIONAL_STORIES: MotivationalStory[] = [
  {
    id: 'dairy-separation',
    title: 'Milk Starts With Separation',
    hook: 'Rani the cow called for her calf for days after he was taken away.',
    body: 'The milk in a daily cup of tea exists because that bond was broken first.',
    footer: 'A small swap to plant milk removes demand for that cycle.',
    emoji: '🐄',
    accent: '#0F766E',
    relatedModes: ['barcode', 'ingredients'],
  },
  {
    id: 'broiler-countdown',
    title: 'A 45-Day Life',
    hook: 'A broiler chicken can spend roughly 45 days growing inside an industrial shed before slaughter.',
    body: 'The meal may last ten minutes, but the animal had no chance to live naturally.',
    footer: 'Choosing one plant-based meal changes what that demand rewards.',
    emoji: '🐓',
    accent: '#B45309',
    relatedModes: ['meal', 'ingredients'],
  },
  {
    id: 'leather-finish',
    title: 'Behind the Leather Shine',
    hook: 'Leather looks premium in-store because the hardest parts of the process happened out of sight.',
    body: 'Before the polished finish, there is slaughter, chemical treatment, and waste handling.',
    footer: 'Materials can look refined without carrying that cost.',
    emoji: '👜',
    accent: '#7C2D12',
    relatedModes: ['barcode', 'ingredients'],
  },
  {
    id: 'egg-industry',
    title: 'Before the Carton',
    hook: 'In industrial egg systems, life is sorted by commercial value from day one.',
    body: 'The final product looks ordinary, but the process behind it is highly controlled and disposable.',
    footer: 'Plant alternatives reduce demand for that system, not just the shelf item.',
    emoji: '🥚',
    accent: '#A16207',
    relatedModes: ['barcode', 'meal'],
  },
  {
    id: 'hidden-ingredient',
    title: 'Small Label, Big Story',
    hook: 'A tiny ingredient line can hide milk solids, gelatin, or animal-based additives.',
    body: 'The label may be brief, but the supply chain behind those words is not.',
    footer: 'Scanning before buying turns a quick habit into a clear boundary.',
    emoji: '🏷️',
    accent: '#1D4ED8',
    relatedModes: ['ingredients', 'barcode'],
  },
];

export function getMotivationalStoryForScan(mode: ScanMode) {
  const matchingStories = MOTIVATIONAL_STORIES.filter((story) => story.relatedModes.includes(mode));
  return matchingStories[Math.floor(Math.random() * matchingStories.length)] ?? MOTIVATIONAL_STORIES[0];
}

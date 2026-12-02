const IMAGENET_AND_COCO_ALIASES: Array<[RegExp, string]> = [
  [/\b(cell ?phone|cellular telephone|mobile phone|iphone|smartphone|hand-held computer)\b/i, 'Smartphone'],
  [/\b(ballpoint|fountain pen|quill|pencil box|pencil sharpener)\b/i, 'Pen / Stationery'],
  [/\b(sunglass|sunglasses|eyeglasses|spectacles|loupe)\b/i, 'Glasses / Eyewear'],
  [/\b(digital watch|analog watch|stopwatch|wall clock)\b/i, 'Watch / Clock'],
  [/\b(water bottle|pop bottle|pill bottle|wine bottle|bottle|nipple)\b/i, 'Bottle'],
  [/\b(coffee mug|espresso|cup|teacup|goblet|beaker|measuring cup)\b/i, 'Cup / Mug'],
  [/\b(notebook|laptop|macbook|ultrabook)\b/i, 'Laptop'],
  [/\b(binder|book jacket|comic book|dictionary|book)\b/i, 'Book / Notebook'],
  [/\b(desktop computer|monitor|screen|television|tv|crt screen|home theater)\b/i, 'Screen / Monitor'],
  [/\b(computer keyboard|typewriter keyboard|keyboard|space bar)\b/i, 'Keyboard'],
  [/\b(mouse|computer mouse)\b/i, 'Computer Mouse'],
  [/\b(headphone|earphone|headset|microphone|ipod|walkman)\b/i, 'Headphones / Audio'],
  [/\b(wallet|billfold|purse|packet)\b/i, 'Wallet / Purse'],
  [/\b(backpack|rucksack|knapsack)\b/i, 'Backpack'],
  [/\b(remote control|remote|joystick)\b/i, 'Remote Control'],
  [/\b(table lamp|lampshade|flashlight|spotlight)\b/i, 'Lamp / Light'],
  [/\b(dining table|desk|coffee table)\b/i, 'Desk / Table'],
  [/\b(folding chair|rocking chair|barber chair|armchair|chair|couch|sofa)\b/i, 'Chair / Seat'],
  [/\b(electric fan|fan)\b/i, 'Fan'],
  [/\b(scissors|letter opener)\b/i, 'Scissors'],
  [/\b(fork|spoon|knife|spork)\b/i, 'Cutlery'],
  [/\b(plate|bowl|tray)\b/i, 'Plate / Bowl'],
  [/\b(banana|apple|orange|lemon|strawberry|mango)\b/i, 'Fruit'],
  [/\b(umbrella)\b/i, 'Umbrella'],
  [/\b(pillow|cushion)\b/i, 'Pillow'],
  [/\b(key|padlock|combination lock)\b/i, 'Keys / Lock'],
  [/\b(modem|router|printer|hard disc|usb|power drill)\b/i, 'Electronics / Tech'],
  [/\b(potted plant|vase|flowerpot)\b/i, 'Plant / Vase'],
  [/\b(toothbrush|hairbrush|comb|hair dryer|perfume|lotion)\b/i, 'Personal Care'],
  [/\b(clock)\b/i, 'Clock'],
  [/\b(tie|bow tie|neckbrace)\b/i, 'Necktie']
];

const IGNORE_IMAGENET_PERSON_LABELS = new Set([
  'suit',
  'jersey',
  't-shirt',
  'shirt',
  'sweatshirt',
  'cardigan',
  'lab coat',
  'trench coat',
  'pajama',
  'groom',
  'academic gown',
  'wig',
  'neck brace',
  'bowtie',
  'stethoscope',
  'mask',
  'brassiere',
  'bikini',
  'maillot',
  'stage',
  'spotlight',
  'window shade'
]);

export interface CommonObjectTag {
  label: string;
  rawLabel: string;
  score: number;
}

export const COMMON_OBJECTS_HIGHLIGHT_LIST = [
  'Smartphone',
  'Laptop',
  'Glasses / Eyewear',
  'Bottle',
  'Cup / Mug',
  'Book / Notebook',
  'Pen / Stationery',
  'Watch / Clock',
  'Headphones / Audio',
  'Keyboard',
  'Computer Mouse',
  'Wallet / Purse',
  'Remote Control',
  'Backpack',
  'Chair / Seat',
  'Desk / Table'
];

export function normalizeCommonObjectLabel(raw: string): string {
  const cleaned = raw.split(',')[0].trim();
  for (const [pattern, mapped] of IMAGENET_AND_COCO_ALIASES) {
    if (pattern.test(cleaned) || pattern.test(raw)) {
      return mapped;
    }
  }
  return cleaned
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

export function extractCommonImageTags(classifierResult: any, ignoreClothing: boolean = true): CommonObjectTag[] {
  const categories = classifierResult?.classifications?.[0]?.categories || [];
  const tags: CommonObjectTag[] = [];
  const seen = new Set<string>();

  for (const cat of categories) {
    const score = cat.score || 0;
    if (score < 0.18) continue;
    const raw = (cat.categoryName || '').toLowerCase();
    if (!raw) continue;
    if (ignoreClothing && IGNORE_IMAGENET_PERSON_LABELS.has(raw.split(',')[0].trim())) {
      continue;
    }
    const normalized = normalizeCommonObjectLabel(cat.categoryName || raw);
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    tags.push({
      label: normalized,
      rawLabel: cat.categoryName || raw,
      score
    });
  }

  return tags;
}

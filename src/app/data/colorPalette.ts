export interface ColorOption {
  name: string;
  value: string;
  group: string;
}

export const COLOR_PALETTE: ColorOption[] = [
  // Reds
  { name: 'Rose', value: '#f43f5e', group: 'Red' },
  { name: 'Crimson', value: '#dc143c', group: 'Red' },
  { name: 'Coral', value: '#ff6b6b', group: 'Red' },
  { name: 'Tomato', value: '#ff4500', group: 'Red' },
  { name: 'Ruby', value: '#e0115f', group: 'Red' },
  { name: 'Brick', value: '#cb4154', group: 'Red' },
  { name: 'Scarlet', value: '#ff2400', group: 'Red' },
  { name: 'Burgundy', value: '#800020', group: 'Red' },

  // Oranges
  { name: 'Orange', value: '#f97316', group: 'Orange' },
  { name: 'Tangerine', value: '#ff8c00', group: 'Orange' },
  { name: 'Amber', value: '#f59e0b', group: 'Orange' },
  { name: 'Marigold', value: '#fca510', group: 'Orange' },
  { name: 'Saffron', value: '#ff9933', group: 'Orange' },
  { name: 'Peach', value: '#ffcba4', group: 'Orange' },
  { name: 'Apricot', value: '#fbceb1', group: 'Orange' },
  { name: 'Rust', value: '#b7410e', group: 'Orange' },

  // Yellows
  { name: 'Yellow', value: '#eab308', group: 'Yellow' },
  { name: 'Gold', value: '#ffd700', group: 'Yellow' },
  { name: 'Lemon', value: '#fff44f', group: 'Yellow' },
  { name: 'Canary', value: '#ffef00', group: 'Yellow' },
  { name: 'Banana', value: '#ffe135', group: 'Yellow' },
  { name: 'Butter', value: '#fffd74', group: 'Yellow' },
  { name: 'Honey', value: '#ffc30f', group: 'Yellow' },
  { name: 'Mustard', value: '#ffdb58', group: 'Yellow' },

  // Greens
  { name: 'Emerald', value: '#10b981', group: 'Green' },
  { name: 'Lime', value: '#84cc16', group: 'Green' },
  { name: 'Mint', value: '#3eb489', group: 'Green' },
  { name: 'Jade', value: '#00a86b', group: 'Green' },
  { name: 'Forest', value: '#228b22', group: 'Green' },
  { name: 'Sage', value: '#77815c', group: 'Green' },
  { name: 'Olive', value: '#6b7c4c', group: 'Green' },
  { name: 'Fern', value: '#4f7942', group: 'Green' },
  { name: 'Seafoam', value: '#71eeb8', group: 'Green' },
  { name: 'Shamrock', value: '#009e60', group: 'Green' },
  { name: 'Avocado', value: '#568203', group: 'Green' },
  { name: 'Pistachio', value: '#93c572', group: 'Green' },

  // Teals & Cyans
  { name: 'Teal', value: '#14b8a6', group: 'Teal' },
  { name: 'Cyan', value: '#06b6d4', group: 'Teal' },
  { name: 'Aqua', value: '#00ffff', group: 'Teal' },
  { name: 'Turquoise', value: '#40e0d0', group: 'Teal' },
  { name: 'Cerulean', value: '#007ba7', group: 'Teal' },
  { name: 'Arctic', value: '#73c2fb', group: 'Teal' },
  { name: 'Glacier', value: '#80b9d0', group: 'Teal' },
  { name: 'Ocean', value: '#0097a7', group: 'Teal' },

  // Blues
  { name: 'Blue', value: '#3b82f6', group: 'Blue' },
  { name: 'Cobalt', value: '#0047ab', group: 'Blue' },
  { name: 'Sapphire', value: '#0f52ba', group: 'Blue' },
  { name: 'Royal Blue', value: '#4169e1', group: 'Blue' },
  { name: 'Sky', value: '#38bdf8', group: 'Blue' },
  { name: 'Navy', value: '#000080', group: 'Blue' },
  { name: 'Denim', value: '#1560bd', group: 'Blue' },
  { name: 'Steel', value: '#4682b4', group: 'Blue' },
  { name: 'Baby Blue', value: '#89cff0', group: 'Blue' },
  { name: 'Cornflower', value: '#6495ed', group: 'Blue' },
  { name: 'Periwinkle', value: '#ccccff', group: 'Blue' },
  { name: 'Indigo', value: '#4f46e5', group: 'Blue' },

  // Purples
  { name: 'Violet', value: '#7c3aed', group: 'Purple' },
  { name: 'Purple', value: '#9333ea', group: 'Purple' },
  { name: 'Lavender', value: '#a78bfa', group: 'Purple' },
  { name: 'Amethyst', value: '#9966cc', group: 'Purple' },
  { name: 'Plum', value: '#8e4585', group: 'Purple' },
  { name: 'Grape', value: '#6f2da8', group: 'Purple' },
  { name: 'Mauve', value: '#e0b0ff', group: 'Purple' },
  { name: 'Orchid', value: '#da70d6', group: 'Purple' },
  { name: 'Lilac', value: '#c8a2c8', group: 'Purple' },
  { name: 'Iris', value: '#5a4fcf', group: 'Purple' },
  { name: 'Byzantium', value: '#702963', group: 'Purple' },
  { name: 'Heliotrope', value: '#df73ff', group: 'Purple' },

  // Pinks
  { name: 'Pink', value: '#ec4899', group: 'Pink' },
  { name: 'Hot Pink', value: '#ff69b4', group: 'Pink' },
  { name: 'Fuchsia', value: '#ff00ff', group: 'Pink' },
  { name: 'Magenta', value: '#ff0090', group: 'Pink' },
  { name: 'Blush', value: '#de5d83', group: 'Pink' },
  { name: 'Flamingo', value: '#fc8eac', group: 'Pink' },
  { name: 'Rose Quartz', value: '#aa98a9', group: 'Pink' },
  { name: 'Cotton Candy', value: '#ffbcd9', group: 'Pink' },

  // Browns & Neutrals
  { name: 'Chocolate', value: '#7b3f00', group: 'Brown' },
  { name: 'Mahogany', value: '#c04000', group: 'Brown' },
  { name: 'Sienna', value: '#a0522d', group: 'Brown' },
  { name: 'Bronze', value: '#cd7f32', group: 'Brown' },
  { name: 'Copper', value: '#b87333', group: 'Brown' },
  { name: 'Caramel', value: '#c68642', group: 'Brown' },
  { name: 'Taupe', value: '#483c32', group: 'Brown' },
  { name: 'Tan', value: '#d2b48c', group: 'Brown' },

  // Grays & Whites
  { name: 'Slate', value: '#64748b', group: 'Gray' },
  { name: 'Ash', value: '#b2bec3', group: 'Gray' },
  { name: 'Silver', value: '#c0c0c0', group: 'Gray' },
  { name: 'Platinum', value: '#e5e4e2', group: 'Gray' },
  { name: 'Charcoal', value: '#36454f', group: 'Gray' },
  { name: 'Iron', value: '#48494b', group: 'Gray' },
  { name: 'Graphite', value: '#6b6f74', group: 'Gray' },
  { name: 'Pearl', value: '#eae0c8', group: 'Gray' },

  // Specialty
  { name: 'Aurora', value: '#00c9a7', group: 'Special' },
  { name: 'Neon Green', value: '#39ff14', group: 'Special' },
  { name: 'Electric Blue', value: '#7df9ff', group: 'Special' },
  { name: 'Lava', value: '#cf1020', group: 'Special' },
  { name: 'Sunset', value: '#fa8231', group: 'Special' },
  { name: 'Midnight', value: '#191970', group: 'Special' },
  { name: 'Galaxy', value: '#6a0dad', group: 'Special' },
  { name: 'Neon Pink', value: '#ff6ec7', group: 'Special' },
  { name: 'Cyber Yellow', value: '#ffd300', group: 'Special' },
  { name: 'Matrix Green', value: '#00ff41', group: 'Special' },
  { name: 'Holographic', value: '#a0f4f4', group: 'Special' },
  { name: 'Prismatic', value: '#ff71ce', group: 'Special' },
];

export const COLOR_GROUPS = [...new Set(COLOR_PALETTE.map(c => c.group))];

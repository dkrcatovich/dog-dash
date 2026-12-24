// Everything that makes this Cannoli's game. The shared engine (../../engine/) reads this.
window.GAME_CONFIG = {
  id: 'cannoli',
  storagePrefix: 'cannolidash',  // where best scores are saved, separate from the other dogs
  name: 'Cannoli',
  title: 'CANNOLI DASH',
  tagline: 'Help Cannoli dash home to his favorite spot!',

  // Each level ends here: after finishYards the dog reaches home, his favorite spot.
  // home must match a drawing in engine/homes.js.
  home: 'roundBed',
  finishYards: 5000,

  // Colours for buttons, highlights and the dog bed.
  theme: { accent: '#8e5bd6', accentDark: '#6a3fb0', soft: '#e2d4f7', softDark: '#c9b3ef' },

  // Cannoli: Hazel-sized poodle/chihuahua mix with a fluffy, curly cream-and-apricot coat,
  // soft folded ears, a curly white-tipped tail held high, and a black strap harness.
  look: {
    coat: 'wiry',
    ears: 'folded',
    muzzle: 'short',
    beard: true,
    tail: 'up',
    gear: 'straps',
    colors: {
      fur: '#e9d2ae',
      furLight: '#f6ead6',
      furCream: '#fbf4e8',
      furMid: '#d9bc90',
      furDark: '#c4a273',
      furShade: '#d2b78c',
      beard: '#f6efe3',
      beardGrey: '#ddd0bb',
      earBrown: '#d6b98c',
      earDark: '#c4a273',
      paw: '#f6ead6',
      pawShade: '#dccbae',
      harness: '#2a2a2e',
      harnessDark: '#151518',
      harnessLight: '#4a4a50',
    },
  },

  // Prizes to collect. `kind` must match a drawing in engine/prizes.js.
  // `weight` is how often it shows up compared with the others.
  prizes: [
    { kind: 'bone', points: 10, weight: 45 },
    { kind: 'tennisBall', points: 15, weight: 35, label: 'Ball!', sparkle: '#d4f04a' },
    { kind: 'lamb', points: 25, weight: 20, label: 'Spooky Chops!', sparkle: '#f39a2c' },   // the Halloween Lamb Chop
  ],

  // Obstacles for the first level (the house). Later levels have their own, set in the engine.
  obstacles: [
    { kind: 'shoe', fromYards: 0 },
    { kind: 'cushion', fromYards: 0 },
    { kind: 'books', fromYards: 100 },
    { kind: 'basket', fromYards: 250 },
  ],
};

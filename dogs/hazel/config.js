// Everything that makes this Hazel's game. The shared engine (../../engine/) reads this.
// To make a game for another dog, copy this whole folder and edit this file.
window.GAME_CONFIG = {
  id: 'hazel',
  storagePrefix: 'napdash',   // where best scores are saved (kept from the old name so scores carry over)
  name: 'Hazel',
  title: 'HAZEL DASH',
  tagline: 'Help Hazel dash home to the nap bed!',

  // Level 1 (the house) ends here: after finishYards the dog reaches home, their favorite spot.
  // home must match a drawing in engine/homes.js.
  home: 'napBed',
  finishYards: 500,   // TESTING: short so it's quick to try; set back to 5000 when done
  winTitle: 'Nap time!',          // headline when she reaches her bed

  // Colours for buttons, highlights and the pink nap bed.
  theme: { accent: '#ff3e9b', accentDark: '#d42479', soft: '#f4c6d7', softDark: '#e8a9c0' },

  // How the dog looks. Any colour left out uses the default (which was sampled from Hazel).
  // See DEFAULT_COL in engine/dog-sprite.js for every colour you can change.
  look: {
    colors: {
      harness: '#ff3e9b',
      harnessDark: '#cf1f77',
      harnessLight: '#ff7bbb',
    },
  },

  // Prizes to collect. `kind` must match a drawing in engine/prizes.js.
  // `weight` is how often it shows up compared with the others.
  prizes: [
    { kind: 'bone', points: 10, weight: 50 },
    { kind: 'hippo', points: 25, weight: 17, label: 'Hippo!', sparkle: '#c7c7d1' },
    { kind: 'clam', points: 25, weight: 17, label: 'Clam!', sparkle: '#ff9a4d' },
    { kind: 'scarecrow', points: 25, weight: 16, label: 'Scarecrow!', sparkle: '#f2cf5b' },
  ],

  // Obstacles to jump. `kind` must match engine/obstacles.js. `fromYards` = first appears after this distance.
  obstacles: [
    { kind: 'shoe', fromYards: 0 },
    { kind: 'cushion', fromYards: 0 },
    { kind: 'books', fromYards: 100 },
    { kind: 'basket', fromYards: 250 },
  ],
};

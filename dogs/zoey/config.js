// Everything that makes this Zoey's game. The shared engine (../../engine/) reads this.
window.GAME_CONFIG = {
  id: 'zoey',
  storagePrefix: 'zoeydash',  // where best scores are saved, separate from the other dogs
  name: 'Zoey',
  title: 'ZOEY DASH',
  tagline: 'Help Zoey dash home to her favorite spot!',

  // Each level ends here: after finishYards the dog reaches home, her favorite spot.
  // home must match a drawing in engine/homes.js.
  home: 'roundBed',
  finishYards: 5000,

  // Colours for buttons, highlights and the dog bed.
  theme: { accent: '#e07a2c', accentDark: '#b85a16', soft: '#f8dcc2', softDark: '#f0c29a' },

  // Zoey: a big (~100 lb) German shepherd mix. Orange-tan coat, white chest and legs,
  // tall pointed ears, a long muzzle, a bushy tail, and a dark green collar.
  look: {
    size: 1.35,           // bigger than the others (sprite and hitbox)
    coat: 'smooth',
    ears: 'erect',
    muzzle: 'long',
    beard: false,
    tail: 'feathered',
    gear: 'collar',
    legs: { nf: 'sock', ff: 'sock', nb: 'sock', fb: 'sock' },
    markings: { chest: true, muzzle: true },
    colors: {
      fur: '#d9894a',
      furLight: '#eba66a',
      furCream: '#f4d4ae',
      furMid: '#c4743c',
      furDark: '#aa5f2c',
      furShade: '#bd6f38',
      earInner: '#f3e3cf',
      mark: '#f6f1ea',
      markShade: '#e2d9cc',
      paw: '#f6f1ea',
      pawShade: '#e2d9cc',
      eye: '#3b2414',
      eyeRim: '#2a1a10',
      nose: '#1d1614',
      collar: '#2f5a3a',
      collarDark: '#1f3e27',
      tag: '#c9ced3',
    },
  },

  // Prizes to collect. `kind` must match a drawing in engine/prizes.js.
  prizes: [
    { kind: 'tennisBall', points: 10, weight: 35, label: 'Ball!', sparkle: '#d4f04a' },
    { kind: 'stick', points: 15, weight: 25, label: 'Stick!', sparkle: '#d9b27c' },
    { kind: 'rock', points: 15, weight: 20, label: 'Rock!', sparkle: '#c9ced3' },
    { kind: 'tugRope', points: 15, weight: 25, label: 'Tug!', sparkle: '#2f7de1' },
    { kind: 'pizza', points: 25, weight: 15, size: 1.4, label: 'Pizza!', sparkle: '#f2c94c' },   // giant!
  ],

  // Obstacles for the first level (the house). Later levels have their own, set in the engine.
  obstacles: [
    { kind: 'shoe', fromYards: 0 },
    { kind: 'cushion', fromYards: 0 },
    { kind: 'books', fromYards: 100 },
    { kind: 'basket', fromYards: 250 },
  ],
};

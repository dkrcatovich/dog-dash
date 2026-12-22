// Everything that makes this Buddy's game. The shared engine (../../engine/) reads this.
window.GAME_CONFIG = {
  id: 'buddy',
  storagePrefix: 'buddydash',  // where best scores are saved, separate from Hazel's
  name: 'Buddy',
  title: 'BUDDY DASH',
  tagline: 'Help Buddy dash home to his favorite spot!',

  // Optional text overrides. Leave either out to use the engine's defaults
  // (cheers: 'Good pup!', 'Zoomies!', 'So fast!', 'Who’s a good dog?', 'Almost nap time!'; overTitle: 'Oof! Nap time.').
  cheers: ['Deacon B!', 'Bishop B!', 'Cardinal B!', 'Pope B!'],   // shown every 250 yards
  cheersInOrder: true,   // a promotion each milestone; stays at the last one after that
  overTitle: 'Game Over',   // game over headline

  // Level 1 (the house) ends here: after finishYards the dog reaches home, their favorite spot.
  // home must match a drawing in engine/homes.js.
  home: 'crate',
  finishYards: 500,   // TESTING: short so it's quick to try; set back to 5000 when done

  // Colours for buttons, highlights and the dog bed.
  theme: { accent: '#2f7de1', accentDark: '#1d5bb0', soft: '#cfe0f6', softDark: '#a9c4ea' },

  // Buddy: a glossy black springer spaniel with three white socks (his front left leg is all black),
  // a white band on the back of his neck and a thin white stripe down the middle of his face.
  look: {
    coat: 'silky',
    ears: 'long',
    muzzle: 'long',
    beard: false,
    tail: 'feathered',
    gear: 'none',
    // nf/ff = near/far front leg, nb/fb = near/far back leg. 'sock' = white at the bottom, 'fur' = all black.
    legs: { nf: 'fur', ff: 'sock', nb: 'sock', fb: 'sock' }, // he faces right, so the near legs are his left legs
    markings: { nape: true, blaze: 'thin' },
    colors: {
      fur: '#262120',
      furLight: '#45403f',   // glossy highlights
      furCream: '#4a413e',
      furMid: '#1b1716',
      furDark: '#0f0c0b',
      furShade: '#1d1918',
      paw: '#262120',
      pawShade: '#1d1918',
      eye: '#3b2414',      // warm brown spaniel eyes
      eyeRim: '#0c0909',
      nose: '#171212',
      collar: '#d33a2f',
      collarDark: '#a0261e',
    },
  },

  // Prizes to collect. `kind` must match a drawing in engine/prizes.js.
  // `weight` is how often it shows up compared with the others; `size` makes it bigger.
  prizes: [
    { kind: 'rope', points: 10, weight: 26, label: 'Rope!', sparkle: '#ffffff' },
    { kind: 'cd', points: 15, weight: 21, label: 'CD!', sparkle: '#b9c6ff' },
    { kind: 'soap', points: 15, weight: 20, label: 'Soap!', sparkle: '#bfe6ff' },
    { kind: 'phone', points: 20, weight: 15, label: 'Phone!', sparkle: '#8fc4ff' },
    { kind: 'wallet', points: 20, weight: 14, label: 'Wallet!', sparkle: '#e8c547' },
    { kind: 'ham', points: 100, weight: 4, size: 1.25, label: 'A WHOLE HAM!', sparkle: '#ffb347' },
  ],

  // Obstacles to jump. `kind` must match engine/obstacles.js. `fromYards` = first appears after this distance.
  obstacles: [
    { kind: 'shoe', fromYards: 0 },
    { kind: 'cushion', fromYards: 0 },
    { kind: 'books', fromYards: 100 },
    { kind: 'basket', fromYards: 250 },
  ],
};

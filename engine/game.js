// Dog Dash engine: a side-scrolling runner that stars whichever dog the page's config.js describes.
// Shared by every dog's game (dogs/<name>/index.html). Plain JavaScript + <canvas>, no build step.
(() => {
  'use strict';

  const CFG = window.GAME_CONFIG;
  const DOG_NAME = CFG.name;
  const STORE = CFG.storagePrefix || CFG.id;   // keeps each dog's best scores and settings separate
  const key = (k) => `${STORE}-${k}`;
  if (window.Leaderboard) window.Leaderboard.init({ id: CFG.id, name: CFG.name, theme: CFG.theme });

  // Text a dog's config.js can override; these are the defaults.
  const DEFAULT_CHEERS = ['Good pup!', 'Zoomies!', 'So fast!', 'Who’s a good dog?', 'Almost nap time!'];
  const CHEERS = CFG.cheers && CFG.cheers.length ? CFG.cheers : DEFAULT_CHEERS;   // shown every 250 yards
  const OVER_TITLE = CFG.overTitle || 'Oof! Nap time.';                          // game over headline
  const WIN_TITLE = CFG.winTitle || 'Made it home!';                             // headline when the level is finished

  // True inside the Android app (android/), which adds this word to the browser's user agent.
  // The app is what runs on a car screen, so it pauses and remembers a run when it's interrupted.
  const IN_APP = /DogDashApp/.test(navigator.userAgent);

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  // ---------- Layout ----------
  // The game world is always H units tall; width follows the screen's shape.
  const H = 360;
  let W = 640;
  const GROUND = H - 64;
  // Where the world sits on screen, in CSS pixels (letterboxed when the phone is upright).
  const view = { x: 0, y: 0, s: 1, cw: 0, ch: 0, dpr: 1, portrait: false };

  function resize() {
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    // Some car screens are very wide strips, so the app may show more of the world to fill them.
    W = Math.max(420, Math.min(IN_APP ? 1500 : 960, Math.round(H * cw / ch)));
    const s = Math.min(cw / W, ch / H);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    Object.assign(view, { s, cw, ch, dpr, x: (cw - W * s) / 2, y: (ch - H * s) / 2, portrait: ch > cw * 1.1 });
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  function applyWorldTransform() {
    ctx.setTransform(view.s * view.dpr, 0, 0, view.s * view.dpr, view.x * view.dpr, view.y * view.dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- Colors (picked from the photos) ----------
  const C = {
    fur: '#dcbf92',
    furLight: '#efdcbc',
    furDark: '#b8925f',
    ear: '#7a4b2c',
    nose: '#231a17',
    eye: '#1c1412',
    harness: CFG.theme.accent,          // buttons and highlights, from the dog's config
    harnessDark: CFG.theme.accentDark,
    wallTop: '#f7e8d8',
    wallBottom: '#efd6c0',
    floor: '#a8754a',
    floorDark: '#8f6139',
    baseboard: '#fff8ef',
    pink: CFG.theme.soft,
    dot: '#fff6f9',
    text: '#3a2a35',
  };

  // ---------- Sound (tiny synthesized beeps, no files) ----------
  // Browsers start audio "suspended" and only let a page switch it on during certain
  // user actions (a key press, a click, the END of a tap on phones). So we unlock it on
  // every one of those, not just the first, until it's running.
  let audio = null;
  let master = null;
  let paused = false;   // only the Android app pauses; see "Pausing" below
  let muted = localStorage.getItem(key('muted')) === '1';
  // On iPhone, let game sound play even when the ring/silent switch is on silent.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }

  function unlockAudio() {
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        master = audio.createGain();
        master.gain.value = 1.6;
        master.connect(audio.destination);
      }
      if (audio.state !== 'running') {
        audio.resume();
        // Playing a tiny silent sound inside the gesture is what finally unlocks iOS Safari.
        const buf = audio.createBuffer(1, 1, 22050);
        const src = audio.createBufferSource();
        src.buffer = buf;
        src.connect(audio.destination);
        src.start(0);
      }
    } catch (e) { /* audio not available */ }
  }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((type) =>
    window.addEventListener(type, unlockAudio, { capture: true, passive: true }));

  function beep(freq, dur, type = 'square', vol = 0.06, slideTo = null) {
    if (muted || !audio || paused) return;
    try {
      if (audio.state !== 'running') audio.resume();
      const t = audio.currentTime + 0.01;
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur);
    } catch (e) { /* audio not available */ }
  }
  const sfx = {
    jump: () => beep(420, 0.15, 'square', 0.05, 760),
    treat: () => { beep(880, 0.08, 'triangle', 0.08); setTimeout(() => beep(1320, 0.1, 'triangle', 0.08), 70); },
    bonk: () => beep(220, 0.35, 'sawtooth', 0.07, 70),
    milestone: () => [660, 830, 990].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'triangle', 0.07), i * 90)),
    crash: () => { beep(1400, 0.12, 'square', 0.05, 300); setTimeout(() => beep(900, 0.18, 'sawtooth', 0.05, 120), 40); },
  };

  // ---------- Game state ----------
  const STATE = { TITLE: 0, PLAY: 1, OVER: 2 };
  let state = STATE.TITLE;

  // Two speeds. Beginner starts at half of Expert's speed and speeds up more gently.
  const MODES = {
    beginner: { label: 'Beginner', start: 165, ramp: 5, max: 520, bestKey: key('best-beginner') },
    expert: { label: 'Expert', start: 330, ramp: 9, max: 760, bestKey: key('best') },
  };
  let mode = MODES[localStorage.getItem(key('mode'))] ? localStorage.getItem(key('mode')) : 'beginner';

  // Game modes: a dog's config can list several `levels` (a picker appears on the title screen).
  // Each has a `type`: 'runner' is this file's dash; other types are plug-in modules (none shipped yet).
  const LEVELS = CFG.levels || [{ id: 'dash', type: 'runner', name: 'Dash' }];
  let levelIdx = Math.max(0, LEVELS.findIndex((l) => l.id === localStorage.getItem(key('level'))));
  const LEVEL = () => LEVELS[levelIdx];
  const levelGames = {};   // one instance per non-runner level, created on first use
  const isRunner = () => LEVEL().type === 'runner';
  // The first runner level keeps the original save keys so old best scores carry over.
  const bestKeyFor = (m) => (LEVEL().type === 'runner' && levelIdx === 0 ? MODES[m].bestKey : key(`${LEVEL().id}-best-${m}`));

  let best = 0;
  function loadBest() { best = Number(localStorage.getItem(bestKeyFor(mode)) || 0); } // each level + speed keeps its own best
  function setMode(m) {
    mode = m;
    localStorage.setItem(key('mode'), m);
    loadBest();
  }
  function setLevel(i) {
    levelIdx = i;
    localStorage.setItem(key('level'), LEVEL().id);
    loadBest();
    if (!isRunner()) levelGame().reset();
  }
  setMode(mode);
  let newBest = false;

  const DOG_START_X = 90;
  const SIZE = (CFG.look && CFG.look.size) || 1;   // a dog's look.size scales her sprite and her hitbox (Zoey is big)
  const dog = {
    x: DOG_START_X, y: 0, vy: 0, w: Math.round(60 * SIZE), h: Math.round(46 * SIZE),
    onGround: true, holding: false, runT: 0, flop: 0,
  };

  let speed, distance, treats, bonus, obstacles, prizes, particles, nextSpawn, scroll, overAt, popups, nextMilestone;
  // Finishing a level: `won` is set when the dog reaches home; `winT` times the settle-in animation.
  let won = false, winT = 0, winFrom = null;
  // Power-up meter (PROTOTYPE): grabbing a prize marked `powerup: true` pauses the run briefly
  // while a gauge in the top left swings its red needle from straight down to just past horizontal.
  let powerup = null;                       // { t: seconds since it started } while showing
  const PU_PAUSE = 1.4, PU_LINGER = 1.2;     // pause length, then how long the meter stays as play resumes
  // Runner levels ("stages") played one after another: the house, then the kitchen, ...
  // The score carries from one to the next in `runTotal`.
  let stageIdx = 0, runTotal = 0;
  // For testing: open the page with #level2 to start straight in level 2.
  const startStage = () => Math.max(0, (parseInt((location.hash.match(/level(\d+)/) || [])[1], 10) || 1) - 1);

  function reset() {
    if (!isRunner() && levelGames[LEVEL().id]) levelGame().reset();
    stageIdx = startStage();
    runTotal = 0;
    resetStage();
  }
  // Fresh start for one stage (keeps stageIdx, runTotal and the prize count).
  function resetStage() {
    speed = MODES[mode].start * lapSpeed();
    distance = 0;
    if (!stageIdx || runTotal === 0) treats = 0;
    bonus = 0;
    obstacles = [];
    prizes = [];
    particles = [];
    popups = [];
    nextSpawn = 420;
    scroll = 0;
    nextMilestone = 250;
    newBest = false;
    won = false;
    winT = 0;
    powerup = null;
    winFrom = null;
    dog.x = DOG_START_X;   // the finish animation walks her into her spot, so put her back
    dog.y = GROUND - dog.h;
    dog.vy = 0;
    dog.onGround = true;
    dog.flop = 0;
  }

  // Prizes and obstacles: the art comes from the shared libraries, the choice comes from the dog's config.
  const PRIZE_ART = window.makePrizeArt(ctx, rr);
  const OBSTACLES = window.makeObstacles(ctx, rr);
  const PRIZES = {};
  for (const p of CFG.prizes) PRIZES[p.kind] = p;
  const prizeWeightTotal = CFG.prizes.reduce((t, p) => t + (p.weight || 1), 0);
  function pickPrize() {
    let r = Math.random() * prizeWeightTotal;
    for (const p of CFG.prizes) { r -= p.weight || 1; if (r <= 0) return p.kind; }
    return CFG.prizes[0].kind;
  }

  // The finish line: a runner level ends after `finishYards` (level setting, else the dog's), at the dog's home.
  // The runner levels, in order. A dog's config can replace this list with `stages`.
  const DEFAULT_STAGES = [
    { name: 'The House', scene: 'house', obstacles: CFG.obstacles },
    {
      name: 'The Kitchen', scene: 'kitchen',
      obstacles: [
        { kind: 'stepStool', fromYards: 0 },
        { kind: 'groceryBag', fromYards: 0 },
        { kind: 'dishTub', fromYards: 100 },
        { kind: 'chair', fromYards: 200 },
      ],
    },
    {
      name: 'The Sidewalk', scene: 'suburb',
      obstacles: [
        { kind: 'squirrel', fromYards: 0 },
        { kind: 'hydrant', fromYards: 0 },
        { kind: 'stroller', fromYards: 100 },
        { kind: 'mailman', fromYards: 200 },
      ],
    },
    {
      name: 'The Park', scene: 'park',
      obstacles: [
        { kind: 'goose', fromYards: 0 },
        { kind: 'picnic', fromYards: 0 },
        { kind: 'runner', fromYards: 100 },
        { kind: 'bike', fromYards: 200 },
      ],
    },
    {
      name: 'The Backyard', scene: 'backyard',
      obstacles: [
        { kind: 'football', fromYards: 0 },
        { kind: 'teeBall', fromYards: 0 },
        { kind: 'lawnMower', fromYards: 80 },
        { kind: 'soccerNet', fromYards: 160 },
        { kind: 'swingset', fromYards: 240 },
      ],
    },
    {
      name: 'The Beach', scene: 'beach',
      obstacles: [
        { kind: 'frisbee', fromYards: 0 },
        { kind: 'softballs', fromYards: 0 },
        { kind: 'sunbather', fromYards: 100 },
        { kind: 'grill', fromYards: 200 },
      ],
    },
    {
      name: 'The Snowy Sidewalk', scene: 'snowySidewalk',
      obstacles: [
        { kind: 'icePatch', fromYards: 0 },
        { kind: 'snowman', fromYards: 0 },
        { kind: 'xmasTree', fromYards: 80 },
        { kind: 'shoveler', fromYards: 160 },
        { kind: 'snowGlobe', fromYards: 240 },
      ],
    },
  ];
  const STAGES = CFG.stages || DEFAULT_STAGES;
  // After the last level the run loops back to level 1 (numbered on: level 8, 9, ...), faster each lap.
  const LAP_SPEEDUP = CFG.lapSpeedup ?? 0.2;                 // +20% speed per lap
  const lap = () => Math.floor(stageIdx / STAGES.length);
  const lapSpeed = () => 1 + LAP_SPEEDUP * lap();
  const STAGE = () => STAGES[stageIdx % STAGES.length];
  const stageAt = (i) => STAGES[i % STAGES.length];
  const moreStages = () => STAGES.length > 1;               // the run never runs out of levels
  const SCENES = window.makeScenes ? window.makeScenes({ ctx, rr, mod: (a, n) => ((a % n) + n) % n, H, GROUND, get W() { return W; } }) : {};
  reset();   // (here, once the list of levels exists)

  const HOMES = window.makeHomes ? window.makeHomes(ctx, rr, CFG.theme) : {};
  const HOME = HOMES[CFG.home] || null;
  const finishYards = () => (STAGE().finishYards ?? LEVEL().finishYards ?? CFG.finishYards ?? 0);
  const FINISH = () => (HOME ? finishYards() * 10 : 0);         // in world units (10 per yard)
  const FINISH_BONUS = CFG.finishBonus ?? 250;
  const HOME_GAP = 70;                                            // how far ahead of the dog home sits at the finish
  // Screen x of the home's centre (it scrolls in from the right as the finish gets close).
  // (Once she's home it stays put, even as the dog moves into it.)
  const homeX = () => (won ? winFrom.homeX : dog.x + dog.w / 2 + HOME_GAP + (FINISH() - distance));

  const score = () => (isRunner() ? runTotal + Math.floor(distance / 10) : 0) + bonus;

  // ---------- Input ----------
  const GRAVITY = 2300;
  const JUMP_V = -760;
  const JUMP_CUT = -320;

  // Held keys and finger/mouse position, for levels where the dog walks left and right.
  const input = { left: false, right: false, pointerX: null };

  function start() {
    state = STATE.PLAY; reset(); announceStage();
    // PROTOTYPE testing aid: #ham in the address drops a power-up prize in front of the dog right away.
    if (/ham/.test(location.hash)) {
      const pu = CFG.prizes.find((p) => p.powerup);
      if (pu) prizes.push({ kind: pu.kind, x: W * 0.6, y: GROUND - 34, bob: 0, got: false });   // low enough to run into
    }
  }
  function announceStage() {
    if (STAGES.length > 1) popups.push({ x: W / 2, y: 110, text: `Level ${stageIdx + 1}: ${STAGE().name}${lap() ? ' (faster!)' : ''}`, life: 2, big: true });
  }
  // On to the next runner level, keeping the score so far.
  function nextStage() {
    runTotal = score();
    stageIdx++;
    resetStage();
    state = STATE.PLAY;
    announceStage();
  }

  // ---------- Pausing (Android app only) ----------
  // The car hides the app when driving starts. The app then calls pauseForApp: sound stops, the
  // game freezes, and the run is saved in case Android closes the app before the player is back.
  const SAVED_RUN = key('saved-run');
  function pauseForApp() {
    if (paused) return;
    let run = null;
    if (state === STATE.PLAY) run = { stageIdx, runTotal, distance, treats, bonus, speed, nextMilestone };
    else if (state === STATE.OVER && won) run = { stageIdx: stageIdx + 1, runTotal: score(), treats };   // next level's start
    if (run && isRunner()) localStorage.setItem(SAVED_RUN, JSON.stringify(run));
    else localStorage.removeItem(SAVED_RUN);
    paused = state === STATE.PLAY;
    release();
    if (audio) audio.suspend();
  }
  function resumeRun() {
    paused = false;
    localStorage.removeItem(SAVED_RUN);
    unlockAudio();
  }
  // Reopened after being closed mid-run: put the run back, paused, with a clear path ahead.
  function restoreRun() {
    let run = null;
    try { run = JSON.parse(localStorage.getItem(SAVED_RUN)); } catch (e) { /* unreadable: start fresh */ }
    if (!run) return;
    stageIdx = run.stageIdx;
    runTotal = run.runTotal;
    resetStage();
    treats = run.treats;
    if (run.distance) ({ distance, bonus, speed, nextMilestone } = run);
    scroll = distance;
    state = STATE.PLAY;
    paused = true;
  }
  if (IN_APP) {
    window.pauseForApp = pauseForApp;
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseForApp(); });
    restoreRun();
  }

  function press() {
    if (paused) { resumeRun(); return; }
    // While the leaderboard is checking a score, asking for initials, or showing the board,
    // a tap or key press must not start the next run.
    if (lbBusy || (LB && LB.isOpen)) return;
    if (state === STATE.TITLE) { start(); if (isRunner()) jump(); return; }
    if (state === STATE.OVER) {
      if (performance.now() - overAt > 500) {
        if (won && moreStages()) nextStage();
        else { state = STATE.PLAY; reset(); announceStage(); }
      }
      return;
    }
    if (!isRunner()) return;   // in the catch level, holding the screen moves the dog instead
    dog.holding = true;
    jump();
  }
  function release() {
    dog.holding = false;
    if (dog.vy < JUMP_CUT) dog.vy = JUMP_CUT; // short tap = short hop
  }
  function jump() {
    if (dog.onGround) {
      dog.vy = JUMP_V;
      dog.onGround = false;
      sfx.jump();
      for (let i = 0; i < 6; i++) puff(dog.x + 18, GROUND);
    }
  }

  // Leaderboard (engine/leaderboard.js), if this page loads it.
  const LB = window.Leaderboard || null;
  let lbBusy = false;   // true from a crash until the leaderboard has checked (and maybe saved) the score
  const lbButton = () => ({ x: 12, y: 8, w: 92, h: 26 });

  // Mute button lives in the top right corner.
  function inMute(px, py) { return px > W - 50 && py < 46; }

  // On-screen buttons (world coordinates). The draw code and the tap code share these.
  const BTN_W = 132, BTN_H = 34;
  const hasLevels = LEVELS.length > 1;
  const SPEED_Y = hasLevels ? 142 : 124;
  function speedButtons() {
    return [
      { mode: 'beginner', x: W / 2 - BTN_W - 8, y: SPEED_Y, w: BTN_W, h: BTN_H },
      { mode: 'expert', x: W / 2 + 8, y: SPEED_Y, w: BTN_W, h: BTN_H },
    ];
  }
  function levelButtons() {
    const w = 132, gap = 16, total = LEVELS.length * w + (LEVELS.length - 1) * gap;
    return LEVELS.map((l, i) => ({ i, x: W / 2 - total / 2 + i * (w + gap), y: 82, w, h: 26 }));
  }
  const changeSpeedButton = () => ({ x: W / 2 - 64, y: 200, w: 128, h: 26 });
  const inside = (px, py, b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h;
  function toWorld(e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left - view.x) / view.s, (e.clientY - r.top - view.y) / view.s];
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const [px, py] = toWorld(e);
    if (LB && state !== STATE.PLAY && inside(px, py, lbButton())) { LB.show(mode); return; }   // Top 10 button
    if (IN_APP && state !== STATE.PLAY && inside(px, py, lbButton())) { location.href = '../../index.html'; return; }
    if (inMute(px, py)) {
      muted = !muted;
      localStorage.setItem(key('muted'), muted ? '1' : '0');
      if (!muted) sfx.treat(); // confirm sound is on
      return;
    }
    if (state === STATE.PLAY && !isRunner()) input.pointerX = px;
    if (state === STATE.TITLE) {
      const lb = hasLevels && levelButtons().find((b) => inside(px, py, b));
      if (lb) { setLevel(lb.i); beep(600, 0.06, 'triangle', 0.05); return; }   // picking a level doesn't start it
      const b = speedButtons().find((b) => inside(px, py, b));
      if (b) setMode(b.mode);
    } else if (state === STATE.OVER && performance.now() - overAt > 500 && inside(px, py, changeSpeedButton())) {
      state = STATE.TITLE;
      return;
    }
    press();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (input.pointerX !== null) input.pointerX = toWorld(e)[0];
  });
  const letGo = () => { release(); input.pointerX = null; };
  window.addEventListener('pointerup', letGo);
  window.addEventListener('pointercancel', letGo);
  const LEFT_KEYS = ['ArrowLeft', 'KeyA'], RIGHT_KEYS = ['ArrowRight', 'KeyD'];
  window.addEventListener('keydown', (e) => {
    if (LB && LB.isOpen) return;   // typing initials or reading the leaderboard: the game ignores keys
    if (LEFT_KEYS.includes(e.code)) input.left = true;
    if (RIGHT_KEYS.includes(e.code)) input.right = true;
    if (state === STATE.TITLE && hasLevels && e.code === 'KeyL') { setLevel((levelIdx + 1) % LEVELS.length); return; }
    if (['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) press();
    } else if (state === STATE.TITLE && ['ArrowLeft', 'ArrowRight', 'Digit1', 'Digit2', 'KeyB', 'KeyE'].includes(e.code)) {
      const m = e.code === 'ArrowLeft' || e.code === 'Digit1' || e.code === 'KeyB' ? 'beginner'
        : e.code === 'ArrowRight' || e.code === 'Digit2' || e.code === 'KeyE' ? 'expert' : mode;
      setMode(m);
      beep(m === 'beginner' ? 520 : 700, 0.06, 'triangle', 0.05);
    } else if (e.code === 'Escape' && state === STATE.OVER) {
      state = STATE.TITLE;
    } else if (e.code === 'KeyM') {
      muted = !muted;
      localStorage.setItem(key('muted'), muted ? '1' : '0');
      if (!muted) sfx.treat(); // confirm sound is on
    }
  });
  window.addEventListener('keyup', (e) => {
    if (LEFT_KEYS.includes(e.code)) input.left = false;
    if (RIGHT_KEYS.includes(e.code)) input.right = false;
    if (['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(e.code)) release();
  });

  // ---------- Obstacles & prizes ----------
  // This level's obstacles (each level of the run can have its own set).
  const KINDS_BY_STAGE = STAGES.map((st) => (st.obstacles || CFG.obstacles).map((o) => ({ name: o.kind, min: o.fromYards || 0, w: OBSTACLES[o.kind].w, h: OBSTACLES[o.kind].h, hitH: OBSTACLES[o.kind].hitH || OBSTACLES[o.kind].h, hitX: OBSTACLES[o.kind].hitX || 0, hitW: OBSTACLES[o.kind].hitW })));

  function spawn() {
    const KINDS = KINDS_BY_STAGE[stageIdx % STAGES.length];
    const m = distance / 10;
    const options = KINDS.filter(k => m >= k.min);
    const k = options[Math.floor(Math.random() * options.length)];
    obstacles.push({ kind: k.name, x: W + 20, w: k.w, h: k.h, y: GROUND - k.h, hitH: k.hitH, hitX: k.hitX, hitW: k.hitW, spin: 0 });

    // Sometimes a pair of small things close together.
    if (m > 150 && k.hitH <= 32 && k.w <= 48 && Math.random() < 0.25) {
      const small = KINDS.filter(k => k.hitH <= 32 && k.w <= 48);
      const k2 = small[Math.floor(Math.random() * small.length)];
      obstacles.push({ kind: k2.name, x: W + 20 + k.w + 6, w: k2.w, h: k2.h, y: GROUND - k2.h, hitH: k2.hitH, hitX: k2.hitX, hitW: k2.hitW, spin: 0 });
    }

    // A floating prize above the gap, now and then.
    if (Math.random() < 0.45) {
      const high = Math.random() < 0.5;
      const kind = pickPrize(); // weighted by each prize's `weight` in config.js
      prizes.push({ kind, x: W + 20 + (high ? 0 : 160), y: GROUND - (high ? 118 : 60), bob: Math.random() * 6, got: false });
    }

    // Gap scales with speed so every gap stays jumpable.
    const air = (2 * -JUMP_V) / GRAVITY; // seconds in the air on a full jump
    const minGap = speed * air * 0.9 + 70;
    nextSpawn = minGap + Math.random() * (180 + speed * 0.35);
  }

  function puff(x, y) {
    particles.push({ x, y, vx: -60 - Math.random() * 80, vy: -40 - Math.random() * 60, life: 0.5, max: 0.5, r: 3 + Math.random() * 3, color: 'rgba(255,255,255,0.8)' });
  }
  function sparkle(x, y, color) {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 60 + Math.random() * 120;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6, max: 0.6, r: 2 + Math.random() * 2, color });
    }
  }

  // ---------- Update ----------
  function hit(a, b, pad = 6) {
    return a.x + pad < b.x + b.w && a.x + a.w - pad > b.x && a.y + pad < b.y + b.h && a.y + a.h - pad > b.y;
  }

  function update(dt) {
    if (!isRunner()) {
      levelGame().update(dt, state);
      updateParticles(dt);
      return;
    }
    if (state === STATE.TITLE) {
      scroll += 120 * dt;
      dog.runT += dt * 8;
      return;
    }
    if (state === STATE.OVER) {
      if (won) settleIn(dt);
      else dog.flop = Math.min(1, dog.flop + dt * 4);
      updateParticles(dt);
      return;
    }

    // Power-up pause: everything stands still while the meter swings up.
    if (powerup) {
      powerup.t += dt;
      if (powerup.t < PU_PAUSE) { updateParticles(dt); return; }
      if (powerup.t > PU_PAUSE + PU_LINGER) powerup = null;
    }

    speed = Math.min(MODES[mode].max * lapSpeed(), speed + MODES[mode].ramp * dt);
    const dx = speed * dt;
    distance += dx;
    scroll += dx;

    // Dog physics
    const g = dog.holding && dog.vy < 0 ? GRAVITY * 0.62 : GRAVITY;
    dog.vy += g * dt;
    dog.y += dog.vy * dt;
    if (dog.y >= GROUND - dog.h) {
      if (!dog.onGround) for (let i = 0; i < 4; i++) puff(dog.x + 20, GROUND);
      dog.y = GROUND - dog.h;
      dog.vy = 0;
      dog.onGround = true;
    }
    dog.runT += dt * (8 + speed / 60);

    // Spawning (stops near the finish so the way home is clear)
    nextSpawn -= dx;
    const nearFinish = FINISH() && distance + W + 260 > FINISH();
    if (nextSpawn <= 0 && !nearFinish) spawn();

    for (const o of obstacles) { o.x -= dx; o.spin += dt * speed / 20; }
    obstacles = obstacles.filter(o => o.x + o.w > -40);
    for (const b of prizes) { b.x -= dx; b.bob += dt * 4; }
    prizes = prizes.filter(b => b.x > -40 && !b.got);

    // Collisions
    const box = { x: dog.x, y: dog.y, w: dog.w, h: dog.h };
    for (const o of obstacles) {
      // Some obstacles only count in part: the bottom hitH (tall people) or a slice hitX..hitX+hitW (swings).
      const hb = { x: o.x + (o.hitX || 0), y: GROUND - (o.hitH || o.h), w: o.hitW || o.w, h: o.hitH || o.h };
      // The collision check trims 8 units off every edge to be forgiving, which made very flat
      // obstacles (the ice patch is 6 tall) impossible to hit. Give them a 18-unit-tall hit zone,
      // so the dog still has to hop over them.
      if (hb.h < 18) { hb.y -= 18 - hb.h; hb.h = 18; }
      if (hit(box, hb, 8)) { gameOver(); return; }
    }
    for (const b of prizes) {
      const sz = PRIZES[b.kind].size || 1;
      if (hit(box, { x: b.x - 16 * sz, y: b.y - 10 * sz, w: 32 * sz, h: 20 * sz }, 0)) {
        b.got = true;
        const g = PRIZES[b.kind];
        treats++;
        bonus += g.points;
        sfx.treat();
        sparkle(b.x, b.y, g.sparkle || '#ffd34d');
        popups.push({ x: b.x, y: b.y - 14, text: g.label ? `${g.label} +${g.points}` : `+${g.points}`, life: 0.9 + (g.powerup ? PU_PAUSE : 0) });
        if (g.powerup) { powerup = { t: 0 }; dog.holding = false; beep(330, 0.5, 'triangle', 0.06, 990); }
      }
    }

    // Reached home?
    // (Even mid-jump: waiting to land let home scroll past the dog, then snap back.)
    if (FINISH() && distance >= FINISH()) { reachHome(); return; }

    // Milestones
    const m = Math.floor(distance / 10);
    if (m >= nextMilestone) {
      sfx.milestone();
      const cheers = CFG.cheersInOrder ? [CHEERS[Math.min(nextMilestone / 250 - 1, CHEERS.length - 1)]] : CHEERS;
      popups.push({ x: W / 2, y: 110, text: `${m} yd! ${cheers[Math.floor(Math.random() * cheers.length)]}`, life: 1.6, big: true });
      nextMilestone += 250;
    }

    updateParticles(dt);
  }

  function updateParticles(dt) {
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; p.life -= dt; }
    particles = particles.filter(p => p.life > 0);
    for (const p of popups) { p.y -= 30 * dt; p.life -= dt; }
    popups = popups.filter(p => p.life > 0);
  }

  function saveBest() {
    const s = score();
    if (s > best) {
      best = s;
      newBest = true;
      localStorage.setItem(bestKeyFor(mode), String(best));
    }
  }

  function reachHome() {
    distance = FINISH();
    won = true;
    winT = 0;
    winFrom = { x: dog.x, y: dog.y, homeX: dog.x + dog.w / 2 + HOME_GAP };
    bonus += FINISH_BONUS;
    popups.push({ x: W / 2, y: 110, text: `Home! +${FINISH_BONUS}`, life: 2, big: true });
    sfx.milestone();
    state = STATE.OVER;
    overAt = performance.now() + 1200;   // the results panel appears after the settle-in animation
    saveBest();
  }

  // Trot over and hop into the favorite spot, then curl up.
  function settleIn(dt) {
    winT += dt;
    const t = Math.min(1, winT / 0.9);
    const ease = t * t * (3 - 2 * t);
    const targetX = homeX() + HOME.restDX - dog.w / 2;
    const restY = GROUND - dog.h - HOME.restY;
    dog.x = winFrom.x + (targetX - winFrom.x) * ease;
    dog.y = winFrom.y + (restY - winFrom.y) * ease - Math.sin(t * Math.PI) * (HOME.restY > 10 ? 40 : 6);
    dog.runT += dt * 10;
    dog.onGround = t >= 1;
  }

  function gameOver(x = dog.x + dog.w, y = dog.y + 10) {
    state = STATE.OVER;
    overAt = performance.now();
    sfx.bonk();
    sparkle(x, y, '#ffffff');
    if (navigator.vibrate) navigator.vibrate(80);
    saveBest();
    // Global leaderboard (runner only): if signed in and it's a top-10 score, ask for initials.
    if (LB && isRunner()) {
      const run = { mode, score: score(), level: stageIdx + 1 };
      lbBusy = true;
      Promise.resolve(LB.gameOver(run, 900)).finally(() => { lbBusy = false; });
    }
  }

  // ---------- Drawing helpers ----------
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function text(str, x, y, size, color = C.text, align = 'center', weight = 800) {
    ctx.font = `${weight} ${size}px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, size / 5);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineJoin = 'round';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }
  const mod = (a, n) => ((a % n) + n) % n;

  // ---------- Background: a cozy house ----------
  function drawBackground() {
    const scene = STAGE().scene;
    if (scene && scene !== 'house' && SCENES[scene]) return SCENES[scene](scroll);
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND);
    grad.addColorStop(0, C.wallTop);
    grad.addColorStop(1, C.wallBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, GROUND);

    // Far layer: windows and picture frames (slow)
    const far = scroll * 0.25;
    const span = 420;
    for (let i = -1; i < W / span + 2; i++) {
      const bx = i * span - mod(far, span);
      // window
      ctx.fillStyle = '#fffaf2';
      rr(bx + 40, 50, 120, 120, 6); ctx.fill();
      const sky = ctx.createLinearGradient(0, 58, 0, 162);
      sky.addColorStop(0, '#9fd3f2'); sky.addColorStop(1, '#d9f0ff');
      ctx.fillStyle = sky;
      ctx.fillRect(bx + 48, 58, 104, 104);
      ctx.save();
      ctx.beginPath(); ctx.rect(bx + 48, 58, 104, 104); ctx.clip();   // keep the hill inside the glass
      ctx.fillStyle = '#8cc77a';
      ctx.beginPath(); ctx.ellipse(bx + 120, 165, 50, 26, 0, Math.PI, 0); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fffaf2';
      ctx.fillRect(bx + 97, 58, 6, 104);
      ctx.fillRect(bx + 48, 107, 104, 6);
      // sunbeam
      ctx.fillStyle = 'rgba(255, 240, 190, 0.25)';
      ctx.beginPath();
      ctx.moveTo(bx + 48, 162); ctx.lineTo(bx + 152, 162);
      ctx.lineTo(bx + 220, GROUND); ctx.lineTo(bx + 90, GROUND);
      ctx.closePath(); ctx.fill();
      // picture frame with a little paw print
      ctx.fillStyle = '#9b6b45';
      rr(bx + 250, 80, 70, 56, 4); ctx.fill();
      ctx.fillStyle = C.pink;
      ctx.fillRect(bx + 257, 87, 56, 42);
      ctx.fillStyle = C.harnessDark;
      ctx.beginPath(); ctx.arc(bx + 285, 114, 7, 0, Math.PI * 2); ctx.fill();
      [[-9, -6], [-3, -11], [4, -11], [10, -6]].forEach(([ox, oy]) => {
        ctx.beginPath(); ctx.arc(bx + 285 + ox, 114 + oy, 3, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Mid layer: couches and a polka-dot pink dog bed (faster)
    const mid = scroll * 0.55;
    const span2 = 640;
    for (let i = -1; i < W / span2 + 2; i++) {
      const bx = i * span2 - mod(mid, span2);
      // couch
      ctx.fillStyle = '#cfc6bb';
      rr(bx + 30, GROUND - 92, 230, 60, 14); ctx.fill();
      ctx.fillStyle = '#ddd5ca';
      rr(bx + 20, GROUND - 52, 250, 40, 12); ctx.fill();
      rr(bx + 10, GROUND - 76, 34, 64, 12); ctx.fill();
      rr(bx + 246, GROUND - 76, 34, 64, 12); ctx.fill();
      ctx.fillStyle = '#7fc8c2'; // teal blanket like the photo
      ctx.beginPath();
      ctx.moveTo(bx + 120, GROUND - 52); ctx.quadraticCurveTo(bx + 160, GROUND - 60, bx + 200, GROUND - 52);
      ctx.lineTo(bx + 210, GROUND - 16); ctx.lineTo(bx + 112, GROUND - 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b39f8c';
      ctx.fillRect(bx + 30, GROUND - 12, 10, 12);
      ctx.fillRect(bx + 250, GROUND - 12, 10, 12);
      // round pink nap bed
      ctx.fillStyle = C.pink;
      ctx.beginPath(); ctx.ellipse(bx + 420, GROUND - 16, 62, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = CFG.theme.softDark || '#e8a9c0';
      ctx.beginPath(); ctx.ellipse(bx + 420, GROUND - 20, 40, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.dot;
      for (let d = 0; d < 7; d++) {
        ctx.beginPath(); ctx.arc(bx + 368 + d * 17, GROUND - 6 - (d % 2) * 7, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      // toilet-paper stack, a nod to the first photo
      ctx.fillStyle = '#ffffff';
      rr(bx + 540, GROUND - 46, 26, 22, 5); ctx.fill();
      rr(bx + 568, GROUND - 46, 26, 22, 5); ctx.fill();
      rr(bx + 554, GROUND - 24, 26, 22, 5); ctx.fill();
    }

    // Baseboard and wood floor (moves with the ground)
    ctx.fillStyle = C.baseboard;
    ctx.fillRect(0, GROUND - 10, W, 10);
    ctx.fillStyle = C.floor;
    ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.strokeStyle = C.floorDark;
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row++) {
      const y = GROUND + 4 + row * 22;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      const plank = 150;
      const off = mod(scroll + row * 55, plank);
      for (let x = -off; x < W; x += plank) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 22); ctx.stroke();
      }
    }
  }

  // ---------- The dog (painted by dog-sprite.js from config.look, drawn here) ----------
  const SPRITE = window.paintDog(CFG.look || {});
  const DOG_SCALE = 1.1 * SIZE;

  // Non-runner levels get a small API to the engine: drawing helpers, the dog sprite, input, scoring.
  const levelAPI = {
    ctx, rr, C, H, GROUND, STATE, DOG_SCALE, sfx, mod, text,
    get W() { return W; },
    get state() { return state; },
    get particles() { return particles; },
    get speedFactor() { return MODES[mode].start / MODES.expert.start; },
    name: DOG_NAME,
    sprite: SPRITE,
    art: PRIZE_ART,
    input,
    addPoints(points, label, x, y, sparkleColor) {
      treats++;
      bonus += points;
      sfx.treat();
      sparkle(x, y, sparkleColor || '#ffd34d');
      popups.push({ x, y, text: label ? `${label} +${points}` : `+${points}`, life: 0.9 });
    },
    gameOver,
  };
  function levelGame() {
    const L = LEVEL();
    if (!levelGames[L.id]) {
      if (L.type === 'catch' && window.makeCatchLevel) levelGames[L.id] = window.makeCatchLevel(levelAPI, L);
    }
    return levelGames[L.id];
  }
  if (!isRunner()) levelGame().reset();
  function drawDog() {
    const S = SPRITE;
    const x = dog.x;
    const y = dog.y;
    const airborne = !dog.onGround;
    const t = dog.runT;
    const settled = won && winT >= 0.9;
    const bounce = (state !== STATE.OVER || (won && !settled)) && !airborne ? Math.abs(Math.sin(t)) * 1.8 : 0;

    let img;
    if (won) img = settled ? S.sleep : (winT > 0.15 && HOME.restY > 10 ? S.jump : S.run[Math.floor(mod(t, Math.PI * 2) / (Math.PI * 2) * S.run.length) % S.run.length]);
    else if (state === STATE.OVER) img = S.sleep;
    else if (airborne) img = S.jump;
    else img = S.run[Math.floor(mod(t, Math.PI * 2) / (Math.PI * 2) * S.run.length) % S.run.length];

    ctx.save();
    // Anchor: sprite body centre, placed so her feet touch the floor.
    ctx.translate(x + dog.w / 2, y + dog.h - 20 * DOG_SCALE - bounce);
    if (won) {
      // no flop: curl up contentedly (lying down, so a little lower than standing)
      if (settled) ctx.translate(0, 9);
    } else if (state === STATE.OVER) {
      // Flop onto her back, legs up. Oof.
      ctx.translate(0, dog.flop * 8);
      ctx.rotate(-dog.flop * Math.PI * 0.85);
    } else if (airborne) {
      ctx.rotate(Math.max(-0.25, Math.min(0.25, dog.vy / 2600)));
    } else if (state === STATE.TITLE) {
      ctx.rotate(Math.sin(t * 0.25) * 0.03);
    }
    ctx.scale(DOG_SCALE, DOG_SCALE);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, S.X0, S.Y0, S.FW, S.FH);
    ctx.restore();

    // shadow (none once she's up on the bed)
    if (won && HOME.restY > 10) return;
    const shadowW = 28 * (1 - Math.min(0.5, (GROUND - dog.h - dog.y) / 300));
    ctx.fillStyle = 'rgba(60,30,10,0.25)';
    ctx.beginPath(); ctx.ellipse(x + dog.w / 2 + 2, GROUND + 2, shadowW, 4, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ---------- Obstacles and prizes (art lives in obstacles.js and prizes.js) ----------
  function drawObstacle(o) {
    const { x, w } = o;
    ctx.fillStyle = 'rgba(60,30,10,0.2)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, GROUND + 2, w / 2 + 2, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    OBSTACLES[o.kind].draw(o);
  }

  function drawPrize(b) {
    const size = PRIZES[b.kind] ? PRIZES[b.kind].size || 1 : 1;  // config can make a prize bigger
    if (size === 1) return PRIZE_ART[b.kind](b);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(size, size);
    PRIZE_ART[b.kind]({ ...b, x: 0, y: 0 });
    ctx.restore();
  }

  // ---------- HUD and screens ----------
  function drawMute() {
    const x = W - 30, y = 24;
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.text;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 4); ctx.lineTo(x - 4, y - 4); ctx.lineTo(x + 2, y - 9);
    ctx.lineTo(x + 2, y + 9); ctx.lineTo(x - 4, y + 4); ctx.lineTo(x - 8, y + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.text; ctx.lineWidth = 2;
    if (muted) {
      ctx.beginPath(); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x + 11, y + 5); ctx.moveTo(x + 11, y - 5); ctx.lineTo(x + 5, y + 5); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(x + 3, y, 6, -0.8, 0.8); ctx.stroke();
    }
  }

  function drawHUD() {
    text(`${score()}`, 18, 26, 26, C.text, 'left');
    text(`BEST ${best} · ${MODES[mode].label.toUpperCase()}${isRunner() && STAGES.length > 1 ? ` · LEVEL ${stageIdx + 1}` : ''}`, 18, 50, 13, '#7a5a6a', 'left', 700);
    // prize counter
    ctx.save(); ctx.translate(W - 92, 25); ctx.scale(0.7, 0.7);
    PRIZE_ART[isRunner() ? CFG.prizes[0].kind : levelGame().hudIcon]({ x: 0, y: 0, bob: 0 });
    ctx.restore();
    text(`${treats}`, W - 74, 26, 18, C.text, 'left');
    if (isRunner() && FINISH()) drawProgress();
  }

  // Progress toward home: a bar along the top, with the dog's position and a little house at the end.
  function drawProgress() {
    const x0 = Math.max(190, W * 0.3), x1 = W - 130, y = 24;
    if (x1 - x0 < 80) return;
    const f = Math.min(1, distance / FINISH());
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    rr(x0, y - 4, x1 - x0, 8, 4); ctx.fill();
    ctx.fillStyle = C.harness;
    rr(x0, y - 4, Math.max(8, (x1 - x0) * f), 8, 4); ctx.fill();
    // dog marker
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * f, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.harnessDark; ctx.lineWidth = 2; ctx.stroke();
    // house at the finish
    ctx.fillStyle = C.harnessDark;
    ctx.beginPath(); ctx.moveTo(x1 + 4, y - 1); ctx.lineTo(x1 + 12, y - 9); ctx.lineTo(x1 + 20, y - 1); ctx.closePath(); ctx.fill();
    ctx.fillRect(x1 + 6, y - 1, 12, 8);
    text(`${Math.max(0, Math.ceil((FINISH() - distance) / 10))} yd to go`, (x0 + x1) / 2, y + 16, 11, '#7a5a6a', 'center', 700);
  }

  // The power-up gauge: a round dial under the score with a red needle. It starts pointing
  // straight down and swings up (counterclockwise) to 10 degrees above horizontal.
  function drawPowerMeter() {
    const t = powerup.t;
    const fadeIn = Math.min(1, t / 0.2);
    const fadeOut = t > PU_PAUSE ? Math.max(0, 1 - (t - PU_PAUSE) / PU_LINGER) : 1;
    const swing = Math.min(1, Math.max(0, (t - 0.15) / (PU_PAUSE - 0.4)));
    const ease = 1 - Math.pow(1 - swing, 3);                       // fast start, gentle finish
    const overshoot = Math.sin(Math.min(1, swing) * Math.PI) * 0.06; // a little wobble on the way
    const from = Math.PI / 2, to = -10 * Math.PI / 180;            // canvas angles: +90 deg = down
    const ang = from + (to - from) * ease - overshoot;
    const cx = 56, cy = 104, r = 32;
    ctx.save();
    ctx.globalAlpha = fadeIn * fadeOut;
    // dial face
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.harnessDark; ctx.lineWidth = 3; ctx.stroke();
    // colored band from "down" (empty) round to past horizontal (full)
    const bands = [['#9fd36b', Math.PI / 2, Math.PI / 6], ['#f2d14b', Math.PI / 6, -Math.PI / 12], ['#e0604f', -Math.PI / 12, -Math.PI / 5]];
    for (const [col, a0, a1] of bands) {
      ctx.strokeStyle = col; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx, cy, r - 4, a0, a1, true); ctx.stroke();
    }
    // tick marks
    ctx.strokeStyle = '#3a2a35'; ctx.lineWidth = 1.5;
    for (let k = 0; k <= 6; k++) {
      const a = from + (to - from) * (k / 6);
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10)); ctx.lineTo(cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14)); ctx.stroke();
    }
    // red needle
    ctx.strokeStyle = '#d6202a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - Math.cos(ang) * 6, cy - Math.sin(ang) * 6); ctx.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6)); ctx.stroke();
    ctx.fillStyle = '#3a2a35';
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
    // label
    text('POWER UP!', cx, cy + r + 14, 12, C.harnessDark, 'center', 800);
    ctx.restore();
  }

  function panel(cx, cy, w, h) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    rr(cx - w / 2, cy - h / 2, w, h, 18); ctx.fill();
    ctx.strokeStyle = C.pink; ctx.lineWidth = 4; ctx.stroke();
  }

  function button(b, label, selected, size = 17) {
    ctx.fillStyle = selected ? C.harness : 'rgba(255,255,255,0.95)';
    rr(b.x, b.y, b.w, b.h, b.h / 2); ctx.fill();
    ctx.strokeStyle = selected ? C.harnessDark : C.pink;
    ctx.lineWidth = 3; ctx.stroke();
    ctx.font = `800 ${size}px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = selected ? '#ffffff' : C.text;
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }

  function drawTitle() {
    const L = LEVEL();
    if (hasLevels) {
      panel(W / 2, 128, Math.min(400, W - 30), 204);
      text(CFG.title, W / 2, 56, 40, C.harnessDark);
      for (const b of levelButtons()) button(b, LEVELS[b.i].name, b.i === levelIdx, 14);
      text(L.tagline || CFG.tagline, W / 2, 124, 14, C.text, 'center', 700);
    } else {
      panel(W / 2, 120, Math.min(380, W - 40), 176);
      text(CFG.title, W / 2, 66, 44, C.harnessDark);
      text(L.tagline || CFG.tagline || `Help ${DOG_NAME} dash home to the nap bed!`, W / 2, 102, 15, C.text, 'center', 700);
    }
    for (const b of speedButtons()) button(b, MODES[b.mode].label, b.mode === mode);
    const pulse = 0.6 + Math.sin(performance.now() / 300) * 0.4;
    ctx.globalAlpha = pulse;
    text('Tap a speed to start', W / 2, SPEED_Y + 62, 14, C.text, 'center', 700);
    ctx.globalAlpha = 1;
    text(L.hint || 'Hold to jump higher  •  Grab prizes for points', W / 2, H - 22, 13, C.text, 'center', 700);
  }

  function drawOver() {
    if (won && performance.now() < overAt) return;   // let the settle-in animation play first
    ctx.save();
    if (won) ctx.translate(0, -20);   // sit a bit higher so the dog in her spot stays visible
    drawOverPanel();
    ctx.restore();
  }

  function drawOverPanel() {
    panel(W / 2, 134, Math.min(360, W - 40), 196);
    const runner = isRunner();
    const headline = won ? WIN_TITLE : runner ? OVER_TITLE : levelGame().overTitle;
    const summary = won ? (STAGES.length > 1 ? `Level ${stageIdx + 1} complete! ${treats} prize${treats === 1 ? '' : 's'} so far` : `${DOG_NAME} made it home with ${treats} prize${treats === 1 ? '' : 's'}!`)
      : runner ? `${DOG_NAME} made it ${Math.floor(distance / 10)} yd and grabbed ${treats} prize${treats === 1 ? "" : "s"}` : levelGame().summary();
    text(headline, W / 2, 62, 30, C.harnessDark);
    text(summary, W / 2, 94, 14, C.text, 'center', 700);
    text(`Score ${score()}`, W / 2, 124, 26, C.text);
    text(newBest ? `★ New ${MODES[mode].label} best! ★` : `${MODES[mode].label} best ${best}`, W / 2, 151, 15, newBest ? '#e0950b' : '#7a5a6a');
    if (performance.now() - overAt > 500) {
      const pulse = 0.6 + Math.sin(performance.now() / 300) * 0.4;
      ctx.globalAlpha = pulse;
      const tapLine = won ? (moreStages() ? `Tap for Level ${stageIdx + 2}: ${stageAt(stageIdx + 1).name}${stageIdx + 1 >= STAGES.length && (stageIdx + 1) % STAGES.length === 0 ? ' (faster!)' : ''}` : (STAGES.length > 1 ? 'All levels done! Tap to play again' : 'Tap to play again'))
        : runner ? 'Tap to run again' : 'Tap to play again';
      text(lbBusy ? 'Checking the leaderboard…' : tapLine, W / 2, 178, 15, C.text);
      ctx.globalAlpha = 1;
      button(changeSpeedButton(), hasLevels ? 'Menu' : 'Change speed', false, 13);
    }
  }

  // little zzz over the sleepy pup (after a crash, or curled up at home)
  function drawZzz() {
    if (!isRunner() || state !== STATE.OVER || (won && winT < 0.9)) return;
    const z = (performance.now() / 600) % 1;
    ctx.globalAlpha = 1 - z;
    text('z', dog.x + 50 + z * 10, dog.y - 6 - z * 22, 14 + z * 6, '#6d5bd0');
    ctx.globalAlpha = 1;
  }

  function draw() {
    // Letterbox bars (only visible when the phone is held upright).
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2b2233';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (view.portrait && !IN_APP) {   // (a car screen can't be turned)
      const d = view.dpr;
      ctx.font = `700 ${16 * d}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f4c6d7';
      ctx.fillText('↻ Turn your phone sideways', view.cw * d / 2, (view.y / 2) * d);
      ctx.fillText('for a bigger view', view.cw * d / 2, (view.y / 2 + 22) * d);
    }
    applyWorldTransform();
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    if (isRunner()) {
      drawBackground();
      const hx = FINISH() ? homeX() : 0;
      const showHome = FINISH() && hx < W + HOME.w;
      if (showHome) HOME.back(hx, GROUND);
      for (const b of prizes) drawPrize(b);
      for (const o of obstacles) drawObstacle(o);
      drawDog();
      if (showHome) HOME.front(hx, GROUND);
      drawZzz();
    } else {
      levelGame().draw();
    }
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const p of popups) {
      ctx.globalAlpha = Math.min(1, p.life * 2);
      text(p.text, p.x, p.y, p.big ? 22 : 16, p.big ? C.harnessDark : '#e0950b');
    }
    ctx.globalAlpha = 1;

    if (state === STATE.PLAY) drawHUD();
    if (state === STATE.PLAY && powerup) drawPowerMeter();
    if (paused) {
      panel(W / 2, 134, 260, 100);
      text('Paused', W / 2, 118, 30, C.harnessDark);
      text('Tap to keep going', W / 2, 154, 16, C.text);
    }
    if (state === STATE.TITLE) drawTitle();
    if (state === STATE.OVER) drawOver();
    drawMute();
    if (LB && state !== STATE.PLAY) button(lbButton(), 'Top 10', false, 14);
    if (IN_APP && state !== STATE.PLAY) button(lbButton(), 'Dogs', false, 14);   // the app has no leaderboard
    ctx.restore();
  }

  // ---------- Main loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); // cap so a hiccup can't teleport the dog
    last = now;
    if (!window.__gamePaused && !paused) update(dt); // pause hook for testing
    draw();
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { last = performance.now(); });
  requestAnimationFrame(frame);

  // Handy for testing in the browser console.
  window.__game = { get state() { return state; }, get score() { return score(); }, get speed() { return speed; }, get distance() { return distance; }, dog, get obstacles() { return obstacles; }, get prizes() { return prizes; }, get audioState() { return audio ? audio.state : "none"; }, get muted() { return muted; }, get mode() { return mode; }, get level() { return LEVEL().id; }, setLevel, input, get levelDebug() { return isRunner() ? null : levelGame().debug; }, get won() { return won; }, get powerup() { return powerup; }, get stage() { return stageIdx + 1; }, skipTo(yd) { distance = yd * 10; nextMilestone = Math.ceil(yd / 250) * 250 || 250; obstacles = []; } };
})();

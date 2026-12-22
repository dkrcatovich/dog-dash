// Scene library: scrolling backgrounds for runner levels after the house.
// (The house itself is drawn in game.js as drawBackground.)
// Each scene is a function draw(scroll) that paints the whole background, wall to floor.
// Layers move at different speeds (parallax): far things slowly, the floor with the ground.
window.makeScenes = function (api) {
  'use strict';
  const { ctx, rr, mod, H, GROUND } = api;


  // ---------- Kitchen ----------
  const K = {
    wall: '#efe8dc',
    tile: '#f7f3ec',
    grout: '#ddd4c6',
    cabinet: '#fbfbf8',
    cabinetEdge: '#dcdcd6',
    handle: '#9aa1a8',
    granite: '#8f9395',   // flat gray countertop
    graniteDark: '#6c7072',
    graniteLight: '#b9bcbe',
    steel: '#c9ced3',
    steelDark: '#9aa1a8',
    steelLight: '#eef1f4',
    floor: '#4a2f1d',
    floorDark: '#36210f',
    floorLight: '#5c3b25',
  };
  const COUNTER_Y = GROUND - 92;     // top of the granite countertop
  const UPPER_TOP = 28, UPPER_BOT = 104;

  function steelGradient(x, w) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, K.steelDark);
    g.addColorStop(0.25, K.steelLight);
    g.addColorStop(0.6, K.steel);
    g.addColorStop(1, K.steelDark);
    return g;
  }

  function baseCabinets(x, w) {
    ctx.fillStyle = K.cabinet;
    ctx.fillRect(x, COUNTER_Y + 8, w, GROUND - COUNTER_Y - 16);
    ctx.fillStyle = '#2a211b';                                          // toe kick
    ctx.fillRect(x + 2, GROUND - 8, w - 4, 8);
    const doors = Math.max(1, Math.round(w / 56));
    const dw = w / doors;
    for (let i = 0; i < doors; i++) {
      const dx = x + i * dw;
      ctx.strokeStyle = K.cabinetEdge; ctx.lineWidth = 1.5;
      ctx.strokeRect(dx + 3, COUNTER_Y + 12, dw - 6, 18);                 // drawer
      ctx.strokeRect(dx + 3, COUNTER_Y + 34, dw - 6, GROUND - COUNTER_Y - 46); // door
      ctx.strokeRect(dx + 8, COUNTER_Y + 39, dw - 16, GROUND - COUNTER_Y - 56); // shaker panel
      ctx.fillStyle = K.handle;
      rr(dx + dw / 2 - 7, COUNTER_Y + 19, 14, 3, 1.5); ctx.fill();
      rr(dx + (i % 2 ? 7 : dw - 10), COUNTER_Y + 42, 3, 14, 1.5); ctx.fill();
    }
    counter(x - 3, w + 6);
  }

  function counter(x, w) {
    ctx.fillStyle = K.granite;
    rr(x, COUNTER_Y, w, 9, 2); ctx.fill();
    ctx.fillStyle = K.graniteDark;
    ctx.fillRect(x, COUNTER_Y + 7, w, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';                            // soft top highlight
    ctx.fillRect(x, COUNTER_Y, w, 2);
  }

  function upperCabinets(x, w) {
    const doors = Math.max(1, Math.round(w / 48));
    const dw = w / doors;
    ctx.fillStyle = K.cabinet;
    ctx.fillRect(x, UPPER_TOP, w, UPPER_BOT - UPPER_TOP);
    ctx.fillStyle = K.cabinetEdge;
    ctx.fillRect(x, UPPER_BOT - 2, w, 2);
    for (let i = 0; i < doors; i++) {
      const dx = x + i * dw;
      ctx.strokeStyle = K.cabinetEdge; ctx.lineWidth = 1.5;
      ctx.strokeRect(dx + 3, UPPER_TOP + 3, dw - 6, UPPER_BOT - UPPER_TOP - 8);
      ctx.strokeRect(dx + 8, UPPER_TOP + 8, dw - 16, UPPER_BOT - UPPER_TOP - 18);
      ctx.fillStyle = K.handle;
      rr(dx + (i % 2 ? 7 : dw - 10), UPPER_BOT - 24, 3, 12, 1.5); ctx.fill();
    }
  }

  function fridge(x) {
    const w = 84, top = UPPER_TOP - 4;
    ctx.fillStyle = steelGradient(x, w);
    rr(x, top, w, GROUND - top - 2, 4); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + w / 2 - 0.75, top + 4, 1.5, GROUND - top - 10);   // French doors split
    ctx.fillRect(x + 3, GROUND - 80, w - 6, 1.5);                        // freezer drawer line
    ctx.fillStyle = '#7d858d';                                           // long bar handles
    rr(x + w / 2 - 6, top + 30, 3, 80, 1.5); ctx.fill();
    rr(x + w / 2 + 3, top + 30, 3, 80, 1.5); ctx.fill();
    rr(x + 20, GROUND - 72, w - 40, 3, 1.5); ctx.fill();
    ctx.fillStyle = '#2d3238';                                           // water dispenser
    rr(x + 10, top + 50, 16, 26, 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 6, top + 6, 4, GROUND - top - 18);                 // shine
  }

  function stove(x) {
    const w = 70;
    // range hood above
    ctx.fillStyle = steelGradient(x + 8, w - 16);
    ctx.beginPath(); ctx.moveTo(x + 22, UPPER_TOP); ctx.lineTo(x + w - 22, UPPER_TOP); ctx.lineTo(x + w - 4, UPPER_BOT - 30); ctx.lineTo(x + 4, UPPER_BOT - 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = K.steelDark;
    ctx.fillRect(x + 4, UPPER_BOT - 30, w - 8, 4);
    // range body
    ctx.fillStyle = steelGradient(x, w);
    rr(x, COUNTER_Y - 2, w, GROUND - COUNTER_Y + 2, 3); ctx.fill();
    ctx.fillStyle = '#25282c';                                           // cooktop
    ctx.fillRect(x, COUNTER_Y - 2, w, 6);
    ctx.fillStyle = '#3a3e44';                                           // knob panel
    ctx.fillRect(x + 2, COUNTER_Y + 6, w - 4, 10);
    ctx.fillStyle = K.steelLight;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + 10 + i * 12.5, COUNTER_Y + 11, 2.8, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#2b2f35';                                           // oven window
    rr(x + 10, COUNTER_Y + 30, w - 20, 34, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,170,80,0.18)';
    rr(x + 12, COUNTER_Y + 32, w - 24, 30, 2); ctx.fill();
    ctx.fillStyle = '#7d858d';
    rr(x + 8, COUNTER_Y + 22, w - 16, 3, 1.5); ctx.fill();             // oven handle
    // a pot on the cooktop
    ctx.fillStyle = '#c94f3f';
    rr(x + 12, COUNTER_Y - 18, 24, 16, 3); ctx.fill();
    ctx.fillStyle = '#a63d30';
    rr(x + 10, COUNTER_Y - 20, 28, 4, 2); ctx.fill();
  }

  function dishwasher(x) {
    const w = 58;
    ctx.fillStyle = steelGradient(x, w);
    ctx.fillRect(x, COUNTER_Y + 8, w, GROUND - COUNTER_Y - 16);
    ctx.fillStyle = '#2a211b';
    ctx.fillRect(x + 2, GROUND - 8, w - 4, 8);
    ctx.fillStyle = '#7d858d';
    rr(x + 8, COUNTER_Y + 14, w - 16, 3, 1.5); ctx.fill();
    ctx.fillStyle = '#4fc3f7';                                           // tiny status light
    ctx.beginPath(); ctx.arc(x + w - 8, COUNTER_Y + 11, 1.3, 0, Math.PI * 2); ctx.fill();
    counter(x - 1, w + 2);
  }

  function windowOverSink(x, w) {
    ctx.fillStyle = '#ffffff';
    rr(x, UPPER_TOP + 6, w, UPPER_BOT - UPPER_TOP + 6, 4); ctx.fill();
    const sky = ctx.createLinearGradient(0, UPPER_TOP + 12, 0, UPPER_BOT + 6);
    sky.addColorStop(0, '#9fd3f2'); sky.addColorStop(1, '#d9f0ff');
    ctx.fillStyle = sky;
    ctx.fillRect(x + 6, UPPER_TOP + 12, w - 12, UPPER_BOT - UPPER_TOP - 6);
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 6, UPPER_TOP + 12, w - 12, UPPER_BOT - UPPER_TOP - 6); ctx.clip();
    ctx.fillStyle = '#8cc77a';
    ctx.beginPath(); ctx.ellipse(x + w * 0.6, UPPER_BOT + 10, w * 0.5, 22, 0, Math.PI, 0); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + w / 2 - 2, UPPER_TOP + 12, 4, UPPER_BOT - UPPER_TOP - 6);
  }

  function faucet(x) {
    ctx.strokeStyle = K.steelDark; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, COUNTER_Y); ctx.lineTo(x, COUNTER_Y - 18); ctx.quadraticCurveTo(x, COUNTER_Y - 24, x + 8, COUNTER_Y - 22); ctx.lineTo(x + 10, COUNTER_Y - 16); ctx.stroke();
  }

  function kitchen(scroll) {
    const W = api.W;
    // wall
    ctx.fillStyle = K.wall;
    ctx.fillRect(0, 0, W, GROUND);

    // Far layer (slow): pendant lights hanging from the ceiling
    const far = scroll * 0.2;
    for (let i = -1; i < W / 260 + 2; i++) {
      const bx = i * 260 - mod(far, 260) + 130;
      ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx, 14); ctx.stroke();
      ctx.fillStyle = '#2f3338';
      ctx.beginPath(); ctx.moveTo(bx - 9, 22); ctx.lineTo(bx - 4, 13); ctx.lineTo(bx + 4, 13); ctx.lineTo(bx + 9, 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255, 236, 170, 0.6)';
      ctx.beginPath(); ctx.ellipse(bx, 22, 7, 2, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Mid layer: one repeating run of kitchen, 720 wide
    const mid = scroll * 0.55;
    const span = 720;
    for (let i = -1; i < W / span + 2; i++) {
      const bx = i * span - mod(mid, span);
      // subway-tile backsplash between counter and upper cabinets
      ctx.fillStyle = K.tile;
      ctx.fillRect(bx, UPPER_BOT, span, COUNTER_Y - UPPER_BOT);
      ctx.strokeStyle = K.grout; ctx.lineWidth = 1;
      for (let r = 0, y = UPPER_BOT + 9; y < COUNTER_Y; r++, y += 9) {
        ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + span, y); ctx.stroke();
        for (let tx = bx + (r % 2 ? 9 : 0); tx < bx + span; tx += 18) {
          ctx.beginPath(); ctx.moveTo(tx, y - 9); ctx.lineTo(tx, y); ctx.stroke();
        }
      }
      // layout: cabinets+sink | stove | cabinets | fridge | dishwasher | cabinets
      upperCabinets(bx, 70);
      windowOverSink(bx + 74, 104);
      upperCabinets(bx + 182, 40);
      upperCabinets(bx + 292, 120);
      upperCabinets(bx + 498, 222);
      baseCabinets(bx, 220);
      faucet(bx + 126);
      ctx.fillStyle = '#7d858d';                                       // sink rim
      ctx.fillRect(bx + 100, COUNTER_Y, 52, 2);
      stove(bx + 222);
      baseCabinets(bx + 292, 120);
      // fruit bowl and a cutting board on the counter
      ctx.fillStyle = '#d7b98e';
      rr(bx + 300, COUNTER_Y - 4, 34, 4, 1.5); ctx.fill();
      ctx.fillStyle = '#e8eef3';
      ctx.beginPath(); ctx.ellipse(bx + 378, COUNTER_Y - 4, 16, 6, 0, 0, Math.PI); ctx.fill();
      for (const [fx, fc] of [[-7, '#e4472e'], [0, '#f2b33d'], [7, '#7cbf3f']]) {
        ctx.fillStyle = fc;
        ctx.beginPath(); ctx.arc(bx + 378 + fx, COUNTER_Y - 7, 5, 0, Math.PI * 2); ctx.fill();
      }
      fridge(bx + 412);
      dishwasher(bx + 498);
      baseCabinets(bx + 556, 164);
      // toaster
      ctx.fillStyle = steelGradient(bx + 600, 30);
      rr(bx + 600, COUNTER_Y - 18, 30, 18, 4); ctx.fill();
      ctx.fillStyle = '#2d3238';
      ctx.fillRect(bx + 606, COUNTER_Y - 18, 6, 2); ctx.fillRect(bx + 617, COUNTER_Y - 18, 6, 2);
    }

    // Dark brown wood floor (moves with the ground)
    ctx.fillStyle = K.floor;
    ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = K.floorLight;
    ctx.fillRect(0, GROUND, W, 2);
    ctx.strokeStyle = K.floorDark;
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row++) {
      const y = GROUND + 4 + row * 22;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      const plank = 130;
      const off = mod(scroll + row * 47, plank);
      for (let x = -off; x < W; x += plank) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 22); ctx.stroke();
      }
    }
  }

  // ---------- Suburban sidewalk ----------
  const SB_SUMMER = {
    skyTop: '#8fc9ef', skyBottom: '#d8efff',
    hillFar: '#a9d39a', hillNear: '#8cc77a',
    lawn: '#7dbb5f', lawnDark: '#6aa84f',
    concrete: '#cfccc6', concreteDark: '#b3afa8', concreteLight: '#e3e0da',
    curb: '#bdb9b2', street: '#5d6166', streetLine: '#f2d14b',
  };
  // Winter palette for the snowy sidewalk (same layout, different colors and extras).
  const SB_WINTER = {
    skyTop: '#aebfd0', skyBottom: '#e9eff5',
    hillFar: '#eef3f7', hillNear: '#e3eaf0',
    lawn: '#f4f7fa', lawnDark: '#dde6ee',
    concrete: '#c4c2be', concreteDark: '#a9a6a0', concreteLight: '#ffffff',
    curb: '#b3afa8', street: '#6b7076', streetLine: '#e9d48a',
  };
  const HOUSE_COLORS = [
    { wall: '#f3e3c3', roof: '#8a4b3c', trim: '#ffffff', door: '#3d6fb6' },
    { wall: '#c9dfe8', roof: '#4c5663', trim: '#ffffff', door: '#c9473d' },
    { wall: '#f6d7d0', roof: '#6b4b3a', trim: '#ffffff', door: '#3f8f5a' },
    { wall: '#e4e9d8', roof: '#5b6b4a', trim: '#ffffff', door: '#e0a83a' },
  ];

  // Snow-dusted evergreen for winter.
  function snowyPine(x, base, s) {
    ctx.fillStyle = '#6b4a2e';
    ctx.fillRect(x - 3 * s, base - 10 * s, 6 * s, 10 * s);
    for (let k = 0; k < 3; k++) {
      const top = base - 10 * s - (k + 1) * 20 * s, half = (24 - k * 6) * s;
      ctx.fillStyle = '#2f6b3a';
      ctx.beginPath(); ctx.moveTo(x, top - 10 * s); ctx.lineTo(x + half, top + 22 * s); ctx.lineTo(x - half, top + 22 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(x, top - 10 * s); ctx.lineTo(x + half * 0.5, top + 6 * s); ctx.quadraticCurveTo(x, top + 2 * s, x - half * 0.5, top + 6 * s); ctx.closePath(); ctx.fill();
      ctx.fillRect(x - half, top + 20 * s, half * 2, 2.5 * s);
    }
  }

  function tree(x, base, s) {
    ctx.fillStyle = '#7a5434';
    ctx.fillRect(x - 3 * s, base - 30 * s, 6 * s, 30 * s);
    ctx.fillStyle = '#5ea24a';
    for (const [dx, dy, r] of [[0, -48, 20], [-14, -36, 15], [14, -36, 15], [0, -30, 16]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, base + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.arc(x - 6 * s, base - 54 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
  }

  function house(x, base, c, winter) {
    const w = 150, h = 74;
    // body
    ctx.fillStyle = c.wall;
    ctx.fillRect(x, base - h, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = 1;                  // siding lines
    for (let y = base - h + 8; y < base; y += 8) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); }
    // roof
    ctx.fillStyle = c.roof;
    ctx.beginPath(); ctx.moveTo(x - 10, base - h); ctx.lineTo(x + w / 2, base - h - 46); ctx.lineTo(x + w + 10, base - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.roof;                                                    // chimney
    ctx.fillRect(x + w - 40, base - h - 40, 12, 24);
    if (winter) {
      // snow on the roof and chimney, and a string of holiday lights along the eaves
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(x - 10, base - h); ctx.lineTo(x + w / 2, base - h - 46); ctx.lineTo(x + w + 10, base - h);
      ctx.lineTo(x + w + 6, base - h + 4); ctx.quadraticCurveTo(x + w * 0.75, base - h - 14, x + w / 2, base - h - 38);
      ctx.quadraticCurveTo(x + w * 0.25, base - h - 14, x - 6, base - h + 4); ctx.closePath(); ctx.fill();
      rr(x + w - 42, base - h - 44, 16, 6, 3); ctx.fill();
      const cols = ['#e0604f', '#f2d14b', '#3fae6b', '#5b8fd6'];
      for (let k = 0; k <= 16; k++) {
        ctx.fillStyle = cols[k % 4];
        ctx.beginPath(); ctx.arc(x - 6 + k * (w + 12) / 16, base - h + 4 + (k % 2) * 2, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    // windows
    for (const wx of [x + 14, x + w - 46]) {
      ctx.fillStyle = c.trim; ctx.fillRect(wx - 3, base - h + 14, 38, 30);
      ctx.fillStyle = winter ? '#ffe08a' : '#a9d6f2'; ctx.fillRect(wx, base - h + 17, 32, 24);   // warm lit windows in winter
      ctx.fillStyle = c.trim; ctx.fillRect(wx + 14.5, base - h + 17, 3, 24); ctx.fillRect(wx, base - h + 27.5, 32, 3);
    }
    // door and step
    ctx.fillStyle = c.trim; ctx.fillRect(x + w / 2 - 14, base - 46, 28, 46);
    ctx.fillStyle = c.door; ctx.fillRect(x + w / 2 - 11, base - 43, 22, 43);
    ctx.fillStyle = '#f2d14b'; ctx.beginPath(); ctx.arc(x + w / 2 + 6, base - 22, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#bdb9b2'; ctx.fillRect(x + w / 2 - 18, base - 3, 36, 3);
    if (winter) {                                                              // wreath on the door
      ctx.strokeStyle = '#2f6b3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x + w / 2, base - 32, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#d6362b'; ctx.fillRect(x + w / 2 - 2, base - 27, 4, 3);
    }
  }

  function picketFence(x0, x1, base, winter) {
    ctx.fillStyle = '#ffffff';
    if (winter) { ctx.fillStyle = '#f4f7fa'; rr(x0 - 2, base - 21, x1 - x0 + 4, 5, 2.5); ctx.fill(); ctx.fillStyle = '#ffffff'; }  // snow on the rail
    ctx.fillRect(x0, base - 18, x1 - x0, 3);
    ctx.fillRect(x0, base - 8, x1 - x0, 3);
    for (let x = x0; x < x1; x += 10) {
      ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - 22); ctx.lineTo(x + 3, base - 26); ctx.lineTo(x + 6, base - 22); ctx.lineTo(x + 6, base); ctx.closePath(); ctx.fill();
    }
  }

  function suburb(scroll, winter = false) {
    const W = api.W;
    const SB = winter ? SB_WINTER : SB_SUMMER;
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, SB.skyTop); sky.addColorStop(1, SB.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GROUND);
    // sun and a few clouds (barely moving); winter is overcast
    if (!winter) {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(W - 70, 56, 20, 0, Math.PI * 2); ctx.fill();
    }
    const cl = scroll * 0.05;
    for (let i = -1; i < W / 300 + 2; i++) {
      const cx = i * 300 - mod(cl, 300) + 80, cy = 50 + (i % 2) * 22;
      ctx.fillStyle = winter ? 'rgba(236,240,245,0.95)' : 'rgba(255,255,255,0.9)';
      for (const [dx, dy, r] of [[0, 0, 14], [14, -6, 16], [30, 0, 13], [16, 5, 12]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill(); }
    }
    // far hills with distant rooftops
    const far = scroll * 0.15;
    for (let i = -1; i < W / 400 + 2; i++) {
      const bx = i * 400 - mod(far, 400);
      ctx.fillStyle = SB.hillFar;
      ctx.beginPath(); ctx.ellipse(bx + 200, GROUND - 70, 260, 60, 0, Math.PI, 0); ctx.fill();
      for (const [rx, rc] of [[90, '#9a6a5a'], [150, '#6a7380'], [270, '#8a6a4a']]) {
        ctx.fillStyle = rc;
        ctx.beginPath(); ctx.moveTo(bx + rx - 16, GROUND - 104); ctx.lineTo(bx + rx, GROUND - 118); ctx.lineTo(bx + rx + 16, GROUND - 104); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e8e2d6'; ctx.fillRect(bx + rx - 12, GROUND - 104, 24, 12);
        if (winter) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(bx + rx - 10, GROUND - 110); ctx.lineTo(bx + rx, GROUND - 118); ctx.lineTo(bx + rx + 10, GROUND - 110); ctx.closePath(); ctx.fill(); }
      }
    }
    // Mid layer: houses on their lawns, trees and picket fences
    const mid = scroll * 0.5;
    const span = 520;
    // lawn behind the sidewalk
    ctx.fillStyle = SB.lawn;
    ctx.fillRect(0, GROUND - 46, W, 46);
    for (let i = -1; i < W / span + 2; i++) {
      const bx = i * span - mod(mid, span);
      const n = Math.floor((scroll * 0.5 + bx) / span);                       // which lot this is
      const c = HOUSE_COLORS[((n % HOUSE_COLORS.length) + HOUSE_COLORS.length) % HOUSE_COLORS.length];
      house(bx + 60, GROUND - 40, c, winter);
      if (winter) { snowyPine(bx + 30, GROUND - 38, 1); snowyPine(bx + 260, GROUND - 38, 1.15); }
      else { tree(bx + 30, GROUND - 38, 1); tree(bx + 260, GROUND - 38, 1.15); }
      // front walk from the door to the sidewalk
      ctx.fillStyle = SB.concreteLight;
      ctx.beginPath(); ctx.moveTo(bx + 125, GROUND - 40); ctx.lineTo(bx + 145, GROUND - 40); ctx.lineTo(bx + 150, GROUND - 14); ctx.lineTo(bx + 120, GROUND - 14); ctx.closePath(); ctx.fill();
      picketFence(bx + 300, bx + 500, GROUND - 14, winter);
      // mailbox on a post
      ctx.fillStyle = '#7a5434'; ctx.fillRect(bx + 100, GROUND - 40, 4, 26);
      ctx.fillStyle = '#3a3e44'; rr(bx + 93, GROUND - 48, 18, 10, 4); ctx.fill();
      ctx.fillStyle = '#d6362b'; ctx.fillRect(bx + 109, GROUND - 52, 2, 8);
      if (winter) { ctx.fillStyle = '#ffffff'; rr(bx + 92, GROUND - 51, 20, 4, 2); ctx.fill(); }   // snow cap on the mailbox
    }
    // grass edge in front of the lawn
    ctx.fillStyle = SB.lawnDark;
    ctx.fillRect(0, GROUND - 14, W, 6);
    ctx.fillStyle = SB.concreteDark;
    ctx.fillRect(0, GROUND - 8, W, 8);

    // Sidewalk (moves with the ground): concrete slabs with expansion joints, then curb and street
    ctx.fillStyle = SB.concrete;
    ctx.fillRect(0, GROUND, W, 34);
    ctx.fillStyle = SB.concreteLight;
    ctx.fillRect(0, GROUND, W, 2);
    ctx.strokeStyle = SB.concreteDark; ctx.lineWidth = 2;
    const slab = 90, off = mod(scroll, slab);
    for (let x = -off; x < W; x += slab) { ctx.beginPath(); ctx.moveTo(x, GROUND); ctx.lineTo(x - 6, GROUND + 34); ctx.stroke(); }
    ctx.fillStyle = SB.curb;
    ctx.fillRect(0, GROUND + 34, W, 6);
    ctx.fillStyle = SB.street;
    ctx.fillRect(0, GROUND + 40, W, H - GROUND - 40);
    ctx.fillStyle = SB.streetLine;
    const dash = 70, doff = mod(scroll, dash);
    for (let x = -doff; x < W; x += dash) ctx.fillRect(x, H - 10, 36, 3);
    if (winter) {
      // snow banks: a crisp edge along the back of the sidewalk and a plowed ridge along the curb
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, GROUND - 10, W, 10);
      ctx.fillRect(0, GROUND, W, 3);
      const bo = mod(scroll, 46);
      for (let x = -bo - 23; x < W + 23; x += 46) { ctx.beginPath(); ctx.ellipse(x, GROUND + 36, 26, 7, 0, Math.PI, 0); ctx.fill(); }
      ctx.fillRect(0, GROUND + 36, W, 4);
      // falling snow (screen space, drifting down and left)
      const t = performance.now() / 1000;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 70; i++) {
        const sx = mod(i * 97.3 - t * (18 + (i % 5) * 4) - scroll * 0.2, W + 20) - 10;
        const sy = mod(i * 53.7 + t * (28 + (i % 7) * 5), H);
        ctx.beginPath(); ctx.arc(sx, sy, 1 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  const snowySidewalk = (scroll) => suburb(scroll, true);

  // ---------- Park ----------
  function bench(x, base) {
    ctx.fillStyle = '#8a5a34';
    for (const dy of [0, 7]) rr(x, base - 30 + dy, 54, 4, 1.5), ctx.fill();      // backrest slats
    rr(x - 2, base - 16, 58, 4, 1.5); ctx.fill();                                 // seat
    ctx.fillStyle = '#2f3338';
    ctx.fillRect(x + 4, base - 30, 3, 30); ctx.fillRect(x + 47, base - 30, 3, 30); // iron legs
    ctx.fillRect(x + 2, base - 13, 50, 2);
  }
  function lamp(x, base) {
    ctx.fillStyle = '#2f3338';
    ctx.fillRect(x - 1.5, base - 86, 3, 86);
    rr(x - 5, base - 4, 10, 4, 1.5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 7, base - 86); ctx.lineTo(x + 7, base - 86); ctx.lineTo(x + 4, base - 96); ctx.lineTo(x - 4, base - 96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(x - 4, base - 94, 8, 7);
  }
  function bigTree(x, base, s, col) {
    ctx.fillStyle = '#6b4a2e';
    ctx.beginPath(); ctx.moveTo(x - 6 * s, base); ctx.lineTo(x - 3 * s, base - 50 * s); ctx.lineTo(x + 3 * s, base - 50 * s); ctx.lineTo(x + 6 * s, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col;
    for (const [dx, dy, r] of [[0, -78, 28], [-22, -60, 22], [22, -60, 22], [-10, -48, 18], [12, -46, 18], [0, -96, 18]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, base + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath(); ctx.arc(x - 10 * s, base - 88 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
  }

  function park(scroll) {
    const W = api.W;
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, '#86c5ee'); sky.addColorStop(1, '#e2f3ff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GROUND);
    // clouds
    const cl = scroll * 0.05;
    for (let i = -1; i < W / 340 + 2; i++) {
      const cx = i * 340 - mod(cl, 340) + 120, cy = 44 + (i % 2) * 26;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      for (const [dx, dy, r] of [[0, 0, 13], [15, -7, 17], [32, 0, 14], [17, 5, 12]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill(); }
    }
    // far: rolling hills with a tree line
    const far = scroll * 0.15;
    for (let i = -1; i < W / 360 + 2; i++) {
      const bx = i * 360 - mod(far, 360);
      ctx.fillStyle = '#9fcf8a';
      ctx.beginPath(); ctx.ellipse(bx + 180, GROUND - 60, 240, 70, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#6fae5e';
      for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(bx + 40 + k * 55, GROUND - 112 + (k % 2) * 6, 16, 0, Math.PI * 2); ctx.fill(); }
    }
    // meadow
    ctx.fillStyle = '#86c46a';
    ctx.fillRect(0, GROUND - 70, W, 70);
    // mid: pond with ducks, big trees, benches, lamps
    const mid = scroll * 0.5;
    const span = 600;
    for (let i = -1; i < W / span + 2; i++) {
      const bx = i * span - mod(mid, span);
      // pond
      ctx.fillStyle = '#5aa6d6';
      ctx.beginPath(); ctx.ellipse(bx + 380, GROUND - 40, 90, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(bx + 330, GROUND - 44, 30, 1.5); ctx.fillRect(bx + 395, GROUND - 38, 24, 1.5);
      for (const dx of [350, 410]) {                                                   // two ducks
        ctx.fillStyle = '#f2d14b';
        ctx.beginPath(); ctx.ellipse(bx + dx, GROUND - 44, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(bx + dx - 4, GROUND - 48, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e08a2c'; ctx.fillRect(bx + dx - 8, GROUND - 48.5, 2.5, 1.2);
      }
      bigTree(bx + 60, GROUND - 34, 1.05, '#4f9a3f');
      bigTree(bx + 230, GROUND - 38, 0.85, '#5ea24a');
      bigTree(bx + 520, GROUND - 32, 1.15, '#4a8f3a');
      bench(bx + 130, GROUND - 22);
      lamp(bx + 300, GROUND - 22);
      // flower bed
      for (let k = 0; k < 9; k++) {
        ctx.fillStyle = ['#e0604f', '#f2d14b', '#ffffff', '#9b6bc9'][k % 4];
        ctx.beginPath(); ctx.arc(bx + 440 + k * 8, GROUND - 22 - (k % 2) * 3, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    // grass verge along the path
    ctx.fillStyle = '#6aa84f';
    ctx.fillRect(0, GROUND - 12, W, 12);
    ctx.strokeStyle = '#5a9442'; ctx.lineWidth = 1.2;
    const goff = mod(scroll, 12);
    for (let x = -goff; x < W; x += 12) { ctx.beginPath(); ctx.moveTo(x, GROUND - 2); ctx.lineTo(x + 2, GROUND - 9); ctx.moveTo(x + 5, GROUND - 2); ctx.lineTo(x + 4, GROUND - 7); ctx.stroke(); }
    // paved park path (moves with the ground), then grass in front
    ctx.fillStyle = '#c9b48f';
    ctx.fillRect(0, GROUND, W, 30);
    ctx.fillStyle = '#d9c7a6';
    ctx.fillRect(0, GROUND, W, 2);
    ctx.fillStyle = 'rgba(120, 95, 60, 0.35)';                                         // gravel
    const poff = mod(scroll, 40);
    for (let x = -poff; x < W; x += 40) {
      for (const [dx, dy] of [[4, 8], [17, 20], [27, 11], [33, 25], [10, 26]]) ctx.fillRect(x + dx, GROUND + dy, 2, 2);
    }
    ctx.fillStyle = '#6aa84f';
    ctx.fillRect(0, GROUND + 30, W, H - GROUND - 30);
    ctx.fillStyle = '#5a9442';
    ctx.fillRect(0, GROUND + 30, W, 3);
  }

  // ---------- Backyard ----------
  function chainLink(x0, x1, top, base) {
    ctx.strokeStyle = '#9aa1a8'; ctx.lineWidth = 0.8;                                   // diamond mesh
    ctx.beginPath();
    for (let x = x0 - (base - top); x < x1; x += 7) { ctx.moveTo(x, base); ctx.lineTo(x + (base - top), top); ctx.moveTo(x, top); ctx.lineTo(x + (base - top), base); }
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top, x1 - x0, base - top); ctx.clip();
    ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#8a9198';
    ctx.fillRect(x0, top - 2, x1 - x0, 3);                                              // top rail
    for (let x = x0; x <= x1; x += 80) { ctx.fillRect(x - 2, top - 4, 4, base - top + 4); } // posts
  }
  function arborvitae(x, base, s) {
    ctx.fillStyle = '#2f6b3a';
    ctx.beginPath(); ctx.moveTo(x, base - 92 * s); ctx.bezierCurveTo(x + 18 * s, base - 70 * s, x + 18 * s, base - 10 * s, x + 10 * s, base);
    ctx.lineTo(x - 10 * s, base); ctx.bezierCurveTo(x - 18 * s, base - 10 * s, x - 18 * s, base - 70 * s, x, base - 92 * s); ctx.fill();
    ctx.strokeStyle = '#3f8a4c'; ctx.lineWidth = 1.2;
    for (let k = 0; k < 7; k++) { const yy = base - 12 * s - k * 11 * s; ctx.beginPath(); ctx.moveTo(x - 8 * s, yy); ctx.quadraticCurveTo(x, yy - 6 * s, x + 8 * s, yy); ctx.stroke(); }
  }
  function garage(x, base) {
    const w = 170, h = 88;
    ctx.fillStyle = '#1f2f55';                                                          // navy siding
    ctx.fillRect(x, base - h, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1;
    for (let y = base - h + 7; y < base; y += 7) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); }
    ctx.fillStyle = '#3a3e44';                                                          // roof
    ctx.beginPath(); ctx.moveTo(x - 10, base - h); ctx.lineTo(x + w / 2, base - h - 40); ctx.lineTo(x + w + 10, base - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';                                                          // white trim
    ctx.fillRect(x - 10, base - h - 2, w + 20, 4);
    ctx.fillRect(x, base - h, 4, h); ctx.fillRect(x + w - 4, base - h, 4, h);
    ctx.fillRect(x + 22, base - 64, w - 44, 4); ctx.fillRect(x + 22, base - 64, 4, 64); ctx.fillRect(x + w - 26, base - 64, 4, 64);
    ctx.fillStyle = '#f4f4f1';                                                          // white garage door
    ctx.fillRect(x + 26, base - 60, w - 52, 60);
    ctx.strokeStyle = '#d6d6d0'; ctx.lineWidth = 1.2;
    for (let r = 1; r < 4; r++) { ctx.beginPath(); ctx.moveTo(x + 26, base - 60 + r * 15); ctx.lineTo(x + w - 26, base - 60 + r * 15); ctx.stroke(); }
    for (let c = 1; c < 4; c++) { ctx.beginPath(); ctx.moveTo(x + 26 + c * (w - 52) / 4, base - 60); ctx.lineTo(x + 26 + c * (w - 52) / 4, base); ctx.stroke(); }
    ctx.fillStyle = '#a9d6f2';                                                          // windows in the top panel
    for (let c = 0; c < 4; c++) ctx.fillRect(x + 31 + c * (w - 52) / 4, base - 56, (w - 52) / 4 - 10, 8);
    ctx.fillStyle = '#ffffff';                                                          // gable vent
    ctx.beginPath(); ctx.arc(x + w / 2, base - h - 16, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1f2f55';
    for (let k = -1; k <= 1; k++) ctx.fillRect(x + w / 2 - 5, base - h - 17 + k * 4, 10, 1.6);
  }
  function pampas(x, base) {
    ctx.strokeStyle = '#8ea86a'; ctx.lineWidth = 1.3;                                   // grassy clump
    for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + k * 3, base - 20, x + k * 5, base - 30 - Math.abs(k)); ctx.stroke(); }
    for (const [dx, hgt, a] of [[-10, 70, -0.25], [0, 82, 0], [10, 72, 0.25], [-4, 60, -0.12], [6, 64, 0.14]]) {
      const tx = x + dx + Math.sin(a) * hgt, ty = base - hgt;
      ctx.strokeStyle = '#a7a07a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x + dx * 0.3, base - 20); ctx.lineTo(tx, ty + 14); ctx.stroke();
      ctx.fillStyle = '#efe4c8';                                                        // feathery plume
      ctx.save(); ctx.translate(tx, ty + 6); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function backyard(scroll) {
    const W = api.W;
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, '#8cc8ee'); sky.addColorStop(1, '#e0f2ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, GROUND);
    const cl = scroll * 0.05;
    for (let i = -1; i < W / 320 + 2; i++) {
      const cx = i * 320 - mod(cl, 320) + 60, cy = 40 + (i % 2) * 24;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      for (const [dx, dy, r] of [[0, 0, 13], [15, -7, 16], [31, 0, 13], [16, 5, 11]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill(); }
    }
    // far: neighbors' tree tops
    const far = scroll * 0.15;
    for (let i = -1; i < W / 300 + 2; i++) {
      const bx = i * 300 - mod(far, 300);
      ctx.fillStyle = '#7fb46a';
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(bx + 30 + k * 60, GROUND - 96 + (k % 2) * 8, 26, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.fillStyle = '#7dbb5f'; ctx.fillRect(0, GROUND - 90, W, 90);                   // lawn behind
    // mid: chain link fence, arborvitae, navy garage, pampas grass
    const mid = scroll * 0.5;
    const span = 640;
    for (let i = -1; i < W / span + 2; i++) {
      const bx = i * span - mod(mid, span);
      chainLink(bx, bx + span, GROUND - 74, GROUND - 22);
      for (const [ax, s] of [[30, 1], [70, 0.92], [110, 1.05], [150, 0.95]]) arborvitae(bx + ax, GROUND - 22, s);
      garage(bx + 210, GROUND - 22);
      for (const px of [420, 470, 520]) pampas(bx + px, GROUND - 22);
      arborvitae(bx + 590, GROUND - 22, 1);
    }
    // the lawn the dog runs on, with mowing stripes
    ctx.fillStyle = '#6fb257'; ctx.fillRect(0, GROUND - 22, W, 22);
    ctx.fillStyle = '#7dbb5f'; ctx.fillRect(0, GROUND, W, H - GROUND);
    const stripe = 60, so = mod(scroll, stripe * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let x = -so; x < W; x += stripe * 2) ctx.fillRect(x, GROUND, stripe, H - GROUND);
    ctx.fillStyle = '#5f9e48'; ctx.fillRect(0, GROUND, W, 2);
  }

  // ---------- Lake beach ----------
  function pontoon(x, y) {
    ctx.fillStyle = '#c9ced3';                                                          // aluminum pontoons
    rr(x, y + 16, 110, 7, 3.5); ctx.fill();
    ctx.fillStyle = '#ffffff';                                                          // deck fence
    rr(x + 4, y, 102, 17, 2); ctx.fill();
    ctx.fillStyle = '#1f3a68'; ctx.fillRect(x + 4, y + 9, 102, 3);                     // navy stripe
    ctx.strokeStyle = '#9aa1a8'; ctx.lineWidth = 1.3;                                   // bimini top
    ctx.beginPath(); ctx.moveTo(x + 30, y); ctx.lineTo(x + 34, y - 18); ctx.moveTo(x + 78, y); ctx.lineTo(x + 74, y - 18); ctx.stroke();
    ctx.fillStyle = '#1f3a68';
    ctx.beginPath(); ctx.moveTo(x + 26, y - 17); ctx.quadraticCurveTo(x + 54, y - 25, x + 82, y - 17); ctx.lineTo(x + 82, y - 14); ctx.lineTo(x + 26, y - 14); ctx.closePath(); ctx.fill();
    for (const [px, c] of [[44, '#e0604f'], [62, '#f2c94c']]) {                        // passengers
      ctx.fillStyle = '#d9a37c'; ctx.beginPath(); ctx.arc(x + px, y - 4, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c; ctx.fillRect(x + px - 4, y, 8, 4);
    }
    ctx.fillStyle = '#2b2b30'; ctx.fillRect(x + 104, y + 8, 6, 12);                     // outboard motor
    ctx.fillStyle = 'rgba(255,255,255,0.7)';                                            // wake
    ctx.beginPath(); ctx.ellipse(x + 122, y + 22, 14, 2, 0, 0, Math.PI * 2); ctx.fill();
  }
  function paddleBoarder(x, y, t) {
    ctx.fillStyle = '#f2c94c'; rr(x - 16, y, 32, 4, 2); ctx.fill();                     // board
    ctx.strokeStyle = '#2f4a78'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x, y - 14); ctx.moveTo(x + 3, y); ctx.lineTo(x, y - 14); ctx.stroke();
    ctx.strokeStyle = '#3fae6b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y - 26); ctx.stroke();
    ctx.fillStyle = '#d9a37c'; ctx.beginPath(); ctx.arc(x, y - 31, 4, 0, Math.PI * 2); ctx.fill();
    const p = Math.sin(t) * 6;                                                          // paddle
    ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 6 + p, y - 30); ctx.lineTo(x + 6 + p, y + 4); ctx.stroke();
    ctx.fillStyle = '#2b2b30'; rr(x + 4 + p, y, 4, 7, 1.5); ctx.fill();
  }
  function jetSki(x, y, t) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';                                            // spray behind
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 24 + i * 6, y + 2 - Math.abs(Math.sin(t + i)) * 6, 3 + i, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x - 4, y + 2); ctx.lineTo(x + 24, y + 2); ctx.lineTo(x + 26, y - 6); ctx.lineTo(x + 6, y - 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0604f'; ctx.fillRect(x + 2, y - 4, 22, 3);
    ctx.fillStyle = '#2b2b30'; rr(x + 12, y - 10, 8, 4, 2); ctx.fill();                // seat
    ctx.strokeStyle = '#1f3a68'; ctx.lineWidth = 4; ctx.lineCap = 'round';            // rider
    ctx.beginPath(); ctx.moveTo(x + 16, y - 10); ctx.lineTo(x + 12, y - 22); ctx.stroke();
    ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 3;                                     // life vest arm
    ctx.beginPath(); ctx.moveTo(x + 12, y - 20); ctx.lineTo(x + 6, y - 12); ctx.stroke();
    ctx.fillStyle = '#c98d6a'; ctx.beginPath(); ctx.arc(x + 11, y - 26, 3.5, 0, Math.PI * 2); ctx.fill();
  }

  function beach(scroll) {
    const W = api.W;
    const now = performance.now() / 1000;
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND - 70);
    sky.addColorStop(0, '#7cc0ee'); sky.addColorStop(1, '#dff1ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, GROUND);
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(W * 0.62, 150, 22, 0, Math.PI * 2); ctx.fill();
    // far shore: wooded hills across the lake
    const far = scroll * 0.08;
    for (let i = -1; i < W / 260 + 2; i++) {
      const bx = i * 260 - mod(far, 260);
      ctx.fillStyle = '#5e8f58';
      for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(bx + k * 46, GROUND - 120 + (k % 2) * 4, 22, Math.PI, 0); ctx.fill(); }
    }
    // the lake
    const LAKE_TOP = GROUND - 122, SHORE = GROUND - 30;
    const lake = ctx.createLinearGradient(0, LAKE_TOP, 0, SHORE);
    lake.addColorStop(0, '#3f86b8'); lake.addColorStop(1, '#6fb3dc');
    ctx.fillStyle = lake; ctx.fillRect(0, LAKE_TOP, W, SHORE - LAKE_TOP);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';                                            // glints
    const go = mod(scroll * 0.3, 90);
    for (let x = -go; x < W; x += 90) for (const [dx, dy] of [[10, 18], [50, 42], [30, 70], [70, 90]]) ctx.fillRect(x + dx, LAKE_TOP + dy, 14, 1.5);
    // boats move on their own as well as with the scrolling
    const lane = (speed, span, off) => mod(off - scroll * 0.3 + now * speed, span) - 160;
    const span = W + 320;
    pontoon(lane(-8, W + 160, 120), LAKE_TOP + 30);   // the pontoon cruises slowly, so it's on screen most of the time
    paddleBoarder(lane(6, span, 420), LAKE_TOP + 74, now * 2);
    paddleBoarder(lane(5, span, 520), LAKE_TOP + 86, now * 2 + 1);
    jetSki(lane(-70, span, 300), LAKE_TOP + 52, now * 6);
    jetSki(lane(-55, span, 700), LAKE_TOP + 64, now * 6 + 2);
    // gentle waves lapping at the shore
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    const wo = mod(scroll * 0.6 + now * 10, 40);
    for (let x = -wo; x < W; x += 40) { ctx.beginPath(); ctx.ellipse(x + 20, SHORE - 2, 16, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
    // wet sand, then dry sand (the dog runs on it)
    ctx.fillStyle = '#d8c08e'; ctx.fillRect(0, SHORE, W, GROUND - SHORE);
    ctx.fillStyle = '#ead7a8'; ctx.fillRect(0, GROUND - 6, W, H - GROUND + 6);
    ctx.fillStyle = 'rgba(150, 120, 70, 0.3)';                                           // footprints and pebbles
    const so = mod(scroll, 60);
    for (let x = -so; x < W; x += 60) for (const [dx, dy] of [[6, 12], [22, 28], [38, 8], [48, 40], [14, 50]]) {
      ctx.beginPath(); ctx.ellipse(x + dx, GROUND + dy, 2.5, 1.2, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  return { kitchen, suburb, park, backyard, beach, snowySidewalk };
};

// "Home" library: the favorite spot each dog runs to at the end of a level.
// A dog's config.js picks one with `home: 'napBed'` (etc.).
//
// Each home is drawn standing on the floor, centred on x:
//   back(x, ground)  - drawn before the dog
//   front(x, ground) - drawn after the dog (so the dog can be "inside")
//   restY            - how far above the floor the dog lies when settled (0 = on the floor)
//   restDX           - where the dog settles, relative to the home's centre
//   w                - width, used for spacing
window.makeHomes = function (ctx, rr, theme) {
  'use strict';
  theme = theme || {};   // available to homes that want the dog's colours

  // Hazel's nap bed (as in Hazel's Nap Drop): a gray storage tote with a big pink pillow on top.
  const napBed = {
    w: 120,
    restY: 46,
    restDX: 0,
    back(x, ground) {
      const tw = 100, th = 34, tx = x - tw / 2, ty = ground - th;
      ctx.fillStyle = 'rgba(60,30,10,0.22)';
      ctx.beginPath(); ctx.ellipse(x, ground + 2, tw / 2 + 8, 4, 0, 0, Math.PI * 2); ctx.fill();
      // tote: tapered gray box with ribs, a lid lip and a handle slot
      ctx.fillStyle = '#8b939c';
      ctx.beginPath(); ctx.moveTo(tx + 2, ty + 4); ctx.lineTo(tx + tw - 2, ty + 4); ctx.lineTo(tx + tw - 6, ground); ctx.lineTo(tx + 6, ground); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#78808a'; ctx.lineWidth = 1.5;
      for (let i = 1; i < 6; i++) { const xx = tx + (tw / 6) * i; ctx.beginPath(); ctx.moveTo(xx, ty + 10); ctx.lineTo(xx, ground - 3); ctx.stroke(); }
      ctx.fillStyle = '#a9b0b8'; rr(tx - 4, ty - 2, tw + 8, 8, 3); ctx.fill();
      ctx.fillStyle = '#5f666e'; rr(x - 11, ty + 11, 22, 5, 2.5); ctx.fill();
      // big pink pillow, puffy at the corners, with three tufted buttons
      const pw = 118, ph = 20, px = x - pw / 2, py = ty - 2 - ph;
      const g = ctx.createLinearGradient(0, py - 6, 0, py + ph);
      g.addColorStop(0, '#ffc2dc'); g.addColorStop(1, '#f28bb8');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(px + 5, py + ph / 2);
      ctx.bezierCurveTo(px - 5, py - 3, px + pw * 0.3, py - 8, x, py - 5);
      ctx.bezierCurveTo(px + pw * 0.7, py - 8, px + pw + 5, py - 3, px + pw - 5, py + ph / 2);
      ctx.bezierCurveTo(px + pw + 3, py + ph + 5, px + pw * 0.6, py + ph + 3, x, py + ph + 2);
      ctx.bezierCurveTo(px + pw * 0.4, py + ph + 3, px - 3, py + ph + 5, px + 5, py + ph / 2);
      ctx.fill();
      ctx.strokeStyle = '#e06aa0'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(px + pw * 0.32, py + 1, pw * 0.17, 3, -0.05, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e46da5';
      for (const f of [0.25, 0.5, 0.75]) { ctx.beginPath(); ctx.arc(px + pw * f, py + ph * 0.55, 2.4, 0, Math.PI * 2); ctx.fill(); }
    },
    front() {},
  };

  // Buddy's crate: a green plastic travel crate, side view, with the metal wire gate swung open
  // on the front (the end facing the dog as he runs up).
  const crate = {
    w: 130,
    restY: 3,
    restDX: 6,
    back(x, ground) {
      const cw = 118, ch = 74, cx = x - cw / 2, cy = ground - ch;
      ctx.fillStyle = 'rgba(30,40,20,0.25)';
      ctx.beginPath(); ctx.ellipse(x, ground + 2, cw / 2 + 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      // dim inside of the crate (seen through the side windows and the open door)
      ctx.fillStyle = '#2e3b2a';
      rr(cx + 3, cy + 6, cw - 6, ch - 8, 8); ctx.fill();
      // a soft blanket on the crate floor
      ctx.fillStyle = '#c9d6e8';
      rr(cx + 8, ground - 9, cw - 16, 6, 3); ctx.fill();
    },
    front(x, ground) {
      const cw = 118, ch = 74, cx = x - cw / 2, cy = ground - ch;
      const green = '#2b6136', greenDark = '#1d4325', greenLight = '#3d7d49';
      // Side wall: solid green with a big barred window in the middle, so the dog shows through.
      // It's drawn as four bands around the window.
      ctx.fillStyle = green;
      rr(cx, cy, cw, 20, 10); ctx.fill();                          // top shell
      ctx.fillRect(cx, cy + 10, 16, ch - 10);                       // door-end post
      ctx.fillRect(cx + cw - 14, cy + 10, 14, ch - 10);             // back-end wall
      rr(cx, ground - 18, cw, 18, 6); ctx.fill();                   // bottom shell
      // seam between top and bottom halves, with bolts
      ctx.fillStyle = greenDark;
      ctx.fillRect(cx, cy + ch * 0.5 - 1.5, 16, 3);
      ctx.fillRect(cx + cw - 14, cy + ch * 0.5 - 1.5, 14, 3);
      ctx.fillStyle = '#c7ccd1';
      for (const bx of [cx + 8, cx + cw - 7]) { ctx.beginPath(); ctx.arc(bx, cy + ch * 0.5, 2, 0, Math.PI * 2); ctx.fill(); }
      // highlight on the top shell and a carry handle
      ctx.fillStyle = greenLight;
      rr(cx + 10, cy + 3, cw - 20, 4, 2); ctx.fill();
      ctx.strokeStyle = greenDark; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 20, cy + 1); ctx.quadraticCurveTo(x, cy - 12, x + 20, cy + 1); ctx.stroke();
      // vent bars across the side window
      ctx.strokeStyle = greenDark; ctx.lineWidth = 3;
      for (let i = 1; i < 6; i++) {
        const vx = cx + 16 + ((cw - 30) / 6) * i;
        ctx.beginPath(); ctx.moveTo(vx, cy + 18); ctx.lineTo(vx, ground - 16); ctx.stroke();
      }
      // The open metal gate: hinged on the front edge, swung out toward the viewer and to the left.
      const hx = cx + 2, top = cy + 12, bot = ground - 6, gw = 46;
      ctx.strokeStyle = '#9aa3ab'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      const gx = (t) => hx - gw * t;              // gate x at fraction t across
      const gy = (y, t) => y + 7 * t;             // perspective: the far edge drops a little
      // frame
      ctx.beginPath();
      ctx.moveTo(hx, top); ctx.lineTo(gx(1), gy(top, 1)); ctx.lineTo(gx(1), gy(bot, 1)); ctx.lineTo(hx, bot); ctx.closePath();
      ctx.stroke();
      // wire bars
      ctx.lineWidth = 1.4;
      for (let i = 1; i < 6; i++) {
        const t = i / 6;
        ctx.beginPath(); ctx.moveTo(gx(t), gy(top, t)); ctx.lineTo(gx(t), gy(bot, t)); ctx.stroke();
      }
      for (const f of [0.33, 0.66]) {
        const y0 = top + (bot - top) * f;
        ctx.beginPath(); ctx.moveTo(hx, y0); ctx.lineTo(gx(1), gy(y0, 1)); ctx.stroke();
      }
      // latch on the gate's free edge, hinges on the crate
      ctx.fillStyle = '#c7ccd1';
      rr(gx(1) - 3, gy((top + bot) / 2, 1) - 4, 5, 8, 2); ctx.fill();
      ctx.fillStyle = '#6f777f';
      for (const hy of [top + 6, bot - 6]) { rr(hx - 2, hy - 3, 5, 6, 1.5); ctx.fill(); }
    },
  };

  // A big, puffy round dog bed in the same greige as the couch-cushion obstacle
  // (roomy enough for a large dog). Bolsters are drawn as overlapping puffs so it looks plush.
  const BED = { light: '#e2d8ca', base: '#d0c4b2', dark: '#b2a590', seam: '#998c78' };
  function puffRow(x, y, half, ry, n, col) {
    ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const px = x - half + (2 * half) * (i / (n - 1));
      ctx.beginPath(); ctx.ellipse(px, y + Math.abs(px - x) / half * 3, half / (n - 1) + 5, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  const roundBed = {
    w: 160,
    restY: 12,
    restDX: 0,
    back(x, ground) {
      ctx.fillStyle = 'rgba(60,30,10,0.22)';
      ctx.beginPath(); ctx.ellipse(x, ground + 2, 80, 5, 0, 0, Math.PI * 2); ctx.fill();
      // back bolster: a row of plump puffs, highlighted on top
      puffRow(x, ground - 26, 64, 13, 7, BED.base);
      puffRow(x, ground - 30, 60, 7, 7, BED.light);
      // soft sunken cushion the dog lies on
      const cg = ctx.createLinearGradient(0, ground - 26, 0, ground - 6);
      cg.addColorStop(0, BED.dark); cg.addColorStop(1, BED.base);
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(x, ground - 15, 68, 12, 0, 0, Math.PI * 2); ctx.fill();
    },
    front(x, ground) {
      // front bolster in front of the dog: big puffs with a stitched seam and a soft shine
      puffRow(x, ground - 9, 70, 11, 8, BED.base);
      ctx.fillStyle = BED.light;
      ctx.beginPath(); ctx.ellipse(x, ground - 14, 64, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = BED.seam; ctx.lineWidth = 1.1; ctx.setLineDash([3, 2]);
      ctx.beginPath(); ctx.ellipse(x, ground - 7, 68, 6, 0, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.ellipse(x - 28, ground - 15, 20, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    },
  };

  return { napBed, crate, roundBed };
};

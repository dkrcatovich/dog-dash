// Obstacle library: every obstacle any dog's game can use.
// Each entry has a size (in world units) and a draw function.
// A dog's config.js picks which of these appear, and from how many yards in.
window.makeObstacles = function (ctx, rr) {
  'use strict';
  return {
    shoe: {
      w: 40, h: 22,
      draw(o) {
        const { x, y, w, h } = o;
        // a sneaker someone kicked off, toe pointing at the dog
        ctx.fillStyle = '#f4f1ea';
        rr(x, y + h - 6, w, 6, 3); ctx.fill();               // sole
        ctx.fillStyle = '#d9d4c8';
        ctx.fillRect(x + 2, y + h - 3, w - 4, 1.2);           // sole tread line
        ctx.fillStyle = '#3f6fb5';
        ctx.beginPath();                                       // upper
        ctx.moveTo(x + 1, y + h - 6);
        ctx.quadraticCurveTo(x + 2, y + 9, x + 14, y + 7);
        ctx.lineTo(x + 24, y + 2);
        ctx.quadraticCurveTo(x + 33, y - 1, x + w - 2, y + 2);
        ctx.lineTo(x + w, y + h - 6);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2d5290';
        rr(x + w - 9, y + 1, 8, h - 8, 3); ctx.fill();        // heel counter
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(x + 4, y + h - 7); ctx.quadraticCurveTo(x + 4, y + 11, x + 12, y + 10); ctx.lineTo(x + 12, y + h - 7); ctx.closePath(); ctx.fill(); // toe cap
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {                          // laces
          ctx.beginPath(); ctx.moveTo(x + 15 + i * 4, y + 6 - i * 1.3); ctx.lineTo(x + 19 + i * 4, y + 9 - i * 1.3); ctx.stroke();
        }
        ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 1.6;      // swoosh-free stripe
        ctx.beginPath(); ctx.moveTo(x + 16, y + h - 9); ctx.quadraticCurveTo(x + 26, y + h - 8, x + 33, y + 8); ctx.stroke();
      },
    },
    cushion: {
      w: 48, h: 24,
      draw(o) {
        const { x, y, w, h } = o;
        // a couch cushion that fell on the floor, plump and a bit squished
        const cg = ctx.createLinearGradient(0, y, 0, y + h);
        cg.addColorStop(0, '#d8cdbd');
        cg.addColorStop(1, '#b2a590');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(x + 6, y + 3);
        ctx.quadraticCurveTo(x + w / 2, y - 2, x + w - 6, y + 3);
        ctx.quadraticCurveTo(x + w + 2, y + h / 2, x + w - 4, y + h);
        ctx.lineTo(x + 4, y + h);
        ctx.quadraticCurveTo(x - 2, y + h / 2, x + 6, y + 3);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#998c78'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x + 3, y + h / 2 + 1); ctx.quadraticCurveTo(x + w / 2, y + h / 2 - 2, x + w - 3, y + h / 2 + 1); ctx.stroke(); // welt seam
        ctx.fillStyle = '#8c7f6b';
        ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 3, 1.8, 0, Math.PI * 2); ctx.fill(); // button tuft
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath(); ctx.ellipse(x + w / 2 - 6, y + 5, 12, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      },
    },
    basket: {
      w: 44, h: 50,
      draw(o) {
        const { x, y, w, h } = o;
        // laundry basket, overflowing
        // clothes poking out the top
        ctx.fillStyle = '#e85d75';
        ctx.beginPath(); ctx.ellipse(x + 13, y + 9, 11, 7, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6fb3e8';
        ctx.beginPath(); ctx.ellipse(x + 28, y + 7, 12, 7, 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f5f5f5';
        rr(x + 30, y - 4, 8, 14, 3); ctx.fill();               // a sock hanging out
        ctx.fillStyle = '#8f8f96';
        rr(x + 30, y - 6, 8, 5, 2); ctx.fill();
        ctx.fillStyle = '#ffd34d';
        ctx.beginPath(); ctx.ellipse(x + 20, y + 4, 7, 4, 0.1, 0, Math.PI * 2); ctx.fill();
        // the basket body, slightly tapered
        ctx.fillStyle = '#f7f3ec';
        ctx.beginPath();
        ctx.moveTo(x - 1, y + 10); ctx.lineTo(x + w + 1, y + 10);
        ctx.lineTo(x + w - 3, y + h); ctx.lineTo(x + 3, y + h); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ddd6ca';
        rr(x - 2, y + 9, w + 4, 5, 2); ctx.fill();             // rim
        // ventilation slots
        ctx.fillStyle = '#c9c1b3';
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 5; col++) {
            rr(x + 5 + col * 7.4 + (row % 2) * 2, y + 18 + row * 10, 4.5, 6, 2); ctx.fill();
          }
        }
        // handle cut-out
        ctx.fillStyle = '#b9b0a1';
        rr(x + w / 2 - 6, y + 15.5, 12, 2.5, 1.2); ctx.fill();
      },
    },
    books: {
      w: 34, h: 40,
      draw(o) {
        const { x, y, w, h } = o;
        const cols = ['#5b8def', '#e85d5d', '#47b38a', '#f2a541'];
        const bh = h / 4;
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = cols[i];
          const off = (i % 2) * 4 - 2;
          rr(x + off, y + i * bh, w, bh - 1, 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.fillRect(x + off + 4, y + i * bh + bh / 2 - 1, w - 8, 2);
        }
      },
    },
    // ---- Kitchen obstacles ----
    chair: {
      // wooden kitchen chair, side view: tall back on the right, seat, two legs
      w: 40, h: 72,
      draw(o) {
        const { x, y, w, h } = o;
        const wood = '#7a4a2a', dark = '#5b351d', light = '#9a6339';
        const seatY = y + h - 36;
        ctx.fillStyle = dark;
        rr(x + 3, seatY + 4, 4, h - (seatY - y) - 4, 1.5); ctx.fill();          // front leg
        ctx.fillRect(x + 6, y + h - 14, w - 12, 3);                               // stretcher
        ctx.fillStyle = wood;
        rr(x + w - 7, y, 6, h, 2); ctx.fill();                                   // back post + back leg
        rr(x, seatY, w, 6, 2); ctx.fill();                                       // seat
        ctx.fillStyle = light;
        ctx.fillRect(x + 1, seatY, w - 2, 2);                                    // seat highlight
        ctx.fillStyle = wood;
        for (const sy of [y + 6, y + 18]) { rr(x + w - 16, sy, 12, 5, 2); ctx.fill(); } // back rails
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(x + w - 4, y + 2, 3.5, 0, Math.PI * 2); ctx.fill();    // finial
      },
    },
    dishTub: {
      // plastic tub piled with dirty plates, a mug and a fork
      w: 48, h: 30,
      draw(o) {
        const { x, y, w, h } = o;
        // plates standing up inside
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#c9cfd6'; ctx.lineWidth = 1;
        for (const [px, r] of [[x + 14, 11], [x + 22, 12], [x + 31, 10]]) {
          ctx.beginPath(); ctx.ellipse(px, y + 10, 4, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        // mug
        ctx.fillStyle = '#e0604f';
        rr(x + 35, y + 2, 9, 12, 2); ctx.fill();
        ctx.strokeStyle = '#e0604f'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + 45, y + 8, 3.2, -1.2, 1.2); ctx.stroke();
        // fork handle
        ctx.strokeStyle = '#b8bec6'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x + 7, y + 12); ctx.lineTo(x + 4, y - 2); ctx.stroke();
        // the tub
        ctx.fillStyle = '#a9b4bf';
        ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x + w, y + 12); ctx.lineTo(x + w - 4, y + h); ctx.lineTo(x + 4, y + h); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#bfc9d3';
        rr(x - 1, y + 10, w + 2, 5, 2); ctx.fill();                               // rim
        ctx.fillStyle = 'rgba(255,255,255,0.7)';                                  // soap suds
        for (const [bx, by, r] of [[x + 10, y + 12, 3], [x + 16, y + 11, 2.2], [x + 38, y + 12, 2.6]]) {
          ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
        }
      },
    },
    stepStool: {
      // small black two-step stool
      w: 36, h: 26,
      draw(o) {
        const { x, y, w, h } = o;
        ctx.fillStyle = '#1f1f22';
        rr(x + 2, y, w - 4, 5, 2); ctx.fill();                                   // top step
        ctx.strokeStyle = '#1f1f22'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + 6, y + 4); ctx.lineTo(x + 2, y + h); ctx.stroke();       // splayed legs
        ctx.beginPath(); ctx.moveTo(x + w - 6, y + 4); ctx.lineTo(x + w - 2, y + h); ctx.stroke();
        rr(x + 4, y + 14, w - 8, 4, 1.5); ctx.fill();                            // lower step
        ctx.fillStyle = '#3a3a40';
        ctx.fillRect(x + 6, y + 1, w - 12, 1.4);                                 // grip texture / sheen
        ctx.fillRect(x + 8, y + 14.5, w - 16, 1);
      },
    },
    groceryBag: {
      // brown paper grocery bag with a baguette and greens poking out
      w: 32, h: 44,
      draw(o) {
        const { x, y, w, h } = o;
        // contents
        ctx.fillStyle = '#d9a35a';                                               // baguette
        ctx.save(); ctx.translate(x + 22, y + 6); ctx.rotate(0.35);
        rr(-3.5, -12, 7, 22, 3.5); ctx.fill();
        ctx.strokeStyle = '#b07d3c'; ctx.lineWidth = 0.9;
        for (const sy of [-8, -3, 2]) { ctx.beginPath(); ctx.moveTo(-2.5, sy); ctx.lineTo(2.5, sy - 2); ctx.stroke(); }
        ctx.restore();
        ctx.fillStyle = '#4f9a3f';                                               // leafy greens
        for (const [lx, ly, r] of [[x + 8, y + 6, 5], [x + 12, y + 2, 4.5], [x + 5, y + 3, 3.5]]) {
          ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.fill();
        }
        // the bag
        ctx.fillStyle = '#c49a63';
        ctx.fillRect(x, y + 8, w, h - 8);
        ctx.fillStyle = '#b3874f';                                               // folded top edge, zigzag
        ctx.beginPath(); ctx.moveTo(x, y + 8);
        for (let i = 0; i <= 8; i++) ctx.lineTo(x + (w / 8) * i, y + 8 + (i % 2 ? 3 : 0));
        ctx.lineTo(x + w, y + 13); ctx.lineTo(x, y + 13); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120, 85, 45, 0.5)'; ctx.lineWidth = 1;          // side gusset creases
        ctx.beginPath(); ctx.moveTo(x + 5, y + 14); ctx.lineTo(x + 5, y + h); ctx.moveTo(x + w - 5, y + 14); ctx.lineTo(x + w - 5, y + h); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(x + 7, y + 16, 6, h - 20);
      },
    },
    // ---- Sidewalk obstacles ----
    // `hitH` (optional): only the bottom hitH units count as a collision. People are tall, so the
    // dog only has to clear the stroller or the mail carrier's legs and bag, not their heads.
    squirrel: {
      // gray squirrel sitting up, big fluffy tail, nibbling an acorn
      w: 28, h: 26,
      draw(o) {
        const { x, y, w, h } = o;
        const twitch = Math.sin((o.spin || 0) * 0.6) * 0.08;
        const gray = '#8a8580', dark = '#6d6964', light = '#b9b4ad';
        // tail curling up behind (on the right)
        ctx.save(); ctx.translate(x + 20, y + h - 4); ctx.rotate(twitch);
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(14, -2, 12, -24, 2, -26); ctx.bezierCurveTo(-2, -26, -4, -20, 0, -18);
        ctx.bezierCurveTo(6, -14, 6, -6, -2, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = gray;
        ctx.beginPath(); ctx.moveTo(1, -2); ctx.bezierCurveTo(11, -4, 9, -21, 2, -23); ctx.bezierCurveTo(5, -16, 4, -8, 1, -2); ctx.fill();
        ctx.restore();
        // body
        ctx.fillStyle = gray;
        ctx.beginPath(); ctx.ellipse(x + 12, y + h - 9, 8, 9, -0.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = light;
        ctx.beginPath(); ctx.ellipse(x + 9, y + h - 8, 4, 6, -0.25, 0, Math.PI * 2); ctx.fill();   // belly
        // head
        ctx.fillStyle = gray;
        ctx.beginPath(); ctx.ellipse(x + 7, y + 7, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 9, y + 2, 1.8, 2.8, 0.3, 0, Math.PI * 2); ctx.fill(); // ear
        ctx.fillStyle = '#1b1715';
        ctx.beginPath(); ctx.arc(x + 5, y + 6, 1.3, 0, Math.PI * 2); ctx.fill();               // eye
        ctx.beginPath(); ctx.arc(x + 1.5, y + 8, 0.9, 0, Math.PI * 2); ctx.fill();             // nose
        // paws holding an acorn
        ctx.fillStyle = '#9a6a3a';
        ctx.beginPath(); ctx.ellipse(x + 3, y + 13, 2.6, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6b4424';
        ctx.fillRect(x + 0.6, y + 9.5, 4.8, 1.8);
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.ellipse(x + 11, y + h - 1.5, 4, 1.6, 0, 0, Math.PI * 2); ctx.fill(); // feet
      },
    },
    hydrant: {
      // classic red fire hydrant
      w: 26, h: 40,
      draw(o) {
        const { x, y, w, h } = o;
        const red = '#d6362b', dark = '#a8261d', light = '#f06a5c';
        const cx = x + w / 2;
        ctx.fillStyle = dark;
        rr(x + 1, y + h - 5, w - 2, 5, 1.5); ctx.fill();                         // base flange
        ctx.fillStyle = red;
        rr(cx - 8, y + 12, 16, h - 16, 3); ctx.fill();                            // barrel
        ctx.fillStyle = light;
        ctx.fillRect(cx - 6, y + 14, 3, h - 20);                                  // shine
        ctx.fillStyle = red;
        rr(x, y + 18, w, 8, 3); ctx.fill();                                      // side nozzles
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(x + 1.5, y + 22, 3, 0, Math.PI * 2); ctx.arc(x + w - 1.5, y + 22, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = red;
        ctx.beginPath(); ctx.arc(cx, y + 30, 4, 0, Math.PI * 2); ctx.fill();     // front cap
        ctx.fillStyle = dark;
        rr(cx - 10, y + 9, 20, 4, 1.5); ctx.fill();                              // bonnet rim
        ctx.fillStyle = red;
        ctx.beginPath(); ctx.ellipse(cx, y + 9, 8, 7, 0, Math.PI, 0); ctx.fill(); // dome
        ctx.fillStyle = dark;
        rr(cx - 2.5, y, 5, 4, 1); ctx.fill();                                    // operating nut
      },
    },
    stroller: {
      // a mom pushing a baby stroller, walking toward the dog
      w: 72, h: 112, hitH: 50,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;                                // ground
        const step = Math.sin((o.spin || 0) * 0.5);
        // --- stroller (front, on the left) ---
        ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + 8, g - 6); ctx.lineTo(x + 18, g - 22); ctx.lineTo(x + 34, g - 6); ctx.stroke(); // frame
        ctx.beginPath(); ctx.moveTo(x + 30, g - 22); ctx.lineTo(x + 44, g - 52); ctx.stroke();                         // handle bar
        ctx.fillStyle = '#2b2b30';
        for (const wx of [x + 8, x + 32]) { ctx.beginPath(); ctx.arc(wx, g - 5, 5, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#9aa1a8';
        for (const wx of [x + 8, x + 32]) { ctx.beginPath(); ctx.arc(wx, g - 5, 1.6, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#5b8fd6';                                                // bassinet
        ctx.beginPath(); ctx.moveTo(x + 2, g - 36); ctx.quadraticCurveTo(x + 2, g - 18, x + 18, g - 18); ctx.lineTo(x + 34, g - 18); ctx.lineTo(x + 34, g - 36); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#4374b8';                                                // canopy
        ctx.beginPath(); ctx.moveTo(x + 18, g - 36); ctx.quadraticCurveTo(x + 22, g - 54, x + 36, g - 48); ctx.lineTo(x + 34, g - 36); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f1c7a3';                                                // baby peeking out
        ctx.beginPath(); ctx.arc(x + 12, g - 38, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd34d';
        ctx.beginPath(); ctx.arc(x + 12, g - 41, 4.6, Math.PI, 0); ctx.fill();    // little hat
        // --- mom (behind the stroller, on the right) ---
        const mx = x + 56;
        ctx.strokeStyle = '#3a4a6b'; ctx.lineWidth = 6;                            // legs, mid-stride
        ctx.beginPath(); ctx.moveTo(mx, g - 44); ctx.lineTo(mx - 6 * step, g - 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(mx, g - 44); ctx.lineTo(mx + 6 * step, g - 2); ctx.stroke();
        ctx.fillStyle = '#f2f2f2';
        for (const s of [-1, 1]) { rr(mx + s * 6 * step - 5, g - 4, 9, 4, 1.5); ctx.fill(); } // sneakers
        ctx.fillStyle = '#e0604f';                                                // jacket
        rr(mx - 9, g - 82, 18, 42, 7); ctx.fill();
        ctx.strokeStyle = '#e0604f'; ctx.lineWidth = 5;                            // arm reaching to the handle
        ctx.beginPath(); ctx.moveTo(mx - 4, g - 74); ctx.lineTo(x + 44, g - 52); ctx.stroke();
        ctx.fillStyle = '#f1c7a3';
        ctx.beginPath(); ctx.arc(x + 44, g - 52, 3, 0, Math.PI * 2); ctx.fill(); // hand
        ctx.beginPath(); ctx.arc(mx, g - 92, 9, 0, Math.PI * 2); ctx.fill();     // head
        ctx.fillStyle = '#7a4a2a';                                                // hair with a ponytail
        ctx.beginPath(); ctx.arc(mx, g - 95, 9.3, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
        ctx.beginPath(); ctx.ellipse(mx + 10, g - 92, 3, 6, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2b2321';
        ctx.beginPath(); ctx.arc(mx - 4, g - 92, 1.1, 0, Math.PI * 2); ctx.fill(); // eye, looking at the dog
        ctx.strokeStyle = '#a35b4a'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(mx - 3, g - 88, 2.4, 0.3, Math.PI - 0.6); ctx.stroke();
      },
    },
    mailman: {
      // mail carrier in a blue uniform and pith helmet, with a big leather mailbag
      w: 40, h: 108, hitH: 58,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        const step = Math.sin((o.spin || 0) * 0.5);
        const cx = x + 22;
        ctx.strokeStyle = '#2f4a78'; ctx.lineWidth = 7; ctx.lineCap = 'round';    // legs (navy shorts + socks)
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, g - 46); ctx.lineTo(cx + s * 6 * step, g - 3); ctx.stroke(); }
        ctx.strokeStyle = '#f1c7a3'; ctx.lineWidth = 5;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 3 * step, g - 28); ctx.lineTo(cx + s * 5 * step, g - 12); ctx.stroke(); }
        ctx.fillStyle = '#1f1f22';
        for (const s of [-1, 1]) { rr(cx + s * 6 * step - 6, g - 5, 10, 5, 1.5); ctx.fill(); } // shoes
        ctx.fillStyle = '#2f4a78';
        rr(cx - 9, g - 52, 18, 12, 3); ctx.fill();                                 // shorts
        ctx.fillStyle = '#9cc0e8';                                                // light blue shirt
        rr(cx - 10, g - 84, 20, 36, 6); ctx.fill();
        ctx.fillStyle = '#2f4a78';
        ctx.beginPath(); ctx.moveTo(cx - 2, g - 84); ctx.lineTo(cx + 1, g - 76); ctx.lineTo(cx + 4, g - 84); ctx.fill(); // tie
        // mailbag strap and bag (on the front, facing the dog)
        ctx.strokeStyle = '#6b4424'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx + 8, g - 84); ctx.lineTo(x + 6, g - 52); ctx.stroke();
        ctx.fillStyle = '#8a5a34';
        rr(x - 2, g - 58, 20, 20, 4); ctx.fill();
        ctx.fillStyle = '#6b4424';
        rr(x - 2, g - 58, 20, 7, 3); ctx.fill();                                   // flap
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 1, g - 63, 9, 6);                                         // letters poking out
        ctx.fillStyle = '#f7e7a6';
        ctx.fillRect(x + 6, g - 64, 8, 5);
        // head and helmet
        ctx.fillStyle = '#c99b78';
        ctx.beginPath(); ctx.arc(cx, g - 93, 8.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e9e3d2';
        ctx.beginPath(); ctx.ellipse(cx, g - 99, 13, 3, 0, 0, Math.PI * 2); ctx.fill();   // helmet brim
        ctx.beginPath(); ctx.ellipse(cx, g - 101, 9, 7, 0, Math.PI, 0); ctx.fill();       // helmet dome
        ctx.fillStyle = '#2b2321';
        ctx.beginPath(); ctx.arc(cx - 4, g - 93, 1.1, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6b3d2e'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx - 3, g - 89, 2.4, 0.3, Math.PI - 0.6); ctx.stroke();
      },
    },
    // ---- Park obstacles ----
    goose: {
      // Canada goose: black neck and head, white chinstrap, brown body, honking at the dog
      w: 34, h: 36,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        const bob = Math.sin((o.spin || 0) * 0.4) * 1.5;
        ctx.strokeStyle = '#e08a2c'; ctx.lineWidth = 2; ctx.lineCap = 'round';   // legs
        ctx.beginPath(); ctx.moveTo(x + 16, g - 10); ctx.lineTo(x + 15, g - 1); ctx.moveTo(x + 21, g - 10); ctx.lineTo(x + 22, g - 1); ctx.stroke();
        ctx.fillStyle = '#e08a2c';
        ctx.beginPath(); ctx.ellipse(x + 14, g - 1, 3, 1.2, 0, 0, Math.PI * 2); ctx.ellipse(x + 21, g - 1, 3, 1.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8a7258';                                                    // body
        ctx.beginPath(); ctx.ellipse(x + 20, g - 15, 13, 8, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6b5640';                                                    // wing
        ctx.beginPath(); ctx.ellipse(x + 23, g - 16, 9, 5, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f4f1ea';                                                    // white tail & belly
        ctx.beginPath(); ctx.ellipse(x + 31, g - 17, 3.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 16, g - 10, 6, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#1d1d1f'; ctx.lineWidth = 4.5;                             // neck
        ctx.beginPath(); ctx.moveTo(x + 11, g - 18); ctx.quadraticCurveTo(x + 6, g - 26, x + 8, y + 6 + bob); ctx.stroke();
        ctx.fillStyle = '#1d1d1f';                                                    // head
        ctx.beginPath(); ctx.ellipse(x + 7, y + 5 + bob, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f4f1ea';                                                    // chinstrap
        ctx.beginPath(); ctx.ellipse(x + 8, y + 7 + bob, 2.5, 1.6, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2b2b2b';                                                    // open beak, honk!
        ctx.beginPath(); ctx.moveTo(x + 3, y + 3 + bob); ctx.lineTo(x - 4, y + 2 + bob); ctx.lineTo(x + 2, y + 5 + bob); ctx.lineTo(x - 3, y + 7 + bob); ctx.lineTo(x + 3, y + 6.5 + bob); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(x + 6, y + 4 + bob, 0.9, 0, Math.PI * 2); ctx.fill();
      },
    },
    bike: {
      // someone riding a bike toward the dog, helmet on
      w: 66, h: 98, hitH: 46,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h, r = 13;
        const spin = (o.spin || 0) * 0.5;
        const fw = { x: x + 13, y: g - r }, bw = { x: x + 53, y: g - r };
        for (const wh of [fw, bw]) {                                                  // wheels with spokes
          ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(wh.x, wh.y, r, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#a9b0b8'; ctx.lineWidth = 0.8;
          for (let k = 0; k < 4; k++) { const a = spin + k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(wh.x + Math.cos(a) * r, wh.y + Math.sin(a) * r); ctx.lineTo(wh.x - Math.cos(a) * r, wh.y - Math.sin(a) * r); ctx.stroke(); }
        }
        const seat = { x: x + 44, y: g - 40 }, bars = { x: x + 18, y: g - 42 }, crank = { x: x + 33, y: g - r };
        ctx.strokeStyle = '#2f7de1'; ctx.lineWidth = 3; ctx.lineCap = 'round';      // frame
        ctx.beginPath();
        ctx.moveTo(bw.x, bw.y); ctx.lineTo(crank.x, crank.y); ctx.lineTo(seat.x, seat.y - 2); ctx.lineTo(bw.x, bw.y);
        ctx.moveTo(crank.x, crank.y); ctx.lineTo(bars.x + 2, bars.y + 6); ctx.lineTo(seat.x, seat.y + 2);
        ctx.moveTo(bars.x + 2, bars.y + 6); ctx.lineTo(fw.x, fw.y);
        ctx.stroke();
        ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bars.x + 2, bars.y + 6); ctx.lineTo(bars.x, bars.y); ctx.lineTo(bars.x - 5, bars.y + 1); ctx.stroke(); // handlebar
        ctx.fillStyle = '#2b2b30'; rr(seat.x - 4, seat.y - 4, 10, 3, 1.5); ctx.fill();          // saddle
        // rider
        const hip = { x: seat.x - 1, y: seat.y - 5 }, sh = { x: x + 30, y: g - 70 };
        const pa = spin * 2;
        const foot = { x: crank.x + Math.cos(pa) * 6, y: crank.y + Math.sin(pa) * 6 };
        ctx.strokeStyle = '#3a3e44'; ctx.lineWidth = 5;                               // leg pedaling
        ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.lineTo((hip.x + foot.x) / 2 - 7, (hip.y + foot.y) / 2 - 2); ctx.lineTo(foot.x, foot.y); ctx.stroke();
        ctx.strokeStyle = '#3fae6b'; ctx.lineWidth = 9;                               // torso, leaning forward
        ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.lineTo(sh.x, sh.y); ctx.stroke();
        ctx.strokeStyle = '#3fae6b'; ctx.lineWidth = 4;                               // arm to the bars
        ctx.beginPath(); ctx.moveTo(sh.x, sh.y + 2); ctx.lineTo(bars.x - 2, bars.y); ctx.stroke();
        ctx.fillStyle = '#d9a37c';
        ctx.beginPath(); ctx.arc(sh.x - 4, sh.y - 10, 7, 0, Math.PI * 2); ctx.fill();  // head
        ctx.fillStyle = '#e0604f';                                                     // helmet
        ctx.beginPath(); ctx.ellipse(sh.x - 3, sh.y - 14, 9, 6, -0.2, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#2b2321';
        ctx.beginPath(); ctx.arc(sh.x - 8, sh.y - 10, 1, 0, Math.PI * 2); ctx.fill();
      },
    },
    runner: {
      // a jogger in a headband, mid-stride
      w: 36, h: 100, hitH: 50,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h, cx = x + 18;
        const t = (o.spin || 0) * 0.7, s = Math.sin(t);
        const hipY = g - 46;
        ctx.lineCap = 'round';
        const leg = (ph, col) => {                                                     // thigh + shin
          const a = Math.sin(t + ph) * 0.7;
          const kx = cx + Math.sin(a) * 20, ky = hipY + Math.cos(a) * 20;
          const fx = kx + Math.sin(a - 0.6 - Math.max(0, -Math.sin(t + ph)) * 0.8) * 22, fy = Math.min(g - 2, ky + Math.cos(a - 0.6) * 22);
          ctx.strokeStyle = col; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(cx, hipY); ctx.lineTo(kx, ky); ctx.stroke();
          ctx.strokeStyle = '#c98d6a'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
          ctx.fillStyle = '#ff7a3d'; rr(fx - 6, fy - 2, 10, 4, 2); ctx.fill();          // running shoe
        };
        leg(Math.PI, '#1f3a68');
        ctx.fillStyle = '#1f3a68'; rr(cx - 8, hipY - 6, 16, 10, 3); ctx.fill();         // shorts
        leg(0, '#1f3a68');
        ctx.fillStyle = '#f2c94c';                                                      // tank top
        rr(cx - 8, g - 82, 16, 34, 6); ctx.fill();
        ctx.strokeStyle = '#c98d6a'; ctx.lineWidth = 4;                                 // pumping arm
        ctx.beginPath(); ctx.moveTo(cx, g - 76); ctx.lineTo(cx - 6 * s, g - 64); ctx.lineTo(cx - 10 * s - 4, g - 70); ctx.stroke();
        ctx.fillStyle = '#c98d6a';
        ctx.beginPath(); ctx.arc(cx - 1, g - 91, 8, 0, Math.PI * 2); ctx.fill();         // head
        ctx.fillStyle = '#2b2321';
        ctx.beginPath(); ctx.arc(cx, g - 95, 8.3, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); // hair
        ctx.fillStyle = '#e0604f'; ctx.fillRect(cx - 9, g - 96, 17, 3);                 // headband
        ctx.fillStyle = '#2b2321';
        ctx.beginPath(); ctx.arc(cx - 5, g - 91, 1, 0, Math.PI * 2); ctx.fill();
      },
    },
    picnic: {
      // a family sitting on a red checked picnic blanket with a basket
      w: 88, h: 56, hitH: 30,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        // blanket (seen at a low angle)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(x + 4, g - 8); ctx.lineTo(x + w - 4, g - 8); ctx.lineTo(x + w, g); ctx.lineTo(x, g); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d6362b';
        for (let i = 0; i < 8; i++) if (i % 2 === 0) { ctx.fillRect(x + 2 + i * (w - 4) / 8, g - 8, (w - 4) / 8, 4); }
        for (let i = 0; i < 8; i++) if (i % 2 === 1) { ctx.fillRect(x + i * w / 8, g - 4, w / 8, 4); }
        const person = (px, shirt, skin, hair, small) => {
          const sc = small ? 0.72 : 1;
          ctx.fillStyle = '#3a4a6b';                                                   // folded legs
          rr(px - 10 * sc, g - 12, 20 * sc, 6, 3); ctx.fill();
          ctx.fillStyle = shirt;
          rr(px - 7 * sc, g - 12 - 26 * sc, 14 * sc, 26 * sc, 5); ctx.fill();
          ctx.fillStyle = skin;
          ctx.beginPath(); ctx.arc(px, g - 18 - 30 * sc, 7 * sc, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = hair;
          ctx.beginPath(); ctx.arc(px, g - 20 - 30 * sc, 7.3 * sc, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
          ctx.fillStyle = '#2b2321';
          ctx.beginPath(); ctx.arc(px - 3 * sc, g - 18 - 30 * sc, 0.9, 0, Math.PI * 2); ctx.fill();
        };
        person(x + 16, '#5b8fd6', '#f1c7a3', '#6b4424', false);    // parent
        person(x + 70, '#9b6bc9', '#c98d6a', '#2b2321', false);    // parent
        person(x + 52, '#ffd34d', '#f1c7a3', '#d9a35a', true);     // kid
        // wicker basket with a sandwich and a watermelon slice
        ctx.fillStyle = '#c4904f';
        rr(x + 28, g - 22, 18, 13, 3); ctx.fill();
        ctx.strokeStyle = '#9a6a35'; ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 28, g - 19 + i * 4); ctx.lineTo(x + 46, g - 19 + i * 4); ctx.stroke(); }
        ctx.strokeStyle = '#9a6a35'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + 37, g - 22, 7, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = '#3f8f4e';
        ctx.beginPath(); ctx.arc(x + 58, g - 9, 5, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#f25a6a';
        ctx.beginPath(); ctx.arc(x + 58, g - 9, 4, Math.PI, 0); ctx.fill();
      },
    },
    // ---- Backyard obstacles ----
    // `hitX`/`hitW` (optional): only part of the width counts (e.g. the swings, not the whole frame).
    lawnMower: {
      // red push mower, handle toward the back
      w: 46, h: 38,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';   // handle
        ctx.beginPath(); ctx.moveTo(x + 32, g - 14); ctx.lineTo(x + w - 2, y + 2); ctx.lineTo(x + w - 8, y); ctx.stroke();
        ctx.fillStyle = '#d6362b';                                                    // deck
        ctx.beginPath(); ctx.moveTo(x + 2, g - 6); ctx.quadraticCurveTo(x + 4, g - 20, x + 18, g - 20); ctx.lineTo(x + 36, g - 18); ctx.lineTo(x + 38, g - 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#a8261d'; ctx.fillRect(x + 2, g - 8, 36, 3);
        ctx.fillStyle = '#3a3e44'; rr(x + 12, g - 28, 14, 9, 3); ctx.fill();        // engine
        ctx.fillStyle = '#9aa1a8'; rr(x + 15, g - 31, 8, 4, 2); ctx.fill();
        ctx.fillStyle = '#2b2b30';                                                    // wheels
        for (const wx of [x + 8, x + 32]) { ctx.beginPath(); ctx.arc(wx, g - 4, 4.5, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#c9ced3';
        for (const wx of [x + 8, x + 32]) { ctx.beginPath(); ctx.arc(wx, g - 4, 1.6, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#6aa84f';                                                    // grass bag
        rr(x + 36, g - 20, 10, 14, 3); ctx.fill();
      },
    },
    swingset: {
      // wooden A-frame swing set with two swings; only the swings count as the obstacle
      w: 100, h: 92, hitX: 22, hitW: 56, hitH: 44,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        const sway = Math.sin((o.spin || 0) * 0.3) * 4;
        ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (const fx of [x + 8, x + w - 8]) {                                        // A-frame legs
          ctx.beginPath(); ctx.moveTo(fx - 7, g); ctx.lineTo(fx, y + 4); ctx.lineTo(fx + 7, g); ctx.stroke();
        }
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(x + 2, y + 4); ctx.lineTo(x + w - 2, y + 4); ctx.stroke(); // top beam
        for (const [sx, col] of [[x + 36, '#2f7de1'], [x + 64, '#f2c94c']]) {
          ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 1.4;                          // chains
          ctx.beginPath(); ctx.moveTo(sx - 7, y + 7); ctx.lineTo(sx - 7 + sway, g - 48); ctx.moveTo(sx + 7, y + 7); ctx.lineTo(sx + 7 + sway, g - 48); ctx.stroke();
          ctx.fillStyle = col; rr(sx - 10 + sway, g - 50, 20, 5, 2); ctx.fill();    // seat
        }
        ctx.fillStyle = '#3fae6b';                                                    // little slide on the end
        ctx.beginPath(); ctx.moveTo(x + w - 8, y + 30); ctx.lineTo(x + w + 6, g - 2); ctx.lineTo(x + w + 1, g - 2); ctx.lineTo(x + w - 12, y + 34); ctx.closePath(); ctx.fill();
      },
    },
    soccerNet: {
      // small backyard soccer goal, side view (taller than the tee and mower, shorter than the swing set).
      // The goal slopes down toward the back, so the hit zone is a little lower than the front post.
      w: 56, h: 62, hitH: 54,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        const backTop = y + h * 0.3;                                                // the back of the goal slopes down
        const topAt = (px) => y + 2 + (backTop - y - 2) * ((px - x - 4) / (w - 6));
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.8;             // net mesh
        for (let i = 1; i < 8; i++) { const px = x + 4 + i * (w - 6) / 8; ctx.beginPath(); ctx.moveTo(px, topAt(px)); ctx.lineTo(px, g); ctx.stroke(); }
        for (let j = 1; j < 7; j++) { const f = j / 7; ctx.beginPath(); ctx.moveTo(x + 4, y + 2 + (h - 2) * f); ctx.lineTo(x + w - 2, backTop + (g - backTop) * f); ctx.stroke(); }
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';      // frame
        ctx.beginPath(); ctx.moveTo(x + 4, g); ctx.lineTo(x + 4, y + 2); ctx.lineTo(x + w - 2, backTop); ctx.lineTo(x + w - 2, g); ctx.lineTo(x + 4, g); ctx.stroke();
        ctx.fillStyle = '#ffffff';                                                    // soccer ball beside it
        ctx.beginPath(); ctx.arc(x + 2, g - 6, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1f1f22';
        ctx.beginPath(); ctx.arc(x + 2, g - 6, 2.2, 0, Math.PI * 2); ctx.fill();
        for (const a of [0.3, 1.6, 2.9, 4.2, 5.5]) { ctx.beginPath(); ctx.arc(x + 2 + Math.cos(a) * 5, g - 6 + Math.sin(a) * 5, 1.2, 0, Math.PI * 2); ctx.fill(); }
      },
    },
    football: {
      w: 24, h: 14,
      draw(o) {
        const { x, y, w, h } = o;
        ctx.fillStyle = '#8a4a26';
        ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath(); ctx.ellipse(x + w / 2 - 3, y + 4, 6, 2, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x + 7, y + 6.5); ctx.lineTo(x + 17, y + 5); ctx.stroke();      // laces
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 8.5 + i * 2.6, y + 4.6 - i * 0.4); ctx.lineTo(x + 9 + i * 2.6, y + 8 - i * 0.4); ctx.stroke(); }
      },
    },
    teeBall: {
      // batting tee with a ball on top and a bat leaning on it
      w: 32, h: 40,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        ctx.fillStyle = '#1f1f22';
        rr(x + 6, g - 5, 22, 5, 2); ctx.fill();                                      // rubber base
        ctx.fillStyle = '#2b2b30'; ctx.fillRect(x + 15, y + 10, 4, h - 14);          // stem
        ctx.fillStyle = '#f4f1ea';                                                    // ball
        ctx.beginPath(); ctx.arc(x + 17, y + 6, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#d6362b'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(x + 11, y + 6, 5, -0.7, 0.7); ctx.arc(x + 23, y + 6, 5, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
        ctx.save(); ctx.translate(x + 5, g - 1); ctx.rotate(-0.38);                  // aluminum bat leaning
        const bg = ctx.createLinearGradient(-3, 0, 3, 0);
        bg.addColorStop(0, '#9aa1a8'); bg.addColorStop(0.5, '#eef1f4'); bg.addColorStop(1, '#9aa1a8');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.moveTo(-1.5, 0); ctx.lineTo(-3.5, -34); ctx.quadraticCurveTo(0, -38, 3.5, -34); ctx.lineTo(1.5, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2f7de1'; ctx.fillRect(-1.8, -8, 3.6, 8);                    // grip
        ctx.restore();
      },
    },

    // ---- Beach obstacles ----
    frisbee: {
      w: 26, h: 10,
      draw(o) {
        const { x, y, w, h } = o;
        ctx.fillStyle = '#ff7a3d';
        ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 4, w / 2, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0602b';
        ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 2.5, w / 2 - 1, 2.5, 0, 0, Math.PI); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 4.5, w / 2 - 5, 2, 0, 0, Math.PI * 2); ctx.stroke();
      },
    },
    softballs: {
      // a pile of white and yellow softballs
      w: 40, h: 24,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h, r = 6;
        const balls = [[7, 6, 1], [19, 6, 0], [31, 6, 1], [13, 16, 0], [25, 16, 1], [19, 25, 0]];
        for (const [bx, by, yel] of balls) {
          const cx = x + bx, cy = g - by;
          ctx.fillStyle = yel ? '#e8f04a' : '#f6f4ee';
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 0.8; ctx.stroke();
          ctx.strokeStyle = '#d6362b'; ctx.lineWidth = 0.9;                          // red stitches
          ctx.beginPath(); ctx.arc(cx - 5.5, cy, 4.5, -0.8, 0.8); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx + 5.5, cy, 4.5, Math.PI - 0.8, Math.PI + 0.8); ctx.stroke();
        }
      },
    },
    sunbather: {
      // someone lying on a striped beach blanket in sunglasses, with a book
      w: 84, h: 22,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        ctx.fillStyle = '#2f7de1';                                                    // striped blanket
        ctx.fillRect(x, g - 4, w, 4);
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 6; i += 2) ctx.fillRect(x + i * w / 6, g - 4, w / 6, 4);
        ctx.fillStyle = '#d9a37c';                                                    // legs (lying, toward the back)
        rr(x + 50, g - 10, 32, 6, 3); ctx.fill();
        ctx.fillStyle = '#e0604f';                                                    // swimsuit
        rr(x + 20, g - 14, 34, 10, 5); ctx.fill();
        ctx.fillStyle = '#d9a37c';
        ctx.beginPath(); ctx.arc(x + 14, g - 10, 7, 0, Math.PI * 2); ctx.fill();     // head
        ctx.fillStyle = '#2b2321';
        ctx.beginPath(); ctx.arc(x + 13, g - 12, 7.2, Math.PI * 1.1, Math.PI * 1.9); ctx.fill(); // hair
        ctx.fillStyle = '#1f1f22'; rr(x + 8, g - 12, 8, 2.5, 1); ctx.fill();         // sunglasses
        ctx.fillStyle = '#f2c94c';                                                    // book propped on the chest
        ctx.beginPath(); ctx.moveTo(x + 24, g - 14); ctx.lineTo(x + 30, g - 22); ctx.lineTo(x + 38, g - 20); ctx.lineTo(x + 34, g - 13); ctx.closePath(); ctx.fill();
      },
    },
    grill: {
      // a kettle charcoal grill with someone grilling burgers behind it
      w: 58, h: 104, hitW: 30, hitH: 46,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h, kx = x + 15;
        // the cook (behind the grill, on the right)
        const cx = x + 44;
        ctx.strokeStyle = '#3a4a6b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx - 3, g - 44); ctx.lineTo(cx - 5, g - 2); ctx.moveTo(cx + 3, g - 44); ctx.lineTo(cx + 5, g - 2); ctx.stroke();
        ctx.fillStyle = '#f2f2f2'; rr(cx - 10, g - 4, 10, 4, 1.5); ctx.fill(); rr(cx + 1, g - 4, 10, 4, 1.5); ctx.fill();
        ctx.fillStyle = '#ffffff'; rr(cx - 10, g - 82, 20, 40, 6); ctx.fill();         // apron
        ctx.fillStyle = '#d6362b'; ctx.fillRect(cx - 10, g - 82, 20, 8);
        ctx.strokeStyle = '#c98d6a'; ctx.lineWidth = 4;                                 // arm with spatula
        ctx.beginPath(); ctx.moveTo(cx - 6, g - 74); ctx.lineTo(kx + 8, g - 50); ctx.stroke();
        ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(kx + 8, g - 50); ctx.lineTo(kx + 2, g - 46); ctx.stroke();
        ctx.fillStyle = '#c98d6a'; ctx.beginPath(); ctx.arc(cx, g - 92, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';                                                       // chef's hat
        rr(cx - 7, g - 112, 14, 12, 4); ctx.fill();
        ctx.beginPath(); ctx.arc(cx - 4, g - 112, 5, 0, Math.PI * 2); ctx.arc(cx + 4, g - 112, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2b2321'; ctx.beginPath(); ctx.arc(cx - 4, g - 92, 1, 0, Math.PI * 2); ctx.fill();
        // grill: three legs, kettle bowl, burgers and smoke
        ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(kx, g - 30); ctx.lineTo(kx - 10, g); ctx.moveTo(kx, g - 30); ctx.lineTo(kx + 10, g); ctx.moveTo(kx, g - 30); ctx.lineTo(kx, g); ctx.stroke();
        ctx.fillStyle = '#1f1f22';
        ctx.beginPath(); ctx.ellipse(kx, g - 40, 15, 12, 0, 0, Math.PI); ctx.fill();
        ctx.fillStyle = '#9aa1a8'; ctx.fillRect(kx - 15, g - 41, 30, 2);              // grate
        ctx.fillStyle = '#6b3d1f';
        rr(kx - 11, g - 45, 9, 4, 2); ctx.fill(); rr(kx + 2, g - 45, 9, 4, 2); ctx.fill();
        ctx.fillStyle = 'rgba(200,200,200,0.5)';
        const puff = ((o.spin || 0) * 0.2) % 1;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(kx - 2 + i * 3, g - 52 - i * 9 - puff * 6, 3 + i, 0, Math.PI * 2); ctx.fill(); }
      },
    },
    // ---- Snowy sidewalk obstacles ----
    icePatch: {
      // a slick patch of ice on the sidewalk
      w: 54, h: 6,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        ctx.fillStyle = 'rgba(170, 215, 245, 0.85)';
        ctx.beginPath(); ctx.ellipse(x + w / 2, g - 3, w / 2, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';                                       // shine streaks
        ctx.fillRect(x + 10, g - 5, 12, 1.4); ctx.fillRect(x + 28, g - 3, 16, 1.2);
        ctx.fillStyle = '#ffffff';
        for (const [sx, sy] of [[x + 6, g - 7], [x + w - 8, g - 8]]) {                  // little warning sparkles
          ctx.beginPath(); ctx.moveTo(sx, sy - 3); ctx.lineTo(sx + 1, sy); ctx.lineTo(sx, sy + 3); ctx.lineTo(sx - 1, sy); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(sx - 3, sy); ctx.lineTo(sx, sy + 1); ctx.lineTo(sx + 3, sy); ctx.lineTo(sx, sy - 1); ctx.closePath(); ctx.fill();
        }
      },
    },
    snowman: {
      w: 36, h: 58,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h, cx = x + w / 2;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#d8e2ea'; ctx.lineWidth = 1;
        for (const [cy, r] of [[g - 13, 14], [g - 33, 10], [g - 48, 8]]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = '#1f1f22';                                                      // coal buttons and eyes
        for (const by of [g - 37, g - 32, g - 27]) { ctx.beginPath(); ctx.arc(cx - 2, by, 1.4, 0, Math.PI * 2); ctx.fill(); }
        ctx.beginPath(); ctx.arc(cx - 5, g - 50, 1.2, 0, Math.PI * 2); ctx.arc(cx + 1, g - 50, 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff8a1f';                                                      // carrot nose pointing at the dog
        ctx.beginPath(); ctx.moveTo(cx - 3, g - 47); ctx.lineTo(cx - 12, g - 46); ctx.lineTo(cx - 3, g - 45); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d6362b';                                                      // scarf
        rr(cx - 9, g - 42, 18, 4, 2); ctx.fill();
        ctx.fillRect(cx + 3, g - 40, 4, 10);
        ctx.fillStyle = '#1f1f22';                                                      // top hat
        ctx.fillRect(cx - 9, g - 57, 18, 3);
        ctx.fillRect(cx - 6, g - 70 + 4, 12, 10);
        ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';        // stick arms
        ctx.beginPath(); ctx.moveTo(cx - 9, g - 34); ctx.lineTo(cx - 19, g - 42); ctx.moveTo(cx - 15, g - 39); ctx.lineTo(cx - 17, g - 45);
        ctx.moveTo(cx + 9, g - 34); ctx.lineTo(cx + 19, g - 40); ctx.stroke();
      },
    },
    xmasTree: {
      // a Christmas tree waiting at the curb, lights and a star
      w: 40, h: 70,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h, cx = x + w / 2;
        ctx.fillStyle = '#c9473d'; rr(cx - 9, g - 10, 18, 10, 2); ctx.fill();          // red stand
        ctx.fillStyle = '#6b4a2e'; ctx.fillRect(cx - 2.5, g - 14, 5, 6);
        for (let k = 0; k < 3; k++) {
          const top = g - 14 - (k + 1) * 17, half = 19 - k * 5;
          ctx.fillStyle = k % 2 ? '#2f7a3f' : '#2a6b37';
          ctx.beginPath(); ctx.moveTo(cx, top - 8); ctx.lineTo(cx + half, top + 18); ctx.lineTo(cx - half, top + 18); ctx.closePath(); ctx.fill();
        }
        const t = Math.floor((o.spin || 0) * 0.3);
        const cols = ['#e0604f', '#f2d14b', '#5b8fd6', '#ffffff'];
        const lights = [[-10, -22], [6, -26], [-3, -36], [10, -40], [-7, -46], [3, -54], [-12, -32], [13, -20]];
        lights.forEach(([dx, dy], i) => { ctx.fillStyle = cols[(i + t) % 4]; ctx.beginPath(); ctx.arc(cx + dx, g + dy, 1.8, 0, Math.PI * 2); ctx.fill(); });
        ctx.fillStyle = '#f2d14b';                                                       // star
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.5 : 6; ctx.lineTo(cx + Math.cos(a) * r, y + 6 + Math.sin(a) * r); }
        ctx.closePath(); ctx.fill();
      },
    },
    shoveler: {
      // a man in a puffy coat shoveling snow onto a little pile; the pile and shovel are the obstacle
      w: 60, h: 104, hitW: 40, hitH: 40,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h;
        const lift = (Math.sin((o.spin || 0) * 0.35) + 1) / 2;                          // shovel bobbing up and down
        ctx.fillStyle = '#ffffff';                                                       // snow pile
        ctx.beginPath(); ctx.ellipse(x + 14, g, 16, 14, 0, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = '#dde6ee'; ctx.lineWidth = 1; ctx.stroke();
        const mx = x + 44;
        ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 6; ctx.lineCap = 'round';          // legs (dark snow pants)
        ctx.beginPath(); ctx.moveTo(mx, g - 42); ctx.lineTo(mx - 6, g - 3); ctx.moveTo(mx, g - 42); ctx.lineTo(mx + 6, g - 3); ctx.stroke();
        ctx.fillStyle = '#3a2a24';
        rr(mx - 12, g - 6, 11, 6, 2); ctx.fill(); rr(mx + 1, g - 6, 11, 6, 2); ctx.fill(); // boots
        ctx.fillStyle = '#2f7de1';                                                       // puffy coat, leaning forward
        ctx.save(); ctx.translate(mx, g - 44); ctx.rotate(-0.35);
        rr(-11, -36, 22, 38, 9); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1;
        for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-10, -36 + k * 9); ctx.lineTo(10, -36 + k * 9); ctx.stroke(); }
        ctx.restore();
        const sx = mx - 22, sy = g - 74;                                                 // shoulders/head position
        ctx.fillStyle = '#d9a37c'; ctx.beginPath(); ctx.arc(sx + 6, sy - 6, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d6362b';                                                       // knit hat with a pom-pom
        ctx.beginPath(); ctx.arc(sx + 6, sy - 9, 8.4, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx + 6, sy - 18, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(sx - 2, sy - 10, 16, 2.5);
        ctx.fillStyle = '#2b2321'; ctx.beginPath(); ctx.arc(sx + 2, sy - 6, 1, 0, Math.PI * 2); ctx.fill();
        // shovel: handle from his hands down to the blade near the pile
        const bx = x + 22, by = g - 6 - lift * 14;
        ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(sx + 14, sy + 12); ctx.lineTo(bx + 6, by - 2); ctx.stroke();
        ctx.strokeStyle = '#2f7de1'; ctx.lineWidth = 4;                                   // arms
        ctx.beginPath(); ctx.moveTo(sx + 12, sy + 2); ctx.lineTo(sx + 16, sy + 14); ctx.moveTo(sx + 12, sy + 2); ctx.lineTo((sx + bx) / 2 + 8, (sy + by) / 2); ctx.stroke();
        ctx.fillStyle = '#9aa1a8';                                                        // shovel blade with snow
        ctx.beginPath(); ctx.moveTo(bx - 6, by - 4); ctx.lineTo(bx + 8, by - 4); ctx.lineTo(bx + 6, by + 6); ctx.lineTo(bx - 8, by + 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(bx, by - 4, 6, 3, 0, Math.PI, 0); ctx.fill();
      },
    },
    snowGlobe: {
      // an inflatable lawn snow globe: clear dome with a little snowman inside, swirling flakes, red base
      w: 54, h: 74,
      draw(o) {
        const { x, y, w, h } = o;
        const g = y + h, cx = x + w / 2, r = 24, cy = g - 18 - r + 4;
        const wob = Math.sin((o.spin || 0) * 0.25) * 1.2;                                 // inflatables sway a bit
        ctx.fillStyle = '#c9473d'; rr(x + 6, g - 18, w - 12, 18, 6); ctx.fill();        // base
        ctx.fillStyle = '#f2d14b'; ctx.fillRect(x + 6, g - 12, w - 12, 3);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(wob * 0.02);
        ctx.fillStyle = 'rgba(200, 230, 255, 0.45)';                                      // dome
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';                                                        // snowy floor inside
        ctx.beginPath(); ctx.ellipse(0, r - 8, r - 4, 6, 0, 0, Math.PI * 2); ctx.fill();
        for (const [sy, sr] of [[r - 14, 7], [r - 24, 5]]) { ctx.beginPath(); ctx.arc(0, sy, sr, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(-1, r - 24); ctx.lineTo(-6, r - 23); ctx.lineTo(-1, r - 22); ctx.fill();
        ctx.fillStyle = '#1f1f22'; ctx.fillRect(-4, r - 31, 8, 2); ctx.fillRect(-2.5, r - 35, 5, 4);
        const t = (o.spin || 0) * 0.15;                                                   // swirling flakes
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 12; i++) { const a = t + i * 0.52, rr2 = 8 + (i % 4) * 4; ctx.beginPath(); ctx.arc(Math.cos(a) * rr2, Math.sin(a * 1.3) * rr2 * 0.7 - 4, 1.2, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;                      // shine on the dome
        ctx.beginPath(); ctx.arc(0, 0, r - 4, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
        ctx.strokeStyle = 'rgba(120,160,200,0.6)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 0.8;                                   // tie-down ropes
        ctx.beginPath(); ctx.moveTo(x + 8, g - 14); ctx.lineTo(x - 2, g); ctx.moveTo(x + w - 8, g - 14); ctx.lineTo(x + w + 2, g); ctx.stroke();
      },
    },
  };
};

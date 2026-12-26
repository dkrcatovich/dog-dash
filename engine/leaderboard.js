// Leaderboard: optional sign-in and a global top 10 per dog per speed (Firebase).
//
// Nothing here is needed to play. Anyone can play; only signed-in players whose email DK has
// approved (the `approved` collection in Firestore, shared by all of DK's games) can see the
// boards and add to them. Who may read and write is enforced by firestore.rules on Firebase's
// side, so the public config below is safe to publish.
//
// Data layout:
//   dogDash/{board}/scores/{auto id}   board = "<dog>-<speed>", e.g. "hazel-beginner"
//     { initials: 'ABC', score: 1234, level: 5, uid, created }
//
// The UI is a plain HTML overlay on top of the game canvas (so phones get a real keyboard
// for typing initials). game.js calls Leaderboard.show(...) and Leaderboard.gameOver(...).
window.Leaderboard = (() => {
  'use strict';

  const CONFIG = {
    apiKey: 'AIzaSyDhPra7AiCWpW4nGARvjHNjT5EcgOFS3p4',
    authDomain: 'dk-games-a342c.firebaseapp.com',
    projectId: 'dk-games-a342c',
    storageBucket: 'dk-games-a342c.firebasestorage.app',
    messagingSenderId: '327132332597',
    appId: '1:327132332597:web:bcb145f08601fe16bfe77c',
  };
  const TOP_N = 10;
  const WAS_SIGNED_IN = 'dogdash:cloud';           // remembers to load Firebase on the next visit
  const EMAIL_FOR_LINK = 'dogdash:email-for-link';
  const VENDOR = new URL('vendor/firebase/', document.currentScript.src).href;

  let fb = null, user = null, approved = null;    // approved: null = unknown, true/false once checked
  let theme = { accent: '#ff3e9b', accentDark: '#d42479', soft: '#f4c6d7' };
  let dogId = 'dog', dogName = 'Dog';
  let view = null;                                 // what the overlay is showing, so sign-in can refresh it
  let modal = false;                               // true while asking for initials: only Save or Skip closes it

  // ---------- Firebase ----------
  async function load() {
    if (fb) return fb;
    const [appMod, authMod, dbMod] = await Promise.all([
      import(VENDOR + 'firebase-app.js'),
      import(VENDOR + 'firebase-auth.js'),
      import(VENDOR + 'firebase-firestore.js'),
    ]);
    const app = appMod.initializeApp(CONFIG);
    fb = { ...authMod, ...dbMod, auth: authMod.getAuth(app), db: dbMod.getFirestore(app) };
    await new Promise((res) => {
      let first = true;
      fb.onAuthStateChanged(fb.auth, (u) => {
        user = u; approved = null;
        if (u) localStorage.setItem(WAS_SIGNED_IN, '1'); else localStorage.removeItem(WAS_SIGNED_IN);
        if (first) { first = false; res(); } else if (view) render(view);
      });
    });
    return fb;
  }

  const boardId = (mode) => `${dogId}-${mode}`;
  const scoresCol = (mode) => fb.collection(fb.db, 'dogDash', boardId(mode), 'scores');

  async function top(mode) {
    const q = fb.query(scoresCol(mode), fb.orderBy('score', 'desc'), fb.limit(TOP_N));
    const snap = await fb.getDocs(q);
    approved = true;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  // ---------- Overlay UI ----------
  let root = null;
  function ensureRoot() {
    if (root) return root;
    const css = document.createElement('style');
    css.textContent = `
      .lb-back { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center;
        background: rgba(30, 20, 30, 0.45); z-index: 10; font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; }
      .lb-card { background: #fffdfb; color: #3a2a35; border-radius: 20px; padding: 18px 20px 16px;
        width: min(360px, calc(100vw - 32px)); max-height: calc(100vh - 32px); overflow: auto;
        box-shadow: 0 10px 30px rgba(0,0,0,0.25); border: 4px solid var(--soft); }
      .lb-card h2 { margin: 0 0 4px; font-size: 24px; color: var(--accentDark); text-align: center; }
      .lb-sub { margin: 0 0 12px; text-align: center; font-size: 14px; color: #7a5a6a; }
      .lb-tabs { display: flex; gap: 8px; justify-content: center; margin-bottom: 10px; }
      .lb-btn { font: inherit; font-weight: 800; font-size: 15px; border-radius: 999px; padding: 8px 16px; cursor: pointer;
        border: 3px solid var(--soft); background: #fff; color: #3a2a35; }
      .lb-btn.on, .lb-btn.primary { background: var(--accent); border-color: var(--accentDark); color: #fff; }
      .lb-row { display: grid; grid-template-columns: 28px 1fr auto; gap: 8px; padding: 6px 10px; border-radius: 10px; font-size: 17px; }
      .lb-row:nth-child(odd) { background: rgba(0,0,0,0.04); }
      .lb-row.me { background: var(--soft); font-weight: 800; }
      .lb-rank { color: #7a5a6a; text-align: right; }
      .lb-init { font-weight: 800; letter-spacing: 2px; }
      .lb-score { font-variant-numeric: tabular-nums; }
      .lb-empty { text-align: center; color: #7a5a6a; padding: 10px; }
      .lb-actions { display: flex; gap: 8px; justify-content: center; margin-top: 14px; flex-wrap: wrap; }
      .lb-input { font: inherit; font-size: 34px; font-weight: 800; letter-spacing: 10px; text-transform: uppercase;
        width: 150px; text-align: center; border: 3px solid var(--soft); border-radius: 14px; padding: 6px; display: block; margin: 8px auto; }
      .lb-email { font: inherit; font-size: 16px; width: 100%; box-sizing: border-box; border: 3px solid var(--soft); border-radius: 12px; padding: 8px; margin-top: 8px; }
      .lb-note { font-size: 13px; color: #7a5a6a; text-align: center; margin-top: 10px; }
      .lb-link { background: none; border: none; color: var(--accentDark); font: inherit; font-size: 13px; text-decoration: underline; cursor: pointer; }
    `;
    document.head.appendChild(css);
    root = document.createElement('div');
    root.className = 'lb-back';
    root.style.display = 'none';
    root.addEventListener('pointerdown', (e) => { if (e.target === root && !modal) close(); });
    // Keep game controls (Space, arrows, M) from firing while the overlay is open.
    root.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape' && !modal) close(); });
    document.body.appendChild(root);
    return root;
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MODE_LABEL = { beginner: 'Beginner', expert: 'Expert' };

  function open(html) {
    ensureRoot();
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--accentDark', theme.accentDark);
    root.style.setProperty('--soft', theme.soft);
    root.innerHTML = `<div class="lb-card">${html}</div>`;
    root.style.display = 'flex';
    api.isOpen = true;
  }
  function close() {
    if (!root) return;
    root.style.display = 'none';
    root.innerHTML = '';
    view = null;
    modal = false;
    api.isOpen = false;
  }
  const $ = (sel) => root.querySelector(sel);

  function signInHtml(reason) {
    return `
      <h2>Leaderboard</h2>
      <p class="lb-sub">${esc(reason)}</p>
      <div class="lb-actions"><button class="lb-btn primary" data-act="google">Sign in with Google</button></div>
      <input class="lb-email" type="email" placeholder="or email me a sign-in link" autocomplete="email">
      <div class="lb-actions"><button class="lb-btn" data-act="email">Send link</button><button class="lb-btn" data-act="close">Close</button></div>
      <p class="lb-note" data-msg></p>`;
  }
  function wireSignIn() {
    $('[data-act="google"]').onclick = async () => {
      try { await load(); await fb.signInWithPopup(fb.auth, new fb.GoogleAuthProvider()); render(view); }
      catch (e) { $('[data-msg]').textContent = e.code === 'auth/popup-closed-by-user' ? '' : 'Sign-in failed. Please try again.'; }
    };
    $('[data-act="email"]').onclick = async () => {
      const addr = $('.lb-email').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(addr)) { $('[data-msg]').textContent = 'Type your email address first.'; return; }
      try {
        await load();
        await fb.sendSignInLinkToEmail(fb.auth, addr, { url: location.origin + location.pathname, handleCodeInApp: true });
        localStorage.setItem(EMAIL_FOR_LINK, addr);
        $('[data-msg]').textContent = 'Check your email for the sign-in link, then open it on this device.';
      } catch (e) { $('[data-msg]').textContent = 'Could not send the link. Please try again.'; }
    };
    $('[data-act="close"]').onclick = close;
  }

  function boardHtml(mode, rows, highlightId) {
    const list = rows.length
      ? rows.map((r, i) => `<div class="lb-row${r.id === highlightId ? ' me' : ''}"><span class="lb-rank">${i + 1}.</span><span class="lb-init">${esc(r.initials)}</span><span class="lb-score">${Number(r.score).toLocaleString()}</span></div>`).join('')
      : '<div class="lb-empty">No scores yet. Be the first!</div>';
    return `
      <h2>${esc(dogName)} Dash Top ${TOP_N}</h2>
      <div class="lb-tabs">${Object.keys(MODE_LABEL).map((m) => `<button class="lb-btn${m === mode ? ' on' : ''}" data-mode="${m}">${MODE_LABEL[m]}</button>`).join('')}</div>
      <div>${list}</div>
      <div class="lb-actions"><button class="lb-btn primary" data-act="close">Close</button></div>
      <p class="lb-note">Signed in as ${esc(user.email || '')} · <button class="lb-link" data-act="signout">Sign out</button></p>`;
  }

  // Show the board for a speed (or sign-in / not-approved screens).
  async function render(v) {
    view = v;
    open('<p class="lb-sub">Loading…</p>');
    try { await load(); } catch (e) { open('<h2>Leaderboard</h2><p class="lb-sub">Couldn\'t reach the leaderboard. Check your connection.</p><div class="lb-actions"><button class="lb-btn" data-act="close">Close</button></div>'); $('[data-act="close"]').onclick = close; return; }
    if (!user) { open(signInHtml('Sign in to see the top scores and add yours.')); wireSignIn(); return; }
    try {
      const rows = await top(v.mode);
      if (view !== v) return;
      open(boardHtml(v.mode, rows, v.highlightId));
      root.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => render({ mode: b.dataset.mode }); });
      $('[data-act="close"]').onclick = close;
      $('[data-act="signout"]').onclick = async () => { await fb.signOut(fb.auth); render({ mode: v.mode }); };
    } catch (e) {
      if (e.code === 'permission-denied') {
        approved = false;
        open(`<h2>Leaderboard</h2><p class="lb-sub">You're signed in as ${esc(user.email || '')}, but this email isn't on the approved list yet. Ask DK to add it.</p>
          <div class="lb-actions"><button class="lb-btn" data-act="signout">Sign out</button><button class="lb-btn primary" data-act="close">Close</button></div>`);
        $('[data-act="signout"]').onclick = async () => { await fb.signOut(fb.auth); render({ mode: v.mode }); };
        $('[data-act="close"]').onclick = close;
      } else {
        console.warn('Leaderboard:', e.code || e);
        open('<h2>Leaderboard</h2><p class="lb-sub">Couldn\'t load the scores. Please try again.</p><div class="lb-actions"><button class="lb-btn" data-act="close">Close</button></div>');
        $('[data-act="close"]').onclick = close;
      }
    }
  }

  // After a run ends: if the player is signed in, approved, and the score makes the top 10,
  // ask for initials and save it. Quietly does nothing otherwise.
  // Returns a promise that settles once the player is done: right away if there's nothing to
  // save, or after they press Save or Skip. game.js won't start a new run until then.
  // `delayMs` lets the crash play out on screen before the window appears.
  async function gameOver({ mode, score, level }, delayMs = 0) {
    if (!localStorage.getItem(WAS_SIGNED_IN) || score <= 0) return;
    try {
      const wait = new Promise((r) => setTimeout(r, delayMs));
      await load();
      if (!user) return;
      const rows = await top(mode);
      await wait;
      const qualifies = rows.length < TOP_N || score > rows[rows.length - 1].score;
      if (!qualifies) return;
      return await askInitials(mode, score, level, rows);
    } catch (e) {
      if (e.code === 'permission-denied') approved = false;
      else console.warn('Leaderboard:', e.code || e);
    }
  }

  function askInitials(mode, score, level, rows) {
    return new Promise((done) => {
      const rank = rows.filter((r) => r.score >= score).length + 1;
      const last = localStorage.getItem('dogdash:initials') || '';
      open(`
        <h2>New top ${TOP_N} score!</h2>
        <p class="lb-sub">${Number(score).toLocaleString()} points · #${rank} on ${esc(dogName)} ${MODE_LABEL[mode]}<br>Enter up to 3 letters:</p>
        <input class="lb-input" maxlength="3" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(last)}">
        <div class="lb-actions"><button class="lb-btn primary" data-act="save">Save</button><button class="lb-btn" data-act="skip">Skip</button></div>
        <p class="lb-note" data-msg></p>`);
      modal = true;
      const input = $('.lb-input');
      input.addEventListener('input', () => { input.value = input.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); });
      setTimeout(() => { input.focus(); input.select(); }, 50);
      const save = async () => {
        const initials = input.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
        if (!initials) { $('[data-msg]').textContent = 'Type at least one letter.'; return; }
        $('[data-act="save"]').disabled = true;
        try {
          localStorage.setItem('dogdash:initials', initials);
          const ref = await fb.addDoc(scoresCol(mode), {
            initials, score: Math.floor(score), level: Math.floor(level || 1), uid: user.uid, created: fb.serverTimestamp(),
          });
          modal = false;
          render({ mode, highlightId: ref.id });   // shows the board; the player closes it when ready
          done();
        } catch (e) {
          console.warn('Leaderboard save:', e.code || e);
          $('[data-act="save"]').disabled = false;
          $('[data-msg]').textContent = 'Could not save your score. Please try again.';
        }
      };
      $('[data-act="save"]').onclick = save;
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
      $('[data-act="skip"]').onclick = () => { close(); done(); };
    });
  }

  const api = {
    isOpen: false,
    init(cfg) {
      dogId = cfg.id; dogName = cfg.name;
      if (cfg.theme) theme = cfg.theme;
      // Arriving from an emailed sign-in link: finish signing in, then show the board.
      const linkLanding = /[?&]mode=signIn/.test(location.search) && /oobCode=/.test(location.search);
      if (linkLanding) {
        load().then(async () => {
          if (!fb.isSignInWithEmailLink(fb.auth, location.href)) return;
          let addr = localStorage.getItem(EMAIL_FOR_LINK);
          if (!addr) addr = prompt('To finish signing in, type the email address the link was sent to:');
          if (!addr) return;
          await fb.signInWithEmailLink(fb.auth, addr, location.href);
          localStorage.removeItem(EMAIL_FOR_LINK);
          history.replaceState(null, '', location.pathname + location.hash);
          render({ mode: cfg.mode || 'beginner' });
        }).catch((e) => console.warn('Leaderboard sign-in link:', e.code || e));
      } else if (localStorage.getItem(WAS_SIGNED_IN)) {
        load().catch(() => {});                    // warm up, so a top score can be saved right away
      }
    },
    show(mode) { render({ mode }); },
    gameOver,
    close,
  };
  return api;
})();

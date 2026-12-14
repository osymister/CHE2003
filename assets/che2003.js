/* CHE2003 virtual labs: shared student, score, lock and score-code logic.
   Loaded in <head> of every page after config.js:
     <script src="../../config.js"></script>
     <script src="../../assets/che2003.js" data-lab="u3f"></script>
   A page without data-lab (home page, instructor portal) gets the API only. */
(function () {
  'use strict';
  const me = document.currentScript;
  const LAB = me && me.dataset.lab || null;
  const BASE = me ? me.src.replace(/assets\/che2003\.js.*$/, '') : './';

  const DEFAULTS = {
    course: 'CHE2003 Unit Operation Laboratory 1', term: '', passMark: 70,
    gating: { u1: true, u2: true, u3f: true, u3m: true, u4: true },
    showCheckValues: false, codeKey: 'che2003', googleForm: { enabled: false, action: '', fields: {} }
  };
  const S = Object.assign({}, DEFAULTS, window.CHE_SETTINGS || {});
  S.gating = Object.assign({}, DEFAULTS.gating, S.gating || {});
  S.googleForm = Object.assign({}, DEFAULTS.googleForm, S.googleForm || {});

  /* ---------- catalogue ---------- */
  const UNITS = [
    { n: 1, title: 'Transport phenomena', hours: 15 },
    { n: 2, title: 'Mechanical separation', hours: 15 },
    { n: 3, title: 'Flow and pressure measurement', hours: 10 },
    { n: 4, title: 'Liquid mixing', hours: 5 }
  ];
  const LABS = {
    u1: { unit: 1, title: 'Viscosity and rheology', sub: 'Lab 1 plate-flow simulation, Lab 2 falling-ball viscometry, Lab 3 concentric-cylinder rheometry',
      path: 'labs/unit1-transport-phenomena/', pre: '#prelab', lock: '#v-sim,#v-visc,#v-rheo,#v-postlab' },
    u2: { unit: 2, title: 'Sedimentation, filtration and particle size', sub: 'Lab 1 sedimentation with tracer and baffle, Lab 2 dead-end and crossflow membrane filtration, Lab 3 particle equivalent diameter',
      path: 'labs/unit2-mechanical-separation/', pre: '#quizzes', lock: '#s-sedimentation,#s-filtration,#s-particle-size,#q-post' },
    u3f: { unit: 3, title: 'Orifice and Venturi meters', sub: 'Lab 1 orifice plate and Venturi meter on a hydraulic bench',
      path: 'labs/flow-measurement/', pre: '#prelab', lock: '#v-rig,#v-analysis,#v-postlab' },
    u3m: { unit: 3, title: 'Marcet boiler', sub: 'Lab 2 saturation pressure and temperature of steam',
      path: 'labs/marcet-boiler/', pre: '#prelab', lock: '#experiment,#results,#postlab' },
    u4: { unit: 4, title: 'Mixing scale-up and power', sub: 'Lab 1 scale-up, Lab 2 flow patterns and power consumption, with tracer mixing time',
      path: 'labs/unit4-liquid-mixing/', pre: '#prelab', lock: '#rigband,section[data-v="scaleup"],section[data-v="power"],section[data-v="postlab"]' }
  };
  const LAB_IDS = Object.keys(LABS);

  /* ---------- storage ---------- */
  const KEY = 'che2003-app-v1', IKEY = 'che2003-instructor';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  let DB = load();
  DB.scores = DB.scores || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { } }
  const isInstructor = () => { try { return localStorage.getItem(IKEY) === '1'; } catch (e) { return false; } };

  function student() { return DB.student || null; }
  function setStudent(name, id) {
    name = String(name || '').replace(/[~|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
    id = String(id || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 20);
    if (!name || !id) return false;
    DB.student = { name, id }; save(); return true;
  }
  function signOut() { delete DB.student; save(); }
  function myScores(id) { id = id || (DB.student && DB.student.id); if (!id) return {}; return DB.scores[id] || (DB.scores[id] = {}); }
  function rec(lab, kind) { const s = myScores()[lab]; return s && s[kind] || null; }
  const pct = r => r && r.total ? 100 * r.best / r.total : 0;
  function prePassed(lab) { return pct(rec(lab, 'pre')) >= S.passMark - 1e-9; }
  function isLocked(lab) { return !!S.gating[lab] && !prePassed(lab) && !isInstructor(); }

  /* Called by each lab when a quiz is submitted (a complete attempt). */
  function score(lab, kind, sc, total) {
    if (!LABS[lab] || (kind !== 'pre' && kind !== 'post') || !(total > 0)) return;
    if (!DB.student) { ensureStudent(); return; }
    sc = Math.max(0, Math.min(total, Math.round(sc)));
    const mine = myScores(), L = mine[lab] || (mine[lab] = {});
    const wasLocked = isLocked(lab);
    const r = L[kind] || (L[kind] = { best: 0, total, first: sc, att: 0 });
    r.att++; r.total = total; r.last = sc;
    if (r.att === 1) r.first = sc;
    if (sc >= r.best) { r.best = sc; r.at = Date.now(); }
    save();
    sendForm(lab, kind, sc, total, r.att);
    if (LAB === lab) {
      applyLocks(); renderBar();
      const p = Math.round(100 * sc / total);
      if (kind === 'pre') {
        if (wasLocked && !isLocked(lab)) toast(`Pre-lab quiz passed with ${sc} / ${total} (${p} %). The lab is now open.`);
        else if (isLocked(lab)) toast(`${sc} / ${total} (${p} %). You need ${S.passMark} % to open the lab. Read the explanations and try again.`);
        else toast(`Pre-lab score saved: ${sc} / ${total}.`);
      } else toast(`Post-lab score saved: ${sc} / ${total} (${p} %). Copy your score code from the bar at the top.`);
    }
  }

  /* ---------- SHA-256 (works on file:// and http too) ---------- */
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  const K = [], H0 = [];
  (function () { let n = 2, c = 0; const isP = k => { for (let d = 2; d * d <= k; d++) if (k % d === 0) return false; return true; };
    while (c < 64) { if (isP(n)) { const fr = x => ((x - Math.floor(x)) * 4294967296) >>> 0; K.push(fr(Math.cbrt(n))); if (c < 8) H0.push(fr(Math.sqrt(n))); c++; } n++; } })();
  function sha256(str) {
    const m = new TextEncoder().encode(str), l = m.length, n = ((l + 9 + 63) >> 6) << 6, b = new Uint8Array(n);
    b.set(m); b[l] = 0x80; const dv = new DataView(b.buffer), bits = l * 8;
    dv.setUint32(n - 4, bits >>> 0); dv.setUint32(n - 8, Math.floor(bits / 4294967296));
    const H = H0.slice(), w = new Int32Array(64);
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2];
        w[i] = (w[i - 16] + (rot(a, 7) ^ rot(a, 18) ^ (a >>> 3)) + w[i - 7] + (rot(c, 17) ^ rot(c, 19) ^ (c >>> 10))) | 0; }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] += a; H[1] += bb; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  /* ---------- score codes ---------- */
  const b64u = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  const sign = (p, key) => sha256((key || S.codeKey) + '|' + p).slice(0, 10);
  function makeCode() {
    const st = DB.student; if (!st) return '';
    const mine = myScores(), parts = [];
    for (const lab of LAB_IDS) for (const k of ['pre', 'post']) { const r = mine[lab] && mine[lab][k];
      if (r) parts.push([lab, k === 'pre' ? 'p' : 'q', r.best, r.total, r.first, r.att].join('.')); }
    const p = ['2', st.id, st.name, Math.floor(Date.now() / 60000).toString(36), parts.join(',')].join('~');
    return 'CHE-' + b64u(p) + '.' + sign(p);
  }
  /* Returns {ok, name, id, time, scores:{lab:{pre:{best,total,first,att},post:{}}}, error} */
  function decode(code, keys) {
    code = String(code || '').trim();
    const m = code.match(/^CHE-([A-Za-z0-9_-]+)\.([0-9a-f]{10})$/);
    if (!m) return { ok: false, error: 'Not a CHE2003 score code' };
    let p; try { p = unb64u(m[1]); } catch (e) { return { ok: false, error: 'Code is damaged' }; }
    const f = p.split('~');
    if (f[0] !== '2' || f.length !== 5) return { ok: false, error: 'Unknown code version' };
    keys = (keys && keys.length ? keys : [S.codeKey]);
    const valid = keys.some(k => sign(p, k) === m[2]);
    const out = { ok: true, valid, id: f[1], name: f[2], time: new Date(parseInt(f[3], 36) * 60000), scores: {} };
    if (f[4]) for (const e of f[4].split(',')) { const [lab, k, best, total, first, att] = e.split('.');
      (out.scores[lab] = out.scores[lab] || {})[k === 'p' ? 'pre' : 'post'] = { best: +best, total: +total, first: +first, att: +att }; }
    return out;
  }

  /* ---------- optional Google Form ---------- */
  function sendForm(lab, kind, sc, total, att) {
    const g = S.googleForm; if (!g || !g.enabled || !g.action || !g.fields) return;
    const st = DB.student, v = { name: st.name, id: st.id, lab: LABS[lab].title + ' (' + lab + ')', quiz: kind === 'pre' ? 'Pre-lab' : 'Post-lab',
      score: sc, total, percent: Math.round(100 * sc / total), attempt: att, code: makeCode() };
    const body = new URLSearchParams();
    for (const [k, entry] of Object.entries(g.fields)) if (entry && v[k] != null) body.append(entry, v[k]);
    try { fetch(g.action, { method: 'POST', mode: 'no-cors', body }).catch(() => { }); } catch (e) { }
  }

  /* ---------- UI (lab pages) ---------- */
  const CSS = `
.che-bar{font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#0f2133;color:#e8eef5;position:relative;z-index:900}
.che-bar .in{max-width:1200px;margin:0 auto;padding:8px 16px;display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}
.che-bar a{color:#fff;text-decoration:none;font-weight:600}.che-bar a:hover{text-decoration:underline}
.che-bar .sp{flex:1 1 auto}.che-bar .pill{border:1px solid #3d566e;border-radius:99px;padding:2px 10px;font-size:13px;white-space:nowrap}
.che-bar .ok{border-color:#3e9b6a;color:#bff0d3}.che-bar .no{border-color:#c98a2e;color:#ffdca8}
.che-bar button,.che-modal button{font:600 13px system-ui,sans-serif;border-radius:6px;padding:5px 12px;cursor:pointer;border:1px solid #6d8aa6;background:#1d3a56;color:#fff}
.che-locked{position:relative!important;min-height:340px}
.che-locked>*:not(.che-lock){filter:blur(4px) grayscale(.6);opacity:.35;pointer-events:none;user-select:none}
.che-lock{position:absolute;inset:0;z-index:800;display:flex;justify-content:center;align-items:flex-start;padding:48px 16px}
.che-lock .card{position:sticky;top:40px;max-width:460px;background:#fff;color:#122;border:1px solid #c7d2dc;border-radius:12px;padding:22px 24px;box-shadow:0 12px 40px rgba(10,30,50,.18);font:15px/1.5 system-ui,sans-serif}
.che-lock h3{margin:0 0 6px;font:700 18px system-ui,sans-serif;color:#122}.che-lock p{margin:0 0 14px;color:#334}
.che-lock a{display:inline-block;background:#0f2133;color:#fff;border-radius:6px;padding:8px 16px;text-decoration:none;font-weight:600}
.che-modal{position:fixed;inset:0;z-index:1000;background:rgba(8,20,32,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:15px/1.5 system-ui,sans-serif}
.che-modal .card{background:#fff;color:#122;border-radius:12px;max-width:520px;width:100%;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.che-modal h3{margin:0 0 8px;font:700 19px system-ui,sans-serif}.che-modal label{display:block;font-weight:600;margin:12px 0 4px;font-size:14px}
.che-modal input,.che-modal textarea{width:100%;box-sizing:border-box;font:15px system-ui,sans-serif;padding:8px 10px;border:1px solid #9fb0c0;border-radius:6px;color:#122;background:#fff}
.che-modal textarea{font:13px ui-monospace,Menlo,Consolas,monospace;height:96px;word-break:break-all}
.che-modal .row{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}.che-modal .err{color:#a3361f;font-size:14px;min-height:1.4em;margin:6px 0 0}
.che-modal button.sec{background:#fff;color:#0f2133}
.che-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:1001;background:#0f2133;color:#fff;padding:12px 18px;border-radius:10px;max-width:min(560px,92vw);font:15px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25)}
`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function injectCSS() { if (document.getElementById('che-css')) return; const s = document.createElement('style'); s.id = 'che-css'; s.textContent = CSS; document.head.appendChild(s); }

  let toastT;
  function toast(t) { let e = document.querySelector('.che-toast'); if (!e) { e = document.createElement('div'); e.className = 'che-toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
    e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, 6000); }

  function modal(html) { const m = document.createElement('div'); m.className = 'che-modal'; m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(m); return m; }

  function ensureStudent(force) {
    if (DB.student && !force) return;
    if (document.querySelector('.che-modal[data-k="who"]')) return;
    const st = DB.student || {};
    const m = modal(`<h3>Who is doing this lab?</h3><p style="margin:0;color:#445">Your name and student ID go on your quiz scores and score code. Use the same ID every time, or your scores will not carry over.</p>
      <form><label for="che-n">Full name</label><input id="che-n" autocomplete="name" required value="${esc(st.name || '')}">
      <label for="che-i">Student ID</label><input id="che-i" autocomplete="off" inputmode="numeric" required value="${esc(st.id || '')}" placeholder="e.g. 2201234">
      <p class="err" aria-live="polite"></p><div class="row">${force && DB.student ? '<button type="button" class="sec" data-x>Cancel</button>' : ''}<button type="submit">Continue</button></div></form>`);
    m.dataset.k = 'who';
    const f = m.querySelector('form');
    f.onsubmit = e => { e.preventDefault(); if (!setStudent(f.querySelector('#che-n').value, f.querySelector('#che-i').value)) { m.querySelector('.err').textContent = 'Enter your name and a student ID (letters and digits only).'; return; }
      m.remove(); syncLabId(); applyLocks(); renderBar(); document.dispatchEvent(new CustomEvent('che:student')); };
    const x = m.querySelector('[data-x]'); if (x) x.onclick = () => m.remove();
    setTimeout(() => f.querySelector('#che-n').focus(), 30);
  }

  function showCode() {
    if (!DB.student) { ensureStudent(); return; }
    const code = makeCode();
    const m = modal(`<h3>Your score code</h3><p style="margin:0;color:#445">This code holds your name, ID and best quiz scores for every lab so far. Paste it at the end of your lab report, or where your instructor asks. Make a new one after each quiz.</p>
      <label for="che-c">Code</label><textarea id="che-c" readonly>${esc(code)}</textarea><div class="row"><button type="button" class="sec" data-x>Close</button><button type="button" data-c>Copy code</button></div>`);
    const ta = m.querySelector('textarea'); ta.onfocus = () => ta.select();
    m.querySelector('[data-x]').onclick = () => m.remove();
    m.querySelector('[data-c]').onclick = e => { ta.select(); const done = () => e.target.textContent = 'Copied';
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, () => { document.execCommand('copy'); done(); }); else { document.execCommand('copy'); done(); } };
    m.onclick = e => { if (e.target === m) m.remove(); };
  }

  function renderBar() {
    if (!LAB) return; let bar = document.querySelector('.che-bar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'che-bar'; document.body.prepend(bar); }
    const st = DB.student, pre = rec(LAB, 'pre'), post = rec(LAB, 'post'), L = LABS[LAB];
    const pill = (lbl, r, passCheck) => r ? `<span class="pill ${passCheck ? (pct(r) >= S.passMark ? 'ok' : 'no') : ''}">${lbl} ${r.best} / ${r.total}</span>` : `<span class="pill">${lbl} not taken</span>`;
    bar.innerHTML = `<div class="in"><a href="${BASE}">← All CHE2003 labs</a><span>Unit ${L.unit} · ${esc(L.title)}</span><a href="${BASE}guide/students/#each" style="font-weight:500">Help</a><span class="sp"></span>
      ${isInstructor() ? '<span class="pill ok">Instructor preview: locks off</span>' : ''}
      ${pill('Pre-lab', pre, true)}${pill('Post-lab', post, false)}
      ${st ? `<span>${esc(st.name)} · ${esc(st.id)}</span><button type="button" data-who>Change</button>` : ''}<button type="button" data-code>Score code</button></div>`;
    bar.querySelector('[data-code]').onclick = showCode;
    const w = bar.querySelector('[data-who]'); if (w) w.onclick = () => ensureStudent(true);
  }

  function applyLocks() {
    if (!LAB) return; const L = LABS[LAB], locked = isLocked(LAB);
    document.querySelectorAll(L.lock).forEach(el => {
      let ov = el.querySelector(':scope>.che-lock');
      if (locked) {
        el.classList.add('che-locked');
        [...el.children].forEach(c => { if (!c.classList.contains('che-lock')) c.setAttribute('inert', ''); });
        if (!ov) { ov = document.createElement('div'); ov.className = 'che-lock'; el.appendChild(ov); }
        ov.innerHTML = `<div class="card"><h3>Locked until you pass the pre-lab quiz</h3><p>Score at least ${S.passMark} % on the pre-lab quiz to open the rig, the analysis and the post-lab quiz. You can retake it; your first score and number of attempts are recorded.</p><a href="${L.pre}">Take the pre-lab quiz</a></div>`;
      } else {
        el.classList.remove('che-locked'); if (ov) ov.remove();
        [...el.children].forEach(c => c.removeAttribute('inert'));
      }
    });
  }

  /* Unit 1 seeds its data from its own student ID box: fill it from the sign-in. */
  function syncLabId() {
    if (LAB !== 'u1' || !DB.student) return; const box = document.getElementById('sid');
    if (box && !box.value.trim()) { box.value = DB.student.id; box.dispatchEvent(new Event('change', { bubbles: true })); }
  }

  window.CHE = { settings: S, LABS, UNITS, LAB_IDS, student, setStudent, signOut, score, rec, pct, prePassed, isLocked, isInstructor,
    makeCode, decode, sha256, showCode, ensureStudent, toast, esc, BASE,
    showCheckValues: () => !!S.showCheckValues || isInstructor(), all: () => DB };

  if (LAB) {
    injectCSS();
    const boot = () => { renderBar(); applyLocks(); syncLabId(); ensureStudent();
      /* labs redraw parts of locked sections; keep new content inert while locked */
      setInterval(() => { if (isLocked(LAB) && document.querySelector(LABS[LAB].lock.split(',').map(s => s + '>:not(.che-lock):not([inert])').join(','))) applyLocks(); }, 1000); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
    window.addEventListener('storage', e => { if (e.key === KEY) { DB = load(); DB.scores = DB.scores || {}; renderBar(); applyLocks(); } });
  } else if (document.body) injectCSS(); else document.addEventListener('DOMContentLoaded', injectCSS);
})();

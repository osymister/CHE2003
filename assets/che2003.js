/* CHE2003 virtual labs: shared student, score, lock and Google Form logic.
   Loaded in <head> of every page after config.js:
     <script src="../../config.js"></script>
     <script src="../../assets/che2003.js" data-lab="u3f"></script>
   A page without data-lab (home page, instructor portal) gets the API only. */
(function () {
  'use strict';
  const me = document.currentScript;
  const LAB = me && me.dataset.lab || null, MANUAL = !!(me && me.dataset.manual);
  const BASE = me ? me.src.replace(/assets\/che2003\.js.*$/, '') : './';

  const DEFAULTS = {
    course: 'CHE2003 Unit Operations Laboratory 1', term: '', passMark: 70,
    gating: {},
    showCheckValues: false, submitMark: null, hubUrl: '',
    quizMinutes: { pre: 30, post: 30 },  /* time limit per quiz attempt, 0 = untimed */
    labs: {}  /* per lab: { on: false to hide it, open: 'YYYY-MM-DDTHH:MM', close: same } in local time */
  };
  const S = Object.assign({}, DEFAULTS, window.CHE_SETTINGS || {});
  S.hubUrl = S.hubUrl || S.scoreUrl || '';
  /* the gradebook link can also be set in this browser during first-time setup */
  try { if (!S.hubUrl && localStorage.getItem('che2003-hub-url')) S.hubUrl = localStorage.getItem('che2003-hub-url'); } catch (e) { }
  const SITE = JSON.parse(JSON.stringify(S)); /* site defaults, before any class settings */

  /* ---------- catalogue ---------- */
  const UNITS = [
    { n: 1, title: 'Transport phenomena', hours: 15 },
    { n: 2, title: 'Mechanical separation', hours: 15 },
    { n: 3, title: 'Flow and pressure measurement', hours: 10 },
    { n: 4, title: 'Liquid mixing', hours: 5 }
  ];
  /* One entry per lab. quiz = pre-lab quiz container (locked until the manual is read);
     lock = parts locked until the pre-lab quiz is passed; ex = exercise number shown on the manual.
     Quiz timer: tq = what stays hidden until Start, rst = the quiz engine's new-attempt button (clicked on Start),
     fin = its submit button (clicked when time is up).
     {k} is pre or post, {id} the lab id. */
  const TQV = { tq: { pre: '#v-prelab', post: '#v-postlab' } };
  const QB = { rst: '#che-{k}-new', fin: '#che-{k}-go' };   /* the shared quiz engine's buttons */
  const U1 = { pre: '#prelab', quiz: '#v-prelab', ...TQV, ...QB },
    U2 = { pre: '#quizzes', quiz: '#q-pre', tq: { pre: '#q-pre', post: '#q-post' }, ...QB },
    U3 = { pre: '#prelab', quiz: '#v-prelab', ...TQV, ...QB },
    U4 = { pre: '#prelab', quiz: 'section[data-v="prelab"]', tq: { pre: 'section[data-v="prelab"]', post: 'section[data-v="postlab"]' }, ...QB };
  const LABS = {
    u1a: { ...U1, unit: 1, n: 1, title: 'Momentum transport simulation', sub: 'Start-up and steady flow between parallel plates; Newton\'s law and the power-law model',
      path: 'labs/u1-momentum-simulation/', lock: '#v-sim,#v-postlab' },
    u1b: { ...U1, unit: 1, n: 2, title: 'Falling-ball viscometry', sub: 'Viscosity of glycerol-water mixtures from terminal velocity, with wall correction',
      path: 'labs/u1-falling-ball-viscometer/', lock: '#v-visc,#v-postlab' },
    u1c: { ...U1, unit: 1, n: 3, title: 'Rheometry with a concentric-cylinder viscometer', sub: 'Flow curves for Newtonian and non-Newtonian fluids; identify an unknown',
      path: 'labs/u1-rheometry/', lock: '#v-rheo,#v-postlab' },
    u1d: { unit: 1, n: 4, title: 'Rotational viscometry with a Brookfield viscometer', sub: 'Spindle, speed and % torque; viscosity of Newtonian liquids and flow index of shear-thinning ones',
      path: 'labs/u1-brookfield/', pre: '#prelab', quiz: '#prelab', tq: { pre: '#prelab', post: '#postlab' }, ...QB, lock: '#experiment,#results,#postlab' },
    u2a: { ...U2, unit: 2, n: 1, title: 'Sedimentation', sub: 'Batch settling, tracer residence time with and without an inlet baffle, settling efficiency',
      path: 'labs/u2-sedimentation/', lock: '#s-sedimentation,#q-post' },
    u2b: { ...U2, unit: 2, n: 2, title: 'Membrane filtration', sub: 'Dead-end (normal) against crossflow microfiltration',
      path: 'labs/u2-filtration/', lock: '#s-filtration,#q-post' },
    u2c: { ...U2, unit: 2, n: 3, title: 'Particle size and equivalent diameter', sub: 'Falling-particle column: free-falling, Stokes and volume-equivalent diameters',
      path: 'labs/u2-particle-size/', lock: '#s-particle-size,#q-post' },
    u2d: { unit: 2, n: 4, title: 'Sieve analysis of aggregates', sub: 'Grain size distribution of a fine and a coarse aggregate, fineness modulus, grading envelopes',
      path: 'labs/u2-sieve-analysis/', pre: '#prelab', quiz: '#prelab', tq: { pre: '#prelab', post: '#postlab' }, ...QB, lock: '#experiment,#results,#postlab' },
    u2e: { unit: 2, n: 5, title: 'Flow through fixed and fluidised beds', sub: 'Bed pressure drop and expansion against superficial velocity; Ergun equation, minimum fluidising velocity',
      path: 'labs/u2-fluidised-bed/', pre: '#prelab', quiz: '#prelab', tq: { pre: '#prelab', post: '#postlab' }, ...QB, lock: '#experiment,#results,#postlab' },
    u3m: { unit: 3, n: 1, hx: 1, title: 'Marcet boiler', sub: 'Saturation pressure and temperature of steam, Clausius-Clapeyron',
      path: 'labs/marcet-boiler/', pre: '#prelab', quiz: '#prelab', tq: { pre: '#prelab', post: '#postlab' }, ...QB, lock: '#experiment,#results,#postlab' },
    u3f: { unit: 3, n: 2, hx: 4, title: 'Flow measuring apparatus', sub: 'Venturi, orifice and rotameter, with enlargement and bend losses, on a hydraulic bench',
      path: 'labs/flow-measurement/', ...U3, lock: '#v-rig,#v-analysis,#v-postlab' },
    u3l: { unit: 3, n: 3, hx: 8, title: 'Laminar and turbulent flow in a pipe', sub: 'Friction loss in a 3 mm smooth pipe, transition and critical Reynolds number',
      path: 'labs/pipe-friction/', ...U3, lock: '#v-rig,#v-analysis,#v-postlab' },
    u3p: { unit: 3, n: 4, hx: 9, title: 'Centrifugal pump characteristics', sub: 'Head, hydraulic power and efficiency at 60, 70 and 80 rps, affinity laws',
      path: 'labs/centrifugal-pump/', ...U3, lock: '#v-rig,#v-analysis,#v-postlab' },
    u4a: { ...U4, unit: 4, n: 1, title: 'Mixing scale-up', sub: 'Geometric, kinematic and dynamic similarity; scale-up rules between two baffled tanks',
      path: 'labs/u4-scale-up/', lock: '#rigband,section[data-v="scaleup"],section[data-v="postlab"]' },
    u4b: { ...U4, unit: 4, n: 2, title: 'Flow patterns, power consumption and mixing time', sub: 'Power number against Reynolds number for three impellers, baffles, tracer mixing time',
      path: 'labs/u4-power-mixing/', lock: '#rigband,section[data-v="power"],section[data-v="postlab"]' }
  };
  const LAB_IDS = Object.keys(LABS);
  const fillGating = () => LAB_IDS.forEach(k => { if (S.gating[k] == null) S.gating[k] = true; });
  fillGating();
  const exNo = k => LABS[k].unit + '.' + LABS[k].n;  /* unit-based; hx = number of the UTech lab handout */

  /* ---------- availability set by the instructor ----------
     'open' | 'off' (not released) | 'soon' (before its open time) | 'closed' (after its close time) */
  S.labs = S.labs || {};
  const tParse = v => { const t = v ? Date.parse(v) : NaN; return isNaN(t) ? null : t; };
  function avail(k) {
    const a = S.labs[k] || {}, now = Date.now(), o = tParse(a.open), c = tParse(a.close);
    if (a.on === false) return { st: 'off' };
    if (o != null && now < o) return { st: 'soon', at: o, close: c };
    if (c != null && now > c) return { st: 'closed', at: c };
    return { st: 'open', close: c };
  }
  const fmtWhen = t => new Date(t).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  /* ---------- storage ---------- */
  const KEY = 'che2003-app-v1', IKEY = 'che2003-instructor';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  let DB = load();
  DB.scores = DB.scores || {};
  DB.codes = DB.codes || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { } }
  /* Instructor preview: the portal stores a preview token ("P." + 32 characters) issued by the gradebook to a
     logged-in instructor. Pages start in preview and check the token with the gradebook straight away; a token
     that is not confirmed (wrong, expired or offline) turns preview off and reloads. Without a gradebook
     (first-time setup only) the old on/off switch still works. Preview never submits scores. */
  const PV = (() => { try { return localStorage.getItem(IKEY) || ''; } catch (e) { return ''; } })();
  let IV = /^P\.[A-Z0-9]{32}$/.test(PV) && (() => { try { return sessionStorage.getItem('che2003-pv-off') !== PV; } catch (e) { return true; } })();
  const isInstructor = () => IV || (PV === '1' && !hubOn());
  function verifyPreview() {
    if (!IV) return;
    if (!hubOn()) { IV = false; return; }
    hubPost({ action: 'preview', auth: PV }).then(j => {
      if (j && j.ok) return;
      try { if (j && j.error === 'login') localStorage.removeItem(IKEY); else sessionStorage.setItem('che2003-pv-off', PV); } catch (e) { }
      location.reload();
    });
  }

  /* older saves held one "name" field: split it so first/last name both exist */
  if (DB.student && DB.student.name && !DB.student.last) { const p = DB.student.name.split(' '); DB.student.last = p.length > 1 ? p.pop() : ''; DB.student.first = p.join(' '); }
  function student() { return DB.student || null; }

  /* ---------- class codes ----------
     With a gradebook connected, every student belongs to a class. The class's settings (pass marks,
     locks, which labs are released and when) come from the gradebook and are cached for offline use. */
  const hubOn = () => /^https:\/\/script\.google(usercontent)?\.com\//.test(S.hubUrl || '') || /^http:\/\/localhost(:\d+)?\//.test(S.hubUrl || '');
  const cleanCls = v => String(v || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20);
  function applyClass() {
    const c = DB.cls, st = DB.student;
    ['passMark', 'submitMark', 'showCheckValues', 'gating', 'labs', 'quizMinutes', 'report', 'showAnswers', 'quizAttempts'].forEach(k => S[k] = JSON.parse(JSON.stringify(SITE[k] == null ? null : SITE[k])));
    S.gating = S.gating || {}; S.labs = S.labs || {};
    if (c && st && c.code === st.cls && c.settings) {
      const x = c.settings;
      ['passMark', 'submitMark', 'showCheckValues'].forEach(k => { if (x[k] != null) S[k] = x[k]; });
      Object.assign(S.gating, x.gating || {}); Object.assign(S.labs, x.labs || {});
      if (x.quizMinutes) S.quizMinutes = Object.assign({}, S.quizMinutes, x.quizMinutes);
      if (x.report) S.report = x.report;
      if (x.showAnswers != null) S.showAnswers = !!x.showAnswers;
      if (x.quizAttempts) S.quizAttempts = Object.assign({}, x.quizAttempts);
    }
    fillGating();
  }
  async function checkClass(code) {
    code = cleanCls(code); if (!code) return { ok: false, error: 'class' };
    try { const r = await fetch(S.hubUrl + (S.hubUrl.includes('?') ? '&' : '?') + 'class=' + encodeURIComponent(code)); return await r.json(); }
    catch (e) { return { ok: false, error: 'offline' }; }
  }
  async function refreshClass() {
    const st = DB.student; if (!hubOn() || !st || !st.cls) return;
    const j = await checkClass(st.cls);
    if (j.ok) { DB.cls = Object.assign(j.cls, { at: Date.now() }); save(); applyClass(); document.dispatchEvent(new CustomEvent('che:class')); ensureCode(); }
    else if (j.error === 'class') { DB.cls = null; st.cls = ''; save(); applyClass(); document.dispatchEvent(new CustomEvent('che:class')); }
  }
  const needsClass = () => hubOn() && !isInstructor() && !!DB.student && !DB.student.cls;
  applyClass();
  const clean = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  function setStudent(first, last, id, cls) {
    first = clean(first); last = clean(last);
    id = String(id || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 20);
    if (!first || !last || !id) return false;
    DB.student = { first, last, name: first + ' ' + last, id, cls: cls && cls.code || '' };
    if (cls && cls.code) DB.cls = Object.assign({}, cls, { at: Date.now() });
    save(); applyClass(); return true;
  }
  /* Sign in from a form: checks the class code with the gradebook first. Resolves to '' or an error message. */
  async function signIn(first, last, id, code, rc) {
    if (!clean(first) || !clean(last) || !String(id || '').replace(/[^A-Za-z0-9-]/g, '')) return 'Enter your first and last name and a student ID (letters and digits only).';
    /* instructor preview: any ID, kept in this browser only, to see that student's data and check values */
    if (!hubOn() || isInstructor()) { setStudent(first, last, id); return ''; }
    if (!cleanCls(code)) return 'Enter the class code your instructor gave you.';
    const j = await checkClass(code);
    if (!j.ok) return j.error === 'offline' ? 'Could not check the class code: you seem to be offline. Connect to the internet and try again.' : 'That class code was not found. Check it with your instructor.';
    /* recovery code: typed, or kept in this browser only for the student who is signed in now */
    const sid = String(id).replace(/[^A-Za-z0-9-]/g, '').slice(0, 20), key = sid.toUpperCase();
    const same = !!DB.student && DB.student.id.toUpperCase() === key;
    rc = cleanRc(rc) || (same ? DB.codes[key] || '' : '');
    const busy = 'The gradebook is busy. Wait a minute and try again.', off = 'Could not reach the gradebook: you seem to be offline.';
    if (rc) {
      const r = await hubPost({ action: 'restore', id: sid, code: rc, cls: j.cls.code });
      if (!r.ok) return r.error === 'offline' ? off : r.error === 'busy' ? busy : r.error === 'locked' ? 'Too many wrong recovery codes. Wait 15 minutes, or ask your instructor for a new code.' : r.error === 'unknown' ? 'No one has signed in with that student ID yet. Leave the recovery code empty.' : 'That recovery code does not match this student ID. Check it, or ask your instructor for a new one.';
      if (!same) await leave();
      setStudent(first, last, id, j.cls); DB.codes[key] = rc; mergeRestore(r); unstash(key); save(); switched = !same; return '';
    }
    const r = await hubPost({ action: 'register', id: sid, cls: j.cls.code, first: clean(first), last: clean(last) });
    if (!r.ok) return r.error === 'offline' ? off : r.error === 'busy' ? busy : r.error === 'roster' ? 'This student ID is not on the class list for that class code. Check your ID, or ask your instructor to add you.' : r.error === 'full' ? 'This class is full. Ask your instructor to add a class list.' : 'Could not sign you in. Check the class code with your instructor.';
    if (r.exists) return 'This student ID has been used before, on this or another device. Enter your recovery code (you were shown it the first time you signed in). Lost it? Ask your instructor for a new one.';
    if (!same) await leave();
    setStudent(first, last, id, j.cls); DB.codes[key] = r.code; save(); switched = !same; setTimeout(() => showRecovery(r.code, true), 50); return '';
  }
  let switched = false;   /* a different student signed in: lab pages reload so the rig shows their own data */
  const cleanRc = v => { const x = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return x.length === 8 ? x.slice(0, 4) + '-' + x.slice(4) : ''; };
  async function hubPost(o) {
    try { const r = await fetch(S.hubUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) }); return await r.json(); }
    catch (e) { return { ok: false, error: 'offline' }; }
  }
  verifyPreview();
  function recoveryCode() { return DB.student ? DB.codes[DB.student.id.toUpperCase()] || '' : ''; }
  function showRecovery(code, isNew) {
    code = code || recoveryCode(); if (!code) return;
    document.querySelectorAll('.che-modal[data-k="rc"]').forEach(m => m.remove());
    const m = modal(`<h3>${isNew ? 'Your recovery code' : 'Recovery code'}</h3><p style="margin:0 0 10px;color:#445">${isNew ? 'Write this down or take a screenshot. ' : ''}On another phone, tablet or laptop, sign in with your student ID and this code to get back your grades and progress. Keep it to yourself.</p>
      <div style="font:700 28px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;text-align:center;padding:12px;border:2px dashed #9fb0c0;border-radius:8px">${esc(code)}</div>
      <p style="margin:10px 0 0;color:#445;font-size:13px">You can see it again on the front page under <b>Recovery code</b>. Lost it? Your instructor can give you a new one.</p><div class="row"><button type="button" data-x>I have saved it</button></div>`);
    m.dataset.k = 'rc'; m.querySelector('[data-x]').onclick = () => m.remove();
  }
  /* bring back grades and progress from the gradebook, keeping whatever is better locally */
  function mergeRestore(r) {
    const mine = myScores(), p = r.progress || {}, rs = p.scores || {};
    Object.keys(rs).forEach(lab => { if (!LABS[lab]) return; const L = mine[lab] || (mine[lab] = {}), R = rs[lab] || {};
      ['pre', 'post'].forEach(k => { if (R[k] && (!L[k] || R[k].best > L[k].best)) L[k] = R[k]; });
      if (R.manual && !L.manual) L.manual = R.manual;
      if (R.timer && !L.timer) L.timer = R.timer; });
    (r.subs || []).forEach(x => { if (!LABS[x.lab] || !(x.total > 0)) return; const L = mine[x.lab] || (mine[x.lab] = {});
      const at = Date.parse(x.at) || Date.now();
      if (!L[x.quiz] || L[x.quiz].best < x.score) L[x.quiz] = { best: x.score, total: x.total, first: x.first, att: x.attempts || 1, last: x.score, at };
      const q = L[x.quiz]; if (!q.sub || q.sub.best < x.score) q.sub = { k: 'restored-' + at, best: x.score, at }; });
    const labs = p.labs || {}; Object.keys(labs).forEach(k => { try { if (localStorage.getItem(k) == null) localStorage.setItem(k, labs[k]); } catch (e) { } });
    save();
  }
  /* keep a copy of this student's progress in the gradebook, so another device can restore it */
  const SKIP = new Set([KEY, 'che2003-outbox-v2', IKEY, 'che2003-hub-url', 'che2003-ic', 'che2003-gh-token', 'che2003-gh-repo']);
  const isLabKey = k => (/^che2003-/.test(k) && !SKIP.has(k) && !/^che2003-stash-/.test(k)) || /^u4[ab](pre|post)$/.test(k);
  function labData() { const labs = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (isLabKey(k)) labs[k] = localStorage.getItem(k); } } catch (e) { } return labs; }
  async function backupNow() {
    const st = DB.student, rc = recoveryCode(); if (!st || !rc || !hubOn() || !st.cls || isInstructor()) return false;
    let progress = { scores: myScores(), labs: labData() };
    if (JSON.stringify(progress).length > 44000) progress = { scores: myScores() };
    const r = await hubPost({ action: 'saveProgress', id: st.id, code: rc, cls: st.cls, first: st.first, last: st.last, progress });
    return !!(r && r.ok);
  }
  let backupT = null;
  function backup() { clearTimeout(backupT); backupT = setTimeout(backupNow, 2500); }
  /* Signing out (or another student signing in) on a shared computer: back up, then remove this
     student's code, scores and lab readings from the browser. Offline, they are set aside under the
     student's ID instead and come back when that student signs in here again. */
  async function leave() {
    const st = DB.student; if (!st) return;
    clearTimeout(backupT);
    const key = st.id.toUpperCase(), ok = await backupNow(), labs = labData();
    if (!ok && (Object.keys(labs).length || DB.scores[st.id])) { try { localStorage.setItem('che2003-stash-' + key, JSON.stringify({ labs, scores: DB.scores[st.id] || {} })); } catch (e) { } }
    Object.keys(labs).forEach(k => { try { localStorage.removeItem(k); } catch (e) { } });
    delete DB.codes[key]; delete DB.scores[st.id]; delete DB.student; save();
  }
  function unstash(key) {
    let x = null; try { x = JSON.parse(localStorage.getItem('che2003-stash-' + key)); } catch (e) { }
    if (!x) return;
    Object.keys(x.labs || {}).forEach(k => { try { localStorage.setItem(k, x.labs[k]); } catch (e) { } });
    mergeRestore({ progress: { scores: x.scores || {} } });
    try { localStorage.removeItem('che2003-stash-' + key); } catch (e) { }
  }
  /* students who signed in before recovery codes existed get one now */
  let codeAsked = false;
  async function ensureCode() {
    const st = DB.student; if (codeAsked || !st || !st.cls || !hubOn() || isInstructor() || recoveryCode()) return; codeAsked = true;
    const r = await hubPost({ action: 'register', id: st.id, cls: st.cls, first: st.first, last: st.last });
    if (r.ok && r.code) { DB.codes[st.id.toUpperCase()] = r.code; save(); showRecovery(r.code, true); }
    else if (r.ok && r.exists) {
      delete DB.student; save(); ensureStudent();
      const m = document.querySelector('.che-modal[data-k="who"]'); if (!m) return;
      [['#che-f', st.first], ['#che-l', st.last], ['#che-i', st.id], ['#che-c', st.cls]].forEach(([q, v]) => { const el = m.querySelector(q); if (el) el.value = v || ''; });
      m.querySelector('.err').textContent = 'This student ID has been used on another device. Enter your recovery code to carry on here. Lost it? Ask your instructor for a new one.';
      const rc = m.querySelector('#che-r'); if (rc) rc.focus();
    }
  }
  async function signOut() { if (hubOn() && !isInstructor()) await leave(); else { delete DB.student; save(); } }
  function myScores(id) { id = id || (DB.student && DB.student.id); if (!id) return {}; return DB.scores[id] || (DB.scores[id] = {}); }
  function rec(lab, kind) { const s = myScores()[lab]; return s && s[kind] || null; }
  const pct = r => r && r.total ? 100 * r.best / r.total : 0;
  function prePassed(lab) { return pct(rec(lab, 'pre')) >= S.passMark - 1e-9; }
  function manualRead(lab) { const s = myScores()[lab]; return !!(s && s.manual) || isInstructor(); }
  function markManual(lab) { if (!DB.student) return; const mine = myScores(), L = mine[lab] || (mine[lab] = {}); if (!L.manual) L.manual = Date.now(); save(); backup(); }
  function isLocked(lab) { return !!S.gating[lab] && !prePassed(lab) && !isInstructor(); }

  /* ---------- quiz timer ----------
     Every quiz attempt is timed from the moment the student presses Start (30 min unless the class
     says otherwise; 0 = untimed). The start time is stored with the scores, so the clock keeps running
     while the page is closed or the manual is open. When time is up the attempt is marked as it stands. */
  const tLimit = kind => { if (isInstructor()) return 0; const q = S.quizMinutes || {}, m = q[kind] == null ? 30 : +q[kind]; return m > 0 ? m * 60000 : 0; };
  function timers(lab) { const mine = myScores(), L = mine[lab || LAB] || (mine[lab || LAB] = {}); return L.timer || (L.timer = {}); }
  /* 'off' (untimed) | 'none' (no attempt started) | 'run' | 'done' (last attempt finished) */
  function tState(kind) { if (!tLimit(kind)) return 'off'; if (!DB.student) return 'none'; const t = (myScores()[LAB] || {}).timer, T = t && t[kind]; return !T ? 'none' : T.done ? 'done' : 'run'; }
  const tLeft = kind => { const T = timers()[kind]; return T.start + T.limit - Date.now(); };
  const fmtDur = ms => { const s = Math.round(Math.max(0, ms) / 1000), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
  const qName = kind => kind === 'pre' ? 'pre-lab' : 'post-lab';
  const fill = (t, kind) => t.replace(/\{k\}/g, kind).replace(/\{id\}/g, LAB);
  let forcing = false;

  /* Called by each lab when a quiz is submitted (a complete attempt). */
  function score(lab, kind, sc, total) {
    if (!LABS[lab] || (kind !== 'pre' && kind !== 'post') || !(total > 0)) return false;
    if (!DB.student) { ensureStudent(); return false; }
    sc = Math.max(0, Math.min(total, Math.round(sc)));
    /* a timed quiz only counts inside a started attempt */
    let tm = null;
    if (LAB === lab && tLimit(kind)) {
      const T = timers(lab)[kind];
      if (!T || T.done) { toast(`Press Start to begin a timed attempt of the ${qName(kind)} quiz. This answer was not recorded.`); applyLocks(); tick(); return false; }
      const el = Date.now() - T.start;
      tm = { ms: forcing ? Math.min(el, T.limit) : el, limit: T.limit };
      Object.assign(T, { done: Date.now(), time: tm.ms, sc, total, auto: forcing });
    }
    const mine = myScores(), L = mine[lab] || (mine[lab] = {});
    const wasLocked = isLocked(lab);
    const r = L[kind] || (L[kind] = { best: 0, total, first: sc, att: 0 });
    r.att++; r.total = total; r.last = sc;
    if (r.att === 1) r.first = sc;
    if (sc >= r.best) { r.best = sc; r.at = Date.now(); if (tm) { r.time = tm.ms; r.tlimit = tm.limit; } else { delete r.time; delete r.tlimit; } }
    if (tm) { r.lastTime = tm.ms; r.limit = tm.limit; }
    save(); backup();
    if (LAB === lab) {
      applyLocks(); renderBar(); tick();
      const p = Math.round(100 * sc / total), st = subState(lab, kind), up = forcing ? 'Time is up. ' : '';
      const hint = () => st === 'ready' || st === 'improved' ? ' Press "Submit to instructor" in the top bar to send it.' : st === 'below' ? ` You can submit it once you reach ${subMark()} %.` : '';
      if (kind === 'pre') {
        if (wasLocked && !isLocked(lab)) toast(up + `Pre-lab quiz passed with ${sc} / ${total} (${p} %). The lab is now open.${hint()}`);
        else if (isLocked(lab)) toast(up + `${sc} / ${total} (${p} %). You need ${S.passMark} % to open the lab. Revise the manual and try again.`);
        else toast(up + `Pre-lab score saved: ${sc} / ${total}.${hint()}`);
      } else toast(up + `Post-lab score saved: ${sc} / ${total} (${p} %).${hint()}`);
    }
    return true;
  }

  /* ---------- submitting scores to the instructor ----------
     A student can submit a quiz once its best score reaches the submit mark. A submission is
     queued in localStorage, then POSTed (JSON as text/plain, no preflight) to the instructor's
     Apps Script web app, which appends one row to the Attempts sheet and answers with the keys it
     stored. Unsent items survive reloads and are retried on load and when the browser is online. */
  const QKEY = 'che2003-outbox-v2';
  const storeOn = () => hubOn() && !!(DB.student && DB.student.cls);
  const subMark = () => S.submitMark == null ? S.passMark : S.submitMark;
  function outbox() { try { return JSON.parse(localStorage.getItem(QKEY)) || []; } catch (e) { return []; } }
  function setOutbox(q) { try { localStorage.setItem(QKEY, JSON.stringify(q)); } catch (e) { } }
  function canSubmit(lab, kind) { const r = rec(lab, kind); return !!r && pct(r) >= subMark() - 1e-9; }
  /* 'none' | 'below' | 'ready' | 'sent' | 'pending' | 'improved' */
  function subState(lab, kind) {
    const r = rec(lab, kind); if (!r) return 'none'; if (!canSubmit(lab, kind)) return 'below';
    if (!r.sub) return 'ready'; if (r.sub.best < r.best) return 'improved';
    return outbox().some(x => x.k === r.sub.k) ? 'pending' : 'sent';
  }
  function submit(lab, kind) {
    if (isInstructor()) { toast('Instructor preview: scores are not sent to the gradebook.'); return false; }
    if (!DB.student || !canSubmit(lab, kind)) return false;
    const st = DB.student, r = rec(lab, kind), k = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    r.sub = { k, best: r.best, at: Date.now() }; save();
    const q = outbox().filter(x => !(x.v.id === st.id && x.v.lab === lab && x.v.quiz === kind));
    q.push({ k, v: { cls: st.cls || '', rc: recoveryCode(), firstname: st.first, lastname: st.last, id: st.id, lab, labTitle: LABS[lab].title + ' (U' + LABS[lab].unit + ')', quiz: kind,
      score: r.best, total: r.total, percent: Math.round(1000 * r.best / r.total) / 10, firstscore: r.first, attempts: r.att, submitted: new Date().toISOString(),
      time: r.time != null ? Math.round(r.time / 6000) / 10 : undefined, limit: r.tlimit ? Math.round(r.tlimit / 60000) : undefined } });
    setOutbox(q); renderBar(); return flush(true);
  }
  let flushing = false;
  async function flush(announce) {
    if (flushing || !storeOn() || isInstructor()) return 0; const q = outbox(); if (!q.length) return 0; flushing = true;
    let ok = false, j_rej = false, j_ref = false, j_busy = false, j_why = '';
    try {
      const r = await fetch(S.hubUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ items: q.map(x => Object.assign({ k: x.k }, x.v)) }) });
      const j = await r.json();
      if (j && j.ok) { const done = new Set(j.done || []); setOutbox(outbox().filter(x => !done.has(x.k))); ok = true;
        if ((j.rejected || []).length) { ok = false; j_rej = true; announce = true; refreshClass(); }
        if ((j.refused || []).length) { ok = false; announce = true; const w = j.why || {}, rs = j.refused.map(k => w[k] || 'code');
          const RULE = { closed: 'this lab is not open for your class (it may have closed)', attempts: 'you have used more attempts than your class allows', total: 'the quiz did not match this lab', lab: 'the quiz did not match this lab', busy: 'too many submissions today; try again tomorrow' };
          const rule = rs.find(r => RULE[r]); if (rule) j_why = RULE[rule]; else j_ref = true; } }
      else if (j && j.error === 'busy') j_busy = true;
    } catch (e) { }
    flushing = false; renderBar(); document.dispatchEvent(new CustomEvent('che:sent'));
    if (announce) toast(ok ? 'Sent. Your instructor now has this score.' : j_why ? `Not accepted: ${j_why}. Ask your instructor if this is wrong.` : j_ref ? 'Not accepted: the gradebook could not confirm your recovery code. Press Not you? on the front page, sign in again with your student ID and recovery code, then resubmit.' : j_busy ? 'The gradebook is busy. Your score is saved here and will be sent the next time you open a lab online.' : j_rej ? 'Not accepted: your class code is no longer active. Ask your instructor for the current code, then sign in again with it and resubmit.' : 'Saved, but not sent yet: no connection to the gradebook. It sends by itself the next time you open a lab online on this computer.');
    return ok;
  }
  window.addEventListener('online', () => flush(false));

  /* ---------- UI (lab pages) ---------- */
  const CSS = `
.che-bar{font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#0f2133;color:#e8eef5;position:relative;z-index:900}
.che-bar .in{max-width:1200px;margin:0 auto;padding:8px 16px;display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}
.che-bar a{color:#fff;text-decoration:none;font-weight:600}.che-bar a:hover{text-decoration:underline}
.che-bar .sp{flex:1 1 auto}.che-bar .pill{border:1px solid #3d566e;border-radius:99px;padding:2px 10px;font-size:13px;white-space:nowrap}
.che-bar .ok{border-color:#3e9b6a;color:#bff0d3}.che-bar .che-man.new{background:#c98a2e;color:#1a1200;border-radius:6px;padding:3px 10px}
#che-manual-confirm{margin:28px 0 8px;padding:16px 18px;border:2px solid #0f2133;border-radius:8px;font-family:system-ui,sans-serif}#che-manual-confirm p{margin:0 0 10px}.che-mdone{color:#1d7a4c;font-weight:600}
.che-mbtn{display:inline-block;font:600 15px system-ui,sans-serif;background:#0f2133;color:#fff!important;border:0;border-radius:6px;padding:9px 18px;cursor:pointer;text-decoration:none}
@media print{.che-bar,#che-manual-confirm,.che-toast,.che-steps{display:none!important}}
.che-report{max-width:1200px;margin:36px auto 0;padding:0 16px;box-sizing:border-box;clear:both;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#0f2133}
.che-report>*{max-width:none}.che-report{overflow-wrap:anywhere}
.che-report h3{margin:0 0 6px;font-size:18px}.che-report p{margin:6px 0}
#che-report .che-rdue{color:#0f2133}#che-report .che-rdue.late{color:#a3361f}#che-report .che-rextra{border-left:3px solid #c98a2e;padding-left:10px}
.che-rbtns{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}.che-rmsg{color:#445;font-size:14px}
.che-report .che-mbtn{font:600 15px system-ui,-apple-system,"Segoe UI",sans-serif;background:#0f2133;color:#fff;border:0;border-radius:8px;padding:10px 16px;cursor:pointer}
#che-report .che-rub{margin:10px 0}#che-report .che-rub summary{cursor:pointer;font-weight:600}
#che-report .che-rubw{overflow-x:auto}#che-report .che-rub table{border-collapse:collapse;width:100%;margin-top:6px;font-size:14px}
#che-report .che-rub th,#che-report .che-rub td{border:1px solid #c7d2dc;padding:6px 8px;text-align:left;vertical-align:top}
#che-report .che-rub th{background:#eef2f6}#che-report .che-rub td:first-child{font-weight:600;white-space:nowrap}#che-report .che-rub .mk{text-align:right;white-space:nowrap}#che-report .che-rub .tot td{font-weight:700;background:#f6f8fa}.che-rnote{font-size:13px;color:#556}
@media (max-width:420px){#che-report .che-rub td:first-child{white-space:normal}}
@media print{.che-rbtns{display:none!important}}
.che-qz{font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#0f2133}
.che-qz .che-q{border:1px solid #d6dee6;border-radius:10px;padding:12px 14px;margin:0 0 12px;background:#fff;min-width:0}
.che-qz legend{padding:0;margin-bottom:6px;font-weight:500;float:left;width:100%}.che-qz legend+*{clear:both}
.che-qz .che-q p{margin:0 0 6px}.che-qz label{display:flex;gap:10px;align-items:flex-start;padding:7px 8px;border-radius:8px;cursor:pointer;margin:2px 0}
.che-qz label:hover{background:#f2f5f8}.che-qz input[type=radio]{width:20px;height:20px;margin:2px 0 0;flex:0 0 auto;accent-color:#0f2133}
.che-qz label.right{background:#e4f3ea}.che-qz label.wrong{background:#fbe6e2}.che-qz em{font-style:normal;font-size:13px;font-weight:600;margin-left:6px;color:#2e7d55}.che-qz label.wrong em{color:#a3361f}
.che-qz .che-q.ok{border-color:#9ccfb2}.che-qz .che-q.bad{border-color:#e3a99c}.che-qz .che-why{margin:8px 0 0;padding:8px 10px;background:#f6f8fa;border-radius:8px;font-size:14.5px}
.che-qz .che-qnum{display:flex;gap:8px;align-items:center;max-width:320px}.che-qz .che-qnum input{flex:1;font:inherit;padding:8px 10px;border:1px solid #a9b8c6;border-radius:8px;min-width:0}
.che-qfoot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:6px}.che-qscore{font-weight:700;font-size:18px;flex-basis:100%}.che-qnote{color:#445;font-size:14.5px;margin:0;flex-basis:100%}
.che-qbtn{font:600 15px system-ui,-apple-system,"Segoe UI",sans-serif;background:#0f2133;color:#fff;border:1px solid #0f2133;border-radius:8px;padding:10px 18px;cursor:pointer}.che-qbtn.sec{background:#fff;color:#0f2133}.che-qmsg{color:#a3361f;font-size:14px}
.che-steps{max-width:1200px;margin:36px auto 44px;padding:0 16px;display:flex;gap:12px;font:15px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;box-sizing:border-box;clear:both}
.che-steps a{flex:0 1 50%;display:block;border:1px solid #c7d2dc;border-radius:10px;padding:12px 16px;background:#fff;color:#0f2133;text-decoration:none;font-weight:600;box-shadow:0 2px 8px rgba(15,33,51,.06)}
.che-steps a:hover{border-color:#0f2133}.che-steps small{display:block;color:#5a6b7c;font-weight:500;font-size:13px;margin-bottom:2px}
.che-steps .nx{margin-left:auto;text-align:right;background:#0f2133;color:#fff;border-color:#0f2133}.che-steps .nx small{color:#c7d6e4}.che-bar .no{border-color:#c98a2e;color:#ffdca8}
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
.che-modal .che-qz label{display:flex;font-weight:400;margin:2px 0;font-size:15px}.che-modal .che-qz input[type=radio]{width:20px;padding:0}.che-modal .che-qz input[type=number]{width:9em}
.che-modal textarea{font:13px ui-monospace,Menlo,Consolas,monospace;height:96px;word-break:break-all}
.che-modal .row{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}.che-modal .err{color:#a3361f;font-size:14px;min-height:1.4em;margin:6px 0 0}
.che-modal button.sec{background:#fff;color:#0f2133}
.che-modal .card{max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box}
.che-srow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 0;border-bottom:1px solid #dde4ea;font-size:14px}.che-sinfo{flex:1 1 220px;min-width:0;overflow-wrap:anywhere}
.che-sst{color:#1d5f8a;font-weight:600}.che-srow button{flex:0 0 auto;font-size:15px!important;padding:8px 18px!important;background:#2e7d55!important;border-color:#3e9b6a!important}
.che-tbar{position:sticky;top:0;z-index:700;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:0 0 14px;padding:10px 14px;background:#fff7e6;border:1px solid #e3b866;border-radius:8px;color:#3a2a00;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}
.che-tbar .sp{flex:1 1 auto}.che-tbar small{flex-basis:100%;color:#6b5a2e}.che-tbar a{color:#0f2133;font-weight:600}.che-tbar b{font-variant-numeric:tabular-nums}
.che-tbar button{font:600 13px system-ui,sans-serif;border-radius:6px;padding:6px 12px;border:1px solid #0f2133;background:#0f2133;color:#fff;cursor:pointer}.che-tbar.low{background:#fde8e4;border-color:#d9826f}
.che-bar b[data-che-clock]{font-variant-numeric:tabular-nums}
.che-drawer{position:fixed;top:0;right:0;bottom:0;width:min(460px,100vw);z-index:950;background:#fff;color:#122;box-shadow:-12px 0 40px rgba(10,30,50,.25);overflow:auto;padding:0 18px 24px;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;box-sizing:border-box}
.che-drawer .hd{position:sticky;top:0;background:#fff;display:flex;align-items:center;padding:14px 0 8px;font-size:17px;border-bottom:1px solid #dde4ea}.che-drawer .sp{flex:1}
.che-drawer .hd button{border:1px solid #c7d2dc;background:#fff;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:15px;color:#122}
.che-drawer p{color:#445;margin:10px 0}.che-drawer a{color:#0f4c81}.che-drawer input{width:100%;box-sizing:border-box;padding:7px 10px;border:1px solid #9fb0c0;border-radius:6px;font:14px system-ui,sans-serif;margin-bottom:8px}
.che-nom{width:100%;max-width:100%;border-collapse:collapse;font-size:14px;table-layout:auto}.che-nom td,.che-nom th{white-space:normal!important;word-break:normal;overflow-wrap:anywhere}.che-nom th,.che-nom td{text-align:left;padding:5px 8px;border-bottom:1px solid #e3e8ee;vertical-align:top}.che-nom th{background:#f2f5f8;font-weight:600}
.che-nom th:first-child{white-space:nowrap!important}.che-nom td:first-child{white-space:nowrap!important;font-family:"Times New Roman",Georgia,serif;font-size:15px}.che-nom td:last-child{white-space:nowrap!important}
#che-nom{margin-top:28px}.che-nomnote{font-size:13px;color:#556}
@media print{.che-drawer{display:none!important}.che-nomnote{display:none}}
.che-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:1001;background:#0f2133;color:#fff;padding:12px 18px;border-radius:10px;max-width:min(560px,92vw);font:15px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25)}
`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function injectCSS() { if (document.getElementById('che-css')) return; const s = document.createElement('style'); s.id = 'che-css'; s.textContent = CSS; document.head.appendChild(s); }

  let toastT;
  function toast(t) { let e = document.querySelector('.che-toast'); if (!e) { e = document.createElement('div'); e.className = 'che-toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
    e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, 6000); }

  function modal(html) {
    const m = document.createElement('div'); m.className = 'che-modal'; m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(m);
    /* keep keyboard focus inside the pop-up */
    const foc = () => [...m.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e => e.offsetParent !== null);
    m.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = foc(); if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
    setTimeout(() => { if (!m.contains(document.activeElement)) { const f = foc(); (f.find(e => e.matches('input,select,textarea')) || f[0] || m.querySelector('.card')).focus?.(); } }, 0);
    return m;
  }

  function ensureStudent(force) {
    if (DB.student && !force && !needsClass()) return;
    if (document.querySelector('.che-modal[data-k="who"]')) return;
    const st = DB.student || {};
    const m = modal(`<h3>Who is doing this lab?</h3><p style="margin:0;color:#445">Your name and student ID are sent with your quiz scores to your instructor. Use the same ID every time, or your scores will not carry over.${needsClass() ? ' <b>Enter your class code below. Codes from a past term no longer work.</b>' : ''}</p>
      <form><div style="display:flex;gap:10px"><div style="flex:1"><label for="che-f">First name</label><input id="che-f" autocomplete="given-name" required value="${esc(st.first || '')}"></div>
      <div style="flex:1"><label for="che-l">Last name</label><input id="che-l" autocomplete="family-name" required value="${esc(st.last || '')}"></div></div>
      <label for="che-i">Student ID</label><input id="che-i" autocomplete="off" inputmode="numeric" required value="${esc(st.id || '')}" placeholder="e.g. 2201234">
      ${hubOn() && !isInstructor() ? `<label for="che-c">Class code</label><input id="che-c" autocomplete="off" autocapitalize="characters" spellcheck="false" required value="${esc(st.cls || '')}" placeholder="from your instructor, e.g. SYM-25S2-K7QMX">
      <label for="che-r">Recovery code <span style="font-weight:400;color:#556">(only if you have used the labs before)</span></label><input id="che-r" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. K7QA-M3XP">` : ''}
      <p class="err" aria-live="polite"></p><div class="row">${force && DB.student ? '<button type="button" class="sec" data-x>Cancel</button>' : ''}<button type="submit">Continue</button></div></form>`);
    m.dataset.k = 'who';
    const f = m.querySelector('form');
    f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector('[type=submit]'); b.disabled = true; m.querySelector('.err').textContent = hubOn() && !isInstructor() ? 'Checking…' : '';
      const err = await signIn(f.querySelector('#che-f').value, f.querySelector('#che-l').value, f.querySelector('#che-i').value, (f.querySelector('#che-c') || {}).value, (f.querySelector('#che-r') || {}).value);
      b.disabled = false; m.querySelector('.err').textContent = err; if (err) return;
      if (switched) { switched = false; location.reload(); return; }
      m.remove(); syncLabId(); afterClass(); document.dispatchEvent(new CustomEvent('che:student')); flush(false); };
    const x = m.querySelector('[data-x]'); if (x) x.onclick = () => m.remove();
    setTimeout(() => f.querySelector('#che-f').focus(), 30);
  }

  const SUBTXT = { none: 'Not taken yet', below: m => `Reach ${m} % to submit`, ready: 'Ready to submit', improved: 'Better score not yet submitted', pending: 'Waiting to send (offline)', sent: 'Submitted' };
  function showSubmit() {
    if (!DB.student) { ensureStudent(); return; }
    document.querySelectorAll('.che-modal[data-k="sub"]').forEach(m => m.remove());
    const L = LABS[LAB];
    const row = kind => { const r = rec(LAB, kind), s = subState(LAB, kind), t = SUBTXT[s];
      return `<div class="che-srow"><div class="che-sinfo"><b>${kind === 'pre' ? 'Pre-lab' : 'Post-lab'} quiz</b><br><span style="color:#556">${r ? `Best ${r.best} / ${r.total} (${Math.round(pct(r))} %)${r.time != null ? ` in ${fmtDur(r.time)} of ${fmtDur(r.tlimit)}` : ''}, first ${r.first}, ${r.att} attempt${r.att > 1 ? 's' : ''}` : ''}</span>
        <br><span class="che-sst">${typeof t === 'function' ? t(subMark()) : t}${s === 'sent' || s === 'pending' ? ` · ${new Date(r.sub.at).toLocaleString()}` : ''}</span></div>
        ${s === 'ready' || s === 'improved' ? `<button type="button" data-go="${kind}">${s === 'improved' ? 'Submit new score' : 'Submit'}</button>` : ''}</div>`; };
    const m = modal(`<h3>Submit to your instructor</h3><p style="margin:0 0 8px;color:#445">${esc(L.title)}. You can submit a quiz once your best score reaches <b>${subMark()} %</b>. Your instructor sees your best score, the time it took, your first score and how many attempts you took. If you improve later, you can submit again.</p>
      <div class="che-srows">${row('pre')}${row('post')}</div>
      <p style="margin:10px 0 0;color:#445;font-size:13px">Submitting as <b>${esc(DB.student.name)}</b>, ID <b>${esc(DB.student.id)}</b>.</p><div class="row"><button type="button" class="sec" data-x>Close</button></div>`);
    m.dataset.k = 'sub';
    m.querySelector('[data-x]').onclick = () => m.remove(); m.onclick = e => { if (e.target === m) m.remove(); };
    m.querySelectorAll('[data-go]').forEach(b => b.onclick = async () => { b.disabled = true; b.textContent = 'Sending…'; await submit(LAB, b.dataset.go); showSubmit(); });
  }
  function renderBar() {
    if (!LAB) return; let bar = document.querySelector('.che-bar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'che-bar'; document.body.prepend(bar); }
    const st = DB.student, pre = rec(LAB, 'pre'), post = rec(LAB, 'post'), L = LABS[LAB];
    const pill = (lbl, r, passCheck) => r ? `<span class="pill ${passCheck ? (pct(r) >= S.passMark ? 'ok' : 'no') : ''}">${lbl} ${r.best} / ${r.total} (${Math.round(pct(r))} %)</span>` : `<span class="pill">${lbl} not taken</span>`;
    bar.innerHTML = `<div class="in"><a href="${BASE}">← All labs</a>${MANUAL ? `<a href="../">← Back to the lab</a>` : `<a href="manual/" class="che-man${manualRead(LAB) ? '' : ' new'}">📘 Lab manual</a>`}<span>Unit ${L.unit} · Exercise ${exNo(LAB)} · ${esc(L.title)}</span><button type="button" data-sym title="Symbols and units used in this exercise">Symbols</button><a href="${BASE}guide/students/" style="font-weight:500">Help</a><span class="sp"></span>
      ${isInstructor() ? '<span class="pill ok">Instructor preview: locks off</span>' : ''}${avail(LAB).close ? `<span class="pill">Closes ${esc(fmtWhen(avail(LAB).close))}</span>` : ''}
      ${['pre', 'post'].filter(k => tState(k) === 'run').map(k => `<span class="pill no">⏱ ${k === 'pre' ? 'Pre-lab' : 'Post-lab'} quiz <b data-che-clock="${k}">${fmtDur(tLeft(k))}</b> left</span>`).join('')}
      ${pill('Pre-lab', pre, true)}${pill('Post-lab', post, false)}
      ${st ? `<span>${esc(st.name)} · ${esc(st.id)}</span><button type="button" data-who>Change</button>` : ''}${st && storeOn() ? `<button type="button" data-sub${['ready', 'improved'].includes(subState(LAB, 'pre')) || ['ready', 'improved'].includes(subState(LAB, 'post')) ? ' style="background:#2e7d55;border-color:#3e9b6a"' : ''}>Submit to instructor</button>` : ''}</div>`;
    const sb = bar.querySelector('[data-sub]'); if (sb) sb.onclick = showSubmit;
    const w = bar.querySelector('[data-who]'); if (w) w.onclick = () => ensureStudent(true);
    bar.querySelector('[data-sym]').onclick = () => document.querySelector('.che-drawer') ? document.querySelector('.che-drawer').remove() : showSymbols();
  }

  function lockOne(el, html) { lockEls(el, !!html, html); }
  function lockEls(sel, locked, html) {
    (typeof sel === 'string' ? document.querySelectorAll(sel) : [sel]).forEach(el => {
      let ov = el.querySelector(':scope>.che-lock');
      if (locked) {
        el.classList.add('che-locked');
        [...el.children].forEach(c => { if (!c.classList.contains('che-lock')) c.setAttribute('inert', ''); });
        if (!ov) { ov = document.createElement('div'); ov.className = 'che-lock'; el.appendChild(ov); }
        if (ov.dataset.h !== html) { ov.innerHTML = html; ov.dataset.h = html; }
      } else if (ov || el.classList.contains('che-locked')) {
        el.classList.remove('che-locked'); if (ov) ov.remove();
        [...el.children].forEach(c => c.removeAttribute('inert'));
      }
    });
  }
  const mLocked = () => !!DB.student && !manualRead(LAB);
  const lockSel = () => { const L = LABS[LAB]; return [L.quiz, L.lock, L.tq.pre, L.tq.post].join(','); };
  /* One overlay per element, most important first: manual not read, pre-lab not passed, quiz not started. */
  function applyLocks() {
    if (!LAB || MANUAL) return; const L = LABS[LAB], want = new Map();
    const put = (sel, on, html) => { if (on) document.querySelectorAll(sel).forEach(el => { if (!want.has(el)) want.set(el, html); }); };
    put(L.quiz, mLocked(), `<div class="card"><h3>Read the lab manual first</h3><p>The pre-lab quiz is based on the manual for this exercise. Open it, read it through, and press <b>I have read this manual</b> at the end. The quiz opens straight after.</p><a href="manual/">Open the lab manual</a></div>`);
    put(L.lock, isLocked(LAB), `<div class="card"><h3>Locked until you pass the pre-lab quiz</h3><p>Score at least ${S.passMark} % on the pre-lab quiz to open the rig, the analysis and the post-lab quiz. You can retake it; your first score and number of attempts are recorded.</p><a href="${mLocked() ? 'manual/' : L.pre}">${mLocked() ? 'Open the lab manual' : 'Take the pre-lab quiz'}</a></div>`);
    ['pre', 'post'].forEach(k => { const m = Math.round(tLimit(k) / 60000);
      put(L.tq[k], tState(k) === 'none', `<div class="card"><h3>${k === 'pre' ? 'Pre-lab' : 'Post-lab'} quiz: ${m} minutes</h3><p>The questions stay hidden until you press Start. From then you have <b>${m} minutes</b>. You can reopen the lab manual during the quiz, but the clock keeps running, even if you close this page. When time is up your answers so far are marked.</p><button type="button" class="che-mbtn" data-che-start="${k}">Start the ${qName(k)} quiz</button></div>`); });
    document.querySelectorAll(lockSel()).forEach(el => lockOne(el, want.get(el)));
  }

  /* A lab that is switched off, not yet open or closed cannot be used (the manual stays readable once closed). */
  function blocked() { if (!LAB || isInstructor()) return null; const a = avail(LAB); return a.st === 'open' || (a.st === 'closed' && MANUAL) ? null : a; }
  function blockPage(a) {
    const L = LABS[LAB];
    const msg = a.st === 'soon' ? `This lab opens on <b>${esc(fmtWhen(a.at))}</b>. Come back then.` : a.st === 'closed' ? `This lab closed on <b>${esc(fmtWhen(a.at))}</b>. You can still read its manual.` : 'Your instructor has not released this lab yet.';
    [...document.body.children].forEach(c => { if (!c.classList.contains('che-bar')) c.setAttribute('inert', ''); });
    const m = modal(`<h3>${a.st === 'closed' ? 'Lab closed' : 'Not available yet'}</h3><p style="margin:0 0 14px;color:#445">${esc(L.title)}. ${msg}</p><div class="row" style="justify-content:flex-start">${a.st === 'closed' ? '<a class="che-mbtn" href="manual/">Read the manual</a>' : ''}${a.st === 'closed' && DB.student && (rec(LAB, 'pre') || rec(LAB, 'post')) ? '<button type="button" class="che-mbtn" data-rev>Review my quiz answers</button>' : ''}<a class="che-mbtn" href="${BASE}">← All labs</a></div>`);
    m.dataset.k = 'closed';
    const rv = m.querySelector('[data-rev]');
    if (rv) rv.onclick = () => {
      /* read-only copy of the last marked attempts, with the answers now released */
      const parts = ['pre', 'post'].map(k => { const z = QZ[k], el = z && document.querySelector(z.el), st = z && DB.student && qzState(k);
        if (!el || !st || !st.marked) return ''; const c = el.cloneNode(true);
        c.querySelectorAll('button, .che-tbar').forEach(b => b.remove()); c.querySelectorAll('input, select, textarea').forEach(i => { i.disabled = true; });
        c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
        return `<h4 style="margin:14px 0 6px">${k === 'pre' ? 'Pre-lab' : 'Post-lab'} quiz, last attempt</h4>${c.innerHTML}`; }).join('');
      const card = m.querySelector('.card'); card.style.maxHeight = '88vh'; card.style.overflow = 'auto'; card.style.maxWidth = '760px';
      card.innerHTML = `<h3>Your quiz answers</h3>${parts || '<p>No marked attempt to show.</p>'}<div class="row" style="justify-content:flex-start;margin-top:12px"><a class="che-mbtn" href="manual/">Read the manual</a><a class="che-mbtn" href="${BASE}">← All labs</a></div>`;
      card.scrollTop = 0;
    };
  }

  /* re-check everything that depends on class settings */
  let blockedNow = false;
  function afterClass() {
    if (!LAB) return; renderBar();
    const b = blocked();
    if (b && !blockedNow) { blockedNow = true; blockPage(b); return; }
    if (blockedNow) return;
    applyLocks(); if (MANUAL) renderManualEnd();
  }

  /* ---------- quiz timer: start, finish, countdown ---------- */
  function startQuiz(kind) {
    if (!DB.student) { ensureStudent(); return; }
    if (tState(kind) !== 'none' && tState(kind) !== 'done') return;
    if (attemptsLeft(LAB, kind) <= 0) { toast(`You have used all ${attemptCap(kind)} attempts at the ${qName(kind)} quiz.`); return; }
    const L = LABS[LAB];
    timers()[kind] = { start: Date.now(), limit: tLimit(kind) }; save(); backup();
    applyLocks();
    try { const b = document.querySelector(fill(L.rst, kind)); if (b) b.click(); } catch (e) { } /* clear the last attempt */
    renderBar(); tick();
    const el = document.querySelector(L.tq[kind]); if (el && el.offsetParent !== null) el.scrollIntoView({ block: 'start' });
  }
  /* time is up: press the lab's own submit button, so unanswered questions count as wrong */
  function finishQuiz(kind) {
    if (tState(kind) !== 'run') return; const L = LABS[LAB];
    forcing = true; window.CHE_FORCE = true;
    try { if (L.fin === 'hook') { if (window.CHE_FINISH) window.CHE_FINISH(kind); } else { const b = document.querySelector(fill(L.fin, kind)); if (b) b.click(); } } catch (e) { }
    forcing = false; window.CHE_FORCE = false;
    if (tState(kind) === 'run') { const T = timers()[kind]; Object.assign(T, { done: Date.now(), time: T.limit, auto: true }); save(); toast(`Time is up for the ${qName(kind)} quiz.`); }
    applyLocks(); renderBar(); tick();
  }
  function banner(kind, st) {
    const el = document.querySelector(LABS[LAB].tq[kind]); if (!el) return;
    let b = el.querySelector(':scope>.che-tbar');
    if (st !== 'run' && st !== 'done') { if (b) b.remove(); return; }
    const T = timers()[kind], key = st + (T.done || T.start) + tLimit(kind);
    if (!b) { b = document.createElement('div'); b.className = 'che-tbar'; el.prepend(b); }
    if (b.dataset.key === key) return; b.dataset.key = key;
    b.innerHTML = st === 'run'
      ? `<span>⏱ <b data-che-clock="${kind}">${fmtDur(tLeft(kind))}</b> left on this ${qName(kind)} attempt</span><span class="sp"></span><a href="manual/" target="_blank" rel="noopener">Reopen the manual ↗</a><small>The clock keeps running while the manual is open. Your answers are kept as you go; when time is up they are marked as they stand.</small>`
      : `<span>Last attempt: <b>${T.sc != null ? `${T.sc} / ${T.total} (${Math.round(100 * T.sc / T.total)} %)` : 'not marked'}</b> in ${fmtDur(T.time)} of ${fmtDur(T.limit)}${T.time > T.limit + 30000 ? ' (over time)' : T.auto ? ' (time ran out)' : ''}.</span><span class="sp"></span>${attemptsLeft(LAB, kind) > 0 ? `<button type="button" data-che-start="${kind}">Start a new attempt (${Math.round(tLimit(kind) / 60000)} min)</button>` : '<span>No attempts left.</span>'}`;
  }
  const warned = {};
  function tick() {
    if (!LAB || !document.body) return; let running = false;
    ['pre', 'post'].forEach(kind => {
      const st = tState(kind);
      document.body.classList.toggle('che-t-' + kind, st !== 'off');
      document.body.classList.toggle('che-td-' + kind, st === 'done');
      if (!MANUAL && !blockedNow) banner(kind, st);
      if (st !== 'run') return;
      const left = tLeft(kind);
      if (left <= 0) {
        if (!MANUAL && !blockedNow) { finishQuiz(kind); return; }
        if (!warned[kind + 0]) { warned[kind + 0] = 1; toast(`Time is up for the ${qName(kind)} quiz. Go back to the lab page: your answers so far will be marked there.`); }
      } else [5, 1].forEach(m => { if (left <= m * 60000 && !warned[kind + m]) { warned[kind + m] = 1; if (left > (m - 1) * 60000 + 1000) toast(`${m} minute${m > 1 ? 's' : ''} left on the ${qName(kind)} quiz.`); } });
      running = true;
      document.querySelectorAll(`[data-che-clock="${kind}"]`).forEach(e => e.textContent = fmtDur(left));
      document.querySelectorAll('.che-tbar').forEach(e => e.classList.toggle('low', left < 5 * 60000));
    });
    /* during an attempt the manual opens in a new tab, so the quiz page stays where it was */
    if (!MANUAL) document.querySelectorAll('a[href="manual/"]').forEach(a => { if (running) { a.target = '_blank'; a.rel = 'noopener'; } else a.removeAttribute('target'); });
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-che-start]'); if (b && LAB && !MANUAL) startQuiz(b.dataset.cheStart); });
  function timerCSS() {
    if (!LAB || MANUAL) return; const L = LABS[LAB], st = document.createElement('style');
    st.textContent = ['pre', 'post'].map(k => `body.che-t-${k} ${fill(L.rst, k)}` + (L.fin === 'hook' ? '' : `,body.che-td-${k} ${fill(L.fin, k)}`)).join(',') + '{display:none!important}';
    document.head.appendChild(st);
  }


  /* ---------- nomenclature: one symbol, one meaning, across every manual, rig and quiz ----------
     [symbol (HTML), meaning, SI unit, labs it appears in ('*' = all)] */
  const NOMEN = [
    ['<i>A</i>, <i>A</i><sub>1</sub>, <i>A</i><sub>2</sub>', 'Cross-sectional or membrane area (Exercise 3.2: inlet and throat areas)', 'm²', 'u2a u2b u2e u3f u3l'],
    ['<i>B</i>', 'Gap between the parallel plates', 'm', 'u1a'],
    ['<i>c</i>', 'Concentration of solids (mass per volume of liquid or filtrate)', 'kg/m³', 'u2a u2b'],
    ['<i>C</i>', 'Impeller clearance above the tank base', 'm', 'u4a u4b'],
    ['<i>C</i><sub>d</sub>', 'Coefficient of discharge', '–', 'u3f'],
    ['<i>C</i><sub>D</sub>', 'Drag coefficient', '–', 'u2c'],
    ['<i>d</i>', 'Particle or ball diameter (sieve aperture in Exercise 2.4)', 'm', 'u1b u2a u2c u2d u2e'],
    ['<i>d</i><sub>v</sub>, <i>d</i><sub>St</sub>', 'Volume-equivalent and Stokes diameters', 'm', 'u2c'],
    ['<i>D</i>', 'Diameter of a pipe, tube or impeller', 'm', 'u1b u3f u3l u3p u4a u4b'],
    ['<i>D</i><sub>t</sub>', 'Tank diameter', 'm', 'u4a u4b'],
    ['<i>E</i>(<i>t</i>)', 'Residence-time distribution', 's⁻¹', 'u2a'],
    ['<i>E</i><sub>a</sub>', 'Activation energy for viscous flow', 'J/mol', 'u1b'],
    ['<i>f</i>', 'Fanning friction factor', '–', 'u3l'],
    ['<i>F</i><sub>D</sub>', 'Drag force', 'N', 'u1b u2c'],
    ['<i>g</i>', 'Acceleration due to gravity: 9.81, or 9.784 at UTech as in the Unit 3 handouts', 'm/s²', '*'],
    ['<i>G</i>', 'Solids flux, <i>c u</i>', 'kg m⁻² s⁻¹', 'u2a'],
    ['<i>h</i>', 'Height, depth or head of liquid (manometer and tapping readings)', 'm', 'u2a u3f u3l u3p'],
    ['<i>h</i><sub>f</sub>, <i>h</i><sub>e</sub>, <i>h</i><sub>b</sub>', 'Head loss: friction, enlargement, bend (Exercises 3.2 and 3.3)', 'm', 'u3f u3l'],
    ['<i>h</i><sub>f</sub>, <i>h</i><sub>g</sub>, <i>h</i><sub>fg</sub>', 'Exercise 3.1 only (as in its handout): specific enthalpy of saturated liquid, of saturated vapour, of vaporisation', 'J/kg', 'u3m'],
    ['<i>H</i>, <i>H</i><sub>0</sub>, <i>H</i><sub>mf</sub>', 'Liquid height in a tank or settling cylinder; bed height in Exercise 2.5 (0 packed, mf at minimum fluidisation)', 'm', 'u2a u2e u4a u4b'],
    ['FM', 'Fineness modulus, Σ cumulative % retained on the standard sieves ÷ 100', '–', 'u2d'],
    ['<i>H</i><sub>m</sub>', 'Manometric (total) head of a pump', 'm', 'u3p'],
    ['<i>i</i>', 'Hydraulic gradient, <i>h</i><sub>f</sub>/<i>L</i>', '–', 'u3l'],
    ['<i>J</i>, <i>J</i><sub>w</sub>', 'Permeate flux; clean-water flux', 'm³ m⁻² s⁻¹', 'u2b'],
    ['<i>K</i>', 'Consistency index (power-law fluid)', 'Pa·sⁿ', 'u1a u1c'],
    ['<i>K</i><sub>e</sub>, <i>K</i><sub>b</sub>', 'Loss coefficients: enlargement, bend', '–', 'u3f'],
    ['<i>K</i><sub>p</sub>', 'Laminar power constant, Np·Re', '–', 'u4a u4b'],
    ['<i>L</i>', 'Length (test section, bob, distance between timing marks)', 'm', 'u1b u1c u3l'],
    ['<i>m</i>', 'Mass', 'kg', 'u2c u2d u2e u3f'],
    ['<i>n</i>', 'Power-law exponent (flow behaviour index; slope of log <i>h</i><sub>f</sub> against log <i>u</i>, or of log torque against log <i>N</i> in Exercise 1.4)', '–', 'u1a u1c u1d u3l'],
    ['<i>N</i>', 'Rotational speed (in rpm on the Brookfield, Exercise 1.4)', 'rev/s', 'u1d u3p u4a u4b'],
    ['<i>N</i><sub>s</sub>', 'Equivalent number of tanks in series', '–', 'u2a'],
    ['Np', 'Power number, <i>W</i>/(ρ<i>N</i>³<i>D</i>⁵)', '–', 'u4a u4b'],
    ['NPSH<sub>A</sub>', 'Net positive suction head available', 'm', 'u3p'],
    ['<i>P</i>, <i>P</i><sub>1</sub>, <i>P</i><sub>2</sub>', 'Pressure (1 suction, 2 delivery)', 'Pa', 'u3p'],
    ['<i>P</i><sub>v</sub>', 'Vapour pressure', 'Pa', 'u3p'],
    ['Δ<i>P</i>', 'Pressure difference (transmembrane pressure in Exercise 2.2; across the bed in Exercise 2.5)', 'Pa', 'u2b u2e u3p'],
    ['<i>p</i>', 'Pressure in Exercise 3.1 (as in its handout: abs, gauge, atm) and in pressure gradients such as d<i>p</i>/d<i>x</i>', 'Pa', 'u1a u3m'],
    ['<i>W</i>', 'Power (<i>W</i><sub>h</sub> hydraulic, <i>W</i><sub>SH</sub> shaft, <i>W</i><sub>i</sub> electrical input); impeller power in Unit 4', 'W', 'u3p u4a u4b'],
    ['<i>q</i>', 'Flow rate per unit width', 'm²/s', 'u1a'],
    ['<i>Q</i>', 'Volumetric flow rate', 'm³/s', 'u2a u2e u3f u3l u3p'],
    ['<i>R</i>', 'Universal gas constant, 8.314', 'J mol⁻¹ K⁻¹', 'u1b'],
    ['<i>R</i><sub>i</sub>, <i>R</i><sub>o</sub>', 'Bob and cup radii', 'm', 'u1c'],
    ['<i>R</i><sub>m</sub>, <i>R</i><sub>c</sub>', 'Membrane and cake resistances', 'm⁻¹', 'u2b'],
    ['Re', 'Reynolds number (written R<sub>e</sub> in the UTech handouts): ρ<i>VD</i>/μ in a pipe, ρ<i>ND</i>²/μ for an impeller', '–', 'u3f u3l u3p u4a u4b'],
    ['Re<sub>p</sub>', 'Particle Reynolds number, ρ<i>u</i><sub>t</sub><i>d</i>/μ', '–', 'u1b u2c'],
    ['<i>s</i>', 'Cake compressibility', '–', 'u2b'],
    ['<i>t</i>', 'Time', 's', '*'],
    ['<i>t</i><sub>h</sub>', 'Hydraulic (nominal) residence time, <i>V</i>/<i>Q</i>', 's', 'u2a'],
    ['<i>t</i><sub>m</sub>', 'Mean residence time from the tracer curve', 's', 'u2a'],
    ['<i>T</i>', 'Temperature (K in equations, °C in tables)', 'K', 'u1b u1d u2a u2b u2c u2e u3m u3p u4a u4b'],
    ['<i>V</i>, <i>V</i><sub>1</sub>', 'Mean flow velocity, <i>Q</i>/<i>A</i> (as in the UTech handouts)', 'm/s', 'u3f u3l u3p'],
    ['<i>u</i>', 'Local velocity in a flow profile', 'm/s', 'u1a'],
    ['<i>u</i><sub>t</sub>', 'Terminal settling velocity', 'm/s', 'u1b u2a u2c'],
    ['<i>u</i><sub>0</sub>', 'Overflow rate (surface loading), <i>Q</i>/<i>A</i>', 'm/s', 'u2a'],
    ['<i>U</i>', 'Speed of the moving plate', 'm/s', 'u1a'],
    ['<i>U</i>, <i>U</i><sub>mf</sub> (Exercise 2.5)', 'Superficial velocity, <i>Q</i>/<i>A</i> of the empty column; at minimum fluidisation', 'm/s', 'u2e'],
    ['<i>u</i><sub>i</sub>, <i>n</i> (Exercise 2.5)', 'Richardson–Zaki intercept velocity and exponent, <i>U</i>/<i>u</i><sub>i</sub> = ε<sup><i>n</i></sup>', 'm/s, –', 'u2e'],
    ['<i>v</i>, <i>v</i><sub>f</sub>, <i>v</i><sub>g</sub>', 'Specific volume (of liquid, of vapour)', 'm³/kg', 'u3m'],
    ['<i>V</i> (Units 2, 4)', 'Volume. No mean velocity appears in these labs, so <i>V</i> keeps its usual meaning there', 'm³', 'u2a u2b u4a'],
    ['<i>y</i>', 'Distance from the fixed plate', 'm', 'u1a'],
    ['α', 'Specific cake resistance', 'm/kg', 'u2b'],
    ['β', 'Ball-to-tube diameter ratio, <i>d</i>/<i>D</i>', '–', 'u1b'],
    ['γ̇', 'Shear rate', 's⁻¹', 'u1a u1c u1d'],
    ['Γ', 'Torque (Γ<sub>dry</sub>: bearing friction torque)', 'N·m', 'u1c u4a u4b'],
    ['η', 'Efficiency (settling efficiency; pump η<sub>o</sub> overall, η<sub>em</sub> electrical-mechanical)', '–', 'u2a u3p'],
    ['θ', 'Water temperature in Exercise 3.3 (as in its handout)', '°C', 'u3l'],
    ['θ<sub>95</sub>', 'Mixing time to 95 % uniformity', 's', 'u4a u4b'],
    ['λ', 'Darcy friction factor, 4<i>f</i>', '–', 'u3l'],
    ['μ', 'Dynamic viscosity', 'Pa·s', '*'],
    ['μ<sub>a</sub>', 'Apparent viscosity, τ/γ̇', 'Pa·s', 'u1a u1c u1d'],
    ['μ<sub>0</sub>', 'Pre-exponential factor in μ = μ<sub>0</sub> exp(<i>E</i><sub>a</sub>/<i>RT</i>)', 'Pa·s', 'u1b'],
    ['ν', 'Kinematic viscosity, μ/ρ', 'm²/s', 'u1a u3l u3p'],
    ['ρ', 'Density of the liquid', 'kg/m³', '*'],
    ['ρ<sub>p</sub>', 'Density of the particle or ball', 'kg/m³', 'u1b u2a u2c u2e'],
    ['ε, ε<sub>0</sub>, ε<sub>mf</sub>', 'Bed voidage (porosity): packed, at minimum fluidisation', '–', 'u2e'],
    ['σ²', 'Variance of the residence-time distribution', 's²', 'u2a'],
    ['τ', 'Shear stress (τ<sub>w</sub> at the wall, τ<sub>y</sub> yield stress)', 'Pa', 'u1a u1c u1d'],
    ['ψ', 'Sphericity', '–', 'u2c u2e'],
    ['Ω', 'Angular speed', 'rad/s', 'u1c']
  ];
  const nomenFor = lab => NOMEN.filter(r => r[3] === '*' || r[3].split(' ').includes(lab));
  const nomenTable = rows => `<table class="che-nom"><thead><tr><th>Symbol</th><th>Meaning</th><th>SI unit</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`;
  function showSymbols(all) {
    document.querySelectorAll('.che-drawer').forEach(d => d.remove());
    const rows = all || !LAB ? NOMEN : nomenFor(LAB), d = document.createElement('aside');
    d.className = 'che-drawer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Nomenclature');
    d.innerHTML = `<div class="hd"><b>Nomenclature</b><span class="sp"></span><button type="button" data-x aria-label="Close">✕</button></div>
      <p>${LAB && !all ? `Symbols used in this exercise, following the UTech lab handouts. <a href="#" data-all>Show every symbol in the course</a>` : `Every symbol used in the CHE2003 virtual labs. ${LAB ? '<a href="#" data-lab>Only this exercise</a>' : ''}`}. Symbols follow the UTech lab handouts; the few exceptions are noted.</p>
      <input type="search" placeholder="Search symbols" aria-label="Search symbols">${nomenTable(rows)}`;
    document.body.appendChild(d);
    d.querySelector('[data-x]').onclick = () => d.remove();
    const a = d.querySelector('[data-all]'); if (a) a.onclick = e => { e.preventDefault(); showSymbols(true); };
    const b = d.querySelector('[data-lab]'); if (b) b.onclick = e => { e.preventDefault(); showSymbols(false); };
    const q = d.querySelector('input'); q.oninput = () => { const v = q.value.trim().toLowerCase(); d.querySelectorAll('tbody tr').forEach(tr => tr.hidden = !!v && !tr.textContent.toLowerCase().includes(v)); };
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { d.remove(); document.removeEventListener('keydown', k); } });
  }
  /* manual pages: the exercise's symbols, printed before the "I have read this manual" box */
  function renderNomenclature() {
    const box = document.getElementById('che-manual-confirm'); if (!box || document.getElementById('che-nom')) return;
    const sec = document.createElement('section'); sec.id = 'che-nom';
    sec.innerHTML = `<h2>Nomenclature</h2>${nomenTable(nomenFor(LAB))}<p class="che-nomnote">The same symbols are used in every CHE2003 virtual lab. Open <b>Symbols</b> in the top bar at any time, including during a quiz.</p>`;
    box.parentNode.insertBefore(sec, box);
  }

  /* ---------- Previous / Next at the bottom of every lab page ----------
     The steps are the page's own tabs (manual, pre-lab, rig, ..., post-lab), in order. */
  function steps() {
    if (MANUAL) return [{ href: '../', label: 'Back to the lab' }, { href: '../' + LABS[LAB].pre, label: 'Pre-lab quiz' }];
    const nav = document.querySelector('#nav, #tabs, header nav'); if (!nav) return [];
    return [...nav.querySelectorAll('a[href]')].map(a => ({ href: a.getAttribute('href'), label: a.textContent.trim() }));
  }
  function renderSteps() {
    if (!LAB) return; const st = steps(); let el = document.querySelector('.che-steps');
    if (!el) { el = document.createElement('nav'); el.className = 'che-steps'; el.setAttribute('aria-label', 'Previous and next step'); document.body.appendChild(el); }
    let prev, next;
    if (MANUAL) { prev = st[0]; next = st[1]; }
    else {
      const cur = document.querySelector('#nav a[aria-current], #tabs a[aria-current], header nav a[aria-current]');
      const routed = !!cur, i = routed ? st.findIndex(s => s.href === cur.getAttribute('href')) : -1;
      if (routed && i >= 0) { prev = st[i - 1] || { href: BASE, label: 'All labs' }; next = st[i + 1] || { href: BASE, label: 'All labs' }; }
      else { prev = st.find(s => !s.href.startsWith('#')) || { href: BASE, label: 'All labs' }; next = { href: BASE, label: 'All labs' }; }
    }
    const a = (s, cls, cap) => s ? `<a href="${esc(s.href)}" class="${cls}"><small>${cap}</small>${cls === 'pv' ? '← ' : ''}${esc(s.label)}${cls === 'nx' ? ' →' : ''}</a>` : '';
    el.innerHTML = a(prev, 'pv', 'Previous') + a(next, 'nx', 'Next');
    el.querySelectorAll('a').forEach(x => { const h = x.getAttribute('href'); if (h.startsWith('#')) x.onclick = e => {
      e.preventDefault(); if (location.hash === h) return; location.hash = h;
      const t = document.getElementById(h.slice(1)); setTimeout(() => { if (t && t.offsetParent !== null) t.scrollIntoView(); else window.scrollTo(0, 0); }, 0); }; });
  }

  /* ---------- quizzes ----------
     One engine for every lab. Each lab gives a question bank per quiz; every attempt draws n questions
     (numeric questions on the student's own data are always included), in a new order with the options
     shuffled. The attempt is marked as a whole. Correct answers and explanations stay hidden until the
     lab closes for the class, unless the class shows them straight away. Attempt state is kept per
     student (backed up with the recovery code). */
  const attemptCap = kind => { const a = S.quizAttempts || {}; return Math.max(0, Math.round(+a[kind] || 0)); };
  function attemptsLeft(lab, kind) { const cap = attemptCap(kind); if (!cap || isInstructor()) return Infinity; const r = rec(lab, kind); return cap - (r ? r.att : 0); }
  function answersOpen(lab) {
    if (isInstructor() || S.showAnswers) return true;
    const a = (S.labs || {})[lab] || {}, c = a.close ? Date.parse(a.close) : NaN;
    return isFinite(c) && Date.now() >= c;
  }
  function revealNote(lab) {
    const a = (S.labs || {})[lab] || {}, c = a.close ? Date.parse(a.close) : NaN;
    return isFinite(c) ? `Correct answers and explanations appear after this lab closes for your class (${fmtWhen(c)}).` : 'Correct answers and explanations appear once your instructor releases them.';
  }
  const hashStr = t => { let h = 1779033703 ^ t.length; for (let i = 0; i < t.length; i++) { h = Math.imul(h ^ t.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (a, r) => { a = a.slice(); for (let j = a.length - 1; j > 0; j--) { const k = Math.floor(r() * (j + 1)); [a[j], a[k]] = [a[k], a[j]]; } return a; };
  const QZ = {};   /* kind -> { el, bank, n, num } */
  const normQ = q => Array.isArray(q) ? { q: q[0], o: q[1], a: q[2], w: q[3] } : q;
  function qzState(kind) { const L = myScores()[LAB] || (myScores()[LAB] = {}), z = L.qz || (L.qz = {}); return z[kind]; }
  function newAttempt(kind) {
    if (!QZ[kind] || !DB.student) return;
    if (attemptsLeft(LAB, kind) <= 0) { renderQuiz(kind); return; }
    const L = myScores()[LAB] || (myScores()[LAB] = {}), z = L.qz || (L.qz = {});
    z[kind] = { seed: Math.floor(Math.random() * 4294967295), ans: {}, marked: null, at: Date.now() };
    save(); renderQuiz(kind);
  }
  function drawn(kind) {
    const Z = QZ[kind], st = qzState(kind), r = rng(st.seed), idx = Z.bank.map((q, i) => i);
    const pin = i => typeof Z.bank[i].num === 'string', pinned = idx.filter(pin), rest = shuffle(idx.filter(i => !pin(i)), r);
    const n = Math.max(1, Math.min(Z.bank.length, Z.n || Z.bank.length));
    return shuffle(pinned.concat(rest.slice(0, Math.max(0, n - pinned.length))), r);
  }
  function optOrder(kind, i) { const st = qzState(kind), q = QZ[kind].bank[i]; return shuffle(q.o.map((o, j) => j), rng((st.seed ^ hashStr('o' + i)) >>> 0)); }
  function numInfo(kind, q) {
    if (typeof q.num === 'number') return { text: q.q, ref: q.num, tol: q.tol, unit: q.unit, explain: q.w };
    try { return (QZ[kind].num && QZ[kind].num(q.num)) || {}; } catch (e) { return {}; }
  }
  function renderQuiz(kind) {
    const Z = QZ[kind]; if (!Z) return; const el = document.querySelector(Z.el); if (!el) return;
    if (!DB.student) { el.innerHTML = '<p class="che-qnote">Sign in to take this quiz.</p>'; return; }
    let st = qzState(kind);
    if (!st) { if (tLimit(kind)) { el.innerHTML = '<p class="che-qnote">Press Start above to begin.</p><button type="button" hidden id="che-' + kind + '-new"></button>'; el.querySelector('button').onclick = () => newAttempt(kind); return; } newAttempt(kind); return; }
    const picks = drawn(kind), M = st.marked, open = answersOpen(LAB), left = attemptsLeft(LAB, kind), timed = !!tLimit(kind);
    el.innerHTML = `${Z.title ? `<h3>${Z.title}</h3>` : ''}<div class="che-qz">${picks.map((i, n) => {
      const q = Z.bank[i], a = st.ans[i], res = M && M.res ? M.res[i] : null, show = M && open;
      if (q.num) {
        const ni = numInfo(kind, q);
        return `<div class="che-q${M ? (show ? (res ? ' ok' : ' bad') : ' done') : ''}" data-i="${i}"><p><b>${n + 1}.</b> ${ni.text || ''}</p>
          <div class="che-qnum"><input type="number" step="any" inputmode="decimal" data-n="${i}" value="${a != null ? esc(a) : ''}" ${M ? 'disabled' : ''} aria-label="Answer to question ${n + 1}">${ni.unit ? `<span>${ni.unit}</span>` : ''}</div>
          ${show ? `<p class="che-why"><b>${res ? 'Correct.' : 'Not quite.'}</b> ${ni.explain || ''}</p>` : ''}</div>`;
      }
      return `<fieldset class="che-q${M ? (show ? (res ? ' ok' : ' bad') : ' done') : ''}" data-i="${i}"><legend><b>${n + 1}.</b> ${q.q}</legend>
        ${optOrder(kind, i).map(j => `<label class="${show && j === q.a ? 'right' : ''}${show && a === j && j !== q.a ? ' wrong' : ''}"><input type="radio" name="che-${kind}-${i}" value="${j}" ${a === j ? 'checked' : ''} ${M ? 'disabled' : ''}><span>${q.o[j]}${show && j === q.a ? ' <em>correct answer</em>' : ''}${show && a === j && j !== q.a ? ' <em>your answer</em>' : ''}</span></label>`).join('')}
        ${show && q.w ? `<p class="che-why">${q.w}</p>` : ''}</fieldset>`;
    }).join('')}
    <div class="che-qfoot">${M ? `<div class="che-qscore">Score: ${M.sc} / ${M.total} (${Math.round(100 * M.sc / M.total)} %)</div>
      <p class="che-qnote">${open ? 'Correct answers and explanations are shown above.' : esc(revealNote(LAB))}${left !== Infinity ? ` ${left > 0 ? `${left} attempt${left === 1 ? '' : 's'} left.` : 'No attempts left.'}` : ''}</p>
      ${left > 0 ? `<button type="button" class="che-qbtn sec" id="che-${kind}-re">Start a new attempt</button>` : ''}`
      : `<button type="button" class="che-qbtn" id="che-${kind}-go">Submit answers</button><span class="che-qmsg" aria-live="polite"></span>`}
      <button type="button" hidden id="che-${kind}-new"></button></div></div>`;
    el.querySelector(`#che-${kind}-new`).onclick = () => newAttempt(kind);
    const re = el.querySelector(`#che-${kind}-re`); if (re) re.onclick = () => { if (timed) startQuiz(kind); else newAttempt(kind); };
    const go = el.querySelector(`#che-${kind}-go`); if (go) go.onclick = () => markQuiz(kind);
    if (!M) el.querySelector('.che-qz').oninput = e => {
      const t = e.target; if (t.name && t.name.startsWith('che-' + kind + '-')) st.ans[+t.name.split('-').pop()] = +t.value;
      else if (t.dataset && t.dataset.n != null) { if (t.value === '') delete st.ans[+t.dataset.n]; else st.ans[+t.dataset.n] = t.value; }
      save();
    };
  }
  function markQuiz(kind) {
    const Z = QZ[kind], st = qzState(kind); if (!Z || !st || st.marked) return;
    const picks = drawn(kind), el = document.querySelector(Z.el), msg = el && el.querySelector('.che-qmsg');
    const miss = picks.filter(i => st.ans[i] == null || st.ans[i] === '').length;
    const pend = picks.filter(i => Z.bank[i].num && numInfo(kind, Z.bank[i]).ref == null).length;
    if (!forcing && pend) { if (msg) msg.textContent = 'Record the readings the numeric questions need first.'; return; }
    if (!forcing && miss) { if (msg) msg.textContent = `${miss} unanswered.`; return; }
    const res = {}; let sc = 0;
    picks.forEach(i => { const q = Z.bank[i], a = st.ans[i];
      let ok;
      if (q.num) { const ni = numInfo(kind, q), v = parseFloat(a); ok = ni.ref != null && isFinite(v) && Math.abs(v - ni.ref) <= Math.abs(ni.ref) * (ni.tol || 0.03); }
      else ok = a === q.a;
      res[i] = ok; if (ok) sc++; });
    if (!score(LAB, kind, sc, picks.length)) return;
    st.marked = { sc, total: picks.length, res, at: Date.now() }; save(); renderQuiz(kind);
  }
  /* a lab registers its quizzes: { pre: { el, bank, n }, post: { el, bank, n, num } } */
  function mountQuiz(cfg) {
    ['pre', 'post'].forEach(k => { if (!cfg[k]) return; QZ[k] = Object.assign({}, cfg[k], { bank: cfg[k].bank.map(normQ) }); });
    const go = () => { ['pre', 'post'].forEach(renderQuiz); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    document.addEventListener('che:student', go); document.addEventListener('che:class', go);
  }
  const refreshQuiz = kind => (kind ? [kind] : ['pre', 'post']).forEach(k => { const st = QZ[k] && DB.student && qzState(k); if (st && !st.marked) { /* keep typed answers */ renderQuiz(k); } else if (st) renderQuiz(k); });

  /* ---------- lab report: the instructor's write-up instructions and the student's data ----------
     Instructions and due dates come from the class settings (report.all for every lab, report.labs[id]
     for one lab). Reports are handed in on Moodle, not here. Each lab page may set window.CHE_DATA to a
     function returning its recorded data as CSV text, or as [{title, csv}] sections. */
  const DEFAULT_REPORT = 'Write a lab report on this exercise using your own data from this lab. Follow the report format your instructor gives you, and hand it in on Moodle within one week of doing the lab.';
  /* rubric text: one criterion per line, "Criterion | marks | what is assessed". Default: the syllabus performance criteria. */
  const DEFAULT_RUBRIC = 'Title page | 5 | With name, ID# and the title\nObjective | 5 | The objective of the experiment\nTheory | 5 | The background or theory of the topic\nExperimental technique | 5 | The method or experimental technique, written in paragraph form\nResults | 15 | Including graphs and tables\nSample calculations | 15 | \nAnalysis or discussion | 40 | \nConclusions | 5 | \nReferences | 5 | ';
  const parseRubric = t => String(t || '').split(/\n/).map(l => l.trim()).filter(Boolean).map(l => {
    const p = l.split('|').map(x => x.trim()), m = p.length > 1 ? parseFloat(p[1]) : NaN;
    return isFinite(m) ? { c: p[0], m, d: p.slice(2).join(' | ') } : { c: p[0], m: null, d: p.slice(1).join(' | ') };
  });
  function reportInfo(lab) {
    const r = S.report || {}, l = (r.labs || {})[lab] || {};
    const rub = String(l.rubric || '').trim() || String(r.rubric || '').trim() || DEFAULT_RUBRIC;
    return { all: String(r.all || '').trim() || DEFAULT_REPORT, extra: String(l.text || '').trim(), due: l.due || '', rubric: parseRubric(rub) };
  }
  function rubricHTML(rows) {
    if (!rows.length) return '';
    const marks = rows.every(x => x.m != null), tot = marks ? rows.reduce((a, x) => a + x.m, 0) : 0, n = v => +v.toFixed(2);
    return `<details class="che-rub" open><summary>How your report is marked</summary><div class="che-rubw"><table><thead><tr><th>Criterion</th><th>What is assessed</th>${marks ? '<th class="mk">Marks</th>' : ''}</tr></thead><tbody>
      ${rows.map(x => `<tr><td>${esc(x.c)}</td><td>${richText(x.d)}</td>${marks ? `<td class="mk">${n(x.m)}</td>` : ''}</tr>`).join('')}
      ${marks ? `<tr class="tot"><td>Total</td><td></td><td class="mk">${n(tot)}</td></tr>` : ''}</tbody></table></div><p class="che-rnote">Your instructor marks the report on Moodle.</p></details>`;
  }
  const richText = t => esc(t).replace(/https?:\/\/[^\s<]+[^\s<.,;:)]/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`).replace(/\n/g, '<br>');
  function reportHTML(lab, manual) {
    const ri = reportInfo(lab), due = ri.due ? new Date(ri.due) : null, late = due && due < new Date();
    return `${manual ? '<h2>Lab report</h2>' : '<h3>Lab report</h3>'}
      ${due ? `<p class="che-rdue${late ? ' late' : ''}"><b>Due ${esc(fmtWhen(due))}</b>${late ? ' (past)' : ''}</p>` : ''}
      <p>${richText(ri.all)}</p>${ri.extra ? `<p class="che-rextra"><b>For this lab:</b><br>${richText(ri.extra)}</p>` : ''}
      ${rubricHTML(ri.rubric)}
      ${manual ? '' : '<div class="che-rbtns"><button type="button" class="che-mbtn" data-dl>Download my data</button><span class="che-rmsg" aria-live="polite"></span></div>'}`;
  }
  function dataSections() {
    let d = null; try { d = typeof window.CHE_DATA === 'function' ? window.CHE_DATA() : null; } catch (e) { d = null; }
    if (typeof d === 'string') d = [{ title: 'Data', csv: d }];
    if (Array.isArray(d)) return d.filter(x => x && String(x.csv || '').trim());
    /* fallback: every table on the page except the symbols table */
    const q = v => { v = String(v ?? '').replace(/\s+/g, ' ').trim(); if (/^[=+\-@]/.test(v) && !/^[+-]?\d+(\.\d+)?(e[+-]?\d+)?%?$/i.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [...document.querySelectorAll('main table, body > table, section table')].filter(t => !t.closest('.che-nom,#che-nom,.che-modal') && t.rows.length > 1)
      .map((t, i) => ({ title: 'Table ' + (i + 1), csv: [...t.rows].map(r => [...r.cells].map(c => q(c.querySelector('input') ? c.querySelector('input').value : c.textContent)).join(',')).join('\n') }));
  }
  function downloadData(btn) {
    const msg = btn && btn.parentNode.querySelector('.che-rmsg'), secs = dataSections();
    if (!secs.length) { if (msg) msg.textContent = 'No data recorded yet. Take some readings on the rig first.'; return; }
    const st = DB.student || {}, L = LABS[LAB];
    const head = [S.course, `Exercise ${exNo(LAB)}: ${L.title}`, `Student: ${st.name || ''}`, `Student ID: ${st.id || ''}`, `Class: ${st.cls || ''}`, `Downloaded: ${new Date().toLocaleString()}`].map(x => '# ' + String(x).replace(/[\r\n]+/g, ' '));
    const body = secs.map(x => (secs.length > 1 || x.title !== 'Data' ? '# ' + x.title + '\n' : '') + String(x.csv).trim()).join('\n\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + head.join('\n') + '\n\n' + body + '\n'], { type: 'text/csv' }));
    a.download = `CHE2003-Ex${String(exNo(LAB)).replace(/[^A-Za-z0-9.]+/g, '')}-${(st.id || 'data').replace(/[^A-Za-z0-9-]/g, '')}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    if (msg) msg.textContent = 'Saved. Open the file in Excel for your report.';
  }
  function renderReport() {
    if (!LAB) return;
    if (MANUAL) {
      const box = document.getElementById('che-nom') || document.getElementById('che-manual-confirm'); if (!box) return;
      let sec = document.getElementById('che-report');
      if (!sec) { sec = document.createElement('section'); sec.id = 'che-report'; box.parentNode.insertBefore(sec, box); }
      sec.innerHTML = reportHTML(LAB, true); return;
    }
    const nav = document.querySelector('.che-steps'); if (!nav) return;
    let sec = document.getElementById('che-report');
    if (!sec) { sec = document.createElement('section'); sec.id = 'che-report'; sec.className = 'che-report'; nav.parentNode.insertBefore(sec, nav); }
    sec.innerHTML = reportHTML(LAB, false);
    sec.querySelector('[data-dl]').onclick = e => downloadData(e.currentTarget);
  }

  /* ---------- manual pages ---------- */
  function renderManualEnd() {
    const box = document.getElementById('che-manual-confirm'); if (!box) return;
    const done = DB.student && manualRead(LAB);
    box.innerHTML = done
      ? `<p class="che-mdone">✓ Read${DB.student && myScores()[LAB] && myScores()[LAB].manual ? ' on ' + new Date(myScores()[LAB].manual).toLocaleDateString() : ''}. The pre-lab quiz is open.</p><a class="che-mbtn" href="../${LABS[LAB].pre}">Go to the pre-lab quiz →</a>`
      : `<p>When you have read the whole manual, confirm below. The pre-lab quiz is based on it.</p><button type="button" class="che-mbtn">I have read this manual</button>`;
    const b = box.querySelector('button'); if (b) b.onclick = () => { if (!DB.student) { ensureStudent(); return; } markManual(LAB); renderManualEnd(); renderBar(); };
  }

  /* Unit 1 seeds its data from its own student ID box: fill it from the sign-in. */
  function syncLabId() {
    if (!LAB || LAB[1] !== '1' || MANUAL || !DB.student) return; const box = document.getElementById('sid');
    if (box && !box.value.trim()) { box.value = DB.student.id; box.dispatchEvent(new Event('change', { bubbles: true })); }
  }

  window.CHE = { settings: S, site: SITE, hubOn, signIn, checkClass, refreshClass, classInfo: () => (DB.cls && DB.student && DB.cls.code === DB.student.cls ? DB.cls : null), LABS, UNITS, LAB_IDS, exNo, avail, fmtWhen, manualRead, student, setStudent, signOut, score, rec, pct, prePassed, isLocked, isInstructor,
    storeOn, outbox, flush, submit, showSymbols, mountQuiz, refreshQuiz, answersOpen, attemptsLeft, reportInfo, DEFAULT_RUBRIC, downloadData, recoveryCode, showRecovery, backup, NOMEN, quizMinutes: k => Math.round(tLimit(k) / 60000), fmtDur, subState, subMark, showSubmit, ensureStudent, toast, esc, BASE,
    showCheckValues: () => !!S.showCheckValues || isInstructor(), all: () => DB };

  /* installable app: offline copies of every page (see sw.js) */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register(BASE + 'sw.js', { scope: BASE }).catch(() => { }));
  }

  if (LAB) {
    injectCSS();
    const boot = () => { renderBar(); renderSteps(); renderReport(); document.addEventListener('che:class', renderReport); window.addEventListener('hashchange', () => setTimeout(renderSteps, 0)); const b = blocked(); document.addEventListener('che:class', afterClass); refreshClass();
      if (b) { blockedNow = true; blockPage(b); flush(false); return; } applyLocks(); syncLabId(); ensureStudent(); flush(false); if (MANUAL) { renderNomenclature(); renderReport(); renderManualEnd(); document.addEventListener('che:student', renderManualEnd); }
      /* labs redraw parts of locked sections; keep new content inert while locked */
      timerCSS(); setTimeout(tick, 0); /* runs after the lab's own script; a quiz whose time ran out while away is marked now */
      setInterval(() => { tick(); if (MANUAL || blockedNow) return; if ([...document.querySelectorAll(lockSel())].some(el => el.classList.contains('che-locked') && el.querySelector(':scope>:not(.che-lock):not([inert])'))) applyLocks(); }, 1000); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
    window.addEventListener('storage', e => { if (e.key === KEY) { DB = load(); DB.scores = DB.scores || {}; renderBar(); applyLocks(); tick(); } });
  } else if (document.body) injectCSS(); else document.addEventListener('DOMContentLoaded', injectCSS);
})();

/* CHE2003 virtual labs: shared student, score, lock and Google Form logic.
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
    gating: { u1: true, u2: true, u3f: true, u3m: true, u3l: true, u3p: true, u4: true },
    showCheckValues: false, submitMark: null, scoreUrl: ''
  };
  const S = Object.assign({}, DEFAULTS, window.CHE_SETTINGS || {});
  S.gating = Object.assign({}, DEFAULTS.gating, S.gating || {});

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
    u3f: { unit: 3, title: 'Flow measuring apparatus', sub: 'Lab 1 Venturi, orifice and rotameter, with enlargement and bend losses, on a hydraulic bench',
      path: 'labs/flow-measurement/', pre: '#prelab', lock: '#v-rig,#v-analysis,#v-postlab' },
    u3m: { unit: 3, title: 'Marcet boiler', sub: 'Lab 2 saturation pressure and temperature of steam',
      path: 'labs/marcet-boiler/', pre: '#prelab', lock: '#experiment,#results,#postlab' },
    u3l: { unit: 3, title: 'Laminar and turbulent pipe flow', sub: 'Exercise 8 friction loss in a 3 mm smooth pipe, transition and critical Reynolds number',
      path: 'labs/pipe-friction/', pre: '#prelab', lock: '#v-rig,#v-analysis,#v-postlab' },
    u3p: { unit: 3, title: 'Centrifugal pump characteristics', sub: 'Exercise 9 head, hydraulic power and efficiency at 60, 70 and 80 rps on a hydraulic bench, with affinity laws and NPSH',
      path: 'labs/centrifugal-pump/', pre: '#prelab', lock: '#v-rig,#v-analysis,#v-postlab' },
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

  /* older saves held one "name" field: split it so first/last name both exist */
  if (DB.student && DB.student.name && !DB.student.last) { const p = DB.student.name.split(' '); DB.student.last = p.length > 1 ? p.pop() : ''; DB.student.first = p.join(' '); }
  function student() { return DB.student || null; }
  const clean = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  function setStudent(first, last, id) {
    first = clean(first); last = clean(last);
    id = String(id || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 20);
    if (!first || !last || !id) return false;
    DB.student = { first, last, name: first + ' ' + last, id }; save(); return true;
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
    if (LAB === lab) {
      applyLocks(); renderBar();
      const p = Math.round(100 * sc / total), st = subState(lab, kind);
      const hint = () => st === 'ready' || st === 'improved' ? ' Press "Submit to instructor" in the top bar to send it.' : st === 'below' ? ` You can submit it once you reach ${subMark()} %.` : '';
      if (kind === 'pre') {
        if (wasLocked && !isLocked(lab)) toast(`Pre-lab quiz passed with ${sc} / ${total} (${p} %). The lab is now open.${hint()}`);
        else if (isLocked(lab)) toast(`${sc} / ${total} (${p} %). You need ${S.passMark} % to open the lab. Read the explanations and try again.`);
        else toast(`Pre-lab score saved: ${sc} / ${total}.${hint()}`);
      } else toast(`Post-lab score saved: ${sc} / ${total} (${p} %).${hint()}`);
    }
  }

  /* ---------- submitting scores to the instructor ----------
     A student can submit a quiz once its best score reaches the submit mark. A submission is
     queued in localStorage, then POSTed (JSON as text/plain, no preflight) to the instructor's
     Apps Script web app, which appends one row to the Attempts sheet and answers with the keys it
     stored. Unsent items survive reloads and are retried on load and when the browser is online. */
  const QKEY = 'che2003-outbox-v2';
  const storeOn = () => /^https:\/\/script\.google(usercontent)?\.com\//.test(S.scoreUrl || '');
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
    if (!DB.student || !canSubmit(lab, kind)) return false;
    const st = DB.student, r = rec(lab, kind), k = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    r.sub = { k, best: r.best, at: Date.now() }; save();
    const q = outbox().filter(x => !(x.v.id === st.id && x.v.lab === lab && x.v.quiz === kind));
    q.push({ k, v: { firstname: st.first, lastname: st.last, id: st.id, lab, labTitle: LABS[lab].title + ' (U' + LABS[lab].unit + ')', quiz: kind,
      score: r.best, total: r.total, percent: Math.round(1000 * r.best / r.total) / 10, firstscore: r.first, attempts: r.att, submitted: new Date().toISOString() } });
    setOutbox(q); renderBar(); return flush(true);
  }
  let flushing = false;
  async function flush(announce) {
    if (flushing || !storeOn()) return 0; const q = outbox(); if (!q.length) return 0; flushing = true;
    let ok = false;
    try {
      const r = await fetch(S.scoreUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ items: q.map(x => Object.assign({ k: x.k }, x.v)) }) });
      const j = await r.json();
      if (j && j.ok) { const done = new Set(j.done || []); setOutbox(outbox().filter(x => !done.has(x.k))); ok = true; }
    } catch (e) { }
    flushing = false; renderBar(); document.dispatchEvent(new CustomEvent('che:sent'));
    if (announce) toast(ok ? 'Sent. Your instructor now has this score.' : 'Saved, but not sent yet: no connection to the gradebook. It sends by itself the next time you open a lab online on this computer.');
    return ok;
  }
  window.addEventListener('online', () => flush(false));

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
    const m = modal(`<h3>Who is doing this lab?</h3><p style="margin:0;color:#445">Your name and student ID are sent with your quiz scores to your instructor. Use the same ID every time, or your scores will not carry over.</p>
      <form><div style="display:flex;gap:10px"><div style="flex:1"><label for="che-f">First name</label><input id="che-f" autocomplete="given-name" required value="${esc(st.first || '')}"></div>
      <div style="flex:1"><label for="che-l">Last name</label><input id="che-l" autocomplete="family-name" required value="${esc(st.last || '')}"></div></div>
      <label for="che-i">Student ID</label><input id="che-i" autocomplete="off" inputmode="numeric" required value="${esc(st.id || '')}" placeholder="e.g. 2201234">
      <p class="err" aria-live="polite"></p><div class="row">${force && DB.student ? '<button type="button" class="sec" data-x>Cancel</button>' : ''}<button type="submit">Continue</button></div></form>`);
    m.dataset.k = 'who';
    const f = m.querySelector('form');
    f.onsubmit = e => { e.preventDefault(); if (!setStudent(f.querySelector('#che-f').value, f.querySelector('#che-l').value, f.querySelector('#che-i').value)) { m.querySelector('.err').textContent = 'Enter your first and last name and a student ID (letters and digits only).'; return; }
      m.remove(); syncLabId(); applyLocks(); renderBar(); document.dispatchEvent(new CustomEvent('che:student')); };
    const x = m.querySelector('[data-x]'); if (x) x.onclick = () => m.remove();
    setTimeout(() => f.querySelector('#che-f').focus(), 30);
  }

  const SUBTXT = { none: 'Not taken yet', below: m => `Reach ${m} % to submit`, ready: 'Ready to submit', improved: 'Better score not yet submitted', pending: 'Waiting to send (offline)', sent: 'Submitted' };
  function showSubmit() {
    if (!DB.student) { ensureStudent(); return; }
    document.querySelectorAll('.che-modal[data-k="sub"]').forEach(m => m.remove());
    const L = LABS[LAB];
    const row = kind => { const r = rec(LAB, kind), s = subState(LAB, kind), t = SUBTXT[s];
      return `<tr><td style="padding:8px 6px"><b>${kind === 'pre' ? 'Pre-lab' : 'Post-lab'} quiz</b><br><span style="color:#556">${r ? `Best ${r.best} / ${r.total} (${Math.round(pct(r))} %), first ${r.first}, ${r.att} attempt${r.att > 1 ? 's' : ''}` : ''}</span></td>
        <td style="padding:8px 6px;color:#556">${typeof t === 'function' ? t(subMark()) : t}${s === 'sent' || s === 'pending' ? `<br><small>${new Date(r.sub.at).toLocaleString()}</small>` : ''}</td>
        <td style="padding:8px 6px;text-align:right">${s === 'ready' || s === 'improved' ? `<button type="button" data-go="${kind}">${s === 'improved' ? 'Submit new score' : 'Submit'}</button>` : ''}</td></tr>`; };
    const m = modal(`<h3>Submit to your instructor</h3><p style="margin:0 0 8px;color:#445">${esc(L.title)}. You can submit a quiz once your best score reaches <b>${subMark()} %</b>. Your instructor sees your best score, your first score and how many attempts you took. If you improve later, you can submit again.</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">${row('pre')}${row('post')}</table>
      <p style="margin:10px 0 0;color:#445;font-size:13px">Submitting as <b>${esc(DB.student.name)}</b>, ID <b>${esc(DB.student.id)}</b>.</p><div class="row"><button type="button" class="sec" data-x>Close</button></div>`);
    m.dataset.k = 'sub';
    m.querySelector('[data-x]').onclick = () => m.remove(); m.onclick = e => { if (e.target === m) m.remove(); };
    m.querySelectorAll('[data-go]').forEach(b => b.onclick = async () => { b.disabled = true; b.textContent = 'Sending…'; await submit(LAB, b.dataset.go); showSubmit(); });
  }
  function renderBar() {
    if (!LAB) return; let bar = document.querySelector('.che-bar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'che-bar'; document.body.prepend(bar); }
    const st = DB.student, pre = rec(LAB, 'pre'), post = rec(LAB, 'post'), L = LABS[LAB];
    const pill = (lbl, r, passCheck) => r ? `<span class="pill ${passCheck ? (pct(r) >= S.passMark ? 'ok' : 'no') : ''}">${lbl} ${r.best} / ${r.total}</span>` : `<span class="pill">${lbl} not taken</span>`;
    bar.innerHTML = `<div class="in"><a href="${BASE}">← All CHE2003 labs</a><span>Unit ${L.unit} · ${esc(L.title)}</span><a href="${BASE}guide/students/#each" style="font-weight:500">Help</a><span class="sp"></span>
      ${isInstructor() ? '<span class="pill ok">Instructor preview: locks off</span>' : ''}
      ${pill('Pre-lab', pre, true)}${pill('Post-lab', post, false)}
      ${st ? `<span>${esc(st.name)} · ${esc(st.id)}</span><button type="button" data-who>Change</button>` : ''}${st && storeOn() ? `<button type="button" data-sub${['ready', 'improved'].includes(subState(LAB, 'pre')) || ['ready', 'improved'].includes(subState(LAB, 'post')) ? ' style="background:#2e7d55;border-color:#3e9b6a"' : ''}>Submit to instructor</button>` : ''}</div>`;
    const sb = bar.querySelector('[data-sub]'); if (sb) sb.onclick = showSubmit;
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
    storeOn, outbox, flush, submit, subState, subMark, showSubmit, ensureStudent, toast, esc, BASE,
    showCheckValues: () => !!S.showCheckValues || isInstructor(), all: () => DB };

  if (LAB) {
    injectCSS();
    const boot = () => { renderBar(); applyLocks(); syncLabId(); ensureStudent(); flush(false);
      /* labs redraw parts of locked sections; keep new content inert while locked */
      setInterval(() => { if (isLocked(LAB) && document.querySelector(LABS[LAB].lock.split(',').map(s => s + '>:not(.che-lock):not([inert])').join(','))) applyLocks(); }, 1000); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
    window.addEventListener('storage', e => { if (e.key === KEY) { DB = load(); DB.scores = DB.scores || {}; renderBar(); applyLocks(); } });
  } else if (document.body) injectCSS(); else document.addEventListener('DOMContentLoaded', injectCSS);
})();

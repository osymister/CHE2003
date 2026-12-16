const $=s=>document.querySelector(s),E=CHE.esc,SITE=CHE.site;
$('#course').textContent=SITE.course;
function st(sel,t,ok){const e=$(sel);e.textContent=t;e.className='status '+(ok?'ok':'bad')}
const LABS=CHE.LAB_IDS,LB=CHE.LABS;
const labName=k=>`${LB[k].unit===3?'Ex '+LB[k].ex:'Ex '+CHE.exNo(k)} · ${LB[k].title}`;


/* ---------- marking guides ---------- */
let MK=null;
async function loadMarking(){if(MK)return;const sel=$('#mk-lab');
 try{const j=await api('marking');if(!j.ok||!j.labs)throw 0;MK=j.labs}catch(e){$('#mk-body').innerHTML='<p class="status bad">Could not load the marking guides. The gradebook script may need updating: re-paste it and deploy a new version.</p>';return}
 const ks=LABS.filter(k=>MK[k]);sel.innerHTML=ks.map(k=>`<option value="${k}">${E(labName(k))}</option>`).join('')+Object.keys(MK).filter(k=>!ks.includes(k)).map(k=>`<option value="${k}">${E(k)}</option>`).join('');
 sel.onchange=()=>{$('#mk-body').innerHTML=MK[sel.value]||''};sel.onchange()}
function printMk(keys){if(!MK)return;const w=window.open('','_blank');if(!w)return;
 const css='body{font:14px/1.5 system-ui,sans-serif;color:#122;max-width:760px;margin:24px auto;padding:0 16px}h1{font-size:20px}h2{font-size:18px;margin:0 0 4px;border-bottom:2px solid #1d3a56}h3{font-size:15px;margin:14px 0 4px}.note{color:#445}dl dt{font-weight:600;margin-top:6px}dl dd{margin:2px 0 4px 0}section{page-break-after:always}section:last-child{page-break-after:auto}li{margin:2px 0}';
 w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Marking guide · ${E(SITE.course)}</title><style>${css}</style></head><body><h1>${E(SITE.course)}: marking guide</h1><p class="note">Report rubric: title page 5, objective 5, theory 5, experimental technique 5, results 15, sample calculations 15, analysis or discussion 40, conclusions 5, references 5. For markers only; do not share with students.</p>${keys.map(k=>`<section>${MK[k]}</section>`).join('')}</body></html>`);
 w.document.close();w.focus();setTimeout(()=>w.print(),300)}
$('#mk-print').onclick=()=>printMk([$('#mk-lab').value]);
$('#mk-all').onclick=()=>printMk([...$('#mk-lab').options].map(o=>o.value));
/* ---------- tabs ---------- */
const TABS=['guide','marking','classes','grades','people','browser','site'];
function tab(t){document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+t));history.replaceState(null,'','#'+t);
 if(t==='grades'&&!GB.loaded)loadGrades();if(t==='people')loadPeople();if(t==='guide')loadGuide();if(t==='marking')loadMarking()}
document.querySelectorAll('nav.tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.t));

/* ---------- talking to the gradebook script ---------- */
const CK='che2003-ic';
let code=sessionStorage.getItem(CK)||localStorage.getItem(CK)||'',ME=null,TERM='',TERMS=[],CLASSES=[];
async function api(action,data){const r=await fetch(SITE.hubUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({action,auth:code},data||{}))});const j=await r.json();
 /* session ended (expired, code changed or revoked): back to the login box */
 if(j&&j.error==='login'&&ME&&action!=='me'){sessionStorage.removeItem(CK);localStorage.removeItem(CK);location.reload()}
 if(j&&j.error==='busy')j.error='The gradebook is busy. Wait a minute and try again.';
 return j}
const okUrl=u=>/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u)||/^http:\/\/localhost:\d+\/$/.test(u);

/* ---------- first-time setup ---------- */
$('#su-test').onclick=async()=>{const u=$('#su-url').value.trim();
 if(!okUrl(u)){st('#su-st','That is not a web app URL. It starts with https://script.google.com/macros/s/ and ends with /exec.');return}
 st('#su-st','Checking…',1);
 try{const r=await fetch(u+'?ping=1'),p=await r.json();if(!p.ok||p.app!=='che2003-hub')throw 0;
  if(!p.ready){st('#su-st','The script answers, but OWNER_CODE has not been set. Set it (at least 10 characters), then Deploy › Manage deployments › edit › Version: New version › Deploy, and try again.');return}
  localStorage.setItem('che2003-hub-url',u);SITE.hubUrl=u;$('#setup').hidden=true;$('#gate').hidden=false;
  st('#gate-st','Connected. Log in with your owner code. Then open the Site tab and save, so students\' pages get the gradebook link.',1)}
 catch(e){st('#su-st','No answer from that link. Check that "Who has access" is Anyone, and that you copied the Web app URL, not the editor URL.')}};

/* ---------- login ---------- */
/* The code is sent once, at login, and swapped for a session token; only the token is kept
   (for this tab, or 30 days with "Keep me logged in"). */
function keepToken(t,remember){code=t;sessionStorage.setItem(CK,t);if(remember)localStorage.setItem(CK,t);else localStorage.removeItem(CK)}
async function login(c,quiet,remember){
 try{const r=await fetch(SITE.hubUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'login',code:c,auth:c,remember:!!remember})});const j=await r.json();
  if(!j.ok){if(!quiet)st('#gate-st',j.error==='setup'?'The gradebook script has no OWNER_CODE set yet.':j.error==='busy'?'The gradebook is busy. Wait a minute and try again.':j.error==='lockout'?'Too many failed logins. Logins are paused for 15 minutes.':'That code was not accepted.');return false}
  /* an older gradebook script has no session tokens: keep working with the code until it is redeployed */
  keepToken(j.token||c,remember);ME=j.me;TERM=j.term||'';TERMS=j.terms||[];return true}
 catch(e){if(!quiet)st('#gate-st','Could not reach the gradebook. Check your connection.');return null}}
async function resume(){
 try{const j=await api('me');if(!j.ok)return false;ME=j.me;TERM=j.term||'';TERMS=j.terms||[];return true}catch(e){return null}}
$('#gate-f').onsubmit=async e=>{e.preventDefault();const c=$('#gate-k').value.trim();if(!c)return;st('#gate-st','Checking…',1);
 if(await login(c,false,$('#gate-rem').checked)){$('#gate-k').value='';openPortal()}};
$('#logout-all').onclick=async e=>{const b=e.target;if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=ME&&ME.owner?'Yes, end every session':'Yes, end all my sessions';return}
 try{await api('logoutAll')}catch(err){}sessionStorage.removeItem(CK);localStorage.removeItem(CK);localStorage.removeItem(IK);location.hash='';location.reload()};
$('#logout').onclick=async()=>{try{await api('logout')}catch(e){}sessionStorage.removeItem(CK);localStorage.removeItem(CK);location.hash='';location.reload()};
function openPortal(){$('#gate').hidden=true;$('#portal').hidden=false;$('#me').hidden=$('#logout').hidden=$('#logout-all').hidden=false;$('#logout-all').title=ME.owner?'End every session of every instructor (and yours) on every computer':'End all your sessions on every computer';
 $('#me').textContent=ME.name+(ME.owner?' (course owner)':'');document.querySelectorAll('[data-owner]').forEach(e=>e.hidden=!ME.owner);
 showTerm();loadClasses();fillSite();iState();if(localStorage.getItem(IK))previewOn(true);if(ME.owner&&token)connect();if(ME.owner)loadRequests();
 const h=location.hash.slice(1);tab(TABS.includes(h)&&(ME.owner||!['people','site'].includes(h))?h:'guide')}

/* ---------- classes ---------- */
function showTerm(){$('#term-now').textContent=TERM||'not named';$('#t-end').value=TERM;
 $('#gb-term').innerHTML=`<option value="">${E(TERM||'Current term')}</option>`+TERMS.map(t=>`<option value="${E(t)}">${E(t)}</option>`).join('')}
async function loadClasses(){$('#cl-list').innerHTML='<div class="card note">Loading classes…</div>';
 try{const j=await api('classes');if(!j.ok)throw j.error;CLASSES=j.classes;drawClasses();fillGbClasses()}catch(e){$('#cl-list').innerHTML='<div class="card status bad">Could not load your classes. Reload the page to try again.</div>'}}
const REPORT_DEFAULT='Write a lab report on this exercise using your own data from this lab. Follow the report format your instructor gives you, and hand it in on Moodle within one week of doing the lab.';
const defSettings=()=>({passMark:SITE.passMark,submitMark:SITE.submitMark??SITE.passMark,showCheckValues:!!SITE.showCheckValues,gating:Object.assign({},SITE.gating),labs:JSON.parse(JSON.stringify(SITE.labs||{})),quizMinutes:Object.assign({pre:30,post:30},SITE.quizMinutes||{})});
function drawClasses(){const old=$('#cl-old').checked,list=CLASSES.filter(c=>old||c.active);
 $('#cl-list').innerHTML=list.length?list.map(classCard).join(''):`<div class="card note">${CLASSES.length?'No active classes.':'No classes yet. Create one above.'}</div>`;
 list.forEach(c=>{const el=document.getElementById('c-'+c.code);
  el.querySelector('[data-save]').onclick=()=>saveClass(c,el);
  el.querySelector('[data-copy]').onclick=e=>{navigator.clipboard?.writeText(c.code);e.target.textContent='Copied';setTimeout(()=>e.target.textContent='Copy code',2000)};
  el.querySelector('[data-rdef]').onclick=()=>{el.querySelector('[data-rrub]').value=CHE.DEFAULT_RUBRIC};
  el.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>el.querySelectorAll(`[data-on]`).forEach(x=>x.checked=b.dataset.all==='1'))})}
function classCard(c){const s=Object.assign(defSettings(),c.settings||{}),qm=Object.assign({pre:30,post:30},s.quizMinutes||{}),qa=Object.assign({pre:0,post:0},s.quizAttempts||{}),g=Object.assign({},SITE.gating,s.gating||{}),L=s.labs||{},R=s.report||{},RL=R.labs||{};
 const rrows=LABS.filter(k=>(L[k]||{}).on!==false).map(k=>{const a=RL[k]||{};return `<tr><td>${E(labName(k))}</td><td><textarea data-rtext="${k}" rows="2" maxlength="1000" aria-label="Extra instructions for ${E(labName(k))}">${E(a.text||'')}</textarea>
   <details${a.rubric?' open':''} style="margin-top:4px"><summary style="cursor:pointer;font-size:13px">Own rubric for this lab${a.rubric?'':' (uses the class rubric)'}</summary><textarea data-rrubk="${k}" rows="4" maxlength="3000" placeholder="Leave empty to use the class rubric" aria-label="Rubric for ${E(labName(k))}">${E(a.rubric||'')}</textarea></details></td><td><input type="datetime-local" data-rdue="${k}" value="${E(a.due||'')}" aria-label="Due"></td></tr>`}).join('')||'<tr><td colspan="3" class="note">No labs released.</td></tr>';
 const rows=CHE.UNITS.map(u=>`<tr><th colspan="4" style="background:#f6f8fa">Unit ${u.n} · ${E(u.title)}</th></tr>`+LABS.filter(k=>LB[k].unit===u.n).map(k=>{const a=L[k]||{};
  return `<tr><td><label class="check" style="margin:0"><input type="checkbox" data-on="${k}" ${a.on!==false?'checked':''}><span>${E(labName(k))}</span></label></td>
   <td><label class="check" style="margin:0"><input type="checkbox" data-g="${k}" ${g[k]!==false?'checked':''}><span>Locked until pre-lab passed</span></label></td>
   <td><input type="datetime-local" data-open="${k}" value="${E(a.open||'')}" aria-label="Opens"></td><td><input type="datetime-local" data-close="${k}" value="${E(a.close||'')}" aria-label="Closes"></td></tr>`}).join('')).join('');
 return `<div class="card" id="c-${c.code}"><div class="row" style="margin-top:0;justify-content:space-between;align-items:flex-start">
  <div style="flex:1 1 300px"><label class="f" style="margin-top:0">Class name</label><input type="text" data-name value="${E(c.name)}"></div>
  <div style="text-align:right"><div class="note" style="margin:0">Class code</div><div class="code">${E(c.code)}</div><button class="sec small" data-copy>Copy code</button></div></div>
  ${ME.owner?`<p class="note">Instructor: ${E(c.instructor||'')}</p>`:''}
  <div class="cols">
   <div><label class="f">Pre-lab pass mark (%)</label><input type="number" data-pass min="0" max="100" step="5" value="${s.passMark}"></div>
   <div><label class="f">Score needed to submit (%)</label><input type="number" data-sub min="0" max="100" step="5" value="${s.submitMark}"></div>
   <div><label class="f">Quiz time limit (minutes, 0 = untimed)</label><div class="row" style="margin:0;gap:8px;flex-wrap:nowrap"><label style="flex:1">Pre-lab<input type="number" data-tpre min="0" max="240" step="5" value="${qm.pre}"></label><label style="flex:1">Post-lab<input type="number" data-tpost min="0" max="240" step="5" value="${qm.post}"></label></div></div>
   <div><label class="f">Quiz attempts allowed (0 = no limit)</label><div class="row" style="margin:0;gap:8px;flex-wrap:nowrap"><label style="flex:1">Pre-lab<input type="number" data-apre min="0" max="20" step="1" value="${qa.pre}"></label><label style="flex:1">Post-lab<input type="number" data-apost min="0" max="20" step="1" value="${qa.post}"></label></div></div>
   <div><label class="f">Options</label><label class="check"><input type="checkbox" data-chk ${s.showCheckValues?'checked':''}><span>Show check values to students</span></label>
    <label class="check"><input type="checkbox" data-sans ${s.showAnswers?'checked':''}><span>Show quiz answers and explanations straight after each attempt (otherwise only after the lab's close time)</span></label>
    <label class="check"><input type="checkbox" data-act ${c.active?'checked':''}><span>Active (untick to retire this code)</span></label></div>
  </div>
  <details style="margin-top:12px"${c.code===openCls?' open':''}><summary style="cursor:pointer;font-weight:600">Labs for this class: ${LABS.filter(k=>(L[k]||{}).on!==false).length} of ${LABS.length} released</summary>
   <p class="note">Untick a lab to hide it from this class. Opens and Closes are optional; leave them empty for a lab that is open all term. After it closes, the rig and quizzes lock but the manual stays readable.</p>
   <div class="row" style="margin-top:0"><button type="button" class="sec small" data-all="1">Release all</button><button type="button" class="sec small" data-all="0">Hide all</button></div>
   <div class="tbl"><table><thead><tr><th>Released</th><th>Pre-lab lock</th><th>Opens (optional)</th><th>Closes (optional)</th></tr></thead><tbody>${rows}</tbody></table></div>
  </details>
  <details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">Class list: ${(s.roster||[]).length?`${(s.roster||[]).length} student IDs`:s.requireRoster?'<span class="bad-t">empty, so nobody can join yet</span>':'anyone with the code can join'}</summary>
   <p class="note">Paste the student IDs of this class (one per line, or separated by commas or spaces, for example from your grade sheet). Only these IDs can join with the class code, so nobody can sign in under a made-up or someone else's ID. Students who already joined are not affected.</p>
   <label class="check"><input type="checkbox" data-rreq ${s.requireRoster?'checked':''}><span>Only students on this list can join (recommended). Untick to let anyone with the class code join while the list is empty (at most 400 students).</span></label>
   <textarea data-roster rows="4" maxlength="12000" style="font:inherit;min-height:0" aria-label="Student IDs in this class">${E((s.roster||[]).join('\n'))}</textarea>
  </details>
  <details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">Lab write-ups: instructions and due dates</summary>
   <p class="note">Students see these in a Lab report box at the bottom of each lab and at the end of its manual, with a Download my data button. Reports are handed in on Moodle. Links (https://…) become clickable.</p>
   <label class="f" for="rall-${E(c.code)}">Instructions for every lab</label>
   <textarea id="rall-${E(c.code)}" data-rall rows="4" maxlength="2000" placeholder="${E(REPORT_DEFAULT)}">${E(R.all||'')}</textarea>
   <label class="f" for="rrub-${E(c.code)}">Marking rubric for every lab</label>
   <p class="note" style="margin-top:0">One criterion per line: <code>Criterion | marks | what is assessed</code>. It starts from the standard report rubric (title page to references, 100 marks); change the marks or wording to suit. Students see it as a table with the total. Leave the marks out (<code>Criterion | what is assessed</code>) to show criteria only.</p>
   <textarea id="rrub-${E(c.code)}" data-rrub rows="6" maxlength="3000">${E(R.rubric||CHE.DEFAULT_RUBRIC)}</textarea>
   <div class="row" style="margin-top:6px"><button type="button" class="sec small" data-rdef>Reset to the standard rubric</button></div>
   <div class="tbl"><table class="rtab"><thead><tr><th>Lab</th><th>Extra instructions for this lab (optional)</th><th>Due (optional)</th></tr></thead><tbody>${rrows}</tbody></table></div>
  </details>
  <div class="row"><button data-save>Save class</button><span class="status" data-st style="margin:0"></span></div></div>`}
let openCls='';
function readCard(el){const at=v=>Math.max(0,Math.min(20,Math.round(+v||0)));const s={passMark:+el.querySelector('[data-pass]').value,submitMark:+el.querySelector('[data-sub]').value,showCheckValues:el.querySelector('[data-chk]').checked,showAnswers:el.querySelector('[data-sans]').checked,quizAttempts:{pre:at(el.querySelector('[data-apre]').value),post:at(el.querySelector('[data-apost]').value)},gating:{},labs:{},
  quizMinutes:{pre:Math.max(0,Math.min(240,Math.round(+el.querySelector('[data-tpre]').value||0))),post:Math.max(0,Math.min(240,Math.round(+el.querySelector('[data-tpost]').value||0)))}};
 s.requireRoster=el.querySelector('[data-rreq]').checked;s.roster=[...new Set(el.querySelector('[data-roster]').value.toUpperCase().split(/[^A-Z0-9-]+/).filter(Boolean))].slice(0,500);
 const rb=el.querySelector('[data-rrub]').value.trim().slice(0,3000);
 s.report={all:el.querySelector('[data-rall]').value.trim().slice(0,2000),rubric:rb===CHE.DEFAULT_RUBRIC?'':rb,labs:{}};
 LABS.forEach(k=>{const t=el.querySelector(`[data-rtext="${k}"]`),d=el.querySelector(`[data-rdue="${k}"]`),o=(((CLASSES.find(x=>el.id==='c-'+x.code)||{}).settings||{}).report||{}).labs||{};
  const rk=el.querySelector(`[data-rrubk="${k}"]`),v=t?{text:t.value.trim().slice(0,1000),due:d.value,rubric:rk?rk.value.trim().slice(0,3000):''}:(o[k]||null);if(v&&(v.text||v.due||v.rubric))s.report.labs[k]=v});
 LABS.forEach(k=>{s.gating[k]=el.querySelector(`[data-g="${k}"]`).checked;s.labs[k]={on:el.querySelector(`[data-on="${k}"]`).checked,open:el.querySelector(`[data-open="${k}"]`).value,close:el.querySelector(`[data-close="${k}"]`).value}});return s}
async function saveClass(c,el){const out=el.querySelector('[data-st]'),s=readCard(el),bad=LABS.find(k=>s.labs[k].open&&s.labs[k].close&&s.labs[k].close<=s.labs[k].open);
 if(bad){out.textContent=`${labName(bad)} closes before it opens.`;out.className='status bad';return}
 out.textContent='Saving…';out.className='status ok';
 try{const j=await api('saveClass',{code:c.code,name:el.querySelector('[data-name]').value,active:el.querySelector('[data-act]').checked,settings:s});
  if(!j.ok)throw j.error;openCls=el.querySelector('details').open?c.code:'';await loadClasses();const e2=document.getElementById('c-'+c.code);
  if(e2){const o=e2.querySelector('[data-st]');o.textContent='Saved. Students get the change the next time they open a page online.';o.className='status ok'}}
 catch(e){out.textContent=typeof e==='string'?e:'Could not save. Check your connection.';out.className='status bad'}}
$('#cl-old').onchange=drawClasses;
$('#nc-f').onsubmit=async e=>{e.preventDefault();const n=$('#nc-name').value.trim();if(!n){st('#nc-st','Give the class a name.');return}
 st('#nc-st','Creating…',1);try{const j=await api('saveClass',{name:n,settings:defSettings()});if(!j.ok)throw j.error;$('#nc-name').value='';openCls=j.code;
  st('#nc-st',`Created. The class code is ${j.code}. Give it to your students with the link to the front page.`,1);await loadClasses()}catch(e){st('#nc-st',typeof e==='string'?e:'Could not create the class.')}};

/* ---------- terms (owner) ---------- */
$('#t-go').onclick=()=>{const a=$('#t-end').value.trim(),b=$('#t-next').value.trim();if(!a||!b){st('#t-st','Name both the term that is ending and the new term.');return}
 st('#t-st',`This moves every current submission to a tab called "Submissions · ${a}" and starts "${b}" with an empty gradebook${$('#t-retire').checked?'. All current class codes stop working':''}. Press the button again to confirm.`);$('#t-ok').hidden=false};
$('#t-ok').onclick=async()=>{$('#t-ok').hidden=true;st('#t-st','Working…',1);
 try{const j=await api('newTerm',{ending:$('#t-end').value.trim(),next:$('#t-next').value.trim(),retire:$('#t-retire').checked});if(!j.ok)throw j.error;
  TERM=j.term;TERMS=j.terms;showTerm();$('#t-next').value='';GB.loaded=false;st('#t-st',`Done. The new term is ${TERM}. Past terms are on the Gradebook tab.`,1);loadClasses()}
 catch(e){st('#t-st',typeof e==='string'?e:'Could not start the new term.')}};
$('#t-name').onclick=async()=>{const t=$('#t-end').value.trim();try{const j=await api('setTerm',{term:t});if(!j.ok)throw j.error;TERM=j.term;showTerm();st('#t-st','Term renamed.',1)}catch(e){st('#t-st',typeof e==='string'?e:'Could not rename.')}};

/* ---------- student recovery codes ---------- */
$('#rs-f').onsubmit=async e=>{e.preventDefault();const id=$('#rs-id').value.trim();$('#rs-out').innerHTML='';if(!id){st('#rs-st','Enter the student ID.');return}
 st('#rs-st','Working…',1);try{const j=await api('resetStudent',{sid:id});if(!j.ok)throw j.error;st('#rs-st','',1);
  $('#rs-out').innerHTML=`<div class="newcode"><p style="margin:0 0 6px">New recovery code for <b>${E(j.name)}</b> (${E(id)}, class ${E(j.cls)}). Give it to the student privately.</p><div class="code">${E(j.code)}</div></div>`}
 catch(err){st('#rs-st',typeof err==='string'?err:'Could not reset the code. Check your connection.')}};

/* ---------- instructors (owner) ---------- */
async function loadPeople(){if(!ME.owner)return;loadRequests();$('#pi-list').innerHTML='<p class="note" style="padding:10px">Loading…</p>';
 try{const j=await api('instructors');if(!j.ok)throw j.error;
  $('#pi-list').innerHTML=`<table><thead><tr><th>Name</th><th>Classes</th><th>Status</th><th>Added</th><th></th></tr></thead><tbody>${j.instructors.map(p=>`<tr><td>${E(p.name)}</td><td>${p.classes}</td><td>${p.active?'<span class="tag ok">Active</span>':'<span class="tag bad">Revoked</span>'}</td><td>${E(String(p.created).slice(0,10))}</td>
   <td><button class="sec small" data-act="${p.active?0:1}" data-id="${E(p.id)}">${p.active?'Revoke':'Restore'}</button> <button class="sec small" data-show="${E(p.id)}" data-n="${E(p.name)}">Show code</button> <button class="sec small" data-reset="${E(p.id)}" data-n="${E(p.name)}">New code</button></td></tr>`).join('')||'<tr><td colspan="5" class="note">No other instructors yet.</td></tr>'}</tbody></table>`;
  document.querySelectorAll('#pi-list [data-act]').forEach(b=>b.onclick=async()=>{b.disabled=true;await api('setInstructor',{id:b.dataset.id,active:b.dataset.act==='1'});loadPeople()});
  document.querySelectorAll('#pi-list [data-show]').forEach(b=>b.onclick=()=>askOwner(b.dataset.show,b.dataset.n));
  document.querySelectorAll('#pi-list [data-reset]').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await api('resetInstructor',{id:b.dataset.reset});if(r.ok)showCode(b.dataset.n,r.code);loadPeople()})}
 catch(e){$('#pi-list').innerHTML='<p class="status bad" style="padding:10px">Could not load instructors.</p>'}}
/* access requests from the login page */
const rqWhen=v=>{const d=new Date(v);return isNaN(d)?String(v).slice(0,16):d.toLocaleString([],{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})};
async function loadRequests(){if(!ME.owner)return;
 try{const j=await api('requests');if(!j.ok)throw j.error;
  const tab=document.querySelector('[data-t=people]');tab.textContent='Instructors'+(j.pending.length?` (${j.pending.length})`:'');
  const det=r=>`<dl class="rqd"><dt>Email</dt><dd><a href="mailto:${E(r.email)}">${E(r.email)}</a></dd><dt>Institution</dt><dd>${E(r.institution)}</dd>${r.role?`<dt>Role</dt><dd>${E(r.role)}</dd>`:''}${r.courses?`<dt>Courses</dt><dd>${E(r.courses)}</dd>`:''}${r.phone?`<dt>Phone</dt><dd>${E(r.phone)}</dd>`:''}${r.message?`<dt>Message</dt><dd>${E(r.message)}</dd>`:''}<dt>Received</dt><dd>${E(rqWhen(r.at))}</dd></dl>`;
  $('#rq-list').innerHTML=(j.pending.length?j.pending.map(r=>`<div class="rq"><h3>${E(r.name)}</h3>${det(r)}
    <div class="row" style="margin-top:6px"><button data-ok="${E(r.id)}" data-n="${E(r.name)}" data-e="${E(r.email)}">Approve and issue code</button><button class="sec" data-no="${E(r.id)}" data-n="${E(r.name)}">Decline</button></div></div>`).join(''):'<p class="note">No requests waiting.</p>')
   +(j.recent.length?`<details style="margin-top:10px"><summary style="cursor:pointer">Recently decided (${j.recent.length})</summary>${j.recent.map(r=>`<p class="note" style="margin:6px 0">${E(r.name)} · ${E(r.email)} · <b>${E(r.status)}</b> ${E(rqWhen(r.decided))}</p>`).join('')}</details>`:'');
  const da=$('#rq-decall');da.hidden=j.pending.length<2;da.textContent=`Decline all ${j.pending.length} waiting requests`;delete da.dataset.sure;da.disabled=false;
  da.onclick=async()=>{if(da.dataset.sure!=='1'){da.dataset.sure='1';da.textContent='Yes, decline them all';return}da.disabled=true;
   try{const r=await api('declineAll');if(!r.ok)throw r.error;st('#rq-pst',`Declined ${r.declined||0} requests.`,1);loadRequests()}catch(e){da.disabled=false;st('#rq-pst',typeof e==='string'?e:'Could not decline. Check your connection.')}};
  document.querySelectorAll('#rq-list [data-ok]').forEach(b=>b.onclick=async()=>{b.disabled=true;st('#rq-pst','Issuing a code…',1);
   try{const r=await api('decideRequest',{id:b.dataset.ok,approve:true});if(!r.ok)throw r.error;st('#rq-pst','',1);showReqCode(r.name,r.email,r.code);loadPeople()}catch(e){b.disabled=false;st('#rq-pst',typeof e==='string'?e:'Could not approve. Check your connection.')}});
  document.querySelectorAll('#rq-list [data-no]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Yes, decline';return}b.disabled=true;
   try{const r=await api('decideRequest',{id:b.dataset.no,approve:false});if(!r.ok)throw r.error;st('#rq-pst',`Declined the request from ${b.dataset.n}.`,1);loadRequests()}catch(e){b.disabled=false;st('#rq-pst',typeof e==='string'?e:'Could not decline. Check your connection.')}});
 }catch(e){$('#rq-list').innerHTML='<p class="status bad">Could not load requests. If you have not redeployed the gradebook script since this feature was added, do that first (see the guide).</p>'}}
function showReqCode(n,email,c){const url=location.href.split('#')[0];
 const body=`Dear ${n},\n\nYour request for instructor access to the CHE2003 virtual labs has been approved.\n\nInstructor portal: ${url}\nYour instructor code: ${c}\n\nKeep this code private. The Instructor guide opens after you log in.\n\n${ME.name||''}`;
 $('#rq-new').innerHTML=`<div class="newcode"><p style="margin:0 0 6px">Approved. Code for <b>${E(n)}</b> (${E(email)}). Send it to them privately. You can show it again later under Instructor codes with <b>Show code</b>.</p><div class="code">${E(c)}</div>
  <div class="row" style="margin:6px 0 0"><a class="btn sec small" href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('CHE2003 virtual labs: your instructor code')}&body=${encodeURIComponent(body)}">Email the code</a><button class="sec small" id="rq-copy">Copy code</button></div></div>`;
 $('#rq-copy').onclick=e=>{navigator.clipboard?.writeText(c);e.target.textContent='Copied'};$('#rq-new').scrollIntoView({block:'nearest'})}
$('#rq-f').onsubmit=async e=>{e.preventDefault();const v=id=>$(id).value.trim();
 if(!SITE.hubUrl){st('#rq-st','The gradebook is not connected yet.');return}
 st('#rq-st','Sending…',1);
 try{const r=await fetch(SITE.hubUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'requestAccess',name:v('#rq-name'),email:v('#rq-email'),institution:v('#rq-inst'),role:v('#rq-role'),courses:v('#rq-courses'),phone:v('#rq-phone'),message:v('#rq-msg'),hp:$('#rq-hp').value})});const j=await r.json();
  if(!j.ok)throw j.error;$('#rq-f').reset();$('#rq-f').hidden=true;st('#rq-st','Request sent. The course owner will email your instructor code once it is approved.',1)}
 catch(err){st('#rq-st',typeof err==='string'&&err!=='Unknown request.'?err:'Could not send the request. Check your connection, or contact the course owner directly.')}};

/* showing a code again needs the owner code typed again, even when logged in */
function askOwner(id,n){$('#pi-new').innerHTML=`<form class="newcode" id="pi-ask"><p style="margin:0 0 6px">To show the code for <b>${E(n)}</b>, type your owner code.</p>
  <div class="row" style="margin:0"><input type="password" id="pi-oc" autocomplete="current-password" placeholder="Owner code" style="flex:1 1 200px"><button type="submit">Show code</button><button type="button" class="sec" id="pi-cx">Cancel</button></div><p class="status" id="pi-ost"></p></form>`;
 $('#pi-cx').onclick=()=>$('#pi-new').innerHTML='';$('#pi-oc').focus();
 $('#pi-ask').onsubmit=async e=>{e.preventDefault();st('#pi-ost','Checking…',1);
  try{const j=await api('revealCode',{id,confirm:$('#pi-oc').value.trim()});if(!j.ok)throw j.error;showCode(n,j.code)}catch(err){st('#pi-ost',typeof err==='string'?err:'Could not show the code. Check your connection.')}};
 $('#pi-new').scrollIntoView({block:'nearest'})}
function showCode(n,c){$('#pi-new').innerHTML=`<div class="newcode"><p style="margin:0 0 6px">Code for <b>${E(n)}</b>. Copy it and send it to them privately. You can show it again later with <b>Show code</b> and your owner code.</p><div class="code">${E(c)}</div><button class="sec small" id="pi-copy">Copy code</button></div>`;
 $('#pi-copy').onclick=e=>{navigator.clipboard?.writeText(c);e.target.textContent='Copied'}}
$('#pi-f').onsubmit=async e=>{e.preventDefault();const n=$('#pi-name').value.trim();if(!n){st('#pi-st','Enter the instructor\'s name.');return}
 try{const j=await api('addInstructor',{name:n});if(!j.ok)throw j.error;$('#pi-name').value='';st('#pi-st','',1);showCode(n,j.code);loadPeople()}catch(e){st('#pi-st',typeof e==='string'?e:'Could not add the instructor.')}};

/* ---------- guide ---------- */
let guideDone=false;
async function loadGuide(){if(guideDone)return;try{const j=await api('guide');if(!j.ok)throw 0;$('#guide').innerHTML=j.html;guideDone=true}catch(e){$('#guide').innerHTML='<p class="status bad">Could not load the guide. Check your connection.</p>'}}

/* ---------- this browser ---------- */
const IK='che2003-instructor';
function iState(t){$('#i-st').textContent=t||(/^P\./.test(localStorage.getItem(IK)||'')?'This browser is an instructor browser.':'This browser is a normal student browser.')}
async function previewOn(quiet){try{const j=await api('previewToken');if(!j.ok||!j.token)throw j.error;localStorage.setItem(IK,j.token);sessionStorage.removeItem('che2003-pv-off');iState()}
 catch(e){if(!quiet)iState('Could not turn preview on. If the gradebook script was not redeployed after this update, redeploy it first.')}}
$('#i-on').onclick=()=>previewOn(false);
$('#i-off').onclick=()=>{localStorage.removeItem(IK);iState()};

/* ---------- site settings (owner) ---------- */
function fillSite(){$('#s-course').value=SITE.course;$('#s-hub').value=SITE.hubUrl||'';$('#s-pass').value=SITE.passMark;$('#s-sub').value=SITE.submitMark??SITE.passMark}
function readSite(){const o=JSON.parse(JSON.stringify(SITE));o.course=$('#s-course').value.trim()||'CHE2003 Unit Operations Laboratory 1';o.hubUrl=$('#s-hub').value.trim();
 o.passMark=Math.max(0,Math.min(100,+$('#s-pass').value||0));o.submitMark=Math.max(0,Math.min(100,+$('#s-sub').value||0));return o}
function configText(s){const o={course:s.course,passMark:s.passMark,submitMark:s.submitMark,showCheckValues:!!s.showCheckValues,gating:{},labs:{},hubUrl:s.hubUrl||''};
 return `/* CHE2003 virtual labs: site settings.\n   Edited from the instructor portal (Site tab), or by hand on GitHub.\n   Everything here is public: never put a code or key in this file.\n   Per-class settings (pass marks, which labs are released and when) live in the gradebook, not here. */\nwindow.CHE_SETTINGS = ${JSON.stringify(o,null,2)};\n`}
$('#s-dl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([configText(readSite())],{type:'text/javascript'}));a.download='config.js';a.click();
 st('#s-st','Downloaded. On GitHub, choose Add file › Upload files and upload it to replace config.js.',1)};
const TK='che2003-gh-token';
function guessRepo(){const h=location.hostname.match(/^([^.]+)\.github\.io$/);const p=location.pathname.split('/').filter(Boolean)[0];return h&&p&&p!=='instructor'?`${h[1]}/${p}`:'osymister/CHE2003'}
$('#a-repo').value=localStorage.getItem('che2003-gh-repo')||guessRepo();
localStorage.removeItem(TK);   /* older versions could remember the token; it is now kept for this tab only */
let token=sessionStorage.getItem(TK)||'',canPush=false;
async function gh(path,opt={}){const r=await fetch('https://api.github.com/repos/'+$('#a-repo').value.trim()+path,{...opt,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28',...(opt.headers||{})}});
 if(!r.ok){let m='';try{m=(await r.json()).message}catch(e){}throw new Error(`GitHub said ${r.status}${m?': '+m:''}`)}return r.json()}
async function connect(){if(!token){st('#a-st','Paste a token first.');return}
 try{const repo=await gh('');canPush=!!(repo.permissions&&(repo.permissions.push||repo.permissions.admin));
  if(!canPush){st('#a-st','Connected, but this token cannot write to the repository. Give it Contents: Read and write.');return}
  localStorage.setItem('che2003-gh-repo',$('#a-repo').value.trim());sessionStorage.setItem(TK,token)
  st('#a-st',`Connected to ${repo.full_name} with write access.`,1)}catch(e){canPush=false;st('#a-st',e.message)}}
$('#a-go').onclick=()=>{token=$('#a-tok').value.trim()||token;connect()};
$('#a-off').onclick=()=>{token='';canPush=false;localStorage.removeItem(TK);sessionStorage.removeItem(TK);$('#a-tok').value='';st('#a-st','Token forgotten in this browser.',1)};
$('#s-save').onclick=async()=>{if(!canPush){st('#s-st','Connect GitHub below first, or use Download config.js.');return}
 const o=readSite();if(o.hubUrl&&!okUrl(o.hubUrl)){st('#s-st','The gradebook link does not look like a web app URL.');return}st('#s-st','Saving…',1);
 try{const repo=await gh('');let sha;try{sha=(await gh('/contents/config.js?ref='+repo.default_branch)).sha}catch(e){}
  await gh('/contents/config.js',{method:'PUT',body:JSON.stringify({message:'Update site settings from instructor portal',content:btoa(unescape(encodeURIComponent(configText(o)))),branch:repo.default_branch,...(sha?{sha}:{})})});
  st('#s-st','Saved. The live site picks it up in a minute or two.',1)}catch(e){st('#s-st',e.message)}};

/* ---------- gradebook ---------- */
const GB={};
const norm=v=>String(v??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const pctTxt=v=>v==null?'-':(v*100).toFixed(2)+' %';
async function readTable(file){if(file.size>5e6)throw new Error('too big');const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''})}
function col(h,...names){const H=h.map(x=>String(x).trim().toLowerCase());for(const n of names){const i=H.indexOf(n);if(i>=0)return i}return -1}
function fillGbClasses(){const cur=$('#gb-cls').value;
 $('#gb-cls').innerHTML=(CLASSES.length>1?'<option value="*">All my classes</option>':'')+CLASSES.map(c=>`<option value="${E(c.code)}">${E(c.name)} (${E(c.code)})${c.active?'':' · retired'}</option>`).join('');
 if(cur&&[...$('#gb-cls').options].some(o=>o.value===cur))$('#gb-cls').value=cur;else{const a=CLASSES.find(c=>c.active);if(a)$('#gb-cls').value=a.code}}
function parseSubs(rows){
 const h=rows[0]||[],c={cl:col(h,'class'),fn:col(h,'first name'),ln:col(h,'last name'),id:col(h,'student id'),lab:col(h,'lab id'),qz:col(h,'quiz'),sc:col(h,'score'),tot:col(h,'total'),fs:col(h,'first score'),at:col(h,'attempts'),sub:col(h,'submitted at'),tm:col(h,'time (min)'),tl:col(h,'time limit (min)'),fl:col(h,'flags')};
 const out=[];rows.slice(1).forEach((r,i)=>{const id=String(r[c.id]).trim().toUpperCase(),lab=String(r[c.lab]).trim();if(!id||!LB[lab])return;
  const tot=parseFloat(r[c.tot]),sc=parseFloat(r[c.sc]),fs=parseFloat(r[c.fs]);if(!(tot>0)||!isFinite(sc))return;
  out.push({cls:c.cl>=0?String(r[c.cl]):'',id,fn:String(r[c.fn]).trim(),ln:String(r[c.ln]).trim(),lab,kind:/post/i.test(r[c.qz])?'post':'pre',best:sc/tot,first:isFinite(fs)?fs/tot:null,att:+r[c.at]||0,sub:r[c.sub],tm:c.tm>=0&&r[c.tm]!==''?parseFloat(r[c.tm]):null,tl:c.tl>=0&&r[c.tl]!==''?parseFloat(r[c.tl]):null,fl:c.fl>=0?String(r[c.fl]||''):'',i})});
 return out}
/* labs shown: those released to the chosen class, or that anyone submitted */
function gbLabs(){const v=$('#gb-cls').value,c=CLASSES.find(x=>x.code===v),sub=new Set((GB.subs||[]).map(r=>r.lab));
 return LABS.filter(k=>sub.has(k)||(v==='*'?CLASSES.some(x=>((x.settings||{}).labs||{})[k]?.on!==false):!c||((c.settings||{}).labs||{})[k]?.on!==false))}
function buildGrades(){
 if(!GB.subs)return;
 const all=$('#gb-cls').value==='*',mode=$('#gb-mode').value,kinds=[$('#gb-pre').checked&&'pre',$('#gb-post').checked&&'post'].filter(Boolean),zero=document.querySelector('[name=gb-miss]:checked').value==='zero';
 const quizCols=[];gbLabs().forEach(k=>kinds.forEach(q=>quizCols.push({k,q,head:`Quiz: Virtual lab Ex ${CHE.exNo(k)} ${LB[k].title}, ${q==='pre'?'pre-lab':'post-lab'} (Percentage)`})));
 const by={};
 for(const r of GB.subs){const key=r.id+'|'+norm(r.cls);const s=by[key]||(by[key]={id:r.id,cls:r.cls,fn:r.fn,ln:r.ln,q:{}});s.fn=r.fn||s.fn;s.ln=r.ln||s.ln;s.q[r.lab+r.kind]=r}
 const pick=r=>!r?null:mode==='first'?r.first:r.best;
 const vals=s=>{const v=quizCols.map(c=>pick(s.q[c.k+c.q]));const got=v.filter(x=>x!=null);const tot=!got.length?null:zero?v.reduce((a,x)=>a+(x||0),0)/v.length:got.reduce((a,x)=>a+x,0)/got.length;return v.concat([tot])};
 const heads=quizCols.map(c=>c.head).concat(['Virtual lab quizzes total (Percentage)']);
 const studs=Object.values(by);let table,warn=[];
 if(GB.grade){
  const g=GB.grade,h=g[0],fi=col(h,'first name'),li=col(h,'last name'),ii=col(h,'id number','student id','idnumber');
  if(ii<0&&(fi<0||li<0)){st('#gb-st','Your grade sheet needs First name and Last name columns, or an ID number column, to match students.');return}
  const key=(id,f,l)=>ii>=0?'I'+norm(id):'N'+norm(f)+'|'+norm(l);
  const idx={};studs.forEach(s=>{const k=key(s.id,s.fn,s.ln);(idx[k]=idx[k]||[]).push(s)});
  const used=new Set(),noRes=[],dup=[];
  table=[h.concat(heads)].concat(g.slice(1).filter(r=>r.some(x=>String(x).trim())).map(r=>{const k=ii>=0?key(r[ii]):key('',r[fi],r[li]);const m=idx[k];
   if(!m){noRes.push((fi>=0?r[fi]+' '+r[li]:r[ii]).trim());return r.concat(heads.map(()=>null))}if(m.length>1)dup.push(m.map(s=>s.id).join(' / '));m.forEach(s=>used.add(s));return r.concat(vals(m[0]))}));
  const extra=studs.filter(s=>!used.has(s));
  if(noRes.length)warn.push(`${noRes.length} student${noRes.length>1?'s in your grade sheet have':' in your grade sheet has'} not submitted anything yet: ${noRes.map(E).join(', ')}.`);
  if(extra.length)warn.push(`${extra.length} student${extra.length>1?'s':''} who submitted did not match your grade sheet (check spelling or ID): ${extra.map(s=>E(`${s.fn} ${s.ln} (${s.id})`)).join(', ')}.`);
  if(dup.length)warn.push(`Two records share one name or ID: ${dup.map(E).join('; ')}. The first was used; check these by hand.`);
 }else{
  studs.sort((a,b)=>norm(a.ln).localeCompare(norm(b.ln))||norm(a.fn).localeCompare(norm(b.fn)));
  table=[(all?['Class']:[]).concat(['First name','Last name','Student ID']).concat(heads)].concat(studs.map(s=>(all?[s.cls]:[]).concat([s.fn,s.ln,s.id]).concat(vals(s))));
 }
 GB.table=table;GB.ncols=heads.length;const n0=table[0].length-heads.length;
 $('#gb-out').hidden=false;
 $('#gb-out').innerHTML=`<table><thead><tr>${table[0].map((x,j)=>`<th${j>=n0?' style="white-space:normal;min-width:120px"':''}>${E(x)}</th>`).join('')}</tr></thead><tbody>${table.slice(1).map(r=>`<tr>${r.map((x,j)=>`<td${j>=n0?' class="n"':''}>${j>=n0?pctTxt(x):E(x)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${table[0].length}" class="note">No submissions yet.</td></tr>`}</tbody></table>`;
 /* timed quizzes: an attempt more than 30 s over its limit (e.g. a changed computer clock) */
 const over=[];for(const s of studs)for(const c of quizCols){const r=s.q[c.k+c.q];if(r&&r.tm!=null&&r.tl>0&&r.tm>r.tl+0.5)over.push(`${s.fn} ${s.ln} (${s.id}), Ex ${CHE.exNo(c.k)} ${c.q==='pre'?'pre-lab':'post-lab'}: ${r.tm} min of ${r.tl}`)}
 const late=[];for(const s of studs)for(const c of quizCols){const r=s.q[c.k+c.q];if(r&&/after close/.test(r.fl))late.push(`${s.fn} ${s.ln} (${s.id}), Ex ${CHE.exNo(c.k)} ${c.q==='pre'?'pre-lab':'post-lab'}`)}
 if(late.length)warn.push(`Done offline and sent after the lab closed (${late.length}): ${late.map(E).join('; ')}. The gradebook accepts these for 48 hours after the close time; decide whether to count them.`);
 if(over.length)warn.push(`Over the time limit (${over.length}): ${over.map(E).join('; ')}. Check these by hand.`);
 $('#gb-warn').innerHTML=warn.map(w=>`<p class="note" style="color:var(--warn)">${w}</p>`).join('');
 st('#gb-st',`${studs.length} student${studs.length!==1?'s':''}, ${GB.subs.length} submission${GB.subs.length!==1?'s':''}.`,1);
 $('#gb-xlsx').disabled=$('#gb-csv').disabled=$('#gb-raw').disabled=false}
async function loadGrades(){
 if(!$('#gb-cls').value){st('#gb-st','Create a class first, on the Classes tab.');return}
 st('#gb-st','Loading…',1);
 try{const j=await api('grades',{cls:$('#gb-cls').value,term:$('#gb-term').value});if(!j.ok){st('#gb-st',j.error==='login'?'Your login has expired or was revoked. Reload the page.':String(j.error));return}
  GB.loaded=true;GB.raw=j.rows;GB.subs=parseSubs(j.rows);$('#gb-when').textContent='Updated '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});buildGrades()}
 catch(e){st('#gb-st','Could not reach the gradebook. Check your connection and try Refresh.')}}
$('#gb-go').onclick=loadGrades;$('#gb-cls').onchange=loadGrades;$('#gb-term').onchange=loadGrades;
$('#gb-grade').onchange=async()=>{const f=$('#gb-grade').files[0];if(!f){GB.grade=null;buildGrades();return}
 if(typeof XLSX==='undefined'){st('#gb-st','The spreadsheet reader did not load. Reload the page.');return}
 try{GB.grade=await readTable(f);GB.gname=f.name.replace(/\.[^.]+$/,'');buildGrades()}catch(e){st('#gb-st','Could not read that file. Use the CSV or Excel export of the Moodle grade sheet (under 5 MB).')}};
['gb-mode','gb-pre','gb-post'].forEach(i=>$('#'+i).onchange=buildGrades);
document.querySelectorAll('[name=gb-miss]').forEach(r=>r.onchange=buildGrades);
const gbName=ext=>(GB.gname&&GB.grade?GB.gname+' with virtual labs':'che2003-virtual-lab-grades-'+new Date().toISOString().slice(0,10))+'.'+ext;
function dlXlsx(aoa,name,pctFrom){const ws=XLSX.utils.aoa_to_sheet(aoa);if(pctFrom!=null)for(let i=1;i<aoa.length;i++)for(let j=pctFrom;j<aoa[0].length;j++){const c=ws[XLSX.utils.encode_cell({r:i,c:j})];if(c&&c.t==='n')c.z='0.00%'}
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Grades');XLSX.writeFile(wb,name)}
$('#gb-xlsx').onclick=()=>{const t=GB.table,n0=t[0].length-GB.ncols;dlXlsx(t.map((r,i)=>i?r.map((x,j)=>j>=n0&&x==null?'-':x):r),gbName('xlsx'),n0)};
$('#gb-csv').onclick=()=>{const t=GB.table,n0=t[0].length-GB.ncols;const q=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v)&&!/^[+-]?\d+(\.\d+)?%?$/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 const csv=t.map((r,i)=>r.map((x,j)=>q(i&&j>=n0?pctTxt(x):x)).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download=gbName('csv');a.click()};
$('#gb-raw').onclick=()=>dlXlsx(GB.raw,'che2003-all-submissions-'+new Date().toISOString().slice(0,10)+'.xlsx');

/* ---------- start ---------- */
(async()=>{
 if(!CHE.hubOn()){$('#setup').hidden=false;return}
 if(code&&/^T\./.test(code)&&await resume()){openPortal();return}
 /* a code kept by an older version of this page: swap it for a token, then forget it */
 if(code&&!/^T\./.test(code)){const rem=!!localStorage.getItem(CK);sessionStorage.removeItem(CK);localStorage.removeItem(CK);if(await login(code,true,rem)){openPortal();return}}
 sessionStorage.removeItem(CK);localStorage.removeItem(CK);
 code='';$('#gate').hidden=false;$('#gate-k').focus();
})();

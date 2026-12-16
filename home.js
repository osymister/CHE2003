const $=s=>document.querySelector(s),E=CHE.esc,S=CHE.settings;
let SHOWN=[];
function head(){const c=CHE.classInfo();$('#course').textContent=S.course+(c?' · '+c.name:'');
 document.querySelectorAll('.pm').forEach(e=>e.textContent=S.passMark);document.querySelectorAll('.sm').forEach(e=>e.textContent=S.submitMark??S.passMark);
 SHOWN=CHE.LAB_IDS.filter(k=>CHE.isInstructor()||CHE.avail(k).st!=='off');
 const w=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'],n=SHOWN.length;$('#nlabs').textContent=w[n]||n}
function all(){head();who();units()}
document.getElementById('sym').onclick=e=>{e.preventDefault();CHE.showSymbols(true)};

function who(){const st=CHE.student(),box=$('#who');
 if(!st){box.innerHTML=`<div class="id"><b>Sign in to start</b><small>Your name and student ID are attached to your quiz scores.</small></div>
  <form id="f"><div><label for="fn">First name</label><input id="fn" autocomplete="given-name" required></div><div><label for="ln">Last name</label><input id="ln" autocomplete="family-name" required></div><div><label for="i">Student ID</label><input id="i" autocomplete="off" inputmode="numeric" placeholder="e.g. 2201234" required></div>${CHE.hubOn()?`<div><label for="c">Class code</label><input id="c" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. SYM-25S2-K7QMX" required></div><div><label for="rc">Recovery code <small style="font-weight:400">(only if used before)</small></label><input id="rc" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. K7QA-M3XP"></div>`:''}<button type="submit">Start</button><span id="err" style="color:#a3361f;font-size:14px"></span></form>`;
  $('#f').onsubmit=async e=>{e.preventDefault();const b=$('#f [type=submit]');b.disabled=true;$('#err').textContent=CHE.hubOn()?'Checking…':'';
   const err=await CHE.signIn($('#fn').value,$('#ln').value,$('#i').value,$('#c')?$('#c').value:'',$('#rc')?$('#rc').value:'');b.disabled=false;$('#err').textContent=err;if(!err){all();CHE.flush(false)}};return}
 if(CHE.hubOn()&&!st.cls){box.innerHTML=`<div class="id"><b>${E(st.name)}</b><small>Enter your class code to carry on. Codes from a past term no longer work.</small></div><button type="button" id="addc">Add class code</button>`;$('#addc').onclick=()=>CHE.ensureStudent(true);return}
 let pre=0,post=0;for(const k of SHOWN){if(CHE.prePassed(k))pre++;if(CHE.rec(k,'post'))post++}
 box.innerHTML=`<div class="id"><b>${E(st.name)}</b><small>Student ID ${E(st.id)}${CHE.classInfo()?' · '+E(CHE.classInfo().name)+' ('+E(CHE.classInfo().code)+')':''}</small></div>
  <div class="prog"><span class="num">${pre}/${SHOWN.length}</span><small>pre-lab quizzes passed</small></div>
  <div class="prog"><span class="num">${post}/${SHOWN.length}</span><small>post-lab quizzes done</small></div>
  <div style="display:flex;gap:8px">${CHE.storeOn()&&CHE.outbox().length?`<span class="chip warn">${CHE.outbox().length} submission(s) waiting to send</span>`:''}${CHE.recoveryCode()?'<button type="button" class="sec" id="rcb">Recovery code</button>':''}<button type="button" class="sec" id="out">Not you?</button></div>`;
 if($('#rcb'))$('#rcb').onclick=()=>CHE.showRecovery();
 $('#out').onclick=async e=>{e.target.disabled=true;e.target.textContent='Signing out…';await CHE.signOut();all()}}

function units(){const st=CHE.student();
 /* with a gradebook, labs show only once the student has joined a class (the class decides what is released) */
 if(CHE.hubOn()&&!CHE.isInstructor()&&!(st&&st.cls)){$('#units').innerHTML=`<section class="unit"><div class="uh"><span class="n">Labs</span><h3>Join your class to see your labs</h3></div><p style="color:var(--mute);margin:0">${st?'Add the class code your instructor gave you (top of this page).':'Sign in above with your name, student ID and the class code your instructor gave you.'} Your labs, their opening dates and quiz rules come from your class.</p></section>`;return}
 $('#units').innerHTML=CHE.UNITS.map(u=>{const ks=SHOWN.filter(k=>CHE.LABS[k].unit===u.n);
  return `<section class="unit"><div class="uh"><span class="n">Unit ${u.n}</span><h3>${E(u.title)}</h3><span class="h">${u.hours} h</span></div>${ks.length?`<div class="grid">${ks.map(card).join('')}</div>`:'<p style="color:var(--mute);margin:0">No labs released for this unit yet.</p>'}</section>`}).join('')}
function card(k){const st=CHE.student(),L=CHE.LABS[k],pre=CHE.rec(k,'pre'),post=CHE.rec(k,'post'),gated=S.gating[k],a=CHE.avail(k),inst=CHE.isInstructor();
 const pc=!pre?`<span class="chip">Pre-lab not taken</span>`:CHE.prePassed(k)?`<span class="chip ok">Pre-lab passed ${pre.best}/${pre.total} (${Math.round(CHE.pct(pre))} %)</span>`:`<span class="chip warn">Pre-lab ${pre.best}/${pre.total} (${Math.round(CHE.pct(pre))} %), need ${S.passMark} %</span>`;
 const qc=post?`<span class="chip ok">Post-lab ${post.best}/${post.total} (${Math.round(CHE.pct(post))} %)</span>`:`<span class="chip">Post-lab not taken</span>`;
 const mc=CHE.manualRead(k)&&!inst?`<span class="chip ok">Manual read</span>`:inst?'':`<span class="chip">Manual not read</span>`;
 const sub=CHE.storeOn()?['pre','post'].map(q=>{const s=CHE.subState(k,q),n=q==='pre'?'Pre-lab':'Post-lab';return s==='sent'?`<span class="chip ok">${n} submitted</span>`:s==='pending'?`<span class="chip warn">${n} waiting to send</span>`:s==='ready'||s==='improved'?`<span class="chip warn">${n} ready to submit</span>`:''}).join(''):'';
 const when=a.st==='soon'?`<span class="chip warn">Opens ${E(CHE.fmtWhen(a.at))}</span>`:a.st==='closed'?`<span class="chip">Closed ${E(CHE.fmtWhen(a.at))}</span>`:a.st==='off'?`<span class="chip warn">Hidden from students</span>`:a.close?`<span class="chip">Closes ${E(CHE.fmtWhen(a.close))}</span>`:'';
 const usable=inst||a.st==='open';
 let go;
 if(!usable)go=a.st==='closed'?`<a class="btn sec" href="${L.path}manual/">Read the manual</a><small>Lab closed</small>`:`<span class="btn sec" aria-disabled="true" style="opacity:.55;cursor:default">Not open yet</span>`;
 else if(st&&!CHE.manualRead(k))go=`<a class="btn" href="${L.path}manual/">Read the lab manual</a><small>Then the pre-lab quiz</small>`;
 else go=`<a class="btn" href="${L.path}${CHE.isLocked(k)?L.pre:''}">${CHE.isLocked(k)&&st?'Start pre-lab quiz':'Open lab'}</a><a class="btn sec" href="${L.path}manual/">Manual</a>${!gated?'<small>No quiz needed</small>':CHE.isLocked(k)?'<small>🔒 Rig locked until pre-lab passed</small>':''}`;
 return `<article class="lab"><span class="ex">Exercise ${E(String(CHE.exNo(k)))}</span><h4>${E(L.title)}</h4><p>${E(L.sub)}</p>${when?`<div class="chips">${when}</div>`:''}${st&&usable?`<div class="chips">${mc}${pc}${qc}${sub}</div>`:''}<div class="go">${go}</div></article>`}
/* install button (browsers that support it); full instructions are in guide/install/ */
let deferred;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('#inst').hidden=false});
$('#instb').onclick=async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;$('#inst').hidden=true};
all();
CHE.flush(false).then(all);CHE.refreshClass();
document.addEventListener('che:class',all);document.addEventListener('che:student',all);
addEventListener('storage',()=>location.reload());
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

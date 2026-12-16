{
const $=s=>document.querySelector(s);
const KEY='che2003-u1d-v1';
const showCheck=()=>window.CHE?CHE.showCheckValues():true;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const studentId=()=>{try{return (window.CHE&&CHE.student()&&CHE.student().id)||'guest'}catch(e){return 'guest'}};

/* ---------- given data ---------- */
const FS={UL:10,1:100,2:500,3:2000,4:10000};          /* full scale (cP) at 60 rpm */
const SPN={UL:'UL',1:'LV-1',2:'LV-2',3:'LV-3',4:'LV-4'};
const SPEEDS=[0.3,0.5,0.6,1,1.5,2,2.5,3,4,5,6,10,12,20,30,50,60,100];
const factor=(sp,N)=>FS[sp]*60/(100*N);
const SN={water:'Distilled water',olein:'Palm olein',gly:'Glycerol 99 %',det:'Dishwashing liquid',xan:'Xanthan gum 0.5 %'};
const COL={water:'#3d8fd1',olein:'#d6a21e',gly:'#8a63c9',det:'#1d9a6c',xan:'#d0533a'};
const ROOM=27;
/* ---------- hidden sample properties, seeded by student id ---------- */
let P,seedStr='';
function rig(){seedStr=studentId();const r=mul(hash(seedStr+'|u1d')),u=(a,b)=>a+(b-a)*r();
 P={water:{k:0.890*u(0.99,1.01),n:1,B:2070},olein:{k:65*u(0.94,1.06),n:1,B:3300},gly:{k:900*u(0.93,1.07),n:1,B:7000},
  det:{k:500*u(0.85,1.15),n:u(0.80,0.90),B:3000},xan:{k:1600*u(0.85,1.15),n:u(0.25,0.35),B:1200},cal:u(-0.8,0.8)}}
/* effective shear rate per rpm: exact for the UL adapter, an average for the LV spindles */
const CS={UL:1.223,1:0.22,2:0.21,3:0.21,4:0.20};
const etaOf=(s,T,g)=>{const p=P[s];return p.k*Math.exp(p.B*(1/(T+273.15)-1/298.15))*Math.max(1e-4,g)**(p.n-1)};
const pctTrue=(s,sp,N,T)=>N>0?etaOf(s,T,CS[sp]*N)/factor(sp,N)+P.cal*0.1:0;

/* ---------- state ---------- */
const S={smp:'gly',sp:'2',N:30,bath:25,T:ROOM,imm:false,on:false,disp:0,noise:0};
let D;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!D||!Array.isArray(D.rows))D={rows:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
function msg(t,w){const e=$('#status');e.textContent=t;e.className=w?'warn':''}
$('#rpm').innerHTML=SPEEDS.map(v=>`<option value="${v}"${v===30?' selected':''}>${v}</option>`).join('');
$('#smp').value=S.smp;

let last=performance.now(),tick=0;
function loop(now){const dt=Math.min(0.1,(now-last)/1000);last=now;
 S.T+=(S.bath-S.T)*(1-Math.exp(-dt/(S.sp==='UL'?8:25)));
 const tgt=S.on&&S.imm?pctTrue(S.smp,S.sp,S.N,S.T):0,tau=S.on?Math.min(15,Math.max(1,10/S.N)):0.6;
 S.disp+=(tgt-S.disp)*(1-Math.exp(-dt/tau));S.tgt=tgt;
 tick+=dt;if(tick>0.4){tick=0;S.noise=S.on?(0.12+0.003*Math.abs(S.disp))*gauss():0;draw()}
 requestAnimationFrame(loop)}
const reading=()=>S.on?Math.round((S.disp+S.noise)*10)/10:0;
const settled=()=>Math.abs(S.disp-S.tgt)<Math.max(0.3,0.02*S.tgt);

/* ---------- drawing ---------- */
function spindleSvg(sp){const x=205;
 if(sp==='UL')return `<rect x="${x-9}" y="318" width="18" height="70" rx="2" fill="#c9d1d8"/>`;
 if(sp==='1')return `<rect x="${x-9}" y="330" width="18" height="40" rx="2" fill="#c9d1d8"/><path d="M${x-9} 330 l9 -8 l9 8 M${x-9} 370 l9 8 l9 -8" fill="#c9d1d8"/>`;
 if(sp==='2')return `<rect x="${x-24}" y="350" width="48" height="5" rx="1" fill="#c9d1d8"/>`;
 if(sp==='3')return `<rect x="${x-14}" y="350" width="28" height="5" rx="1" fill="#c9d1d8"/>`;
 return `<rect x="${x-1.6}" y="318" width="3.2" height="60" fill="#c9d1d8"/>`}
function draw(){const ul=S.sp==='UL',lift=S.imm?0:-90;
 $('#spg').setAttribute('transform',`translate(0 ${lift})`);$('#spindle').innerHTML=spindleSvg(S.sp);
 $('#cont').innerHTML=ul?`<rect x="190" y="300" width="30" height="100" rx="3" fill="${COL[S.smp]}" fill-opacity=".45" stroke="#c7d2db"/>`:
  `<path d="M140 296 v104 q0 6 6 6 h118 q6 0 6 -6 v-104" fill="${COL[S.smp]}" fill-opacity=".4" stroke="#c7d2db"/><rect x="142" y="300" width="126" height="1" fill="#e9f5ff" opacity=".5"/>`;
 const v=reading();$('#lcd').textContent=!S.on?'0.0 %':v>100?'EEEE':v.toFixed(1)+' %';
 $('#lcd2').textContent=`LV · ${SPN[S.sp]} · ${S.on?S.N:0} RPM`;$('#bathT').textContent=S.bath+' °C';
 $('#rD').textContent=!S.on?'0.0':v>100?'EEEE':v.toFixed(1);$('#rN').textContent=S.on?S.N:0;$('#rS').textContent=SPN[S.sp];$('#rS2').textContent=ul?'16 mL UL tube':'600 mL beaker';
 $('#rT').textContent=S.T.toFixed(1)+' °C';
 $('#imm').setAttribute('aria-pressed',S.imm);$('#imm').textContent=S.imm?'Raise spindle':'Lower spindle to groove';
 $('#motor').setAttribute('aria-pressed',S.on);$('#motor').textContent=S.on?'Motor on':'Motor off';
 document.querySelectorAll('#sp button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===S.sp))}

/* ---------- controls ---------- */
$('#smp').onchange=e=>{if(S.on||S.imm){e.target.value=S.smp;return msg('Stop the motor and raise the spindle before you change the sample.',1)}
 S.smp=e.target.value;S.T=ROOM;draw();msg(`${SN[S.smp]} poured. Let it reach the bath temperature before you read it.`)};
document.querySelectorAll('#sp button').forEach(b=>b.onclick=()=>{if(S.on||S.imm)return msg('Stop the motor and raise the spindle before you change spindles.',1);
 const was=S.sp==='UL';S.sp=b.dataset.s;if(was!==(S.sp==='UL'))S.T=ROOM;draw();
 msg(S.sp==='UL'?'UL adapter fitted: the sample goes in the 16 mL tube, for liquids below about 15 cP.':`Spindle ${SPN[S.sp]} attached, sample in a 600 mL beaker. Fit the guard leg.`)});
$('#rpm').onchange=e=>{S.N=+e.target.value;draw()};
$('#bt').onchange=e=>{S.bath=+e.target.value;draw();msg(`Bath set to ${S.bath} °C. Wait for the sample to follow.`)};
$('#imm').onclick=()=>{if(S.on)return msg('Stop the motor before you raise the spindle.',1);S.imm=!S.imm;draw();msg(S.imm?'Spindle lowered to the immersion groove on its shaft.':'Spindle raised.')};
$('#motor').onclick=()=>{if(!S.on&&!S.imm)return msg('Lower the spindle into the sample before you start the motor. A spindle spun in air can be damaged.',1);
 S.on=!S.on;draw();msg(S.on?'Motor running. Wait for the display to settle.':'Motor stopped.')};
$('#rec').onclick=()=>{if(!S.on)return msg('Start the motor first.',1);const v=reading();
 if(v>100)return msg('Over range (EEEE). Use a slower speed or a smaller spindle.',1);
 if(!settled())msg('The display is still changing. Wait longer before you record, especially at low speeds.',1);
 D.rows.push({s:S.smp,sp:S.sp,N:S.N,p:v,T:Math.round(S.T*10)/10});save();render();
 if(settled())msg(v<10?`Recorded ${v.toFixed(1)} %. That is below 10 %: the error is large. Choose a faster speed or a larger spindle.`:`Recorded ${v.toFixed(1)} % on ${SPN[S.sp]} at ${S.N} rpm.`,v<10)};
$('#undo').onclick=()=>{D.rows.pop();save();render()};
$('#clear').onclick=e=>{const b=e.currentTarget;if(b.dataset.c){D={rows:[]};save();render();b.textContent='Clear readings';delete b.dataset.c}else{b.dataset.c=1;b.textContent='Tap again to clear';setTimeout(()=>{b.textContent='Clear readings';delete b.dataset.c},3000)}};

/* ---------- results ---------- */
const analyse=()=>D.rows.map((r,i)=>Object.assign({i:i+1,f:factor(r.sp,r.N),eta:r.p*factor(r.sp,r.N)},r));
function fitN(s){/* slope of log % against log N, same spindle, readings at or above 10 % */
 const rs=analyse().filter(r=>r.s===s&&r.p>=10);if(!rs.length)return null;
 const by={};rs.forEach(r=>(by[r.sp]=by[r.sp]||[]).push(r));const g=Object.values(by).sort((a,b)=>new Set(b.map(r=>r.N)).size-new Set(a.map(r=>r.N)).size)[0];
 if(new Set(g.map(r=>r.N)).size<3)return null;const x=g.map(r=>Math.log10(r.N)),y=g.map(r=>Math.log10(r.p)),n=x.length,mx=x.reduce((a,b)=>a+b)/n,my=y.reduce((a,b)=>a+b)/n;
 let sxy=0,sxx=0;for(let k=0;k<n;k++){sxy+=(x[k]-mx)*(y[k]-my);sxx+=(x[k]-mx)**2}return sxy/sxx}
function render(){const rows=analyse(),chk=showCheck();
 document.querySelectorAll('.check').forEach(e=>e.hidden=!chk);
 $('#tbl thead').innerHTML=`<tr><th>#</th><th style="text-align:left">Sample</th><th>T (°C)</th><th>Spindle</th><th>N (rpm)</th><th>Torque (%)</th>${chk?'<th>Factor (cP/%)</th><th>μ or μ<sub>a</sub> (cP)</th>':''}</tr>`;
 $('#tbl tbody').innerHTML=rows.length?rows.map(r=>`<tr><td>${r.i}</td><td style="text-align:left">${SN[r.s]}</td><td>${r.T.toFixed(1)}</td><td>${SPN[r.sp]}</td><td>${r.N}</td><td${r.p<10?' style="color:var(--hot)"':''}>${r.p.toFixed(1)}</td>${chk?`<td>${+r.f.toPrecision(3)}</td><td>${+r.eta.toPrecision(3)}</td>`:''}</tr>`).join(''):`<tr><td colspan="${chk?8:6}" class="e" style="text-align:left">No readings yet.</td></tr>`;
 $('#fR').textContent=rows.length;$('#fS').textContent=new Set(rows.map(r=>r.s)).size;$('#fO').textContent=rows.filter(r=>r.p<10).length;
 $('#fL').textContent=rows.length?rows[rows.length-1].p.toFixed(1):'–';
 $('#headline').textContent=rows.length>=8?`${rows.length} readings on ${new Set(rows.map(r=>r.s)).size} samples`:'Results table';
 $('#copyMsg').textContent=chk?'Factor = full scale at 60 rpm × 60/(100 N); μ = % torque × factor.':'Work out the factor and viscosity yourself from the formulas in the manual.';
 charts(rows,chk);if(window.CHE)CHE.refreshQuiz('post')}
function axes(svg,W,H,xs,ys,xl,yl){const ml=54,mr=12,mt=10,mb=42,lg=Math.log10;
 const X=v=>ml+(lg(v)-lg(xs[0]))/(lg(xs[1])-lg(xs[0]))*(W-ml-mr),Y=v=>mt+(lg(ys[1])-lg(v))/(lg(ys[1])-lg(ys[0]))*(H-mt-mb);
 let s='';const tk=(lo,hi)=>{const o=[];for(let e=Math.floor(lg(lo));e<=Math.ceil(lg(hi));e++)for(const m of [1,2,5]){const v=+(m*10**e).toPrecision(3);if(v>=lo*0.999&&v<=hi*1.001)o.push(v)}return o};
 tk(xs[0],xs[1]).forEach(v=>s+=`<line x1="${X(v)}" x2="${X(v)}" y1="${mt}" y2="${H-mb}" stroke="var(--line)"/><text x="${X(v)}" y="${H-mb+16}" font-size="12" text-anchor="middle" fill="var(--mute)">${v}</text>`);
 tk(ys[0],ys[1]).forEach(v=>s+=`<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${ml-6}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="var(--mute)">${v}</text>`);
 s+=`<text x="${(ml+W-mr)/2}" y="${H-6}" font-size="12" text-anchor="middle" fill="var(--mute)">${xl}</text><text x="14" y="${(mt+H-mb)/2}" font-size="12" text-anchor="middle" fill="var(--mute)" transform="rotate(-90 14 ${(mt+H-mb)/2})">${yl}</text>`;
 return {s,X,Y}}
function charts(rows,chk){const W=520,H=340,ss=[...new Set(rows.map(r=>r.s))];
 const key=ss.length?ss.map(s=>`<span><i style="background:${COL[s]};height:8px;width:8px;border-radius:50%"></i>${SN[s]}</span>`).join(''):'<span>No readings yet</span>';
 $('#k1').innerHTML=key;$('#k2').innerHTML=key;
 {const a=axes($('#c1'),W,H,[0.2,100],[1,100],'N (rpm), log scale','Torque (%), log scale');let s=a.s;
  s+=`<rect x="${a.X(0.2)}" y="${a.Y(10)}" width="${a.X(100)-a.X(0.2)}" height="${a.Y(1)-a.Y(10)}" fill="var(--hot)" opacity=".06"/>`;
  rows.forEach(r=>{s+=`<circle cx="${a.X(r.N)}" cy="${a.Y(Math.max(1,Math.min(100,r.p)))}" r="4.5" fill="${COL[r.s]}"/>`});
  $('#c1').setAttribute('viewBox',`0 0 ${W} ${H}`);$('#c1').innerHTML=s}
 if(chk){const a=axes($('#c2'),W,H,[0.2,100],[0.5,20000],'N (rpm), log scale','μ or μ_a (cP), log scale');let s=a.s;
  rows.forEach(r=>{s+=`<circle cx="${a.X(r.N)}" cy="${a.Y(Math.max(0.5,Math.min(20000,r.eta)))}" r="4.5" fill="${COL[r.s]}" fill-opacity="${r.p<10?.35:1}"/>`});
  $('#c2').setAttribute('viewBox',`0 0 ${W} ${H}`);$('#c2').innerHTML=s}}
const csv=()=>['row,sample,T_C,spindle,N_rpm,torque_pct',...analyse().map(r=>[r.i,SN[r.s],r.T.toFixed(1),SPN[r.sp],r.N,r.p.toFixed(1)].join(','))].join('\n');
window.CHE_DATA=()=>D.rows.length?csv():'';
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(csv());$('#copyMsg').textContent='Copied. Paste into Excel or your report.'}catch(e){$('#copyMsg').textContent='Copy was blocked by the browser. Select the table and copy it instead.'}};

/* ---------- numeric post-lab questions ---------- */
window.CHE_NUM=k=>{const rows=analyse(),lastOf=s=>[...rows].reverse().find(r=>r.s===s&&r.p>=10);
 if(k==='fs'){const r=mul(hash(seedStr+'|fs')),sp=['1','2','3','4'][Math.floor(r()*4)],N=[3,6,12,30][Math.floor(r()*4)];
  return {text:`What is the full-scale viscosity range (100 % torque) of spindle ${SPN[sp]} at ${N} rpm?`,unit:'cP',ref:FS[sp]*60/N,explain:`Full scale = ${FS[sp]} cP × 60/${N}.`}}
 if(k==='gly'){const g=lastOf('gly');return {text:'From your last on-scale glycerol reading, what is its viscosity?'+(g?` (${g.p.toFixed(1)} % on ${SPN[g.sp]} at ${g.N} rpm, ${g.T.toFixed(1)} °C)`:' (Record a glycerol reading of 10 % or more first.)'),unit:'cP',ref:g?g.eta:null,explain:'μ = % torque × factor, factor = full scale at 60 rpm × 60/(100 N).'}}
 if(k==='water'){const w=[...rows].reverse().find(r=>r.s==='water'&&r.sp==='UL'&&r.p>=10);return {text:'From your last on-scale water reading with the UL adapter, what is the viscosity of water?'+(w?` (${w.p.toFixed(1)} % at ${w.N} rpm)`:' (Record a water reading with the UL adapter, 10 % or more, first.)'),unit:'cP',ref:w?w.eta:null,explain:'Factor for the UL adapter = 10 × 60/(100 N).'}}
 const n=fitN('xan');return {text:'From the slope of log(% torque) against log N for the xanthan gum (one spindle, three or more speeds), what is its flow index n?'+(n==null?' (Record at least three on-scale speeds on one spindle first.)':''),unit:'',ref:n,explain:'For a power-law fluid the torque is proportional to Nⁿ, so the slope is n.'}};

rig();
document.addEventListener('che:student',()=>{if(studentId()!==seedStr){rig();render()}});
draw();render();requestAnimationFrame(loop);
}

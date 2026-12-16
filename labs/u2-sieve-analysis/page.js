{
const $=s=>document.querySelector(s);
const KEY='che2003-u2d-v1';
const showCheck=()=>window.CHE?CHE.showCheckValues():true;
const gaussR=r=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const studentId=()=>{try{return (window.CHE&&CHE.student()&&CHE.student().id)||'guest'}catch(e){return 'guest'}};

/* ---------- the two aggregates (UTech Experiment 3 data sheets) ---------- */
const AG={
 fine:{name:'Fine aggregate',bulk:2.4,target:[0.45,0.65],targetTxt:'about 0.5 to 0.6 kg',
  sv:[9.5,4.75,2.36,1.18,0.63,0.315,0.15],
  lbl:['9.5 (3/8″)','4.75 (No. 4)','2.36 (No. 8)','1.180 (No. 16)','0.630 (No. 30)','0.315 (No. 50)','0.150 (No. 100)'],
  spec:[[100,100],[95,100],[80,100],[50,90],[25,65],[10,35],[2,10]],pan:[0,5],
  /* UTech class data, cumulative % passing on 4.75 to 0.150 mm (0.600 kg samples).
     2026: 99.67, 80.17, 54.83, 36.5, 20.33, 8.67. 2025: 99.5, 73.3, 55.3, 35.3, 15.8, 4.5 */
  bases:[[[0.04,0],[0.075,2.4],[0.15,8.67],[0.315,20.33],[0.63,36.5],[1.18,54.83],[2.36,80.17],[4.75,99.67],[6.7,100]],
   [[0.04,0],[0.075,1.0],[0.15,4.5],[0.315,15.8],[0.63,35.3],[1.18,55.3],[2.36,73.3],[4.75,99.5],[6.7,100]]],
  s:[0.84,1.18],k:3.0,stone:2.36,shaker:'Mechanical sieve shaker',pat:'url(#pSand)'},
 coarse:{name:'Coarse aggregate',bulk:6.0,target:[1.3,1.7],targetTxt:'about 1.5 kg',
  sv:[25,19,9.5,4.75,2.36],
  lbl:['25 (1″)','19 (3/4″)','9.5 (3/8″)','4.75 (No. 4)','2.36 (No. 8)'],
  spec:[[100,100],[90,100],[25,60],[0,10],[0,5]],pan:null,
  /* UTech class data, cumulative % passing on 19, 9.5, 4.75, 2.36 mm (1.500 kg samples).
     2026: 96.27, 13.27, 0.13, 0.13 (gap graded, clean). 2025: 86.4, 33.5, 12.7, 12.3 (12 % finer than 2.36 mm) */
  bases:[[[1.0,0],[2.36,0.1],[4.75,0.25],[6.7,2.5],[9.5,13.27],[12.5,42],[16,78],[19,96.27],[22.4,99.6],[26.5,100]],
   [[0.06,0],[0.15,2],[0.6,6],[1.18,9.5],[2.36,12.3],[4.75,12.7],[6.7,20],[9.5,33.5],[12.5,52],[16,72],[19,86.4],[22.4,96],[26.5,100]]],
  s:[0.9,1.12],k:2.4,stone:4.75,shaker:'Shaken by hand',pat:'url(#pGrav)'}
};
const NB=110,LD0=Math.log(0.03),LD1=Math.log(40),edge=i=>Math.exp(LD0+(LD1-LD0)*i/NB),dmid=i=>Math.exp(LD0+(LD1-LD0)*(i+.5)/NB);
const RHO=2650,grain=d=>RHO*Math.PI/6*(d/1000)**3;

let seedStr='',BULK={},RX;
function curve(a,r){const base=a.bases[r()<0.5?0:1],s=a.s[0]+(a.s[1]-a.s[0])*r();
 let pts=base.map(([d,p],i)=>[Math.log(d*s),i==0||i==base.length-1?p:Math.min(99.9,Math.max(0.05,p+(r()-.5)*5*p*(100-p)/2500))]);
 for(let i=1;i<pts.length;i++)pts[i][1]=Math.max(pts[i][1],pts[i-1][1]+0.01);pts[pts.length-1][1]=100;
 return ld=>{if(ld<=pts[0][0])return 0;if(ld>=pts[pts.length-1][0])return 100;let i=0;while(pts[i+1][0]<ld)i++;const f=(ld-pts[i][0])/(pts[i+1][0]-pts[i][0]);return pts[i][1]+f*(pts[i+1][1]-pts[i][1])}}
function makeBulk(){seedStr=studentId();const r=mul(hash(seedStr+'|u2d'));
 for(const k in AG){const P=curve(AG[k],r),m=[];for(let i=0;i<NB;i++)m.push(AG[k].bulk*(P(Math.log(edge(i+1)))-P(Math.log(edge(i))))/100);BULK[k]=m}
 RX=mul(hash(seedStr+'|u2d|run|'+Date.now()));
 $('#seedLbl').textContent='Sample no. '+String(hash(seedStr)%10000).padStart(4,'0')}

/* ---------- saved data sheet ---------- */
const blank=()=>({fine:{init:null,m:{}},coarse:{init:null,m:{}}});
let D;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!D||!D.fine||!D.coarse)D=blank();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};

/* ---------- live rig ---------- */
let agg='fine';
const R={fine:null,coarse:null};
const fresh=k=>({sample:BULK[k].slice(),splits:0,stack:[],brushed:false,ret:null,onBal:null,t:5,shaking:false,shook:null});
const sum=a=>a.reduce((x,y)=>x+y,0);
const rr=()=>RX();
function msg(t,w){const e=$('#status');e.textContent=t;e.className=w?'warn':''}

function split(){const L=R[agg];if(!L.sample)return msg('The sample is already on the sieves. Start again from the bulk for a new test.',1);
 const keep=L.sample.map((m,i)=>{if(m<=0)return 0;const n=m/grain(dmid(i));if(n<0.5)return rr()<0.5?m:0;
  return Math.min(m,Math.max(0,m*(0.5+0.5/Math.sqrt(n)*gaussR(rr))))});
 L.sample=keep;L.splits++;L.onBal=null;
 const tot=sum(keep),a=AG[agg];
 msg(`Split ${L.splits}: you keep about ${tot.toFixed(tot<1?2:1)} kg. Aim for ${a.targetTxt}.`);draw()}
function weighSample(){const L=R[agg];if(!L.sample)return msg('The sample is on the sieves now. Weigh the sieves one at a time.',1);L.onBal='sample';draw();
 msg(`Scale reads ${lcd().toFixed(3)} kg. Record it as the initial mass if this is the sample you will sieve.`)}
function rInit(){const L=R[agg];if(L.onBal!=='sample')return msg('Put the sample on the scale first.',1);
 const v=+lcd().toFixed(3),a=AG[agg];D[agg].init=v;D[agg].m={};save();render();
 const lo=v<a.target[0],hi=v>a.target[1];
 msg(`Initial mass ${v.toFixed(3)} kg recorded.`+(hi?' That is more than the sheet asks for: some sieves may be overloaded. Split again if you want a smaller sample.':lo?' That is less than the sheet asks for, so the coarse fractions will be poorly represented.':' Now brush and stack the sieves.'),hi||lo)}
let noise=0;
function lcd(){const L=R[agg];let v=0;if(L.onBal==='sample')v=sum(L.sample||[]);else if(L.onBal!=null&&L.ret)v=L.ret[L.onBal]||0;return Math.max(0,Math.round((v+noise)*1000)/1000)}

function chips(){const a=AG[agg],L=R[agg],c=$('#chips');
 const order=a.sv.map((s,i)=>i).concat([-1]);/* show in a fixed scrambled order */
 const r=mul(hash(seedStr+agg+'|chips'));for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 c.innerHTML=order.map(i=>{const ap=i<0?0:a.sv[i],used=L.stack.includes(ap);return `<button data-ap="${ap}" ${used||L.ret?'disabled':''}>${i<0?'Pan':a.sv[i]+' mm'}</button>`}).join('');
 const w=$('#wchips');w.innerHTML=L.ret?L.stack.map(ap=>{const done=D[agg].m[ap]!=null;return `<button data-w="${ap}" class="${done?'on':''}">${ap?ap+' mm':'Pan'}${done?' ✓':''}</button>`}).join(''):'<span class="small" style="color:var(--smute)">Shake the nest first.</span>';
 $('#stkTxt').textContent='Nest, top to bottom: '+(L.stack.length?L.stack.map(ap=>ap?ap+' mm':'pan').join(' · '):'empty');
 $('#brush').setAttribute('aria-pressed',L.brushed);$('#brush').textContent=L.brushed?'Sieves brushed clean':'Brush the sieves clean'}

$('#chips').addEventListener('click',e=>{const b=e.target.closest('button[data-ap]');if(!b||b.disabled)return;const L=R[agg],ap=+b.dataset.ap;
 if(L.stack.includes(0))return msg('The pan is already at the bottom of the nest. Clear the nest to restack.',1);
 L.stack.push(ap);chips();draw();
 const a=AG[agg],full=a.sv.every(s=>L.stack.includes(s))&&L.stack.includes(0);
 if(full){const ok=L.stack.slice(0,-1).every((s,i,x)=>i==0||x[i-1]>s);msg(ok?'Nest complete, largest aperture at the top, pan at the bottom. Put the lid on and shake.':'The nest is complete but not in descending order of aperture. Clear it and restack, or shake and see what happens.',!ok)}});
$('#wchips').addEventListener('click',e=>{const b=e.target.closest('button[data-w]');if(!b)return;const L=R[agg],ap=+b.dataset.w;L.onBal=ap;noise=0.0003*gaussR(Math.random);
 const v=lcd();D[agg].m[ap]=v;save();render();chips();draw();
 msg(`${ap?ap+' mm sieve':'Pan'}: ${v.toFixed(3)} kg recorded on the data sheet.`)});
$('#unstack').onclick=()=>{const L=R[agg];if(L.ret)return msg('The nest holds the shaken sample. Start again from the bulk to restack.',1);L.stack=[];chips();draw();msg('Nest cleared.')};
$('#brush').onclick=()=>{const L=R[agg];if(L.ret)return msg('Brush the sieves before the test, not after.',1);L.brushed=true;chips();msg('Sieves brushed: grains left in the mesh from earlier tests are removed.')};
$('#split').onclick=split;$('#wSamp').onclick=()=>{noise=0.0003*gaussR(Math.random);weighSample()};$('#rInit').onclick=rInit;
$('#bulk').onclick=()=>{R[agg]=fresh(agg);chips();draw();msg(`New ${AG[agg].bulk} kg bulk sample of oven-dried ${agg} aggregate. Split it down to ${AG[agg].targetTxt}.`)};
$('#tsh').oninput=e=>{R[agg].t=+e.target.value;$('#tshv').textContent=e.target.value+' min'};
document.querySelectorAll('#agg button').forEach(b=>b.onclick=()=>{agg=b.dataset.a;document.querySelectorAll('#agg button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $('#tsh').value=R[agg].t;$('#tshv').textContent=R[agg].t+' min';$('#shLbl').textContent=AG[agg].shaker;chips();draw();msg(`${AG[agg].name} selected.`)});

/* ---------- the sieving model ---------- */
function sieve(sample,stack,t,k,brushed,a){
 let arr=sample.slice();const ret={};let lost=0;
 for(const ap of stack){
  if(ap===0){ret[0]=sum(arr);arr=arr.map(()=>0);continue}
  let over=0;for(let i=0;i<NB;i++)if(dmid(i)>=ap)over+=arr[i];
  const cap=ap>=4.75?2.5*ap*0.0285:7*0.0285,f=Math.max(1,over/cap)**1.3;
  let r=0;arr=arr.map((m,i)=>{const d=dmid(i);if(d>=ap){r+=m;return 0}const x=m*Math.exp(-k*t*(1-(d/ap)**2)/f);r+=x;return m-x});
  ret[ap]=r}
 lost+=sum(arr);/* no pan: the fines fall through onto the shaker */
 if(ret[0]!=null){let dust=0;sample.forEach((m,i)=>{if(dmid(i)<0.075)dust+=m});const dl=Math.min(ret[0],dust*0.05*Math.min(1,t/5));ret[0]-=dl;lost+=dl}
 const top=stack.find(ap=>ap>0);if(top!=null){const sp=Math.min(ret[top],0.0004*rr());ret[top]-=sp;lost+=sp}
 if(!brushed&&ret[a.stone]!=null){const st=0.001+0.002*rr();ret[a.stone]+=st;lost-=st}
 return {ret,lost}}

function shake(){const L=R[agg],a=AG[agg];
 if(L.shaking)return;if(L.ret)return msg('This sample has been sieved. Weigh the sieves, or start again from the bulk.',1);
 if(!L.stack.length)return msg('Stack the sieves first.',1);
 if(D[agg].init==null)msg('You have not recorded an initial mass for this sample. Without it you cannot work out the percentages.',1);
 L.shaking=true;L.onBal=null;draw();$('#stack').classList.add('shake');
 setTimeout(()=>{$('#stack').classList.remove('shake');const o=sieve(L.sample,L.stack,L.t,a.k,L.brushed,a);L.ret=o.ret;L.sample=null;L.shaking=false;L.shook=L.t;
  D[agg].m={};D[agg].t=L.t;D[agg].nest=L.stack.slice();save();render();chips();draw();
  const miss=a.sv.filter(s=>!L.stack.includes(s));
  msg(!L.stack.includes(0)?'There was no pan under the nest, so everything that passed the last sieve fell onto the shaker and was lost.':miss.length?`Shaken for ${L.t} min. The nest had no ${miss.join(', ')} mm sieve, so the data sheet will have gaps.`:`Shaken for ${L.t} min. Now weigh each sieve and the pan.`,!L.stack.includes(0)||miss.length)},matchMedia('(prefers-reduced-motion:reduce)').matches?300:2200)}
$('#shake').onclick=shake;

/* ---------- drawing the rig ---------- */
function draw(){const L=R[agg],a=AG[agg],g=$('#stack'),n=L.stack.length;let s='';
 const H=Math.min(40,300/Math.max(1,n+1)),y0=410-(n+1)*H;
 s+=`<rect x="44" y="${y0}" width="152" height="${H*0.55}" rx="3" fill="url(#gSv)"/><text x="120" y="${y0+H*0.4}" font-size="11" text-anchor="middle" fill="#222">lid</text>`;
 L.stack.forEach((ap,i)=>{const y=y0+H*(i+0.55),m=L.ret?L.ret[ap]||0:(i==0&&L.shaking?sum(L.sample||[]):0),fill=Math.min(H-8,(m/(agg=='fine'?0.25:0.9))*(H-8));
  s+=`<rect x="40" y="${y}" width="160" height="${H}" rx="3" fill="url(#gSv)" stroke="#56636e"/><rect x="46" y="${y+4}" width="148" height="${H-8}" fill="#1d262e"/>`;
  if(fill>0)s+=`<rect x="46" y="${y+H-4-fill}" width="148" height="${fill}" fill="${a.pat}"/>`;
  s+=`<text x="206" y="${y+H/2+4}" font-size="12" fill="#c7d2db">${ap?ap+' mm':'pan'}</text>`});
 g.innerHTML=s;
 $('#stkLbl').textContent=n?`Nest of ${n} ${L.brushed?'clean ':''}sieve${n>1?'s':''}`:'Nest of sieves (empty)';
 const tot=L.sample?sum(L.sample):0;$('#trayFill').setAttribute('height',L.sample?Math.min(22,22*tot/a.bulk*1.6+3):0);$('#trayFill').setAttribute('y',L.sample?118-Math.min(22,22*tot/a.bulk*1.6+3):118);
 $('#trayFill').setAttribute('fill',a.pat);
 $('#sampLbl').textContent=!L.sample?'Sample is on the sieves':L.splits?`Kept after ${L.splits} split${L.splits>1?'s':''}`:`Bulk sample, ${a.bulk} kg`;
 $('#lcd').textContent=lcd().toFixed(3);
 $('#balLbl').textContent=L.onBal==='sample'?'Sample on the scale':L.onBal==null?'Nothing on the scale':(L.onBal?L.onBal+' mm sieve contents':'Pan contents')}

/* ---------- analysis ---------- */
function analyse(k){const a=AG[k],d=D[k],init=d.init,list=a.sv.concat([0]);let cum=0,rows=[],all=true;
 list.forEach((ap,i)=>{const m=d.m[ap];if(m==null)all=false;cum+=m||0;const cr=init?cum/init*100:null;
  rows.push({ap,lbl:ap?a.lbl[i]:'Pan',m,cum,cr,cp:cr==null?null:100-cr,spec:ap?a.spec[i]:(a.pan||null)})});
 const tot=list.reduce((x,ap)=>x+(d.m[ap]||0),0),loss=init!=null&&all?init-tot:null;
 let fm=null;
 if(init&&all){const cr=ap=>rows.find(r=>r.ap===ap).cr;
  if(k=='fine')fm=a.sv.reduce((x,ap)=>x+cr(ap),0)/100;
  else{const c236=cr(2.36);fm=(cr(19)+cr(9.5)+cr(4.75)+c236*5)/100}}
 return {rows,init,all,loss,fm,tot}}

const f3=v=>v==null?'–':v.toFixed(3),f2=v=>v==null?'–':v.toFixed(2);
function table(k,id){const {rows,init,loss,fm,all}=analyse(k),chk=showCheck();
 $(id+' thead').innerHTML=`<tr><th style="text-align:left">Sieve size (aperture), mm</th><th>Mass retained (kg)</th>${chk?'<th>Cumulative mass retained (kg)</th><th>Percent cumulative mass retained (%)</th><th>Percent cumulative mass passing (%)</th>':''}<th>Specification percent passing</th></tr>`;
 let b=rows.map(r=>{const inS=r.spec&&r.cp!=null&&r.m!=null?(r.cp>=r.spec[0]-1e-9&&r.cp<=r.spec[1]+1e-9):null;
  return `<tr><td style="text-align:left">${r.lbl}</td><td class="${r.m==null?'e':''}">${f3(r.m)}</td>${chk?`<td>${r.m==null?'–':f3(r.cum)}</td><td>${r.m==null||r.cr==null?'–':f2(r.cr)}</td><td class="${inS==null?'':inS?'ok':'no'}">${r.m==null||r.cp==null?'–':f2(r.cp)}</td>`:''}<td>${r.spec?(r.spec[0]==r.spec[1]?r.spec[0]:r.spec[0]+' – '+r.spec[1]):'–'}</td></tr>`}).join('');
 const span=chk?5:1;
 b+=`<tr class="sum"><td style="text-align:left">Initial mass (kg)</td><td>${f3(init)}</td>${chk?'<td colspan="3"></td>':''}<td></td></tr>`;
 b+=`<tr class="sum"><td style="text-align:left">Mass loss (kg)</td><td>${chk?f3(loss):'<span class="mute">you work it out</span>'}</td>${chk?'<td colspan="3"></td>':''}<td></td></tr>`;
 b+=`<tr class="sum"><td style="text-align:left">FM${k=='coarse'?' (standard sieve series)':''}</td><td>${chk?f2(fm):'<span class="mute">you work it out</span>'}</td>${chk?'<td colspan="3"></td>':''}<td></td></tr>`;
 $(id+' tbody').innerHTML=b}

function chart(){const svg=$('#c1'),W=800,H=380,ml=46,mr=12,mt=10,mb=40,x0=Math.log10(0.1),x1=Math.log10(40);
 const X=d=>ml+(Math.log10(d)-x0)/(x1-x0)*(W-ml-mr),Y=p=>mt+(100-p)/100*(H-mt-mb);
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);let s='';
 for(const d of [0.1,0.2,0.5,1,2,5,10,20]){s+=`<line x1="${X(d)}" x2="${X(d)}" y1="${mt}" y2="${H-mb}" stroke="var(--line)"/><text x="${X(d)}" y="${H-mb+16}" font-size="12" text-anchor="middle" fill="var(--mute)">${d}</text>`}
 for(let p=0;p<=100;p+=20){s+=`<line x1="${ml}" x2="${W-mr}" y1="${Y(p)}" y2="${Y(p)}" stroke="var(--line)"/><text x="${ml-6}" y="${Y(p)+4}" font-size="12" text-anchor="end" fill="var(--mute)">${p}</text>`}
 s+=`<text x="${(ml+W-mr)/2}" y="${H-6}" font-size="12" text-anchor="middle" fill="var(--mute)">Sieve aperture (mm), log scale</text><text x="12" y="${(mt+H-mb)/2}" font-size="12" text-anchor="middle" fill="var(--mute)" transform="rotate(-90 12 ${(mt+H-mb)/2})">Cumulative % passing</text>`;
 for(const k of ['fine','coarse']){const a=AG[k],col=k=='fine'?'var(--hot)':'var(--cool)';
  for(const j of [0,1]){s+=`<polyline fill="none" stroke="${col}" stroke-opacity=".55" stroke-dasharray="5 4" stroke-width="1.5" points="${a.sv.map((d,i)=>X(d)+','+Y(a.spec[i][j])).join(' ')}"/>`}
  const {rows}=analyse(k),pts=rows.filter(r=>r.ap&&r.m!=null&&r.cp!=null);
  if(pts.length>1)s+=`<polyline fill="none" stroke="${col}" stroke-width="2.5" points="${pts.map(r=>X(r.ap)+','+Y(r.cp)).join(' ')}"/>`;
  pts.forEach(r=>s+=`<circle cx="${X(r.ap)}" cy="${Y(r.cp)}" r="4.5" fill="${col}"/>`)}
 svg.innerHTML=s}

function render(){table('fine','#tF');table('coarse','#tC');chart();
 const F=analyse('fine'),C=analyse('coarse'),chk=showCheck();
 $('#fFi').textContent=F.init==null?'–':F.init.toFixed(3);$('#fCi').textContent=C.init==null?'–':C.init.toFixed(3);
 const n=Object.keys(D.fine.m).length+Object.keys(D.coarse.m).length;$('#fN').textContent=n+' / 14';
 if(chk){$('#fMl').textContent='Fineness modulus, fine';$('#fM').textContent=F.fm==null?'–':F.fm.toFixed(2);$('#fM2').textContent=F.fm==null?'weigh every fine sieve':F.fm<2.3?'very fine sand':F.fm>3.1?'very coarse sand':'within 2.3 to 3.1'}
 else{$('#fMl').textContent='Fine sieves weighed';$('#fM').textContent=Object.keys(D.fine.m).length+' / 8';$('#fM2').textContent='work out FM yourself'}
 $('#headline').textContent=F.all&&C.all?'Both data sheets are complete':'Data sheets';
 $('#copyMsg').textContent=chk?'Green: inside the specification limits. Red: outside them.':'Compute the cumulative percentages, the mass loss and the fineness modulus in your report.';
 if(window.CHE)CHE.refreshQuiz('post')}

const csvOf=k=>{const {rows,init}=analyse(k);return ['sieve_mm,mass_retained_kg',...rows.map(r=>(r.ap||'pan')+','+(r.m==null?'':r.m.toFixed(3))),'initial_mass_kg,'+(init==null?'':init.toFixed(3))].join('\n')};
window.CHE_DATA=()=>{if(D.fine.init==null&&D.coarse.init==null&&!Object.keys(D.fine.m).length&&!Object.keys(D.coarse.m).length)return '';return [{title:'Fine aggregate',csv:csvOf('fine')},{title:'Coarse aggregate',csv:csvOf('coarse')}]};
$('#copy').onclick=async()=>{const csv='Fine aggregate\n'+csvOf('fine')+'\n\nCoarse aggregate\n'+csvOf('coarse');
 try{await navigator.clipboard.writeText(csv);$('#copyMsg').textContent='Copied. Paste into Excel or your report.'}catch(e){$('#copyMsg').textContent='Copy was blocked by the browser. Select the table and copy it instead.'}};
$('#clear').onclick=e=>{const b=e.currentTarget;if(b.dataset.c){D=blank();save();render();chips();b.textContent='Clear readings';delete b.dataset.c}else{b.dataset.c=1;b.textContent='Tap again to clear';setTimeout(()=>{b.textContent='Clear readings';delete b.dataset.c},3000)}};

/* ---------- numeric post-lab questions on the student's own data ---------- */
window.CHE_NUM=k=>{const F=analyse('fine'),C=analyse('coarse'),cp=(A,ap)=>{const r=A.rows.find(r=>r.ap===ap);return A.init&&r&&r.m!=null?r.cp:null};
 if(k==='fm')return {text:'From your fine aggregate data sheet, what is the fineness modulus?'+(F.fm==null?' (Record the initial mass and weigh all eight fine-aggregate positions first.)':''),unit:'',ref:F.fm,explain:'FM = Σ cumulative % retained on the 0.150 to 9.5 mm sieves ÷ 100.'};
 if(k==='p118'){const v=cp(F,1.18);return {text:'What percentage of your fine aggregate passed the 1.18 mm (No. 16) sieve?'+(v==null?' (Weigh the fine sieves first.)':''),unit:'%',ref:v,explain:'100 − cumulative % retained on the 1.18 mm sieve.'}}
 if(k==='p95'){const v=cp(C,9.5);return {text:'What percentage of your coarse aggregate passed the 9.5 mm (3/8″) sieve? Is it inside the 25 to 60 % specification?'+(v==null?' (Weigh the coarse sieves first.)':''),unit:'%',ref:v,explain:'100 − cumulative % retained on the 9.5 mm sieve.'}}
 return {text:'Using the standard sieve series (37.5, 19, 9.5, 4.75, 2.36, 1.18, 0.600, 0.300 and 0.150 mm), what is the fineness modulus of your coarse aggregate? Assume all material in the pan would pass every finer sieve.'+(C.fm==null?' (Weigh all the coarse sieves first.)':''),unit:'',ref:C.fm,explain:'Nothing is retained at 37.5 mm; the cumulative % retained at 2.36 mm is repeated for 1.18, 0.600, 0.300 and 0.150 mm. The 25 mm sieve is not in the standard series.'}};

makeBulk();R.fine=fresh('fine');R.coarse=fresh('coarse');
document.addEventListener('che:student',()=>{if(studentId()!==seedStr){makeBulk();R.fine=fresh('fine');R.coarse=fresh('coarse');chips();draw()}});
chips();draw();render();
}

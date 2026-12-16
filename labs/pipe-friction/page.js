{
const NS='http://www.w3.org/2000/svg',$=id=>document.getElementById(id);
const g=9.784,D=0.003,LT=0.524,LTOT=0.80,KF=2.5,HG=12.6,AREA=Math.PI*D*D/4;
const KEY='che2003-pipe-v1';
const fx=(x,n)=>Number.isFinite(x)?x.toFixed(n):'–';
const ZY=210,PX=0.56; /* manometer zero line and px per mm */

// ---------- water properties ----------
const rhoT=T=>1000*(1-(T+288.9414)/(508929.2*(T+68.12963))*(T-3.9863)**2);
const muT=T=>2.414e-5*10**(247.8/(T+273.15-140));
const nuT=T=>muT(T)/rhoT(T);
const PT=[20,22,24,25,26,27,28,29,30,32,34];
$('props').innerHTML=PT.map(T=>`<tr><td>${T}</td><td>${rhoT(T).toFixed(1)}</td><td>${(muT(T)*1e3).toFixed(4)}</td><td>${(nuT(T)*1e6).toFixed(4)}</td></tr>`).join('');
/* students use the table, so the checker interpolates the same printed values */
function nuTab(T){const t=Math.max(PT[0],Math.min(PT[PT.length-1],T));let k=0;while(k<PT.length-2&&t>PT[k+1])k++;
 const a=+(nuT(PT[k])*1e6).toFixed(4),b=+(nuT(PT[k+1])*1e6).toFixed(4);return (a+(b-a)*(t-PT[k])/(PT[k+1]-PT[k]))*1e-6}

// ---------- rig model ----------
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
let FP;
function rigFrom(seed){const r=mulberry(seed);return{Dt:D*(1+(r()-.5)*0.016),ft:1+r()*0.05,Rl:1900+r()*250,HA:0.93+r()*0.06,HB:10.2+r()*0.8,
 c0:(r()<.5?-1:1)*(40+r()*50),zA:(r()<.5?-1:1)*(6+r()*8),zB:(r()<.5?-1:1)*(2+r()*3),kA:0.86+r()*0.06,kB:0.88+r()*0.06,cB:(r()-.5)*2,T0:25.5+r()*3}}
function darcy(Re){let y=8;for(let k=0;k<25;k++)y=2*Math.log10(Re/y)-0.8;return 1/(y*y)}
function iOf(V,T,gam){const nu=nuT(T),Dt=FP.Dt,Re=V*Dt/nu,il=32*nu*V/(g*Dt*Dt);if(gam<=0)return il;
 const it=darcy(Math.max(Re,1000))*FP.ft*V*V/(2*g*Dt);return (1-gam)*il+gam*it}
const xOf=s=>(s/100)**2;
function solveV(s,gam,T,su){const x=xOf(s);if(x<=0)return 0;let a=0,b=8;
 for(let k=0;k<36;k++){const V=(a+b)/2,H=su=='A'?FP.HA:FP.HB*(1-0.02*(V/4)**2),h=iOf(V,T,gam)*LTOT+(KF+0.9/(x*x))*V*V/(2*g);if(h>H)b=V;else a=V}return (a+b)/2}
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function gMean(Re,su,dir){const Ru=su=='A'?(dir>0?3500:2700):2500;return smooth((Re-FP.Rl)/(Ru-FP.Rl))}
function steady(s,T,su,dir){let gam=su=='B'?1:0,V=0;for(let k=0;k<40;k++){V=solveV(s,gam,T,su);gam=0.5*gam+0.5*gMean(V*FP.Dt/nuT(T),su,dir)}
 return{V,gam,dw:iOf(V,T,gam)*LT*1000}}

// ---------- state ----------
let S={seed:0,su:'A',valve:0,rows:[],air:{A:true,B:true},mid:false,cap:500,quiz:{pre:{},post:{}}};
const L={V:0,n:0,gn:0,gam:0,dir:-1,dA:0,dB:0,jA:0,jB:0,vol:0,cyl:false,over:false,T:27,sw:0,run:false,speed:1,sel:0,last:0,Q:0,cA:0};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
function newRig(seed,keep){S.seed=seed;FP=rigFrom(seed);if(!keep){S.air={A:true,B:true};S.mid=false}L.T=FP.T0;L.cA=S.mid?(Math.random()-.5)*3:FP.c0;
 const st=steady(S.valve,L.T,S.su,-1);L.V=st.V;L.gam=st.gam;L.dA=S.su=='A'?dispA(st.dw):0;L.dB=dispB(st.dw);$('rigid').textContent=String(seed).padStart(4,'0')}
/* what each manometer shows for a true differential dw (mm water), including trapped air */
function dispA(dw){return S.air.A?dw*FP.kA+FP.zA:dw}
function dispB(dw){const d=dw/HG;return S.air.B?d*FP.kB+FP.zB:d}

// ---------- rig drawing (static) ----------
function el(tag,at,parent){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);parent&&parent.appendChild(e);return e}
{const sc=$('scales');[[262,1],[580,-1]].forEach(([x,s])=>{for(let h=-250;h<=250;h+=10){const y=ZY-h*PX,big=h%50==0;
  el('line',{x1:x,x2:x+s*(big?12:6),y1:y,y2:y,stroke:h==0?'var(--acc)':'var(--mute)','stroke-width':big?1.4:.7},sc);
  if(h%100==0||h==0)el('text',{x:x-s*4,y:y+4,'font-size':11,'text-anchor':s>0?'end':'start',fill:'var(--mute)'},sc).textContent=Math.abs(h)}});
 el('line',{x1:276,x2:566,y1:ZY,y2:ZY,stroke:'var(--acc)','stroke-width':.8,'stroke-dasharray':'3 4'},sc)}
const M={};
{const m=$('mano');
 // inverted U water manometer: limbs 300 and 350, joined at top
 el('path',{d:'M300 380 V54 Q300 44 310 44 H340 Q350 44 350 54 V380',fill:'none',stroke:'var(--steel)','stroke-width':16,'stroke-linejoin':'round'},m);
 el('path',{d:'M300 380 V54 Q300 44 310 44 H340 Q350 44 350 54 V380',fill:'none',stroke:'var(--glass)','stroke-width':11,'stroke-linejoin':'round'},m);
 M.w1=el('rect',{x:294.5,y:200,width:11,height:180,fill:'var(--water)'},m);M.w2=el('rect',{x:344.5,y:200,width:11,height:180,fill:'var(--water)'},m);
 el('rect',{x:319,y:37,width:12,height:10,rx:2,fill:'var(--band)'},m);el('text',{x:336,y:56,'font-size':10,fill:'var(--mute)'},m).textContent='air valve';
 // mercury U-tube: limbs 470 and 520, U at bottom, water above mercury
 el('path',{d:'M470 48 V362 Q470 376 484 376 H506 Q520 376 520 362 V48',fill:'none',stroke:'var(--steel)','stroke-width':16},m);
 el('path',{d:'M470 48 V362 Q470 376 484 376 H506 Q520 376 520 362 V48',fill:'none',stroke:'var(--water2)','stroke-width':11},m);
 M.hgU=el('path',{d:'',fill:'none',stroke:'#8e98a6','stroke-width':11},m);
 [470,520].forEach(x=>el('rect',{x:x-6,y:36,width:12,height:10,rx:2,fill:'var(--band)'},m));
 el('text',{x:495,y:62,'font-size':10,'text-anchor':'middle',fill:'var(--mute)'},m).textContent='bleed valves';
 M.air=el('text',{x:616,y:40,'font-size':12,fill:'var(--bad)'},m);
 M.airB=el('text',{x:616,y:58,'font-size':12,fill:'var(--bad)'},m);
 M.sel=el('rect',{x:0,y:40,width:26,height:344,rx:6,fill:'none',stroke:'var(--acc)','stroke-width':2.5},m);
 [[300,0],[350,1],[470,2],[520,3]].forEach(([x,i])=>{const h=el('rect',{x:x-13,y:40,width:26,height:344,fill:'transparent',style:'cursor:pointer'},m);h.addEventListener('click',()=>pick(i))});
 [['1',300],['2',350],['1',470],['2',520]].forEach(([t,x])=>el('text',{x,y:400,'font-size':12,'font-weight':700,'text-anchor':'middle',fill:'var(--ink)'},m).textContent='h'+(t=='1'?'₁':'₂'))}
const CYL={w:56,h:140,top:470};
function cylX(){return L.cyl?872:930}
function cylScale(){const t=$('cyls');t.innerHTML='';const x=cylX(),cap=S.cap,st=cap==500?50:100;
 for(let v=st;v<=cap;v+=st){const y=CYL.top+CYL.h-v/cap*(CYL.h-12);el('line',{x1:x,x2:x+(v%(st*2)==0?14:8),y1:y,y2:y,stroke:'var(--mute)','stroke-width':1},t)}
 $('cylg').setAttribute('x',x);$('cylg').setAttribute('y',CYL.top);$('cylg').setAttribute('width',CYL.w);$('cylg').setAttribute('height',CYL.h);
 $('cyltx').setAttribute('x',x+CYL.w/2);$('cyltx').setAttribute('y',CYL.top-6);$('cyltx').textContent=(cap==500?'500 mL':'1 L')+' cylinder'}

// ---------- magnifier ----------
const MB=$('magbtns'),MNAMES=['Water h₁','Water h₂','Mercury h₁','Mercury h₂','Cylinder'];
MB.innerHTML=MNAMES.map((t,i)=>`<button style="min-width:44px;padding:6px 10px">${t}</button>`).join('');
[...MB.children].forEach((b,i)=>b.addEventListener('click',()=>pick(i)));
const MG=$('mag');let MS,MWat,MCtr=null,MKey='';
function pick(i){L.sel=i;MCtr=null;[...MB.children].forEach((b,k)=>b.classList.toggle('on',k==i));
 const xs=[300,350,470,520];if(i<4){M.sel.setAttribute('x',xs[i]-13);M.sel.style.display=''}else M.sel.style.display='none'}
function magCfg(){if(L.sel<4)return{k:7,half:22,minor:1,mid:5,lab:10,unit:'mm from zero',d:0,abs:true};
 return S.cap==500?{k:2.6,half:55,minor:5,mid:25,lab:50,unit:'mL',d:0}:{k:1.3,half:110,minor:10,mid:50,lab:100,unit:'mL',d:0}}
function magScale(c,cf){MG.innerHTML='';
 el('rect',{x:0,y:0,width:260,height:330,rx:12,fill:'var(--soft)'},MG);
 el('rect',{x:110,y:8,width:40,height:314,fill:L.sel>=2&&L.sel<4?'var(--water2)':'url(#gl)',stroke:'var(--steel)'},MG);
 MWat=el('path',{fill:L.sel>=2&&L.sel<4?'#8e98a6':'var(--water)',opacity:.9},MG);
 const y=v=>165-(v-c)*cf.k,n=Math.round(cf.half/cf.minor);
 for(let i=-n;i<=n;i++){const v=+(c+i*cf.minor).toFixed(3),yy=y(v);if(!cf.abs&&v<0)continue;if(cf.abs&&Math.abs(v)>250)continue;
  const isL=Math.abs(v/cf.lab-Math.round(v/cf.lab))<1e-6,isM=Math.abs(v/cf.mid-Math.round(v/cf.mid))<1e-6,zero=cf.abs&&Math.abs(v)<1e-9;
  el('line',{x1:150,x2:150+(isL?34:isM?24:14),y1:yy,y2:yy,stroke:zero?'var(--acc)':'var(--ink)','stroke-width':isL?1.6:.8},MG);
  el('line',{x1:110,x2:110-(isL?20:isM?14:8),y1:yy,y2:yy,stroke:zero?'var(--acc)':'var(--ink)','stroke-width':isL?1.6:.8},MG);
  if(isL)el('text',{x:190,y:yy+5,'font-size':15,fill:zero?'var(--acc)':'var(--ink)'},MG).textContent=cf.abs?Math.abs(v).toFixed(0):v.toFixed(cf.d)}
 el('text',{x:12,y:24,'font-size':13,fill:'var(--mute)'},MG).textContent=cf.unit;MS=y}
/* level: signed mm from zero (manometers) or mL (cylinder); fromBelow: liquid fills from below the level */
function magDraw(level,fromBelow,convex){const cf=magCfg(),key=L.sel+':'+S.cap;
 if(MCtr===null||MKey!=key||Math.abs(level-MCtr)>cf.half*0.7){MKey=key;MCtr=L.sel<4?Math.round(level/5)*5:Math.round(level/cf.mid)*cf.mid;magScale(MCtr,cf)}
 const yl=MS(level),cap=5,yc=Math.max(8,Math.min(322,yl));
 /* water: concave meniscus (bottom read). mercury: convex (top read). */
 const mid=convex?yc-cap:yc+cap,edge=convex?yc+cap*0.6:yc-cap;
 if(fromBelow)MWat.setAttribute('d',yl>322?'':`M111 322 V${edge} Q130 ${mid} 149 ${edge} V322 Z`);
 else MWat.setAttribute('d',yl<8?'':`M111 8 V${edge} Q130 ${mid} 149 ${edge} V8 Z`);
 $('magnote').textContent=L.sel<4?(L.sel<2?'Water: read the bottom of the meniscus':'Mercury: read the top of the meniscus'):(L.over?'Cylinder overflowed: empty it':'Read the bottom of the meniscus')}

// ---------- simulation ----------
let VT=0;
function step(dt){
 const su=S.su,Re=L.V*FP.Dt/nuT(L.T);
 L.gn+=-L.gn*dt/0.7+Math.sqrt(2*dt/0.7)*gauss();
 const gm=gMean(Re,su,L.dir),gt=Math.max(0,Math.min(1,gm+1.4*Math.sqrt(gm*(1-gm))*L.gn));
 L.gam+=(gt-L.gam)*(1-Math.exp(-dt/0.25));
 L.n+=-L.n*dt/1.2+(su=='A'?0.003:0.006)*Math.sqrt(2*dt/1.2)*gauss();
 L.V+=(VT*(1+L.n)-L.V)*(1-Math.exp(-dt/0.4));if(L.V<0)L.V=0;
 const dw=iOf(L.V,L.T,L.gam)*LT*1000,turb=L.gam>0.5;
 const tA=(S.air.A?3:1)*2.2,tB=(S.air.B?3:1)*1.0;
 if(su=='A'){L.dA+=(dispA(dw)-L.dA)*(1-Math.exp(-dt/tA));const a=turb?0.004*L.dA+0.5:0.25;L.jA+=-L.jA*dt/0.3+a*Math.sqrt(2*dt/0.3)*gauss()}
 else L.jA*=Math.exp(-dt/0.3);
 L.dB+=(dispB(dw)-L.dB)*(1-Math.exp(-dt/tB));{const a=turb?0.004*L.dB+0.25:0.1;L.jB+=-L.jB*dt/0.25+a*Math.sqrt(2*dt/0.25)*gauss()}
 L.Q=L.V*Math.PI*FP.Dt*FP.Dt/4;
 if(L.cyl){L.vol+=L.Q*1e6*dt;if(L.vol>S.cap*1.08){L.vol=S.cap*1.08;L.over=true}}
 L.T+=dt*(su=='A'?0.0003:0.0009);if(L.run)L.sw+=dt}
function levels(){const a=L.dA+L.jA,b=L.dB+L.jB;return{w1:L.cA+a/2,w2:L.cA-a/2,m1:FP.cB-b/2,m2:FP.cB+b/2}}
function draw(){
 const lv=levels(),cl=v=>Math.max(-262,Math.min(262,v)),Y=v=>ZY-cl(v)*PX;
 M.w1.setAttribute('y',Y(lv.w1));M.w1.setAttribute('height',380-Y(lv.w1));M.w2.setAttribute('y',Y(lv.w2));M.w2.setAttribute('height',380-Y(lv.w2));
 const y1=Y(lv.m1),y2=Y(lv.m2);M.hgU.setAttribute('d',`M470 ${y1} V362 Q470 376 484 376 H506 Q520 376 520 362 V${y2}`);
 const off=Math.max(Math.abs(lv.w1),Math.abs(lv.w2))>250&&S.su=='A';
 M.air.textContent=off?'Water manometer off scale':(S.air.A?'Water manometer: air in lines':'');M.airB.textContent=S.air.B?'Mercury U-tube: air in lines':'';
 const q=Math.min(1,L.Q/3e-5),offd=-(performance.now()/1000*60*Math.max(q,L.Q>1e-8?0.08:0))%24;
 ['flowline','outw','hoseA','hoseB'].forEach(id=>$(id).setAttribute('stroke-dashoffset',offd));
 $('flowline').setAttribute('opacity',L.Q>1e-8?1:0);
 $('tankA').setAttribute('class',S.su=='A'?'':'dim');$('supB').setAttribute('class',S.su=='B'?'':'dim');
 $('isoh').setAttribute('d',S.su=='A'?'M342 420 H358':'M350 412 V428');$('isotx').textContent=S.su=='A'?'isolating tap open':'water manometer isolated';
 $('hand').setAttribute('transform',`rotate(${S.valve*0.9} 811 410)`);$('valvetx').textContent=S.valve>0?S.valve+' % open':'closed';
 // jet and cylinder
 const x=cylX(),fill=Math.min(L.vol/S.cap*(CYL.h-12),CYL.h-2),topw=CYL.top+CYL.h-fill;
 $('cylw').setAttribute('x',x+2);$('cylw').setAttribute('width',CYL.w-4);$('cylw').setAttribute('y',topw);$('cylw').setAttribute('height',Math.max(0,fill-2));
 const jetEnd=L.cyl?topw:618;$('jet').setAttribute('height',L.Q>1e-8?Math.max(0,jetEnd-486):0);$('jet').setAttribute('width',1.5+3*q);$('jet').setAttribute('x',900-(0.75+1.5*q));
 $('draintx').textContent=L.cyl?'':'to drain';
 $('sw').textContent=L.sw.toFixed(2)+' s';$('temp').textContent=L.T.toFixed(1)+' °C';
 if(L.sel<4){const v=[lv.w1,lv.w2,lv.m1,lv.m2][L.sel];magDraw(v,true,L.sel>=2)}
 else magDraw(Math.max(0,L.vol+(L.cyl&&L.Q>1e-8?Math.sin(performance.now()/150)*0.4:0)),true,false)}
function frame(t){const dt=Math.min(0.1,(t-(L.last||t))/1000)*L.speed;L.last=t;
 VT=solveV(S.valve,L.gam,L.T,S.su);
 const n=Math.ceil(dt/0.05);for(let i=0;i<n;i++)step(dt/n);draw();requestAnimationFrame(frame)}

// ---------- controls ----------
const say=t=>{$('sumsg').textContent=t};
$('valve').addEventListener('input',e=>{const v=+e.target.value;if(v!=S.valve)L.dir=v>S.valve?1:-1;S.valve=v;$('valveout').textContent=v+' %';save()});
function setValve(v){S.valve=v;$('valve').value=v;$('valveout').textContent=v+' %'}
function setSu(su){if(su==S.su)return;S.su=su;setValve(0);L.dir=-1;L.gam=su=='B'?1:0;
 $('suA').classList.toggle('on',su=='A');$('suB').classList.toggle('on',su=='B');$('mid').disabled=su=='B';
 say(su=='A'?'Part A: the head tank feeds the pipe and the water manometer is open. Needle valve closed.':'Part B: the bench supply hose feeds the pipe directly and the water manometer is isolated. Needle valve closed. Bleed the mercury U-tube before you start.');
 if(L.sel<2&&su=='B')pick(2);if(L.sel>=2&&L.sel<4&&su=='A')pick(0);save()}
$('suA').addEventListener('click',()=>setSu('A'));$('suB').addEventListener('click',()=>setSu('B'));
$('bleed').addEventListener('click',()=>{if(S.valve<5){say('There is no flow to carry the air out. Open the needle valve part way first, then bleed.');return}
 S.air[S.su]=false;save();say(S.su=='A'?'Piezometer tubes tapped and air cleared. Close the needle valve and check that both limbs read the same.':'Bleed valves opened and closed; there is now a continuous water link down to the mercury. Close the needle valve and check that the mercury limbs are level.')});
$('mid').addEventListener('click',()=>{if(S.su!='A')return;if(S.valve>0){say('Close the needle valve first: the levels must be at rest when you set them to mid-scale.');return}
 S.mid=true;L.cA=(Math.random()-.5)*3;save();say('Air valve opened briefly. Both levels now sit near zero.')});
function cylMove(){L.cyl=!L.cyl;$('cylbtn').textContent=L.cyl?'Take away from outlet':'Put under outlet';cylScale()}
$('cylbtn').addEventListener('click',cylMove);
$('empty').addEventListener('click',()=>{if(L.cyl){say('Take the cylinder away from the outlet before you empty it.');return}L.vol=0;L.over=false});
function setCap(c){if(c==S.cap)return;if(L.vol>0||L.cyl){say('Empty the cylinder and take it away from the outlet before you change it.');return}S.cap=c;$('c500').classList.toggle('on',c==500);$('c1000').classList.toggle('on',c==1000);MCtr=null;cylScale();save()}
$('c500').addEventListener('click',()=>setCap(500));$('c1000').addEventListener('click',()=>setCap(1000));
$('swgo').addEventListener('click',()=>{L.run=!L.run;$('swgo').textContent=L.run?'Stop':'Start'});
$('swreset').addEventListener('click',()=>{L.run=false;L.sw=0;$('swgo').textContent='Start'});
[1,5].forEach(s=>$('sp'+s).addEventListener('click',()=>{L.speed=s;$('sp1').classList.toggle('on',s==1);$('sp5').classList.toggle('on',s==5)}));
$('newrig').addEventListener('click',()=>{newRig(1+Math.floor(Math.random()*9999));save();say('New rig. Bleed the air and set the manometer to mid-scale again.')});

// ---------- data table ----------
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return Number.isFinite(x)?x:NaN};
function renderTable(){
 if(!S.rows.length){$('dt').innerHTML='<tbody><tr><td class="mute">No readings yet.</td></tr></tbody>';return}
 $('dt').innerHTML=`<thead><tr><th>Run</th><th>Part</th><th>Valve</th><th>Qty (mL)</th><th>t (s)</th><th>h₁ (mm)</th><th>h₂ (mm)</th><th>θ (°C)</th></tr></thead><tbody>`+
 S.rows.map((r,k)=>`<tr><td>${k+1}${r.ex?' <span class="tag">example</span>':''}</td><td>${r.su}${r.su=='B'?' <span class="tag">Hg</span>':''}</td><td>${r.valve} %</td><td>${fx(r.q,0)}</td><td>${fx(r.t,2)}</td><td>${fx(r.h1,0)}</td><td>${fx(r.h2,0)}</td><td>${fx(r.T,1)}</td></tr>`).join('')+'</tbody>'}
$('rec').addEventListener('submit',e=>{e.preventDefault();
 const q=num($('qty').value),t=num($('tim').value),h1=num($('h1').value),h2=num($('h2').value),T=num($('tc').value);
 if(!(q>0&&q<=1100)){$('recmsg').textContent='Enter the volume collected in mL.';return}
 if(!(t>0)){$('recmsg').textContent='Enter the collection time in seconds.';return}
 if(!(Math.abs(h1)<=260&&Math.abs(h2)<=260)){$('recmsg').textContent='Enter both limb readings in mm (up to 250 each side of zero).';return}
 if(!(h1+h2>0)){$('recmsg').textContent='h₁ + h₂ must be positive: the upstream tapping is at the higher pressure.';return}
 if(!(T>10&&T<50)){$('recmsg').textContent='Enter the water temperature in °C.';return}
 S.rows.push({su:S.su,valve:S.valve,q,t,h1,h2,T});save();renderTable();
 $('recmsg').textContent='Run '+S.rows.length+' added to Part '+S.su+'.';['qty','tim','h1','h2'].forEach(i=>$(i).value='')});
$('undo').addEventListener('click',()=>{S.rows.pop();save();renderTable()});
let clrArm=false;$('clr').addEventListener('click',()=>{if(!clrArm){clrArm=true;$('clr').textContent='Tap again to clear';setTimeout(()=>{clrArm=false;$('clr').textContent='Clear all'},3000);return}
 S.rows=[];save();renderTable();clrArm=false;$('clr').textContent='Clear all'});
window.CHE_DATA=()=>S.rows.length?['run,part,valve_pct,qty_mL,t_s,h1_mm,h2_mm,manometer,temp_C',...S.rows.map((r,k)=>[k+1,r.su,r.valve,r.q,r.t,r.h1,r.h2,r.su=='A'?'water':'mercury',r.T].join(','))].join('\n'):'';
$('copy').addEventListener('click',async()=>{const csv=['run,part,valve_pct,qty_mL,t_s,h1_mm,h2_mm,manometer,temp_C',...S.rows.map((r,k)=>[k+1,r.su,r.valve,r.q,r.t,r.h1,r.h2,r.su=='A'?'water':'mercury',r.T].join(','))].join('\n');
 try{await navigator.clipboard.writeText(csv);$('recmsg').textContent='Table copied. Paste it into Excel or your report.'}catch(e){$('recmsg').textContent='Copy was blocked by the browser. Select the table and copy it by hand.'}});
$('ex').addEventListener('click',()=>{let T=+L.T.toFixed(1);
 const mk=(su,list,res)=>list.forEach(v=>{const st=steady(v,T,su,-1),Q=st.V*Math.PI*FP.Dt*FP.Dt/4*1e6*(1+gauss()*0.004);
  const qty=Math.max(20,Math.round(Q*40/10)*10),t=+(qty/Q+gauss()*0.25).toFixed(2);
  const d=(su=='A'?st.dw:st.dw/HG)*(1+(st.gam>0.05&&st.gam<0.95?gauss()*0.06:0))+gauss()*res,c=su=='A'?gauss()*1.5:FP.cB;
  const h1=Math.round(su=='A'?c+d/2:d/2-c),h2=Math.round(d-h1+gauss()*0.6);
  S.rows.push({su,valve:v,q:Math.round(qty+gauss()*(qty>500?4:2)),t,h1,h2,T:+T.toFixed(1),ex:1});T+=0.1});
 mk('A',[100,70,56,48,44,41,39,37,34,31,28,25,22,19],0.8);mk('B',[100,80,66,56,48,42,36,32,28,25],0.5);
 save();renderTable();$('recmsg').textContent='Example runs added from this rig with typical reading error. Mark them as examples in any report.'});

// ---------- analysis ----------
function calc(r){const Q=r.q/1e6/r.t,V=Q/AREA,hf=(r.h1+r.h2)/1000*(r.su=='B'?HG:1),i=hf/LT,f=i*D*2*g/(4*V*V),nu=nuTab(r.T),Re=V*D/nu;
 return{Q,V,hf,i,f,Re,nu,lV:Math.log10(V),li:Math.log10(i),lf:Math.log10(f),lRe:Math.log10(Re)}}
function lsq(p){const n=p.length;if(n<2)return null;const mx=p.reduce((a,q)=>a+q[0],0)/n,my=p.reduce((a,q)=>a+q[1],0)/n;
 const sxx=p.reduce((a,q)=>a+(q[0]-mx)**2,0),sxy=p.reduce((a,q)=>a+(q[0]-mx)*(q[1]-my),0);if(sxx<=0)return null;const m=sxy/sxx;return{m,b:my-m*mx}}
let LAST=null;
function renderAnalysis(){
 const R=S.rows.map((r,k)=>({k,r})).filter(o=>o.r.q>0&&o.r.t>0&&o.r.h1+o.r.h2>0);
 $('empty0').style.display=R.length?'none':'block';$('ana').style.display=R.length?'block':'none';if(!R.length)return;
 const C=R.map(o=>({k:o.k,su:o.r.su,...calc(o.r)}));
 const cur=$('crun').value;$('crun').innerHTML=R.map(o=>`<option value="${o.k}">Run ${o.k+1} (Part ${o.r.su})</option>`).join('');if(cur&&R.some(o=>o.k==cur))$('crun').value=cur;
 $('ct').innerHTML='<thead><tr><th>Run</th><th>Part</th><th>Q (mL/s)</th><th>V (m/s)</th><th>log V</th><th>h<sub>f</sub> (mm water)</th><th>i</th><th>log i</th><th>f</th><th>log f</th><th>Re</th><th>log Re</th></tr></thead><tbody>'+
  C.map(c=>`<tr><td>${c.k+1}</td><td>${c.su}</td><td>${fx(c.Q*1e6,3)}</td><td>${fx(c.V,3)}</td><td>${fx(c.lV,3)}</td><td>${fx(c.hf*1000,0)}</td><td>${fx(c.i,4)}</td><td>${fx(c.li,3)}</td><td>${fx(c.f,5)}</td><td>${fx(c.lf,3)}</td><td>${fx(c.Re,0)}</td><td>${fx(c.lRe,3)}</td></tr>`).join('')+'</tbody>';
 const lam=C.filter(c=>c.Re<1800),tur=C.filter(c=>c.Re>3500),fl=lsq(lam.map(c=>[c.lV,c.li])),ft=lsq(tur.map(c=>[c.lV,c.li]));
 const lamA=lam.filter(c=>c.su=='A'),kA=lamA.length?lamA.reduce((a,c)=>a+c.V*c.i,0)/lamA.reduce((a,c)=>a+c.V*c.V,0):NaN;
 const Tm=C.reduce((a,c)=>a+c.nu,0)/C.length,kth=32*Tm/(g*D*D);
 let crit=NaN;if(fl&&ft&&Math.abs(fl.m-ft.m)>0.1){const lv=(ft.b-fl.b)/(fl.m-ft.m);crit=10**lv*D/Tm}
 /* where the points leave the laminar line: highest Re still within 10 % of f = 16/Re, and the next run above it */
 const srt=C.filter(c=>c.su=='A').sort((x,y)=>x.Re-y.Re);let lastL=null,firstT=null;
 for(const c of srt){if(Math.abs(c.f*c.Re/16-1)<=0.1){if(!firstT)lastL=c}else if(lastL&&!firstT&&c.Re>lastL.Re)firstT=c}
 $('sumv').innerHTML=`<p>Laminar runs (Re below 1800): ${lam.length}. Turbulent runs (Re above 3500): ${tur.length}.</p>
  <p>Slope of i against V through the origin, laminar Part A runs: <b>${fx(kA,4)} s/m</b>. Poiseuille 32ν/(gD²) at the mean ν: <b>${fx(kth,4)} s/m</b>${Number.isFinite(kA)?` (${fx((kA/kth-1)*100,1)} %)`:''}.</p>
  <p>log i against log V: laminar slope <b>${fl?fx(fl.m,2):'–'}</b>, turbulent slope <b>${ft?fx(ft.m,2):'–'}</b>. Critical Re from the intersection: <b>${fx(crit,0)}</b>.</p>
  <p>Your Part A points follow f = 16/Re up to Re ≈ <b>${lastL?fx(lastL.Re,0):'–'}</b>${firstT?` and leave it by Re ≈ <b>${fx(firstT.Re,0)}</b>`:''}. Extrapolated laminar and Blasius lines cross at Re ≈ 1190 in theory (16/Re = 0.079/Re<sup>¼</sup>), so the crossing of the fitted lines sits below the Re where laminar flow actually breaks down.</p>`;
 LAST={C,fl,ft,kA,kth};drawPlots()}
function ticks(a,b,n){const st=10**Math.floor(Math.log10((b-a)/n)),m=[1,2,5,10].find(m=>(b-a)/(st*m)<=n)*st;const out=[];for(let v=Math.ceil(a/m)*m;v<=b+1e-12;v+=m)out.push(+v.toPrecision(10));return out}
let PID=0;
function plot(svg,sets,xl,yl,o={}){
 const W=svg.clientWidth||500,H=300,m={l:58,r:16,t:14,b:46};svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
 const pts=sets.flatMap(s=>s.pts||[]).filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]));if(!pts.length)return;
 let x0=o.x0??Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=o.y0??Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));
 const px=(x1-x0)*0.06||0.1,py=(y1-y0)*0.08||0.05;if(o.x0==null)x0-=px;x1+=px;if(o.y0==null)y0-=py;y1+=py;
 const X=x=>m.l+(x-x0)/(x1-x0)*(W-m.l-m.r),Y=y=>H-m.b-(y-y0)/(y1-y0)*(H-m.t-m.b);
 const id='clp'+(++PID);el('rect',{x:m.l,y:m.t,width:W-m.l-m.r,height:H-m.t-m.b},el('clipPath',{id},svg));
 const xt=ticks(x0,x1,Math.max(3,Math.floor(W/110))),yt=ticks(y0,y1,5);
 yt.forEach(v=>{el('line',{x1:m.l,x2:W-m.r,y1:Y(v),y2:Y(v),stroke:'var(--line)'},svg);el('text',{x:m.l-8,y:Y(v)+4,'font-size':13,'text-anchor':'end',fill:'var(--mute)'},svg).textContent=v});
 xt.forEach(v=>el('text',{x:X(v),y:H-m.b+18,'font-size':13,'text-anchor':'middle',fill:'var(--mute)'},svg).textContent=v);
 el('line',{x1:m.l,x2:W-m.r,y1:H-m.b,y2:H-m.b,stroke:'var(--mute)'},svg);
 el('text',{x:(m.l+W-m.r)/2,y:H-6,'font-size':13,'text-anchor':'middle',fill:'var(--mute)'},svg).textContent=xl;
 el('text',{x:14,y:(m.t+H-m.b)/2,'font-size':13,'text-anchor':'middle',fill:'var(--mute)',transform:`rotate(-90 14 ${(m.t+H-m.b)/2})`},svg).textContent=yl;
 const gp=el('g',{'clip-path':`url(#${id})`},svg);
 sets.forEach(s=>{if(s.line)el('line',{x1:X(s.line[0][0]),y1:Y(s.line[0][1]),x2:X(s.line[1][0]),y2:Y(s.line[1][1]),stroke:s.c,'stroke-width':1.8,'stroke-dasharray':s.dash||'6 4'},gp);
  (s.pts||[]).forEach(p=>{if(Number.isFinite(p[0])&&Number.isFinite(p[1]))el('circle',{cx:X(p[0]),cy:Y(p[1]),r:4.5,fill:s.c,'fill-opacity':.85},gp)})})}
function drawPlots(){if(!LAST||!$('v-analysis').classList.contains('on'))return;const{C,fl,ft,kth}=LAST,A=C.filter(c=>c.su=='A'),B=C.filter(c=>c.su=='B');
 const vmax=Math.max(...A.map(c=>c.V),0.1);
 plot($('p1'),[{c:'var(--ink)',line:[[0,0],[vmax*1.1,kth*vmax*1.1]],dash:'2 0'},{c:'var(--water)',pts:A.map(c=>[c.V,c.i])}],'V (m/s)','i = hf / L',{x0:0,y0:0});
 const lv=C.map(c=>c.lV),a=Math.min(...lv),b=Math.max(...lv);
 plot($('p2'),[{c:'var(--water)',pts:A.map(c=>[c.lV,c.li])},{c:'var(--acc)',pts:B.map(c=>[c.lV,c.li])},
  ...(fl?[{c:'var(--ink)',line:[[a-1,fl.m*(a-1)+fl.b],[b+1,fl.m*(b+1)+fl.b]]}]:[]),...(ft?[{c:'var(--mute)',line:[[a-1,ft.m*(a-1)+ft.b],[b+1,ft.m*(b+1)+ft.b]]}]:[])],'log V','log i');
 plot($('p3'),[{c:'var(--ink)',line:[[2,Math.log10(16)-2],[Math.log10(4000),Math.log10(16)-Math.log10(4000)]],dash:'2 0'},{c:'var(--mute)',line:[[Math.log10(2000),Math.log10(0.079)-0.25*Math.log10(2000)],[5,Math.log10(0.079)-1.25]],dash:'2 0'},
  {c:'var(--water)',pts:A.map(c=>[c.lRe,c.lf])},{c:'var(--acc)',pts:B.map(c=>[c.lRe,c.lf])}],'log Re','log f')}
const plotRO=new ResizeObserver(()=>drawPlots());plotRO.observe($('p1'));
$('chk').addEventListener('click',()=>{const k=+$('crun').value,r=S.rows[k];if(!r)return;const a=calc(r);
 const items=[['V','cv',a.V,0.02],['i','ci',a.i,0.02],['f','cf',a.f,0.02],['Re','cre',a.Re,0.03]];
 $('chkout').innerHTML=items.map(([n,id,t,tol])=>{const v=num($(id).value);if(!Number.isFinite(v))return `<p style="margin:4px 0">${n}: <span class="mute">not entered</span></p>`;
  const e=Math.abs(v-t)/Math.abs(t);return `<p style="margin:4px 0">${n}: ${e<=tol?'<span class="ok">correct</span>':`<span class="bad">off by ${fx(e*100,1)} %</span>`}</p>`}).join('')});

// ---------- quizzes ----------
/* Quizzes: quiz.js and the shared engine in che2003.js. */
function renderQuiz(){}

// ---------- routing ----------
const VIEWS=['prelab','rig','analysis','postlab'];
function route(){const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'rig';
 VIEWS.forEach(n=>$('v-'+n).classList.toggle('on',n==v));
 document.querySelectorAll('#tabs a').forEach(a=>{if(a.getAttribute('href')=='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(v=='analysis')renderAnalysis()}
addEventListener('hashchange',route);

// ---------- boot ----------
function start(d){const s=(d&&d.rows)?d:load();
 if(s){S={...S,...s,air:{A:true,B:true,...(s.air||{})},quiz:{pre:{},post:{},...(s.quiz||{})}}}
 const fresh=!S.seed;newRig(S.seed||1+Math.floor(Math.random()*9999),!fresh);
 setValve(S.valve);$('suA').classList.toggle('on',S.su=='A');$('suB').classList.toggle('on',S.su=='B');$('mid').disabled=S.su=='B';
 $('c500').classList.toggle('on',S.cap==500);$('c1000').classList.toggle('on',S.cap==1000);
 cylScale();pick(S.su=='A'?0:2);renderTable();renderQuiz('pre');renderQuiz('post');route();save();
 say(S.su=='A'?'Part A: the head tank feeds the pipe. Start by bleeding the air from the manometer.':'Part B: the bench supply feeds the pipe and the water manometer is isolated.');
 $('tc').placeholder='e.g. 27.3';
 requestAnimationFrame(frame)}
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}

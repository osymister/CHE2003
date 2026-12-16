{
const $=s=>document.querySelector(s);
const n=[0,0.11670521452767e4,-0.72421316703206e6,-0.17073846940092e2,0.12020824702470e5,-0.32325550322333e7,0.14915108613530e2,-0.48232657361591e4,0.40511340542057e6,-0.23855557567849,0.65017534844798e3];
const psat=Tc=>{const T=Tc+273.15,th=T+n[9]/(T-n[10]),A=th*th+n[1]*th+n[2],B=n[3]*th*th+n[4]*th+n[5],C=n[6]*th*th+n[7]*th+n[8];return 1000*(2*C/(-B+Math.sqrt(B*B-4*A*C)))**4};
const tsat=pk=>{const b=(pk/1000)**0.25,E=b*b+n[3]*b+n[6],F=n[1]*b*b+n[4]*b+n[7],G=n[2]*b*b+n[5]*b+n[8],D=2*G/(-F-Math.sqrt(F*F-4*E*G));return (n[10]+D-Math.sqrt((n[10]+D)**2-4*(n[9]+n[10]*D)))/2-273.15};
// saturated water: T °C, hfg kJ/kg, vf, vg m3/kg (standard steam tables)
const ST=[[90,2282.5,0.001036,2.3593],[100,2256.4,0.001043,1.6720],[110,2229.7,0.001052,1.2094],[120,2202.1,0.001060,0.89133],[130,2173.7,0.001070,0.66808],[140,2144.3,0.001080,0.50850],[150,2113.8,0.001091,0.39248],[160,2082.0,0.001102,0.30683],[170,2048.8,0.001114,0.24260],[180,2014.2,0.001127,0.19405],[190,1977.9,0.001141,0.15654],[200,1939.7,0.001157,0.12721],[210,1899.7,0.001173,0.10441]];
const prop=(T,k)=>{T=Math.max(90,Math.min(210,T));const i=Math.min(ST.length-2,Math.floor((T-90)/10)),a=ST[i],b=ST[i+1],f=(T-a[0])/10;
 return k==3?Math.exp(Math.log(a[3])+f*(Math.log(b[3])-Math.log(a[3]))):a[k]+f*(b[k]-a[k])};
const hfg=T=>prop(T,1),vg=T=>prop(T,3);
const ccGrad=pBar=>{const t=tsat(pBar*100);return hfg(t)/((t+273.15)*vg(t))/100}; // bar/K
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const r2=(a,b)=>a+Math.random()*(b-a);
const MM=0.133322,BC=0.000163,KMAX=17;
const showCheck=()=>window.CHE?CHE.showCheckValues():true;

// rig constants
const C=23,UA=0.004,Cv=5e-4;
let S,D;
const fresh=()=>({patm:+r2(100.8,101.7).toFixed(2),troom:+r2(26,30).toFixed(1),goff:r2(-0.05,0.05),toff:r2(-0.5,0.5),relief:r2(18,19),heat:{},cool:{},baro:[],atm:'1'});
try{D=JSON.parse(localStorage.getItem('marcet-v2'))}catch(e){}
if(window.claude?.hot?.data?.heat)D=window.claude.hot.data;
if(!D||!D.heat||!D.cool)D=fresh();
const save=()=>{try{localStorage.setItem('marcet-v2',JSON.stringify(D))}catch(e){}};
window.claude?.hot?.snapshot?.(()=>D);
const initRig=()=>{const T=D.troom;S={T,Tm:T,A:(D.patm-psat(T))/(T+273.15),t:0,on:false,cock:true,relief:false,mdot:0,noiseP:0,noiseT:0,noiseB:0}};
initRig();
let speed=20,pw=2;

const P=()=>psat(S.T)+S.A*(S.T+273.15);
function step(dt){
 const p=P(),Q=S.on?pw:0,lift=D.patm+D.relief*100;
 if(p>=lift)S.relief=true;if(p<lift-100)S.relief=false;
 let mdot=0;
 if(p>D.patm){if(S.cock)mdot+=Cv*(p-D.patm);if(S.relief)mdot+=Cv*(p-D.patm)}
 S.mdot=mdot;
 S.T+=dt*(Q-UA*(S.T-D.troom)-mdot*hfg(S.T))/C;
 const ps=psat(S.T),Tk=S.T+273.15;
 if(S.cock&&ps<D.patm&&mdot==0)S.A=Math.max(0,(D.patm-ps)/Tk);
 else if(mdot>0)S.A*=Math.exp(-dt*mdot/0.018);
 S.Tm+=(S.T-S.Tm)*(1-Math.exp(-dt/25));
 S.t+=dt;
}
const gaugeTrue=()=>Math.max(-0.15,(P()-D.patm)/100+D.goff);
const gaugeNow=()=>Math.max(0,gaugeTrue()+S.noiseP);
const thermo=()=>Math.round((S.Tm-0.015*(S.Tm-D.troom)+D.toff+S.noiseT)*2)/2; /* pocket stem loss reads low */
const baroRaw=()=>D.patm/MM/(1-BC*D.troom);

// gauge face 0-25 bar
{let g='';for(let i=0;i<=25;i++){const a=(-135+i*270/25)*Math.PI/180,x=Math.sin(a),y=-Math.cos(a),r1=i%5?46:42;
 g+=`<line x1="${240+x*r1}" y1="${70+y*r1}" x2="${240+x*50}" y2="${70+y*50}" stroke="#222" stroke-width="${i%5?1:2}"/>`;
 if(i%5==0)g+=`<text x="${240+x*33}" y="${70+y*33+4}" font-size="11" text-anchor="middle" fill="#222">${i}</text>`;
 if(i>=17&&i<25){const b=(-135+(i+1)*270/25)*Math.PI/180;g+=`<path d="M${240+x*52} ${70+y*52} A52 52 0 0 1 ${240+Math.sin(b)*52} ${70-Math.cos(b)*52}" stroke="#c8321e" stroke-width="3" fill="none"/>`}}
 $('#ticks').innerHTML=g;
 let t='';for(let v=0;v<=250;v+=50){const y=150-v*0.5;t+=`<line x1="156" x2="162" y1="${y}" y2="${y}" stroke="#9fb0bf"/><text x="165" y="${y+4}" font-size="10" fill="#9fb0bf">${v}</text>`}
 $('#tticks').innerHTML=t;
 let b='';for(let i=0;i<14;i++)b+=`<circle class="bub" cx="${140+((i*37)%140)}" cy="${380-(i%3)*6}" r="${2+(i%3)}" fill="#d7ecfa" style="animation-delay:${(i*0.23).toFixed(2)}s;animation-duration:${(1+(i%4)*0.25).toFixed(2)}s"/>`;
 $('#bubbles').innerHTML=b}

const fmtT=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
function msg(t,w){const e=$('#status');e.textContent=t;e.className=w?'warn':''}
let hold=0;
function drawRig(){
 const g=gaugeTrue()+S.noiseP,ang=-135+Math.max(-0.2,Math.min(25.5,g))*270/25;
 $('#needle').setAttribute('transform',`rotate(${ang.toFixed(2)} 240 70)`);
 $('#rP').textContent=gaugeNow().toFixed(1)+' bar';
 const th=thermo();$('#rT').textContent=th.toFixed(1)+' °C';
 const hgY=150-Math.max(0,Math.min(250,S.Tm))*0.5;$('#hg').setAttribute('y',hgY);$('#hg').setAttribute('height',230-hgY);
 $('#rA').textContent=(baroRaw()+S.noiseB).toFixed(1)+' mm';$('#rA2').textContent=`attached thermometer ${D.troom.toFixed(1)} °C`;
 $('#rt').textContent=fmtT(S.t);
 const glow=S.on?pw/2:0;$('#heater').setAttribute('stroke',glow>0?`rgb(${90+165*glow|0},${58+40*glow|0},51)`:'#5a3a33');
 const boil=S.on?Math.max(0,Math.min(1,(S.T-80)/30))*Math.min(1,0.3+pw/2):0;
 $('#bubbles').setAttribute('opacity',boil.toFixed(2));
 $('#cockSteam').setAttribute('opacity',S.cock&&S.mdot>0?Math.min(1,0.3+S.mdot*600).toFixed(2):'0');
 $('#relSteam').setAttribute('opacity',S.relief?'1':'0');
 $('#cockH').setAttribute('transform',S.cock?'':'rotate(90 337 266)');
 const af=S.A*(S.T+273.15)/P();$('#spaceLbl').textContent=af>0.02?'Air and vapour':'Steam';
}
function advise(){
 if(hold>0)return;
 const p=P(),gp=(p-D.patm)/100,af=S.A*(S.T+273.15)/p;
 if(S.relief)return msg('The safety valve has lifted. Switch the heater off now.',1);
 if(gp>17)return msg('Above the 17 bar maximum working pressure. Switch the heater off.',1);
 if(S.cock&&gp>0.3)return msg('Steam and hot water are blowing from the level cock under pressure. On the real rig this risks scalding. Close it.',1);
 if(S.cock&&S.mdot>0)return msg(af>0.02?`Steam is issuing from the level cock and carrying air out. About ${(af*100).toFixed(0)}% of the gas space is still air.`:'Steam is issuing freely. Take the 0 bar reading, then close the level cock.');
 if(!S.cock&&af>0.03&&gp>0.3)return msg('The cock was closed with air still inside. Your temperatures will read low for these pressures.',1);
 if(S.on&&S.cock)return msg('Heating with the level cock open. Wait for steam to issue freely.');
 if(S.on)return msg('Heating with the cock closed. Record the temperature as the needle reaches each 1 bar mark.');
 if(gp>0.3)return msg('Heater off. Record the temperature at each 1 bar mark as the boiler cools.');
 if(!S.cock&&S.T>95)return msg('The gauge is back at zero. Open the level cock and take the last reading.');
 msg(S.cock?'Level cock open. Switch on the heater to begin.':'Heater off with the level cock closed.');
}
let last=performance.now(),nc=0;
function loop(now){
 const real=Math.min(0.1,(now-last)/1000);last=now;
 let sim=real*speed;while(sim>0){const d=Math.min(0.05,sim);step(d);sim-=d}
 nc+=real;hold-=real;
 if(nc>0.4){nc=0;S.noiseP=0.03*gauss()*(S.on||S.mdot>0?1:0.4);S.noiseT=0.15*gauss();S.noiseB=0.1*gauss();drawRig();advise()}
 requestAnimationFrame(loop)}
drawRig();requestAnimationFrame(loop);

const setBtn=()=>{$('#heat').setAttribute('aria-pressed',S.on);$('#heat').textContent=S.on?'Heater on':'Heater off';$('#cock').setAttribute('aria-pressed',S.cock);$('#cock').textContent=S.cock?'Level cock open':'Level cock closed'};
$('#heat').onclick=()=>{S.on=!S.on;setBtn();advise()};
$('#cock').onclick=()=>{S.cock=!S.cock;setBtn();drawRig();advise()};
$('#pw').oninput=e=>{pw=+e.target.value;$('#pwv').textContent=pw.toFixed(1)+' kW'};
$('#spd').onclick=e=>{const b=e.target.closest('button');if(!b)return;speed=+b.dataset.s;for(const x of $('#spd').children)x.setAttribute('aria-pressed',x===b)};
$('#reset').onclick=()=>{initRig();setBtn();drawRig();msg('Rig reset to room temperature with the level cock open. Your readings are kept.');hold=3};
$('#rec').onclick=()=>{const g=gaugeNow(),k=Math.round(g),t=thermo();hold=3;
 if(k>KMAX)return msg(`The needle is at ${g.toFixed(1)} bar, above the 17 bar range of the results table.`,1);
 if(Math.abs(g-k)>0.15)return msg(`The needle is between marks, at about ${g.toFixed(1)} bar. Record when it sits on a 1 bar mark.`,1);
 const run=S.on?'heat':'cool',had=D[run][k]!=null;D[run][k]=t;save();render();
 msg(`${had?'Replaced':'Recorded'} ${t.toFixed(1)} °C at ${k} bar gauge, pressure ${run=='heat'?'increasing':'decreasing'}.`)};
$('#baro').onclick=()=>{const mm=Math.round((baroRaw()+S.noiseB)*10)/10;D.baro.push({mm,t:D.troom});if(D.baro.length>4)D.baro.shift();save();render();hold=3;
 msg(`Barometer read: ${mm.toFixed(1)} mm Hg at ${D.troom.toFixed(1)} °C.${D.baro.length<2?' Read it once more later in the experiment.':''}`)};
$('#atmMode').onchange=e=>{D.atm=e.target.value;save();render()};
$('#clear').onclick=e=>{const b=e.currentTarget;if(b.dataset.c){D.heat={};D.cool={};D.baro=[];save();render();b.textContent='Clear readings';delete b.dataset.c}else{b.dataset.c=1;b.textContent='Tap again to clear';setTimeout(()=>{b.textContent='Clear readings';delete b.dataset.c},3000)}};

// analysis
function baroAvg(){if(!D.baro.length)return null;const mm=D.baro.reduce((a,r)=>a+r.mm,0)/D.baro.length,t=D.baro.reduce((a,r)=>a+r.t,0)/D.baro.length,cf=1-BC*t,mc=mm*cf;return{mm,t,cf,mc,bar:mc*MM/100}}
function atmBar(){const b=baroAvg();return D.atm=='b'&&b?b.bar:1}
function analyse(){
 const atm=atmBar(),rows=[];
 for(let k=0;k<=KMAX;k++){const h=D.heat[k],c=D.cool[k],have=[h,c].filter(v=>v!=null);const pa=k+atm,ts=tsat(pa*100);
  rows.push({k,pa,h,c,m:have.length?have.reduce((a,b)=>a+b)/have.length:null,ts,cc:ccGrad(pa)})}
 rows.forEach((r,i)=>{if(r.m==null)return;const a=rows[i-1]&&rows[i-1].m!=null?rows[i-1]:r,b=rows[i+1]&&rows[i+1].m!=null?rows[i+1]:r;r.ge=b.m-a.m>0.5&&a!==b?(b.pa-a.pa)/(b.m-a.m):null});
 return{rows,atm}}

function chart(svg,o){
 const W=svg.clientWidth||500,H=svg.clientHeight||300,L=58,R=12,T=12,B=40,iw=W-L-R,ih=H-T-B;
 const X=v=>L+(v-o.x0)/(o.x1-o.x0)*iw,Y=v=>T+ih-(v-o.y0)/(o.y1-o.y0)*ih;
 let s='';
 for(const v of o.xt)s+=`<line x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${T+ih}" stroke="var(--line)"/><text x="${X(v)}" y="${H-B+18}" font-size="13" text-anchor="middle" fill="var(--mute)">${o.xf(v)}</text>`;
 for(const v of o.yt)s+=`<line x1="${L}" x2="${L+iw}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(v)+4}" font-size="13" text-anchor="end" fill="var(--mute)">${o.yf(v)}</text>`;
 s+=`<text x="${L+iw/2}" y="${H-4}" font-size="13" text-anchor="middle" fill="var(--mute)">${o.xl}</text><text transform="translate(13 ${T+ih/2}) rotate(-90)" font-size="13" text-anchor="middle" fill="var(--mute)">${o.yl}</text>`;
 s+=`<clipPath id="k${svg.id}"><rect x="${L}" y="${T}" width="${iw}" height="${ih}"/></clipPath><g clip-path="url(#k${svg.id})">`;
 for(const ln of o.lines)s+=`<path d="${ln.pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')}" fill="none" stroke="${ln.c}" stroke-width="2"/>`;
 for(const p of o.pts)s+=p.f=='h'?`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" fill="var(--hot)"/>`:p.f=='c'?`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" fill="none" stroke="var(--cool)" stroke-width="2"/>`:`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="5" fill="var(--brass)"/>`;
 svg.innerHTML=s+'</g>'}
const range=(a,b,k)=>{const r=[];for(let v=Math.ceil(a/k)*k;v<=b+1e-9;v+=k)r.push(+v.toFixed(6));return r};
function drawCharts(){
 const {rows}=analyse(),tmin=90,tmax=215,steam=[];
 for(let t=tmin;t<=tmax;t+=1)steam.push([t,psat(t)/100]);
 const pts=[];rows.forEach(r=>{if(r.h!=null)pts.push({x:r.h,y:r.pa,f:'h'});if(r.c!=null)pts.push({x:r.c,y:r.pa,f:'c'})});
 chart($('#c1'),{x0:tmin,x1:tmax,y0:0,y1:21,xt:range(tmin,tmax,20),yt:range(0,21,3),xf:v=>v,yf:v=>v,xl:'Temperature (°C)',yl:'Absolute pressure (bar)',lines:[{pts:steam,c:'var(--ink)'}],pts});
 if(!showCheck())return;
 const cc=[];for(let p=1;p<=19;p+=0.25)cc.push([p,ccGrad(p)]);
 chart($('#c2'),{x0:0,x1:20,y0:0,y1:0.45,xt:range(0,20,4),yt:range(0,0.45,0.1),xf:v=>v,yf:v=>v.toFixed(1),xl:'Absolute pressure (bar)',yl:'dp/dT (bar/K)',lines:[{pts:cc,c:'var(--ink)'}],pts:rows.filter(r=>r.ge!=null).map(r=>({x:r.pa,y:r.ge,f:'g'}))});
}
const chartsRO=new ResizeObserver(drawCharts);chartsRO.observe($('#c1'));
const f1=v=>v==null?'–':v.toFixed(1);
function render(){
 const {rows,atm}=analyse(),chk=showCheck(),b=baroAvg();
 document.querySelectorAll('.check').forEach(e=>e.hidden=!chk);$('#charts').classList.toggle('one',!chk);
 $('#atmMode').value=D.atm;$('#atmMode').options[1].disabled=!b;
 $('#atmTxt').textContent=b?`Barometer: ${D.baro.map(r=>r.mm.toFixed(1)).join(' and ')} mm Hg (mean ${b.mm.toFixed(1)}) at ${b.t.toFixed(1)} °C. Correction factor ${b.cf.toFixed(4)}, corrected ${b.mc.toFixed(1)} mm Hg = ${(b.bar*100).toFixed(2)} kPa = ${b.bar.toFixed(4)} bar.${D.baro.length<2?' Read it once more.':''}`:'Barometer not read yet. Read it twice during the experiment.';
 $('#tbl thead').innerHTML=`<tr><th>Gauge P (bar)</th><th>Absolute P (bar)</th><th>T, increasing P (°C)</th><th>T, decreasing P (°C)</th><th>Mean T (°C)</th>${chk?'<th>T<sub>sat</sub> tables (°C)</th><th>Mean − T<sub>sat</sub> (°C)</th><th>dp/dT from your curve (bar/K)</th><th>dp/dT = h<sub>fg</sub>/(T·v<sub>g</sub>) (bar/K)</th>':''}</tr>`;
 $('#tbl tbody').innerHTML=rows.map(r=>`<tr><td>${r.k}</td><td>${r.pa.toFixed(3)}</td><td class="${r.h==null?'e':''}">${f1(r.h)}</td><td class="${r.c==null?'e':''}">${f1(r.c)}</td><td>${r.m==null?'–':r.m.toFixed(2)}</td>${chk?`<td>${r.ts.toFixed(1)}</td><td>${r.m==null?'–':((r.m-r.ts>=0?'+':'')+(r.m-r.ts).toFixed(2))}</td><td>${r.ge==null?'–':r.ge.toFixed(4)}</td><td>${r.cc.toFixed(4)}</td>`:''}</tr>`).join('');
 $('#copyMsg').textContent=chk?'The gradient from your curve uses the mean temperatures at the neighbouring 1 bar marks.':'Use steam tables to fill in the saturation temperature and the Clausius-Clapeyron gradient yourself.';
 const nh=rows.filter(r=>r.h!=null).length,nc=rows.filter(r=>r.c!=null).length,wm=rows.filter(r=>r.m!=null);
 $('#fH').textContent=nh+' / 18';$('#fC').textContent=nc+' / 18';
 $('#fA').textContent=atm.toFixed(3)+' bar';$('#fA2').textContent=D.atm=='b'&&b?'corrected barometer':'as the lab sheet says';
 if(chk){$('#fDl').innerHTML='Mean |T − T<sub>sat</sub>|';$('#fD').textContent=wm.length?(wm.reduce((a,r)=>a+Math.abs(r.m-r.ts),0)/wm.length).toFixed(2)+' °C':'–';$('#fD2').textContent='mean T against steam tables';
  $('#headline').textContent=wm.length>=4?`Your mean temperatures sit within ${Math.max(...wm.map(r=>Math.abs(r.m-r.ts))).toFixed(1)} °C of the steam tables`:'Results table'}
 else{$('#fDl').textContent='Highest reading';const top=rows.filter(r=>r.h!=null||r.c!=null).pop();$('#fD').textContent=top?top.k+' bar':'–';$('#fD2').textContent='gauge';$('#headline').textContent='Results table'}
 drawCharts();postText()}

window.CHE_DATA=()=>{const {rows,atm}=analyse();if(!rows.some(r=>r.h!=null||r.c!=null))return '';return ['gauge_bar,abs_bar,T_increasing_C,T_decreasing_C,T_mean_C,atm_bar',...rows.map(r=>[r.k,r.pa.toFixed(4),r.h??'',r.c??'',r.m==null?'':r.m.toFixed(2),atm.toFixed(4)].join(','))].join('\n')};
$('#copy').onclick=async()=>{const {rows,atm}=analyse();
 const csv=['gauge_bar,abs_bar,T_increasing_C,T_decreasing_C,T_mean_C,atm_bar',...rows.map(r=>[r.k,r.pa.toFixed(4),r.h??'',r.c??'',r.m==null?'':r.m.toFixed(2),atm.toFixed(4)].join(','))].join('\n');
 try{await navigator.clipboard.writeText(csv);$('#copyMsg').textContent='Copied. Paste into Excel or your report.'}catch(e){$('#copyMsg').textContent='Copy was blocked by the browser. Select the table and copy it instead.'}};

// quizzes
let postCtx={};
function postText(){const {rows}=analyse(),r10=rows[10],r9=rows[9],r11=rows[11];
 postCtx={pa:r10.pa,ts:r10.m!=null?r10.ts:null,cc:r10.m!=null?r10.cc:null,ge:r9.m!=null&&r10.m!=null&&r11.m!=null&&r11.m>r9.m?(r11.pa-r9.pa)/(r11.m-r9.m):null};
 if(window.CHE)CHE.refreshQuiz('post')}
/* the numeric post-lab questions use this student's own readings (quiz.js, shared engine) */
window.CHE_NUM=k=>{const c=postCtx,pa=c.pa!=null?c.pa.toFixed(3):'';return k==='ts'?{text:`Your 10 bar gauge reading is at ${pa} bar absolute. From the steam tables, what is the saturation temperature at that pressure?`+(c.ts==null?' (Record a temperature at 10 bar gauge first.)':''),unit:'°C',ref:c.ts,explain:c.ts!=null?`The tables give ${c.ts.toFixed(1)} °C at ${pa} bar.`:''}
 :k==='cc'?{text:'Using steam table values of h<sub>fg</sub> and v<sub>g</sub> at that same pressure, what is the Clausius-Clapeyron gradient dp/dT? Use T in kelvin.'+(c.cc==null?' (Record a temperature at 10 bar gauge first.)':''),unit:'bar/K',ref:c.cc,explain:c.cc!=null?`h<sub>fg</sub>/(T·v<sub>g</sub>) gives ${c.cc.toFixed(4)} bar/K (${(c.cc*100).toFixed(2)} kPa/K).`:''}
 :{text:'From your mean temperatures at 9 and 11 bar gauge, what is the gradient of your P–T curve at 10 bar gauge?'+(c.ge==null?' (Record temperatures at 9, 10 and 11 bar gauge first.)':''),unit:'bar/K',ref:c.ge,explain:c.ge!=null?`(P<sub>11</sub> − P<sub>9</sub>)/(T<sub>11</sub> − T<sub>9</sub>) from your means gives ${c.ge.toFixed(4)} bar/K.`:''}};
setBtn();render();
}

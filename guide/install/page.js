let ev;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(standalone){document.getElementById('q-done').hidden=false;document.getElementById('q-manual').hidden=true}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;document.getElementById('q-ready').hidden=false;document.getElementById('q-manual').hidden=true});
document.getElementById('q-btn').onclick=async()=>{if(!ev)return;ev.prompt();const c=await ev.userChoice;ev=null;document.getElementById('q-ready').hidden=true;if(c.outcome==='accepted')document.getElementById('q-done').hidden=false};
addEventListener('appinstalled',()=>{document.getElementById('q-ready').hidden=true;document.getElementById('q-done').hidden=false});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('../../sw.js',{scope:'../../'}).catch(()=>{}));

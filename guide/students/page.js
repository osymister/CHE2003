const _s=window.CHE_SETTINGS||{};document.querySelectorAll('.pm').forEach(e=>e.textContent=_s.passMark??70);document.querySelectorAll('.sm').forEach(e=>e.textContent=_s.submitMark??_s.passMark??70)
document.getElementById('print-guide').onclick=e=>{e.preventDefault();print()};

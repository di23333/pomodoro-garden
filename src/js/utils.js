
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const dateKey=todayKey
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
const uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}${Math.random().toString(36).slice(2)}`
function icon(name,size=20){
const p={
timer:'M10 2h4m-2 0v3m7 2 2-2M12 9v4l3 2 M20.5 13.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 6v6l4 2',
tomato:'M8 6C-1 4-1 21 12 21S25 4 16 6M6 4q4-1 6 2l2-4m-2 4q4-2 6-1m-3 4-3-3-4 3',
calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M9 15l2 2 4-4',
chart:'M3 3v16q0 2 2 2h16M8 16v-4m5 4V5m5 11V9',
sprout:'M12 21v-7C12 9 14 4 22 4q0 9-10 9M12 17Q3 17 2 8q10 0 10 9M6 21h12',
check:'M4 12l5 5L20 6', x:'M6 6l12 12M6 18 18 6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',plus:'M12 4v16M4 12h16',
edit:'M15 5l4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Z',
trash:'M3 6h18M9 6V3h6v3M5 6l1 14q0 1 2 1h8q2 0 2-1l1-14M10 10v7m4-7v7',
target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 7-7m-2 2 1-5 1 3 3 1-5 1',
list:'M3 6l1 1 3-3m-4 8 1 1 3-3m-4 8 1 1 3-3M11 6h10m-10 6h10m-10 6h10',
fire:'M12 22Q1 20 5 9q1 4 4 4Q7 5 13 2q0 5 5 9l1-3Q25 20 12 22Z',
sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q6 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
settings:'M9 4l1-2h4l1 2 2 1 2-.3 2.3 3.5-1.4 2v3.6l1.4 2-2.3 3.5-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2.3-3.5 1.4-2v-3.6l-1.4-2L5 4.7l2 .3ZM15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 1 1 6.6 0',
reset:'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',
expand:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',shrink:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6',
play:'M6 5q0-2 2-1L20 11q1.5 1 0 2L8 20q-2 1-2-1Z',pause:'M6 4h3v16H6ZM15 4h3v16h-3Z',skip:'M5 6q0-1 1.5-.2L15 12 6.5 18.2Q5 19 5 18ZM19 5v14',
more:'M5 12h.1m6.9 0h.1m6.9 0h.1',drop:'M12 3Q5 12 5 15a7 7 0 0 0 14 0Q19 12 12 3Z',
leaf:'M4 20l11-11M6 18Q0 8 11 6q7-1 9-4 1 21-14 16Z'
}
return `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="${['play','pause','skip'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='more'?3.4:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${p[name]||p.sprout}"/></svg>`
}
let toastID=0
function toast(str){const t=$('#toast');t.textContent=str;t.classList.add('show');clearTimeout(toastID);toastID=setTimeout(()=>t.classList.remove('show'),2750)}
function popup(title,content,fn,label='确定',danger=false){
const d=$('#modal')
d.innerHTML=`<form><header><h2 id="modalTitle">${esc(title)}</h2><button id="closeModal" class="ico" type="button" aria-label="关闭">${icon('x',20)}</button></header>${content}<div class="dialogActions"><button class="cancel" type="button">取消</button><button class="primary ${danger?'danger':''}" type="submit">${label}</button></div></form>`
$('#closeModal').onclick=$('#modal .cancel').onclick=()=>d.close()
d.onclick=e=>{if(e.target===d)d.close()}
d.querySelector('form').onsubmit=e=>{e.preventDefault();if(fn(new FormData(e.target))!==false)d.close()}
d.showModal()
}
let audioCtx
function armSound(){if(!state.settings.sound)return;try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})}catch{}}
function playTone(done=false){if(!state.settings.sound)return;armSound();if(!audioCtx)return;const a=audioCtx
;(done?[523.25,659.25,783.99,1046.5]:[659.25,880]).forEach((hz,i)=>{
const osc=a.createOscillator(),g=a.createGain(),at=a.currentTime+i*.16
osc.type='sine';osc.frequency.setValueAtTime(hz,at);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.14,at+.026);g.gain.exponentialRampToValueAtTime(.0001,at+1);osc.connect(g).connect(a.destination);osc.start(at);osc.stop(at+1.1)
})}


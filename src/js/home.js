
function illustration(){
 return `<svg viewBox="0 0 160 120" width="138" aria-hidden="true">
 <ellipse cx="79" cy="101" rx="57" ry="6" fill="#f4f0e7"/>
 <path d="M38 95Q4 83 18 65Q39 66 38 95" fill="#9dc27c"/><path d="M39 93Q13 53 37 43Q52 56 39 93" fill="#709d69"/>
 <g transform="rotate(8 82 62)"><rect x="49" y="19" width="68" height="81" rx="9" fill="#e9d9b8"/><rect x="44" y="16" width="69" height="82" rx="9" fill="#f4e6c6"/>
 <rect x="49" y="21" width="59" height="71" rx="5" fill="#fffef6"/><rect x="63" y="12" width="31" height="13" rx="4" fill="#9ebba1"/><circle cx="78" cy="13" r="7" fill="#9ebba1"/><circle cx="78" cy="13" r="2.8" fill="#fffdf6"/>
 <path d="M74 41h23M74 57h18M74 73h24" stroke="#e6ddd0" stroke-width="4" stroke-linecap="round"/>
 <path d="M58 40l3 3 6-7M58 56l3 3 6-7" stroke="#87b675" stroke-width="3.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="62" cy="73" r="4" fill="none" stroke="#e7dccb" stroke-width="2"/>
 </g>
 <g transform="rotate(-8 114 83)"><path d="M115 72C87 63 86 105 115 103C143 105 144 64 115 72" fill="#ee7258"/><path fill="#689353" d="M115 71Q103 60 98 68L110 73L106 79L116 75L127 79L123 72L132 69Q128 63 118 69L118 61L114 61Z"/><path d="M114 91q3 4 6 0M107 87v1m18-1v1" stroke="#744235" stroke-linecap="round" stroke-width="2.5" fill="none"/></g>
 <path fill="#f6c356" d="M131 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM25 24l1 4 4 1-4 2-1 3-2-3-3-2 3-1Z"/></svg>`
}
const tasksToday=()=>state.tasks.filter(t=>!t.done||t.finished===dateKey())
function renderTasks(){
 const tasks=tasksToday().sort((a,b)=>Number(a.done)-Number(b.done)),d=new Date()
 $('#dateLabel').textContent=`${d.getMonth()+1}月${d.getDate()}日  周${'日一二三四五六'[d.getDay()]}`
 const done=tasks.filter(q=>q.done).length
 $('#taskCount').textContent=tasks.length?`${done}/${tasks.length}`:''
 const list=$('#taskList')
 list.innerHTML=tasks.length?tasks.map(t=>{
  const active=t.id===(state.timer.mode==='focus'&&state.timer.started?state.timer.taskId:state.activeTaskId)
  return `<div class="taskrow${active?' chosen':''}${t.done?' finished':''}" data-task="${t.id}">
 <button class="circlecheck" aria-label="${t.done?'撤销完成':'完成任务'} ${esc(t.title)}" aria-pressed="${t.done}" data-job="check">${icon('check',15)}</button>
 <button class="taskname" data-job="bind" title="${t.done?'已完成':active?'取消关联':'将计时关联到此任务'}" ${t.done?'disabled':''}><span>${esc(t.title)}</span>${active||t.pomo?`<small>${active?icon('timer',13)+(state.timer.mode==='focus'?'本轮任务':'下轮任务'):''}${t.pomo?` ${icon('tomato',13)} ${t.pomo}`:''}</small>`:''}</button>
 <button class="ico" data-job="edit" title="编辑任务" aria-label="编辑 ${esc(t.title)}">${icon('edit',16)}</button><button class="ico" data-job="del" title="删除任务" aria-label="删除 ${esc(t.title)}">${icon('trash',16)}</button></div>`
 }).join(''):`<div class="empty">${illustration()}<strong>还没有任务</strong><span>输入任务，按回车添加</span></div>`
 $('#taskHint').innerHTML=icon('sprout',18)+(tasks.length&&done===tasks.length?'今日任务全完成了，给自己一点休息吧':'完成任务或专注一轮，植物就会长大')
}
function updateTasks(){save();renderTasks();showControls();summary()}
$('#taskForm').onsubmit=e=>{
 e.preventDefault()
 const input=$('#inputTask'),title=input.value.trim()
 if(!title){input.focus();toast('先写下任务名称吧');return}
 const task={id:uid(),title,done:false,created:dateKey(),pomo:0,rewarded:false}
 state.tasks.unshift(task);input.value=''
 if(!state.activeTaskId){state.activeTaskId=task.id;if(state.timer.started&&state.timer.mode==='focus'&&!state.timer.taskId)bindToRound()}
 updateTasks();$('#taskList').scrollTop=0;input.focus()
}
$('#taskList').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const task=state.tasks.find(x=>x.id===b.closest('.taskrow').dataset.task);if(!task)return
 const t=state.timer,job=b.dataset.job
 if(job==='check'){
  task.done=!task.done;task.finished=task.done?dateKey():''
  if(task.done&&state.activeTaskId===task.id)state.activeTaskId=state.tasks.find(x=>!x.done)?.id||''
  if(!task.done&&!state.activeTaskId)state.activeTaskId=task.id
  if(task.done&&!task.rewarded){task.rewarded=true;advance('任务完成')}
  else toast(task.done?'任务已完成':'已恢复任务')
  updateTasks();return
 }
 if(job==='edit'){
  popup('编辑任务',`<input class="editname" placeholder="任务名称" aria-label="任务名称" name="title" maxlength="80" required value="${esc(task.title)}">`,data=>{
   const name=data.get('title').trim();if(!name){$('.editname').focus();return false}
   task.title=name;if(t.taskId===task.id)t.task=name;updateTasks()
  },'保存')
  $('.editname').select();return
 }
 if(job==='del'){
  popup('删除任务？',`<p>将移除「${esc(task.title)}」，已获得的成长进度和专注记录会保留。</p>`,()=>{
   state.tasks=state.tasks.filter(x=>x.id!==task.id)
   if(state.activeTaskId===task.id)state.activeTaskId=state.tasks.find(x=>!x.done)?.id||''
   if(t.taskId===task.id){t.taskId='';t.task=''}
   updateTasks()
  },'删除',true);return
 }
 if(job==='bind'){
  if(task.done)return
  const turnOff=state.activeTaskId===task.id&&(!t.started||t.mode!=='focus'||t.taskId===task.id)
  state.activeTaskId=turnOff?'':task.id
  if(t.mode==='focus'&&t.started)bindToRound()
  updateTasks();toast(turnOff?'已取消关联':'计时已关联到这项任务')
 }
}
function summary(){
 const finished=state.sessions.filter(x=>x.day===dateKey()),minutes=finished.reduce((s,v)=>s+v.minutes,0),goal=state.settings.goal
 $('#summary').innerHTML=`<div class="sumtop"><h2>今日专注</h2><button data-page="stats">查看统计 ${icon('right',15)}</button></div>
 <div class="nums"><div>${icon('clock',19)}<b>${minutes}</b> 分钟</div><div>${icon('tomato',20)}<b>${finished.length}</b> 个番茄</div><span>目标 ${goal} 分钟</span></div>
 <div class="meter"><i style="width:${Math.min(100,minutes/goal*100)}%"></i></div>`
}
function renderGarden(){
 const total=Object.values(state.garden).reduce((a,g)=>a+g.harvests,0)
 $('#gardenPage').innerHTML=`<div class="gardenheading"><h1>我的花园</h1><span>${icon('sprout',18)} 已养成 ${total} 株</span></div>
 <p class="intro">每完成一轮专注或首次完成一项任务，植物就长一格。集满四格即可收获，切换植物会保留进度。</p>
 <div class="filters">${['全部','果蔬','花卉','绿植','树木','已收获'].map((text,i)=>`<button data-filter="${i}" aria-pressed="${filter===i}">${text}</button>`).join('')}</div>
 <div class="plants">${species.filter(s=>!filter||s.group===filter||filter===5&&plantInfo(s.id).harvests).map(s=>{
 const info=plantInfo(s.id),sel=s.id===state.plant
 return `<button class="sample ${sel?'selected':''}" data-grow="${s.id}" aria-pressed="${sel}" aria-label="${s.title}，已成长 ${info.steps} 格${sel?'，正在种植':''}">${sel?`<span class="ribbon">${icon('check',14)}在种</span>`:''}${info.harvests?`<span class="tally" title="最近收获 ${info.last}">× ${info.harvests}</span>`:''}<div class="art">${plantArt(s.id,1)}</div><strong>${s.title}</strong>${growthDots(info.steps)}</button>`
 }).join('')||`<div class="empty gardenEmpty">${plantArt(state.plant,visibleP())}<strong>还没有成熟的植物</strong><button class="primary" data-page="focus">继续养${plantBy(state.plant).title}</button></div>`}</div>
 <p class="legend">图中是植物长成后的样子，圆点表示当前进度。收获后再长一格，就会自动种下新的一株。</p>`
}
$('#gardenPage').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if('filter' in b.dataset){filter=Number(b.dataset.filter);renderGarden()}
 if(b.dataset.grow){
  const id=b.dataset.grow
  state.plant=id;save();go('focus')
  $('#plantCanvas').animate?.(animateOn()?[{transform:'translateY(10px) scale(.85)',opacity:.6},{transform:'translateY(-4px) scale(1.025)'},{transform:'none',opacity:1}]:[],{duration:460,easing:'ease-out'})
  toast(`正在养${plantBy(id).title} · ${plantInfo().steps}/4 格`)
 }
}
function go(page){
 activePage=page
 if(page!=='focus')setImmersive(false)
 $$('.page').forEach(s=>s.hidden=s.id!==page+'Page')
 $$('#nav button').forEach(b=>{if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
 if(page==='garden')filter=0
 refreshAll()
 window.scrollTo(0,0)
}
function refreshAll(){
 showControls();paintClock()
 if(activePage==='focus'){renderTasks();summary();drawPlant(true)}
 if(activePage==='habits')renderHabits()
 if(activePage==='stats')renderStats()
 if(activePage==='garden')renderGarden()
}
function setImmersive(on){
 document.body.classList.toggle('immersive',on)
 const btn=$('#expand')
 btn.innerHTML=icon(on?'shrink':'expand',19);btn.title=on?'退出沉浸模式 (Esc)':'沉浸模式';btn.setAttribute('aria-label',btn.title)
}
$('#nav').innerHTML=[['focus','timer','专注'],['habits','calendar','打卡'],['stats','chart','统计'],['garden','sprout','花园']].map(([id,glyph,title])=>`<button data-page="${id}">${icon(glyph,19)}${title}</button>`).join('')

$('#restart').innerHTML=icon('reset',22);$('#skip').innerHTML=icon('skip',20);$('#prefs').innerHTML=icon('settings',22);$('#addTask').innerHTML=icon('plus',22)
$('#plantHit').onclick=()=>go('garden')
$('#play').onclick=toggle
$('#restart').onclick=()=>changeMode(state.timer.mode,true)
$('#skip').onclick=()=>changeMode(state.timer.mode==='focus'?'break':'focus',true)
$('#prefs').onclick=settings
$('#audioSwitch').onclick=()=>{state.settings.sound=!state.settings.sound;save();showControls();if(state.settings.sound)playTone();toast(state.settings.sound?'结束提示音已开启':'结束提示音已关闭')}
$('#expand').onclick=()=>setImmersive(!document.body.classList.contains('immersive'))
document.addEventListener('click',e=>{
 const page=e.target.closest('[data-page]')?.dataset.page
 if(page)go(page)
 const mode=e.target.closest('button[data-mode]')?.dataset.mode
 if(mode)changeMode(mode)
})
document.addEventListener('keydown',e=>{
 if(activePage!=='focus'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||$('dialog[open]')||e.target.matches('input,textarea,select,[contenteditable]'))return
 if(e.key==='Escape')setImmersive(false)
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
window.addEventListener('pageshow',tick)
window.addEventListener('storage',e=>{
 if(e.key!==KEY||!e.newValue)return
 try{state=JSON.parse(e.newValue);if(!$('dialog[open]'))refreshAll()}catch{}
})
setImmersive(false);go('focus');tick();setInterval(tick,250)
if(!allowStore)toast('浏览器存储不可用，关闭页面后数据会丢失')


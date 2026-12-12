
const KEY='tomato.garden.zh.v1',modeNames={focus:'专注',break:'短休息',long:'长休息'}
const baseSettings={focus:25,break:5,long:15,interval:4,goal:100,sound:true,auto:false,motion:true}
let state={settings:{...baseSettings},sessions:[],tasks:[],habits:[],garden:{},activeTaskId:'',plant:'tomato',timer:null,pomoCycle:0}
let activePage='focus',filter=0,lastDay=dateKey(),allowStore=true
try{
 const data=JSON.parse(localStorage.getItem(KEY))
 if(data?.settings && Array.isArray(data.tasks)&&Array.isArray(data.sessions)&&Array.isArray(data.habits))state=data
}catch{allowStore=false}
function save(){
 try{if(!allowStore)throw Error();localStorage.setItem(KEY,JSON.stringify(state))}
 catch{allowStore=false;toast('浏览器未能保存数据，请检查本地存储权限')}
}
function setSegment(mode){
 const ms=state.settings[mode]*60000
 state.timer={mode,total:ms,left:ms,endAt:0,id:uid(),started:false,taskId:'',task:''}
}
if(!state.timer)setSegment('focus')
function remaining(t=state.timer){return t.endAt?Math.min(t.total,computeRemainingSeconds(t.endAt,Date.now())*1000):t.left}
function toggle(){
 const t=state.timer
 if(t.endAt){t.left=remaining();if(t.left<=0){tick();return}t.endAt=0}
 else{armSound();if(!t.started&&t.mode==='focus')bindToRound();t.started=true;t.endAt=Date.now()+t.left}
 save();paintClock();showControls();renderTasks()
}
function bindToRound(){
 const t=state.timer,q=state.tasks.find(x=>x.id===state.activeTaskId)
 t.taskId=q?.id||'';t.task=q?.title||''
}
function changeMode(mode,force=false){
 const t=state.timer
 if(!force&&t.mode===mode)return
 function apply(){setSegment(mode);save();paintClock();showControls();renderTasks();drawPlant(true)}
 if(t.started)popup('结束当前计时？',`<p>剩余时间将清零。本轮不会计入统计，也不会增加植物进度。</p>`,apply,force&&mode===t.mode?'重置':'切换')
 else apply()
}
const plantInfo=(id=state.plant)=>state.garden[id]||{steps:0,harvests:0}
let animated=false,animId=0,lastDraw='',displayP=0,lastPlant=''
function animateOn(){return state.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
function visibleP(){
 const t=state.timer,info=plantInfo()
 if(info.steps===4)return 1
 return (info.steps+(t.started&&t.mode==='focus'?Math.max(0,1-remaining()/t.total)*.78:0))/4
}
function growthDots(n){return `<span class="gdots" aria-label="成长进度 ${n} / 4">${[1,2,3,4].map(i=>`<i class="${n>=i?'full':''}"></i>`).join('')}</span>`}
function growthLabel(){
 const {steps}=plantInfo(),name=plantBy(state.plant).title
 $('.plantpick').innerHTML=`${name} ${steps===4?'<span class="bloomed">已长成</span>':growthDots(steps)}${icon('down',14)}`
 $('.plantpick').setAttribute('aria-label',`${name}，成长进度 ${steps} / 4，打开花园`)
}
function drawPlant(force=false){
 if(activePage!=='focus'||animated&&!force)return
 if(force){cancelAnimationFrame(animId);animated=false}
 const progress=visibleP(),key=[state.plant,Math.round(progress*32),state.timer.mode].join('.')
 if(key===lastDraw&&!force)return
 lastDraw=key;displayP=progress;lastPlant=state.plant
 $('#plantCanvas').innerHTML=plantArt(state.plant,progress,state.timer.mode!=='focus',true)
 growthLabel()
}
function animateGrowth(fresh=false){
 cancelAnimationFrame(animId);animated=false;lastDraw=''
 if(activePage==='garden')renderGarden()
 if(activePage!=='focus'||!animateOn()){drawPlant(true);return}
 animated=true;const target=visibleP(),origin=fresh||lastPlant!==state.plant?0:Math.min(displayP,target)
 const now=performance.now(),b=$('#burst')
 b.innerHTML=Array.from({length:10},(_,i)=>`<i style="--dir:${i*36}deg;--del:${(i%4)*.09}s;--c:${['#f7a32f','#fffdf1','#ee7756'][i%3]}"></i>`).join('')
 growthLabel()
 function step(at){
  let x=Math.min(1,Math.max(0,(at-now)/1100))
  const prior=Math.round(displayP*32)
  displayP=origin+(target-origin)*(x*x*(3-2*x))
  if(prior!==Math.round(displayP*32))$('#plantCanvas').innerHTML=plantArt(state.plant,displayP,state.timer.mode!=='focus',true)
  if(x<1)animId=requestAnimationFrame(step);else{animated=false;drawPlant(true)}
 }
 animId=requestAnimationFrame(step)
}
function advance(message){
 const plant=plantInfo(),fresh=plant.steps===4
 plant.steps=fresh?1:plant.steps+1
 const mature=plant.steps===4
 if(mature){plant.harvests++;plant.last=dateKey()}
 state.garden[state.plant]=plant
 save();animateGrowth(fresh)
 toast(`${message} · ${plantBy(state.plant).title}${mature?'长成了，已收进花园！':`长大了 ${plant.steps}/4`}`)
}
function complete(){
 const t=state.timer,at=t.endAt
 if(!at)return
 const focus=t.mode==='focus',task=state.tasks.find(a=>a.id===t.taskId)
 if(focus&&!state.sessions.some(a=>a.id===t.id)){
  state.sessions.push({id:t.id,at,day:dateKey(new Date(at)),minutes:t.total/60000,taskId:t.taskId,task:task?.title||t.task})
  state.pomoCycle++
  if(task)task.pomo=(task.pomo||0)+1
 }
 setSegment(focus?nextModeAfterFocus(state.pomoCycle,state.settings.interval):'focus')
 if(state.settings.auto&&Date.now()-at<60000){
  if(!focus)bindToRound()
  state.timer.endAt=Date.now()+state.timer.total;state.timer.started=true
 }
 if(focus)advance(`完成 ${t.total/60000} 分钟专注`)
 else{save();toast('休息结束，开始下一轮吧');drawPlant(true)}
 playTone(focus)
 renderTasks();summary();showControls()
 if(activePage==='stats')renderStats()
}
function tick(){
 if(dateKey()!==lastDay){lastDay=dateKey();renderTasks();summary();if(activePage==='habits'&&!$('dialog[open]'))renderHabits();if(activePage==='stats')renderStats()}
 if(state.timer.endAt&&remaining()<=0){
  try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved?.timer?.id&&saved.timer.id!==state.timer.id){state=saved;refreshAll();return}}catch{}
  complete()
 }
 paintClock();drawPlant()
}
function paintClock(){
 const t=state.timer,left=Math.ceil(remaining()/1000),minutes=Math.floor(left/60),value=[minutes,left%60].map(v=>String(v).padStart(2,'0')).join(':')
 if($('#time').textContent!==value)$('#time').textContent=value
 $('#time').classList.toggle('wide',minutes>=100)
 const title=t.started?`${value} · ${t.endAt?modeNames[t.mode]+'中':'已暂停'} | 番茄小园`:'番茄小园'
 if(document.title!==title)document.title=title
 const part=1-remaining()/t.total
 $('#scene').style.setProperty('--progress',`${100*part}%`)
}
function showControls(){
 const t=state.timer
 $('#scene').dataset.mode=t.mode
 document.body.classList.toggle('calm',!state.settings.motion)
 $('#scene').classList.toggle('isRunning',!!t.endAt)
 const r=cycleInfo(state.pomoCycle,state.settings.interval)
 let active=state.tasks.find(x=>x.id===state.activeTaskId)
 const note=t.mode!=='focus'?'起身走走，放松一下':t.started?t.task:active?.title
 $('#roundtext').innerHTML=`<span>${t.mode==='focus'?`第 ${r.done+1} / ${r.interval} 轮`:modeNames[t.mode]}</span>${note?`<span class="note">${esc(note)}</span>`:''}`
 $('#roundtext').title=note||''
 $('#play').innerHTML=icon(t.endAt?'pause':'play',19)+(t.endAt?'暂停':t.started?'继续':t.mode==='focus'?'开始专注':'开始休息')
 $('#play').title='空格键开始或暂停'
 $$('.tabset button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===t.mode))
 const a=$('#audioSwitch');a.title=state.settings.sound?'关闭结束提示音':'开启结束提示音';a.setAttribute('aria-label',a.title);a.setAttribute('aria-pressed',state.settings.sound);a.innerHTML=icon(state.settings.sound?'sound':'mute',21)
}
function settings(){
 const fields=[['focus','专注时长','分钟',180],['break','短休息','分钟',60],['long','长休息','分钟',90],['interval','长休息间隔','轮',12],['goal','每日专注目标','分钟',1440]]
 const switches=[['sound','结束提示音'],['auto','自动开始下一阶段'],['motion','植物动画']]
 popup('偏好设置',`<div class="fields">${fields.map(([k,title,u,max])=>`<label>${title}<span><input name="${k}" type="number" inputmode="numeric" min="1" max="${max}" value="${state.settings[k]}" required> ${u}</span></label>`).join('')}</div>${switches.map(([k,title])=>`<label class="switch">${title}<input type="checkbox" name="${k}" ${state.settings[k]?'checked':''}></label>`).join('')}<small>计时中的时长修改会在下一段生效。数据仅保存在本机当前浏览器中。</small>`,d=>{
 for(const [k] of fields)state.settings[k]=Number(d.get(k))
 for(const [k] of switches)state.settings[k]=d.has(k)
 if(!state.timer.started)setSegment(state.timer.mode)
 armSound();save();refreshAll();toast('设置已保存')
 },'保存设置')
}


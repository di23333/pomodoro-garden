
const species = [['tomato','小番茄'],['berry','草莓'],['lemon','柠檬'],['blue','蓝莓'],['sun','向日葵'],['daisy','小雏菊'],['tulip','郁金香'],['lavender','薰衣草'],['monstera','龟背竹'],['cactus','仙人掌'],['aloe','芦荟'],['clover','四叶草'],['cherry','樱花树'],['maple','红枫'],['pine','小松树'],['apple','苹果树']].map(([id,title],i)=>({id,title,group:1+Math.floor(i/4)}))
const plantBy=id=>species.find(s=>s.id===id)||species[0]
function bloom(id,p){
 const ix=species.findIndex(s=>s.id===id)
 if(ix>=8)return window.woody(id,p)
 const clamp=n=>Math.max(0,Math.min(1,n))
 const range=(lo,hi)=>clamp((p-lo)/(hi-lo))
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const petal=(n,len,w,c)=>repeat(n,i=>`<ellipse rx="${w}" ry="${len}" cy="${-len*.98}" fill="${c}" transform="rotate(${360*i/n})"/>`)
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const stroke=(d,w,c)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
 function flower(t){
  if(t==='tulip')return `<path fill="#ed6577" d="M-17-13Q-4-10 2-1Q9-12 17-15Q24 15 0 16Q-21 14-17-13"/><path fill="#ff96a1" d="M-13 0Q-7-15 0-19Q7-14 14 0Q0 18-13 0"/><path d="M-18-12Q3 -8 6 15Q-20 15-18-12" fill="#ff7e8e"/><path d="M-8 14Q-5-3 18-15Q21 22-8 14" fill="#dd476a"/><path d="M-8 14Q-4-3 18-15Q5 0 3 15" fill="#f86580"/>`
  if(t==='sun')return `<g transform="rotate(12)">${petal(15,15.5,6.6,'#f09c15')}</g>${petal(15,14,5.4,'#ffcc2c')}${petal(15,10,4,'#ffb320')}${circle(0,0,15,'#905130')}${circle(-1,-2,12,'#693d29')}${repeat(9,i=>circle(8*Math.cos(i*.698),8*Math.sin(i*.698)-1,1.35,'#b5763a'))}${circle(-2,-4,1.7,'#b5763a')}${circle(2,1,1.4,'#b5763a')}`
  if(t==='daisy')return `<g transform="translate(0,2)">${petal(12,11.4,4.6,'#e9dbc2')}</g>${petal(12,11.4,4.6,'#fffef5')}${circle(0,0,9,'#faaa25')}${circle(-1,-2,7,'#ffcc42')}${circle(-3,-4,2,'#fff0a4')}`
  if(t==='lavender')return stroke('M0 4V-24',2,'#629660')+repeat(5,i=>[-1,1].map(j=>`<ellipse rx="${4.7-i*.34}" ry="6.1" fill="${['#7956ac','#8962bf','#9773cc','#aa89dc','#bf9ce9'][i]}" transform="translate(${j*(4-i*.43)} ${2-i*6+(j+1)*.6}) rotate(${-36*j})"/>`).join(''))+circle(0,-28,3.3,'#cfa7eb')
  if(t==='blue')return [[8,-5],[-7,-5],[0,7]].map(([x,y],k)=>`<g transform="translate(${x} ${y})">${circle(0,0,10,'#465089')}${circle(-1,-2,8.7,k===2?'#758ed0':'#6076bf')}<path fill="#3d4c91" d="M0-5l2 3 4-1-2 3 2 3-4-1-2 3-1-4-3-2 4-1"/>${circle(-5,-5,2.1,'#b7d4fa')}</g>`).join('')
  if(t==='lemon')return `<path d="M-2-19Q0-24 3-18C21-13 19 12 3 19Q0 25-3 19C-21 12-20-13-2-19" fill="#f6b421"/><ellipse cx="-2" cy="-2" rx="13" ry="17" fill="#ffdc3c"/>${stroke('M-10 -3Q-10-10-5-12',3,'#fff9a6')}${circle(9,7,1.3,'#ed9e17')}${circle(6,11,1,'#ed9e17')}`
  const crown=`<path fill="#346e39" d="M0 -14Q-7-20-14-16L-6-13L-14-9L-4-10L0-5L4-11L13-8L9-14L14-15Q7-20 2-16L-1-21Z"/>`
  if(t==='berry')return `<path d="M0-14C-30-19-12 18 0 20C13 18 28-21 0-14" fill="#d93245"/><path d="M-1-14C-25-16-10 14 0 16C11 13 21-17-1-14" fill="#ff5855"/>${[-6,1,8].map((y,i)=>repeat(4-i,j=>`<ellipse cx="${(j-(3-i)/2)*6}" cy="${y}" rx="1.15" ry="1.83" fill="#ffe999"/>`)).join('')}${crown}`
  return `<path d="M0-15C-29-23-25 19-3 18C25 23 28-22 0-15" fill="#d83d28"/><ellipse cy="-1.7" cx="-1.5" rx="18.6" ry="16.8" fill="#fa5137"/>${stroke('M-13-3q1-5 4-5',3.4,'#ffd6aa')}${circle(-13,2,1.2,'#ffd6aa')}${crown}`
 }
 function leaf(x,y,angle,sz,flip,dark=0){
  if(sz<=.01)return ''
  const long=id==='lavender'||id==='tulip',broad=id==='berry'||id==='sun'
  const color=['#61ae55','#429154','#83bf48','#79b747','#71aa39','#66ad56','#56a769','#659a7f'][ix]
  const outline=long?'M0 0Q2 -35 46 -46Q33 -8 0 0':broad?'M0 0C0-18 17-32 44-24Q46-16 38-10L40 -7L32-4Q19 7 0 0':'M0 0C5-26 30-26 48-21Q31 8 0 0'
  return `<g transform="translate(${x} ${y}) scale(${sz*flip} ${sz}) rotate(${angle})"><path d="${outline}" fill="${dark?'#40854c':color}"/><path d="${long?'M0 0Q0 -32 46 -46Q12 -21 0 0':broad?'M0 0Q4-31 44-24Q30-24 0 0':'M0 0Q9 -28 48 -21Q20 -17 0 0'}" fill="${dark?'#75b449':'#9bd35d'}" opacity=".92"/>${stroke(long?'M0 0L35-36':'M0 0Q15-14 37-19M14-10L18-19M22-14L31-10',1.48,'#daf18d')}</g>`
 }

 // Each variety has a distinct growth habit, even before the fruit appears.
 if(id==='berry'){
  let out='',fruit=''
  const fan=(x,y,angle,s)=>{
   const blade=`<path d="M0 0Q-14-1-16-15L-13-16L-17-23L-13-23L-14-29L-9-30L-8-36L-4-35L0-40L6-36L9-37L10-30L15-29L14-21L18-22L15-13L13-14Q14-4 0 0" fill="#26744d"/><path d="M0 0Q4-36 0-40L6-36L9-37L10-30L15-29L14-21L18-22L15-13L13-14Q14-4 0 0" fill="#6eb347"/>${stroke('M0 0V-34M0-10L-10-18M0-10L11-20M0-22L7-28M0-20L-9-28',1.4,'#a4d863')}`
   return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"><g transform="rotate(68) scale(.86)">${blade}</g><g transform="rotate(-68) scale(.86)">${blade}</g>${blade}</g>`
  }
  for(let i=0;i<5;i++){
   const gain=[.48+.52*p,.38+.62*p,.36+.64*p,range(.11,.78),range(.18,.9)][i],a=[0,-40,48,-83,80][i],x=120+gain*[-3,-43,43,-58,65][i],y=175-gain*[91,50,58,25,23][i]
   if(gain>0)out+=stroke(`M120 177Q${120+(x-120)*.35} ${y-10} ${x} ${y}`,4,'#478342')+fan(x,y,a,gain)
  }
  for(let i=0;i<5;i++){
   const k=range(.12+.094*i,.69+.076*i),x=120+[-22,36,-67,73,5][i]*k,y=175-[52,40,24,19,17][i]*k
   if(k>0)fruit+=stroke(`M120 175Q${x-4} ${y-66*k} ${x} ${y-13*k}`,3.2*k,'#68a443')+`<g transform="translate(${x} ${y}) scale(${1.27*k}) rotate(${i%2?12:-10})">${flower('berry')}</g>`
  }
  for(const i of [-1,1])out+=`<g transform="translate(${120+i*(22+36*p)} ${151-p*(i<0?51:35)}) scale(${.25+.34*p})">${petal(5,10,6.8,'#fffee8')}${circle(0,0,5.7,'#ffb322')}</g>`
  return out+fruit
 }
 if(id==='blue'||id==='lemon'){
  const lemon=id==='lemon',ht=(lemon?67:47)+p*(lemon?62:74)
  const top=176-ht
  let out=stroke(`M120 177Q126 ${top+42} 116 ${top}`,lemon?6+4*p:5,lemon?'#795035':'#66513d')
  let front=''
  for(let k=0;k<6;k++){
   const i=k%2?-1:1,l=Math.floor(k/2),g=l===0?.55+p*.45:l===1?.23+p*.77:range(.14,.7)
   if(g<=.01)continue
   const y=174-ht*(lemon?.29+.23*l:.09+.21*l),tx=120+i*g*(lemon?[60,52,23][l]:[70,49,33][l]),ty=Math.max(52+(k%2?0:10),y-g*((lemon?38:60)+(k%2?12:-4)))
   out+=stroke(`M120 ${y}Q${tx} ${ty+25*g} ${tx} ${ty}`,g*(lemon?5:4),lemon?'#845833':'#695738')
   out+=leaf(tx,ty,lemon?-27:-41,.79*g,i,l%2)+leaf(tx,ty,10,.65*g,-i,1)
   out+=leaf(tx,ty+18*g,lemon?18:14,.68*g,i,1)
   if(!lemon)out+=leaf(tx-i*19*g,ty+25*g,1,g*.7,-i,0)
   const size=range(.16+.071*k,.68+k*.059)
   if(size&&k<5){
    front+=`<g transform="translate(${tx-i*4} ${ty+19*size}) scale(${size*(lemon?1.08:1.02)}) rotate(${i*12})">${flower(id)}</g>`
   }
  }
  out+=leaf(116,top,-18,.66,-1,1)+leaf(116,top,-4,.75,1)
  return out+front
 }


 const H=(id==='lavender'?58:61)+p*[64,56,65,64,66,64,69,66][ix]
 const base=120,top=176-H,tx=120+(ix%2?4:-3)
 let out=stroke(`M120 177Q${110+ix*2} ${176-H/2} ${tx} ${top}`,6.2,'#41874a')+stroke(`M119 175Q${109+ix*2} ${176-H/2} ${tx-1} ${top}`,2,'#a4ca61')
 const lavender=id==='lavender'
 const layers=lavender?8:6
 let front=''
 for(let k=0;k<layers;k++){
  const i=k%2?-1:1,lv=Math.floor(k/2),a=range([0,.08,.32,.51][lv],[.5,.64,.86,1][lv])
  const scale=lv===0?.82+a*.38:a*1.05
  const y=174-H*(.18+lv*(lavender?.13:.18)+(k%2)*.09)
  const x=118+ix*.32
  out+=leaf(x,y,12-lv*8+(k%2?3:-4)+(id==='tulip'?-16:0),scale*(lavender?.79:id==='sun'?1.2:id==='daisy'?.72:1),i,lv===1)
  if(a<.01||lv>=2&&!lavender||id==='sun')continue
  const ex=x+i*(lv===0?59:40)*a*(lavender?1.12:1),ey=y-(lv===0?32:30)*a-(lavender?(28+lv*2)*a:id==='daisy'?a*(k%2?26:8):id==='tulip'?a*(k%2?9:18):0)
  out+=stroke(`M${x} ${y}Q${ex} ${y-12*a} ${ex} ${ey}`,4*a,'#579249')
  if(!lavender)out+=leaf(ex,ey+6,-31,.52*a,i,1)
  const b=range(.32+lv*.19+(k%2)*.075,.76+lv*.09+(k%2)*.13)
  if(b>0&&id!=='sun'&&(id!=='tulip'||!lv))front+=`<g transform="translate(${ex} ${ey+(ix<4?8:-1)}) rotate(${i*(lavender?(22-lv*6):12)}) scale(${b*(lavender?.87:ix>=4?.64:lv===0?.93:.69)})">${flower(id)}</g>`
 }
 out+=leaf(tx,top+9,-18,.68-.2*p,-1)+leaf(tx,top+6,-5,.76-.13*p,1,1)
 const b=range(.26,.90)
 if(b>0)front+=`<g transform="translate(${tx} ${top+1}) rotate(${ix%2?4:-5}) scale(${b*(id==='sun'?1.26:ix>=4?1:1.04)})">${flower(id)}</g>`
 if(ix<4)out+=[-1,1].map((i,k)=>`<g transform="translate(${tx+i*25} ${top+(k?10:-2)}) scale(${.28+.14*Math.sin(p*3)})">${petal(5,8,5.6,id==='tomato'?'#ffcc3b':'#fffef4')}${circle(0,0,5,'#ed9833')}</g>`).join('')
 return out+front
}
function plantArt(id,p,mood=false){
 const i=species.findIndex(s=>s.id===id),tint=['#e88358','#ef946f','#d99557','#8299d0','#e7894b','#699a85','#d97b82','#b596c8','#c68962','#e48054','#7faba1','#d7854f','#e09789','#9f7668','#789298','#df8563'][i]
 return `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <ellipse cx="121" cy="228" rx="65" ry="8.4" fill="#4e793c" opacity=".18"/><ellipse cx="118" cy="228" rx="39" ry="5" fill="#44613d" opacity=".21"/>
 <rect x="72" y="165" width="96" height="17" rx="8" fill="${tint}"/><ellipse cx="120" cy="173" rx="43" ry="6.2" fill="#775139"/>
 <g class="shoot">${bloom(id,Math.min(1,Math.max(0,p)))}</g>
 <path d="M77 182h86l-8 39q-1.5 8-10 8H95q-9 0-10-8Z" fill="${tint}"/>
 <path d="M77 182h86l-8 39q-1.5 8-10 8H95q-8 0-9-6h47q11 0 13-10l4-20H79Z" fill="#753321" opacity=".19"/>
 <path d="M87 197l3 14" stroke="#fff7c9" stroke-width="4.6" stroke-linecap="round" opacity=".56"/>
 <path d="M72 172Q120 182 168 172v10q0 5-6 5Q120 194 78 187q-6 0-6-6Z" fill="${tint}"/><path d="M79 177l17 2" stroke="#fff4d4" stroke-linecap="round" stroke-width="3.5" opacity=".72"/>
 ${mood?'<path d="M103 205q4 5 8 0m18 0q4 5 8 0" fill="none" stroke="#4d352b" stroke-width="2.8" stroke-linecap="round"/>':'<g fill="#47342b"><ellipse cx="107" cy="205" rx="2.5" ry="3.8"/><ellipse cx="133" cy="205" rx="2.5" ry="3.8"/></g>'}
 <g fill="#ffb4a0"><ellipse cx="101" cy="210" rx="5" ry="2.8"/><ellipse cx="139" cy="210" rx="5" ry="2.8"/></g>
 <path d="M116 209Q120 214 124 209" fill="none" stroke="#52352a" stroke-linecap="round" stroke-width="2.4"/></svg>`
}


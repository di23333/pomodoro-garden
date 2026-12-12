
const {chromium}=require('playwright'),fs=require('fs'),path=require('path')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/^\ufeff/,'')
;(async()=>{
const b=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL || undefined})
try{
 const page=await b.newPage()
 await page.addScriptTag({content:read('art/trees.js')+'\n;'+read('art/flowers.js')+'\n;window.plants=species'})
 const result=await page.evaluate(async()=>{
 const side=80,cols=33,sheet=document.createElement('canvas'),tile=document.createElement('canvas')
 sheet.width=side*cols;sheet.height=side*16
 tile.width=tile.height=side
 const ctx=tile.getContext('2d',{willReadFrequently:true}),dest=sheet.getContext('2d')
 function texture(){
 const vals=ctx.getImageData(0,0,side,side),src=vals.data,out=ctx.createImageData(side,side),data=out.data
 const present=(x,y)=>src[(y*side+x)*4+3]>104
 for(let y=1;y<side-1;y++)for(let x=1;x<side-1;x++){
  let idx=(y*side+x)*4,r=src[idx],g=src[idx+1],b=src[idx+2]
  const left=present(x-1,y),right=present(x+1,y),up=present(x,y-1),down=present(x,y+1)
  if(!present(x,y)){
   if(!left&&!right&&!up&&!down)continue
   data.set(up&&!down?[41,33,27,250]:[35,40,26,244],idx)
   continue
  }
  let salt=((x*113+y*79+x*y*29)%41)/41
  const green=g>r*1.06&&g>b*1.12
  let light=(x-40)/128
  if(y>=58){
    let f=[-.25,-.12,-.06,.06,.21,.05][Math.min(5,Math.max(0,Math.floor((x-23)/5.86)))]
    if(y===58||y===59)f+=.22
    if(y===63||y===75)f-=.26
    light=f-.08
  }
  if(!up)light+=.21
  else if(!down)light-=.2
  if(!left)light-=.12
  if(!right)light+=.18
  light+=(salt-.5)*.16
  if(green){r=r*.91+6;g*=.96;b=b*.84+5}
  let pigment=(x,k)=>Math.max(14,Math.min(255,Math.round((x*(1+light)+light*k)/14)*14))
  let channels=[pigment(r,76),pigment(g,27),pigment(b,9),255]
  if(!up&&(x>=39||salt>.66))channels=[Math.min(255,channels[0]+44),Math.min(255,channels[1]+24),Math.min(255,channels[2]+16),255]
  data.set(channels,idx)
 }
 ctx.putImageData(out,0,0)
 // Hand-pixelled ceramic lip, engraved diamond, and two rings.
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 box(25,60,30,1,'#e3a260');box(43,60,10,1,'#fff3ad');box(25,61,30,1,'#6e442f');box(28,73,24,1,'#694430');box(29,72,22,1,'#f8bc66')
 const decal=['...o...','..oyo..','.oywyo.','oyw.wyo','.oywyo.','..oyo..','...o...']
 decal.forEach((line,j)=>[...line].forEach((v,i)=>{if(v!=='.')box(37+i,64+j,1,1,({o:'#79452e',y:'#f4bb58',w:'#fff4bc'})[v])}))
 box(40,67,1,1,'#639b58')
 }
 for(let row=0;row<16;row++){
  for(let col=0;col<cols;col++){
   let svg=plantArt(plants[row].id,col/(cols-1)).replace('<svg ','<svg width="80" height="80" ').replace(/<g fill="#47342b"[\s\S]*<\/svg>/,'</svg>')
   let im=new Image()
   im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
   await im.decode()
   ctx.clearRect(0,0,side,side);ctx.drawImage(im,0,0,side,side);texture();dest.drawImage(tile,side*col,side*row)
  }
 }
 return sheet.toDataURL()
 })
 fs.writeFileSync(path.join(__dirname,'../src/assets/plants.png'),Buffer.from(result.split(',')[1],'base64'))
}finally{await b.close()}
})()


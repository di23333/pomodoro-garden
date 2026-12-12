
const species = [['tomato','小番茄'],['berry','草莓'],['lemon','柠檬'],['blue','蓝莓'],['sun','向日葵'],['daisy','小雏菊'],['tulip','郁金香'],['lavender','薰衣草'],['monstera','龟背竹'],['cactus','仙人掌'],['aloe','芦荟'],['clover','四叶草'],['cherry','樱花树'],['maple','红枫'],['pine','小松树'],['apple','苹果树']].map(([id,title],i)=>({id,title,group:1+Math.floor(i/4)}))
const plantBy=id=>species.find(s=>s.id===id)||species[0]

function plantArt(id,p,mood=false,animated=false){
 const row=Math.max(0,species.findIndex(s=>s.id===id)),col=Math.max(0,Math.min(32,Math.round(p*32)))
 const sprite= `<span class="spr${mood?' rest':''}" style="background-position:${col*100/32}% ${row*100/15}%" aria-hidden="true"></span>`
 return animated?sprite+sprite.replace('class="spr','class="spr canopy'):sprite
}

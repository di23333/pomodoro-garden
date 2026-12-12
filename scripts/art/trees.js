/* Tiny orchard and houseplants. All measurements are local to the soil line.
   Branches, individual leaves, buds and fruit have separate growth windows. */
(() => {
  'use strict';
  const round = x => Math.round(100 * x) / 100;
  const phase = (p, a, b) => {
    const t = Math.max(0, Math.min(1, (p-a) / (b-a)));
    return t*t*(3-2*t);
  };
  const path = (d,c) => '<path d="'+d+'" fill="'+c+'"/>';
  const stroke = (d,c,w=1.5) => '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+round(w)+'"/>';
  const dot = (x,y,r,c) => '<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+c+'"/>';
  const group = (x,y,s,a,art,sy=s) => Math.abs(s)<.005 || Math.abs(sy)<.005 ? '' :
    '<g transform="translate('+round(x)+' '+round(y)+') rotate('+round(a)+') scale('+round(s)+' '+round(sy)+')">'+art+'</g>';
  const ray = (n, fn) => Array.from({length:n},(_,i)=>group(0,0,1,360*i/n,fn(i))).join('');
  const sprig = (x,y,s,a,col,light) => group(x,y,s,a,
    path('M0 0Q-2-16 20-12Q17 6 0 0',col)+path('M0 0Q5-7 20-12Q17 6 0 0',light));
  const blossom = (x,y,s,r,light,dark) => group(x,y,s,r,
    ray(5,i=>path('M0 2C-7-4-6-12-2-11L0-9Q5-14 5-7Q6-3 0 2',i<2?light:dark))+
    dot(0,0,3.9,'#ffae64')+dot(-.6,-.6,2.2,'#ffe997'));
  const fruit = s => group(0,0,s,0,
    stroke('M0-5Q-2-12 2-15','#815338',2.4)+sprig(0,-10,.52,2,'#285e42','#5caa50')+
    path('M0-9C-14-15-14 8-5 11Q-3 12 0 11C10 15 15-4 8-9Q5-11 0-9','#c83d32')+
    path('M0-9C-13-15-14 5-4 7C5 10 11-3 6-10Q4-11 0-9','#fc5840')+
    stroke('M-7-2Q-7-5-4-6','#ffbf94',2.8));
  const mapleLeaf = (s,a,k) => group(0,0,s,a,
    path('M0 13L-3 8L-15 9L-11 5L-22-4L-16-4L-18-14L-9-10L-10-16L-5-13L0-27L5-13L10-16L9-10L18-14L16-4L22-4L11 5L15 9L3 8Z',
      ['#ca4535','#ec5536','#f17330','#ff9835'][k%4])+
    path('M0 9L-15 9L-11 5L-22-4L-16-4L-18-14L-9-10L-10-16L-5-13L0-27Z',
      ['#ee6237','#ff8043','#ff9843','#ffbb50'][k%4])+
    stroke('M0 13V-15M0 6L-12-6M0 6L12-6','#ac432b',1.2));

  function orchard(id,p) {
    const sak=id==='cherry', red=id==='maple';
    const [deep,base,lite,sun] = sak ? ['#cb5d7a','#f2879b','#ffa6b4','#ffd1d5'] :
      red ? ['#a23c29','#c94b29','#ef6430','#ff8e36'] : ['#296447','#43894f','#72ad52','#a4d461'];
    const t=.415+.585*p, w=.49+.51*p;
    let wood='', trees='', detail='';
    const branch = (d,n) => stroke(d,'#6d4632',n)+stroke(d,'#9f6240',n*.68);
    wood+=path('M-9 0C-2-23-11-39-8-61S5-95 1-121Q10-105 4-88C-6-50 7-36 6-16L10 0','#714730');
    wood+=path('M-7 0Q-2-12-6-33Q-14-69 3-90C-9-56 7-28 3 0','#ab7247');
    wood+=stroke('M-3-5C0-24-10-37-4-61','#d7975e',2.5);
    // Endpoints and branch skeletons stay connected as their crowns unfurl.
    const boughs=[
      [-49,-91,1.02,0,'M-3-49Q-30-60-49-91M-29-72L-27-87'],
      [47,-92,1,0,'M-3-63Q21-62 47-92M20-70L23-92'],
      [-7,-129,1.06,0,'M-1-86Q3-103-7-129'],
      [-25,-110,.95,.04,'M0-88Q-17-92-25-110'],
      [25,-117,1.04,.09,'M2-97Q14-103 25-117'],
      [-64,-66,.84,.19,'M-3-46Q-31-63-64-66'],
      [63,-71,.9,.23,'M0-38Q24-37 63-71M37-51L43-65'],
      [2,-85,1.13,.28,'M-3-62L2-85'],
      [-28,-71,.82,.42,'M-4-48L-28-71'],
      [29,-63,.8,.5,'M2-31Q16-42 29-63']
    ];
    boughs.forEach(([x,y,k,delay,d],i)=>{
      const q=delay ? phase(p,delay,delay+.32) : 1;
      if (!q) return;
      wood+=branch(d,(i<3?7:5)*q);
      const R=k*(.48+.52*p)*q;
      let crown = path('M-28-3Q-30-17-15-17C-9-30 9-30 16-18Q35-17 31-2Q40 14 21 16Q11 29-2 21Q-19 29-27 14Q-41 8-28-3',deep)+
        path('M-28-3Q-30-17-15-17C-9-30 9-30 16-18Q35-17 31-2Q33 6 24 8Q22 15 10 11Q-1 18-10 11Q-22 18-29 9Q-36 6-28-3',base)+
        path('M-28-3Q-30-17-15-17C-9-30 9-30 16-18Q29-16 26-9Q20-6 16-9Q12 2 4-3Q-3 6-12 0Q-17 7-28-3',lite)+
        path('M-21-9Q-21-17-12-16Q-8-25 3-22Q13-19 7-15Q1-16-2-10Q-7-6-14-9Q-20-5-21-9',sun);
      if(red){
        crown+=mapleLeaf(1.12,(i%3)*20-15,i+1)+
          group(-20,-6,.64,-42,mapleLeaf(1,0,i+2))+
          group(19,6,.7,52,mapleLeaf(1,0,i));
      } else if(sak) {
        const buds=.28+.72*phase(p,.35+i%3*.09,.91);
        crown+=blossom(-8,-7,1.1*buds,11*i,'#fff6ee','#ffddd7')+
          blossom(13,1,.78*buds,28*i,'#fff0ea','#ffbac8')+
          dot(-20,5,2.4,'#ffe7e0')+dot(7,-14,2,'#fff1eb');
      } else {
        crown+=sprig(-1,-11,.61,-6,base,sun)+sprig(17,4,.47,21,deep,lite)+
               sprig(-25,2,.48,12,base,sun);
      }
      trees+=group(x*w,y*t,R,i%2===0?-9:9,crown);
      if(!sak&&!red && [0,1,2,4,5,6,7,9].includes(i)){
        const size=phase(p,.46+.09*(i%4),.82+.05*(i%4));
        const petals=phase(p,.18,.46)*(1-phase(p,.59,.78));
        detail+=group(x*w,y*t+(i===2?2:10)*R,q,0,
          blossom(0,0,.53*petals,20*i,'#fffdf2','#fff5c4')+fruit((i===2?.9:1)*size));
      }
    });
    if (sak || red) {
      const land=phase(p,.62,1);
      detail += group(-56,-35,land,-45, red ? mapleLeaf(.38,12,2) : blossom(0,0,.5,32,'#ff9eb2','#ffbfc3'))+
        group(51,-24,land,32,red ? mapleLeaf(.29,50,0) : path('M0 0Q-12-7-3-11L0-9Q6-9 0 0','#f984a0'))+
        group(-74,-20,land,44,path('M0 0Q-12-8-4-11L0-9Q6-9 0 0',lite));
    }
    return group(0,0,w,0,wood,t)+trees+detail;
  }

  function pine(p) {
    const t=.435+.565*p;
    let art=path('M-9 0L-2-120H3L9 0','#734634')+
      path('M-4 0L0-119L3 0','#b57b47');
    let cones='';
    for(let i=4;i>=0;i--){
      const level=phase(p,(4-i)*.085,(4-i)*.085+.52);
      const s=(.2+.215*i)*(.4+.60*level);
      const y=-155+i*18.5;
      const x=(i%2?-1:1);
      const [d,b,l,h]=[['#377859','#51965b','#82bc60','#b3da78'],['#296b4f','#498c55','#70ae59','#a7d67a'],['#225e46','#388257','#58a264','#8cce76'],['#1f5948','#367654','#509566','#82c670'],['#225644','#2c6d4d','#43895c','#76ab65']][i];
      const tier=path('M0 0Q-17 28-48 37L-44 41Q-58 51-75 55Q-75 61-60 61L-63 65Q-51 69-31 63Q-35 69-19 68L-8 65Q0 75 13 66Q28 69 37 64Q38 69 52 65L49 61Q68 67 75 58Q56 51 44 39L49 38Q20 28 0 0',d)+
        path('M0 0Q-17 28-48 37L-44 41Q-58 51-75 55Q-69 62-48 56L-50 59Q-28 63-22 54Q-12 65 4 58Q15 64 23 56Q32 60 43 54Q49 60 65 58Q52 50 44 39L49 38Q20 28 0 0',b)+
        path('M0 0Q-17 28-48 37L-44 41Q-56 49-67 53Q-53 55-38 48L-42 54Q-21 51-10 41Q-11 50-23 54Q-4 56 0 48Q9 56 24 54L16 44Q30 50 41 46Q35 43 32 36L44 37Q15 21 0 0',l)+
        path('M0 0Q-10 19-40 36Q-29 36-22 31L-27 39Q-13 34-5 24L-6 34Q4 28 0 0',h);
      const tips=stroke('M-43 46L-36 43M-35 48L-27 44M32 50L24 46',h,1.55);
      art+=group(0,y,s,0,tier+tips, i?.48+.52*p:1.18+.7*p);
      if(i===2 || i===3 || i===4){
        const n=phase(p,.55+.065*(4-i),.97);
        const acorn=path('M0-10C-16-6-5 13 0 14Q6 13 7 3Q9-7 0-10','#75462f')+
          path('M0-10Q-10-8-6 4Q-5 9 0 10Q6 4 4-5Z','#bd7846')+
          stroke('M-5-5L-1-2L3-5M-6 0L-2 3L4 0M-4 5L0 8','#f1b065',2);
        cones+=group((i===3?-37:i===2?19:33)*s,(y+56)*t,(i===2?.63:.77)*n,-12*x,acorn);
      }
    }
    return group(0,0,1,0,art,t)+cones;
  }

  function monstera(p) {
    let art='';
    const plans=[
      [-15,123,1.03,23,0], [32,111,.93,-38,0], [-41,90,.96,52,.10],
      [55,72,.81,-54,.22], [2,82,1.04,-14,.35], [-23,55,.93,40,.54]
    ];
    plans.forEach(([x,h,k,a,begin],i)=>{
      const step=begin?phase(p,begin,begin+.36):1;
      if(!step)return;
      const t=.48+.52*p;
      const r=k*(.49+.51*p)*step;
      const endX=x*t, endY=-h*t;
      const [dark,mid,light,vein]=[
        ['#225941','#328358','#4e9b55','#a1d271'],['#256148','#3f975a','#76b653','#c7df83'],
        ['#235d49','#39865a','#65ab54','#aede81'],['#20563c','#347951','#599e4c','#aed779'],
        ['#17603d','#30864f','#59a34e','#aace65'],['#386d39','#679e42','#98c955','#e1ed8b']
      ][i];
      const outline='M0 0C14-25 42-12 39 9Q32 6 21 9Q36 11 39 15Q38 28 34 29L20 21Q30 32 31 35Q28 44 24 45L13 33Q17 43 20 48Q16 53 1 62Q-8 58-14 52L-8 41Q-15 45-19 48Q-25 45-27 35L-14 25Q-22 26-32 30Q-37 25-38 17L-18 11Q-27 8-39 11C-46-18-13-24 0 0Z';
      const holes='M10 6Q15 0 20 2Q12 9 10 6ZM-13 5Q-19 0-23 2Q-15 9-13 5ZM7 18Q18 16 16 21Q11 21 7 18ZM-14 19Q-16 22-10 21Q-6 19-14 19Z';
      const half='M0 0C-13-24-46-18-39 11Q-27 8-18 11L-38 17Q-37 25-32 30Q-22 26-14 25L-27 35Q-25 45-19 48Q-15 45-8 41L-14 52Q-8 58 1 62Q4 34 0 0Z';
      const leaf='<g fill-rule="evenodd">'+path(outline+holes,mid)+path(half+'M-13 5Q-19 0-23 2Q-15 9-13 5ZM-14 19Q-16 22-10 21Q-6 19-14 19Z',light)+'</g>'+
        path('M1 62Q24 50 14 37L20 48Q18 54 1 62M27-12Q41-9 39 9Q38-3 27-12',dark)+
        stroke('M0-1Q4 25 1 55M1 7Q6-6 16-9M0 7Q-9-6-19-10M2 14Q12 11 29 17M1 14Q-11 11-27 17M2 24Q11 24 20 35M2 24Q-9 26-17 38M2 35L10 46M1 37L-7 48',vein,1.85)+
        stroke('M-31 0Q-29-7-22-8','#d9e596',2.5);
      const stem='M0 0Q'+round(endX*.14)+' '+round(endY*.94)+' '+round(endX)+' '+round(endY);
      art+=stroke(stem,dark,7*r)+stroke(stem,light,3.6*r)+group(endX,endY,r,a,leaf);
    });
    return art;
  }

  function clover(p) {
    let art='';
    const t=.45+.55*p;
    const plans=[[-7,119,1.05,-9,0],[33,80,.84,21,0],[-42,72,.86,-27,.08],
      [61,44,.61,19,.25],[-48,32,.66,15,.36],[3,52,.98,-21,.56]];
    plans.forEach(([x,y,k,a,delay],i)=>{
      const q=delay ? phase(p,delay,delay+.34) : 1;
      if(!q)return;
      const r=k*t*q;
      const stem='M0 0Q'+round((x*.28-16)*t)+' '+round(-y*.7*t)+' '+round(x*t)+' '+round(-y*t);
      art+=stroke(stem,'#38723c',5*r)+stroke(stem,'#94bc49',2.3*r);
      const lobes=ray(4,j=>{
        const n=(i*3+j)%4;
        return path('M0 1C-4-3-17-14-17-25C-17-36-5-42 0-31C6-43 18-35 17-25Q17-12 0 1',['#357648','#398852','#479d4d','#5ba548'][n])+
          path('M0-2Q-18-20-17-25C-17-36-5-42 0-31Z',['#67a642','#5daa4d','#73bb4d','#91c849'][n])+
          path('M-14-18Q-1-29 14-18Q1-21-11-15Z','#cce97e')+
          stroke('M0-4V-29','#add861',1.35);
      });
      art+=group(x*t,-y*t,r,a,lobes+dot(0,0,2.7,'#e3ef7a'));
    });
    const z=phase(p,.47,.95);
    return art+group(0,0,z,0,
      stroke('M4-2Q25-47 40-118','#5e9a4d',3)+
      group(40,-118,1,8,
        path('M0 2Q-16 0-17-11Q-8-13 0-6Q9-12 18-11Q16-1 0 2','#4e9848')+
        dot(0,-11,13,'#c85881')+
        [[-9,-13],[8,-13],[-7,-8],[7,-8],[0,-6],[-4,-17],[4,-17],[0,-21],[0,-12]].map(([x,y],k)=>
          group(x,y,1,x*4,path('M0 5Q-8-1-1-8Q7-1 0 5',k<5?'#f489ad':'#ffc0cb'))).join('')
      ));
  }

  function cactus(p) {
    const pad=(w,h,col)=>{
      const d='M-'+w+' 0L-'+w+' '+(w-h)+'A'+w+' '+w+' 0 0 1 '+w+' '+(w-h)+'V0Z';
      let spines='';
      for(let i=0;i<3;i++){
        const x=(i-1)*w*.63;
        for(let j=0;j<Math.max(2,Math.floor(h/20));j++){
          const y=-h+((j+1)/(Math.max(2,Math.floor(h/20))+1))*h+(i===1?-5:0);
          spines+=group(x,y,.87,i*8-10,stroke('M0 2L-2-2M0 2L2-2','#e9ec9a',1.6));
        }
      }
      return path(d,col)+path('M-1 0L-1 '+(-h)+'Q'+(w*.84)+' '+(-h)+' '+(w*.63)+' '+(22-h)+'L'+(w*.55)+' 0Z','#6bb651')+
        path('M-'+(w*.85)+' 0V'+(21-h)+'Q-'+(w*.9)+' '+(-h)+' 1 '+(-h)+'Q-'+(w*.35)+' '+(7-h)+' -'+(w*.31)+' 0Z','#9ccc55')+
        stroke('M-'+round(w*.73)+' '+(26-h)+'Q-'+round(w*.69)+' '+(11-h)+' -'+round(w*.35)+' '+(9-h),'#d6e77b',3.2)+spines;
    };
    const flower=(s,a)=>group(0,0,s,a,
      path('M0 0Q-28-3-20-21Q-7-20 0-5Q7-20 20-21Q25-2 0 0','#da4274')+
      path('M0-1Q-17-22 0-34Q17-22 0-1','#fa7da4')+
      path('M0-2Q-23-8-11-26Q2-20 0-2Q-2-20 11-26Q23-8 0-2','#ff9da7')+
      path('M0-2Q-15-4-8-15Q-3-21 1-11Q7-22 11-12Q14-2 0-2','#ff5d83')+dot(0,-9,4,'#ffda66'));
    const H=68+64*p;
    let art='';
    for(const [side,d,k] of [[-1,0,.95],[1,.19,1.19]]){
      const f=phase(p,d,d+.58);
      const s=side===-1?.37+.63*f:f;
      const arm=stroke('M0 0Q48 4 52-21','#388257',30)+stroke('M0-4Q49 0 51-24','#6caf4e',24)+
        stroke('M14-10Q46-6 46-24','#a7d85a',7)+group(52,-20,1,0,pad(15,46,'#388257'))+
        group(52,-65,1,0,flower(.68*phase(p,.68,1),14));
      art+=group(side*8,-H*(side===-1?.39:.25),side*s,0,arm,s*k);
    }
    art+=group(0,0,.66+.34*p,0,pad(29,H,'#358355'),1);
    art+=group(5,-H+2,1,0,flower(phase(p,.38,.82),16));
    art+=group(-24,-4,phase(p,.34,.86),-18,pad(16,47,'#387948'));
    art+=group(24,-4,phase(p,.45,1),25,pad(15,33,'#33724d'));
    return art;
  }

  function aloe(p) {
    const t=.48+.52*p;
    let art='';
    const bloom=phase(p,.37,.91);
    let stalk=stroke('M0-4Q5-122 43-129','#579347',4);
    for(let j=0;j<10;j++){
      const a=-94+18*j;
      stalk+=group(43,-129,.46+.07*(j%3),a,
        path('M-2 0Q-7-24-2-32Q0-36 4-32L4-3Z',j%2?'#fa8253':'#ea6044')+
        stroke('M-1-19L-1-30','#ffb953',3)+dot(0,-31,3,'#ffdf69'));
    }
    art+=group(0,0,bloom,0,stalk);
    const plans=[[-10,1.25,0],[22,1.16,0],[-41,1.03,0],[47,.97,.03],[-69,.8,.1],
      [73,.84,.21],[-24,.92,.26],[18,.79,.34],[-53,.63,.48],[46,.66,.59],[2,.56,.63]];
    plans.forEach(([a,k,d],i)=>{
      const s=k*t*(d ? phase(p,d,d+.35) : 1);
      const dark=['#3a8669','#35775c','#3c9060'][i%3];
      const light=['#80b866','#99c55e','#75ba75'][i%3];
      const artLeaf=path('M-5 0C-32-16-5-79-17-109Q2-93 15-47Q26-5 5 0Z',dark)+
        path('M-4 0C-26-19-6-80-17-109Q3-68 1-2Z',light)+
        stroke('M-8-79Q-6-58-13-36','#c7de76',2.4)+
        path('M-12-29L-17-35L-11-34M-11-47L-16-53L-10-52M-10-66L-15-72L-10-71M17-31L22-37L16-36M13-51L17-56L11-55M6-71L9-76L4-75','#b6d475')+
        dot(-5,-53,1.6,'#d7e8a1')+dot(3,-42,1.6,'#b6da86')+dot(-4,-30,2,'#dbefa2')+
        stroke('M3-22L8-24M-1-61L3-63','#d8e99a',1.8);
      art+=group(0,-Math.max(0,(Math.abs(a)-40)*.19),a>0?-s:s,a,artLeaf,s);
    });
    return art;
  }
  window.woody=(id,p)=>{
    const stage=Math.max(0,Math.min(1,Number(p)||0));
    const art=id==='pine'?pine(stage):id==='monstera'?monstera(stage):id==='clover'?clover(stage):
      id==='aloe'?aloe(stage):id==='cactus'?cactus(stage):['apple','cherry','maple'].includes(id)?orchard(id,stage):'';
    return '<g transform="translate(120 176)" stroke-linecap="round" stroke-linejoin="round">'+art+'</g>';
  };
})();

/* Debnath Studio · Hillside Housing Plan (hillside-housing-plan) · project model, redesigned from scratch.
   Steep slopes above the Tagus in eastern Lisbon. Terraces, not towers: six retained terraces, each with a row of
   three- and four-storey homes looking over the river and a garden street behind. The informal houses already on the
   hill stay ("nobody moves out"). Public stairs, an inclined lift and a switchback street link the levels; slope parks,
   a school and a community centre sit in the middle of the hill. */
Studio.register('hillside-housing-plan',function(K){'use strict';
const {ground,box,bldg,house,tree,people,cars,lampAt,boat,asset,ZQ,pickA,AGEO}=K;
let M;
const WZ=104,N=6,TD=42,TY=6.5,zf=k=>60-k*TD,ty=k=>k*TY;
const gen=(p,R)=>{ground({water:WZ});M.noCtx=true;
 /* riverside road and promenade */
 box(M.L.ground,'road',0,.07,80,900,.12,10,{edge:false});cars(20,-440,440,80,0,{lane:2.4});box(M.L.ground,'site',0,.12,93,900,.1,14,{edge:false});
 for(let x=-430;x<440;x+=12)tree(x,96,.9,'tree_stonepine',.15);people(50,0,93,860,10);
 /* retained terraces */
 for(let k=1;k<=N;k++){const top=ty(k),z1=zf(k-1)-2,z0=-330;box(M.L.ground,'stone',0,top/2,(z0+z1)/2-TD/2+2,900,top,z1-z0-TD+4,{edge:true}).userData.unit={t:'Retaining terrace '+k,s:`+${top.toFixed(1)} m · stone-faced`}}
 for(let k=0;k<N;k++){const y=ty(k),zF=zf(k),hz=zF-TD/2;
  box(M.L.ground,'site',0,y+.1,zF-5,900,.12,10,{edge:false});box(M.L.ground,'road',0,y+.12,zF-TD+6,900,.1,6,{edge:false,plain:true});
  for(let x=-440;x<440;x+=30)lampAt(x,y,zF-TD+9.5,0,'lamp_park');
  /* a row of terrace houses along the front, with gaps for stairs and views */
  if(k>=1){let x=-430;while(x<430){const L=36+R()*24,skip=(k===2&&x<-180)||(k===3&&x<92&&x+L>-50)||(k===4&&x<40&&x+L>-60)||x+L>250;
    if(!skip)bldg({x:x+L/2,z:zF-16,w:L,d:12,ax:'v',y0:y,fl:3+((R()*2)|0),mat:'render',col:pickA(R,[0xf2d7a6,0xe8b4a0,0xcfe0e3,0xf4efe4,0xe7c97a,0xfafafa]),balc:'proj',roof:pickA(R,['terrace','green']),front:1,name:'Terrace homes · level '+k});
    x+=L+10}}
  for(let i=0;i<10;i++)tree(-430+R()*860,zF-TD+12+R()*4,.85,'tree_cypress',y)}
 /* the existing informal houses on level 2 stay */
 for(let i=0;i<34;i++){const x=-430+R()*240,z=zf(2)-8-R()*26,y=ty(2);house(x,z,5+R()*3,6+R()*3,1+((R()*2)|0),(R()-.5)*.5,'lisbon',{y,name:'Existing home · stays'})}
 ZQ('Existing community · stays',-310,zf(2)-20,240,TD-6,'nobody moves out',ty(2)+2);
 /* school and community centre in the middle of the hill */
 bldg({x:-10,z:zf(3)-16,w:60,d:14,y0:ty(3),fl:3,cat:'school',mat:'render',col:0xf4efe4,win:'tall',balc:'none',roof:'terrace',name:'Escola do Alto · 400 pupils',label:true});
 bldg({x:66,z:zf(3)-16,w:30,d:14,y0:ty(3),fl:2,cat:'community',mat:'render',col:0xe7c97a,win:'tall',balc:'none',roof:'green',name:'Community centre and health post',label:true});
 bldg({x:-10,z:zf(4)-16,w:40,d:12,y0:ty(4),fl:2,cat:'kindergarten',mat:'render',col:0xcfe0e3,win:'tall',balc:'none',roof:'green',name:'Jardim de Infância · kindergarten',label:true});
 box(M.L.ground,'lawn',20,ty(3)+.14,zf(3)-4,130,.08,7,{edge:false,use:'green'});if(AGEO.play_swing){asset('play_swing',-20,ty(3)+.2,zf(3)-4);asset('play_slide',40,ty(3)+.2,zf(3)-4)}people(30,20,zf(3)-5,120,6,{y:ty(3)+.2});
 /* public stairs between every level */
 for(const sx of[-190,130]){for(let k=0;k<N;k++){const y0=ty(k),z0=zf(k)-TD+12;for(let s=0;s<20;s++)box(M.L.building,'stone',sx,y0+(s+.5)*TY/20,z0-(s+.5)*.5,4,TY/20+.02,.5,{edge:false})}
  people(14,sx,zf(2),3,TD*4,{y:ty(2)})}
 ZQ('Public stairs',-190,zf(3),8,TD*N,null,ty(3)+3);
 /* inclined lift */
 {const lx=240,a=Math.atan2(TY,TD),L=Math.hypot(TD*N,TY*N);for(const s of[-1,1])box(M.L.building,'steel',lx+s*1.4,ty(N)/2+.4,(zf(0)+zf(N))/2-4,.25,.25,L,{rx:a,edge:false});
  box(M.L.building,'glass',lx,ty(3)+1.6,zf(3)-TD/2,2.6,2.6,3.4).userData.unit={t:'Inclined lift',s:'24 people · 90 seconds bottom to top'};ZQ('Inclined lift',lx,zf(3)-TD/2,6,TD*N,null,ty(3)+5)}
 /* switchback street */
 for(let k=0;k<N;k++){const x=-410+(k%2)*18;box(M.L.ground,'road',x,ty(k)+TY/2+.1,zf(k)-TD/2-2,7,.3,Math.hypot(TD-8,TY),{rx:Math.atan2(TY,TD-8),edge:false,plain:true})}
 ZQ('Switchback street · buses and deliveries',-405,zf(3),24,TD*N,null,ty(3)+3);
 /* slope parks on the east of the hill */
 for(let k=0;k<N;k++){box(M.L.ground,'lawn',340,ty(k)+TY/2,zf(k)-TD/2-2,170,.3,Math.hypot(TD-8,TY),{rx:Math.atan2(TY,TD-8),edge:false,use:'green'});for(let i=0;i<8;i++)tree(270+R()*140,zf(k)-TD/2-4,.9,pickA(R,['tree_stonepine','tree_cypress','tree_plane']),ty(k)+TY/2)}
 ZQ('Slope parks · 9 ha',340,zf(3),170,TD*N,null,ty(3)+3);
 for(let i=0;i<40;i++){const x=-420+R()*840,z=zf(N)-10-R()*120;house(x,z,6+R()*3,7+R()*3,2+((R()*2)|0),(R()-.5)*.3,'lisbon',{y:ty(N),name:'Existing hilltop home'})}
 for(let i=0;i<5;i++)boat(-300+i*150,WZ+40+R()*60,R()*6,9.5);
 M.R1=330;M.cy=14};
return function(p,R){M=K.M;gen(p,R);};
});

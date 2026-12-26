/* Debnath Studio · Stadsstrand (stadsstrand) · project model, redesigned from scratch.
   A former industrial dock in Rotterdam opened to the public: a sand beach at the head of the basin, floating decks and
   pools, a planted flood terrace that can go under water, a 2.1 km promenade with kiosks, and mixed-use blocks behind. */
Studio.register('stadsstrand',function(K){'use strict';
const {ground,box,road,streets,ublock,bldg,tree,people,cars,bikes,lampAt,boat,bridge,asset,ZQ,context,pickA,AGEO,meadow}=K;
let M;
const WZ=40;
const gen=(p,R)=>{ground({water:WZ});
 /* dock walls with two piers framing the basin */
 for(const x of[-260,260]){box(M.L.ground,'concrete',x,-.2,WZ+110,60,1.6,220,{edge:true});box(M.L.ground,'stone',x,.62,WZ+110,60,.06,220,{edge:false});for(let z=WZ+10;z<WZ+220;z+=20)lampAt(x+(x<0?26:-26),.6,z,x<0?Math.PI/2:-Math.PI/2,'lamp_park');people(24,x,WZ+110,50,200,{y:.62})}
 /* sand beach at the head of the basin */
 box(M.L.ground,'sand',0,-.55,WZ+22,300,.6,44,{rx:.026,edge:false});people(90,0,WZ+18,280,30,{y:-.3});
 if(AGEO.picnic_table)for(let k=0;k<10;k++)asset(k%2?'picnic_table':'bench_backless',-130+k*28,-.15,WZ+6,0);
 ZQ('City beach · 0.6 ha',0,WZ+22,300,44,null,1);
 /* floating decks and pools */
 [[-150,WZ+90,46,22,true],[-60,WZ+120,30,16,false],[40,WZ+100,52,24,true],[140,WZ+130,34,18,false],[-120,WZ+170,40,18,false],[110,WZ+180,46,22,true],[0,WZ+160,24,14,false],[200,WZ+80,26,14,false]].forEach(([x,z,w,d,pool],k)=>{
  box(M.L.building,'timber',x,-.75,z,w,.5,d).userData.unit={t:pool?'Floating pool':'Floating deck',s:`${w*d} m² · anchored to piles`};
  if(pool)box(M.L.water,'pool',x,-.5,z,w-6,.12,d-6,{edge:false});people(pool?18:10,x,z,w-2,d-2,{y:-.5});if(AGEO.bench_backless&&!pool)asset('bench_backless',x,-.5,z,0)});
 bridge(-150,WZ+58,-150,WZ+79,4,-.4,{span:12,abase:-1.3});bridge(40,WZ+58,40,WZ+88,4,-.4,{span:12,abase:-1.3});
 ZQ('Floating decks and pools · 8',0,WZ+130,300,120,null,1);
 for(let i=0;i<6;i++)boat(-200+i*80,WZ+210+R()*20,Math.PI/2,i%2?4.8:9.5);
 /* planted flood terrace and promenade */
 [[-.0,30,10],[-.4,22,6],[-.8,16,6]].forEach(([y,z,d],k)=>{box(M.L.ground,k?'stone':'lawn',0,y-.4,z,560,.8,d,{edge:true,use:k?undefined:'green'})});
 for(let x=-270;x<=270;x+=12)tree(x,31,.9,pickA(R,['tree_willow','tree_plane','tree_lime']),.1);meadow(0,21,540,6,180);
 box(M.L.ground,'site',0,.12,6,620,.1,12,{edge:false});for(let x=-300;x<=300;x+=30)lampAt(x,.1,1,0,'lamp_park');people(80,0,6,600,10);
 if(AGEO.kiosk)for(const x of[-240,-130,-20,90,200,290])asset('kiosk',x,.15,10,Math.PI,1,pickA(R,[0xe9e2d4,0x2f4a3a,0xe8b24a]));
 ZQ('Flood terrace · planted, can go under',0,22,560,20,null,1);ZQ('Promenade · 2.1 km',0,6,620,12,null,1);
 /* mixed-use blocks behind */
 const XS=[-320,-232,-150,-70,10,90,170,250,330],ZS=[-8,-74,-140];
 streets(XS,ZS,-320,330,-140,-8,7,{park:true});
 for(let i=0;i<XS.length-1;i++)for(let j=0;j<ZS.length-1;j++){const cx=(XS[i]+XS[i+1])/2,cz=(ZS[j]+ZS[j+1])/2,w=XS[i+1]-XS[i]-15,dd=ZS[j]-ZS[j+1]-15,code='B'+(i+1)+'AB'[j];
  if(i===3&&j===0){bldg({x:cx,z:cz,w:w*.85,d:dd*.6,fl:2,cat:'pool',mat:'timber',win:'strip',balc:'none',roof:'green',name:'Beach house · changing, showers, lifeguard, swimming school',label:true});continue}
  if(i===6&&j===1){bldg({x:cx,z:cz,w:w*.8,d:dd*.6,fl:3,cat:'school',mat:'brick',win:'tall',balc:'none',roof:'terrace',name:'Havenschool · 400 pupils',label:true});continue}
  const t=j===0?pickA(R,['open','perimeter','mixed']):pickA(R,['perimeter','slabs','open']);
  ublock({cx,cz,w,d:dd,type:t,n:2,code,fl:j===0?[5,7]:[4,6],use:'res',shops:j===0?['n']:[],mat:pickA(R,['brick','brick','concrete','render'])})}
 road(0,-160,800,10,{walk:true});cars(18,-400,400,-160,0,{lane:2.4});
 context(380,620,40,10,28,(x,z)=>z<-180||Math.abs(x)>360);M.R1=310;M.cy=3};
return function(p,R){M=K.M;gen(p,R);};
});

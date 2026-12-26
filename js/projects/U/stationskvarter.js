/* Debnath Studio · Stationskvarter (stationskvarter) · redesigned from scratch.
   Gothenburg regional interchange: a public deck over the tracks with a covered square and station hall,
   three towers at the station, courtyard blocks behind, a tram street, a bus terminal and a 4,000-space bike hall. */
Studio.register('stationskvarter',function(K){'use strict';
const {ground,site,box,road,streets,ublock,bldg,tree,people,cars,lampAt,tracks,train,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground();site(400,320,0,0,'site');
 tracks(0,6,900);train(-260,-6.75,7);train(60,6.75,6,0x2b4a6b);train(-40,-2.25,5,0xe9e6df);
 const DK=8.2;
 box(M.L.building,'concrete',0,DK,0,150,1,46).userData.unit={t:'Station deck',s:'Covered square, station hall and park over 6 tracks'};
 box(M.L.building,'stone',0,DK+.56,0,146,.12,42,{edge:false});
 for(let x=-70;x<=70;x+=14)for(const z of[-21,21])box(M.L.building,'concrete',x,DK/2,z,1.6,DK,1.6);
 /* station hall: glass box under a thin canopy on steel trees */
 bldg({x:0,z:0,y0:DK+.6,w:46,d:24,fl:2,fh:4.2,use:'civic',mat:'glass',win:'strip',balc:'none',roof:'flat',name:'Station hall · rail, tram, bus',label:true});
 box(M.L.building,'roof',0,DK+11,0,74,.5,40);for(const x of[-30,-10,10,30])for(const z of[-16,16])box(M.L.building,'steel',x,DK+5.8,z,.45,10.2,.45);
 for(let x=-66;x<=66;x+=8)if(Math.abs(x)>30)tree(x,(R()-.5)*30,.85,'tree_birch',DK+.6);
 people(120,0,0,140,40,{y:DK+.65});for(let x=-60;x<=60;x+=20)if(Math.abs(x)>28&&AGEO.bench_timber)asset('bench_timber',x,DK+.6,-14,0);
 ZQ('Covered square',0,0,74,40,null,DK+12);
 /* three towers framing the station */
 [[-62,-36,18,'Station tower West · homes'],[62,-36,24,'Station tower East · offices'],[62,40,16,'Hotel tower']].forEach(([x,z,fl,n],i)=>{
  bldg({x,z,w:26,d:20,fl:3,use:'mixed',shop:true,both:true,roof:'green',name:n+' · podium',balc:'none',win:'strip'});
  bldg({x,z,y0:9.4,w:17,d:17,fl,use:i===1?'work':'res',mat:i===1?'glass':pickA(R,['brick','render']),balc:i===1?'none':'proj',setback:2,name:n,label:true,roof:'pv'})});
 /* tram street and bus terminal on the north side */
 road(0,62,420,14,{walk:true});for(const s of[-1.6,1.6])box(M.L.ground,'rail',0,.2,62+s,420,.18,.18,{edge:false});
 if(AGEO.tram){asset('tram',-80,.15,63.6,0,1,0x2f5f8d);asset('tram',90,.15,60.4,Math.PI,1,0x2f5f8d)}
 for(let x=-190;x<=190;x+=14){tree(x,54,.8,'tree_lime');if(AGEO.lamp_street_double&&(x/14|0)%2)K.lampAt(x,0,62,0,'lamp_street_double')}
 box(M.L.ground,'stone',-110,.13,-40,90,.1,30,{edge:false});ZQ('Bus terminal',-110,-40,90,30);
 if(AGEO.bus_city)for(let k=0;k<5;k++)asset('bus_city',-148+k*18,.15,-44,Math.PI/2,1,pickA(R,[0xd9b44a,0x2f5f8d,0xc9401e]));
 if(AGEO.bus_shelter)for(let k=0;k<4;k++)asset('bus_shelter',-140+k*20,.15,-30,0);
 /* bike hall half under the deck edge */
 bldg({x:-62,z:40,w:30,d:18,fl:1,fh:3.6,use:'civic',mat:'timber',win:'strip',balc:'none',roof:'green',name:'Bike hall · 4,000 spaces',label:true});
 for(let x=-74;x<-50;x+=3)if(AGEO.bicycle)asset('bicycle',x,0,52,Math.PI/2,1,0x3d5a6e);
 /* courtyard blocks behind, varied */
 const XS=[-200,-130,-66,0,66,130,200];streets(XS,[84,150],-200,200,84,150,6.4,{park:true});streets(XS,[-70,-150],-200,200,-150,-70,6.4,{park:true});
 for(let i=0;i<XS.length-1;i++){const a=XS[i],b=XS[i+1],cx=(a+b)/2,w=b-a-15;
  ublock({cx,cz:117,w,d:51,type:pickA(R,['perimeter','open','mixed']),code:'N'+(i+1),fl:[5,8],shops:['s'],use:'res'});
  if(i!==1)ublock({cx,cz:-110,w,d:65,type:pickA(R,['perimeter','slabs','open']),n:3,code:'S'+(i+1),fl:[5,7],shops:['n'],use:i===4?'work':'res'})}
 road(0,-58,420,10,{park:true});cars(16,-210,210,-58,0,{lane:2.2});
 garage(160,-190,40,24,5,'Park and ride');context(300,560,50,8,26);M.R1=200;M.cy=9};
return function(p,R){M=K.M;gen(p,R);};
});

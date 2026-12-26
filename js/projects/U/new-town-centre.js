/* Debnath Studio · New Town Centre (new-town-centre) · redesigned from scratch.
   A commuter town in Skåne gets a real centre: a new square with the library and town hall on its edges,
   a high street with homes above shops, a regional rail stop and bus terminal, and parking kept at the edge. */
Studio.register('new-town-centre',function(K){'use strict';
const {ground,site,box,road,streets,ublock,bldg,house,tree,people,cars,lampAt,tracks,train,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground();site(380,300,0,0,'site');M.birch=.25;
 /* the square */
 box(M.L.ground,'stone',0,.13,0,70,.1,56,{edge:false});ZQ('Town square',0,0,70,56);for(let k=0;k<8;k++){tree(-30+k*8.5,24,.9,'tree_lime');tree(-30+k*8.5,-24,.9,'tree_lime')}
 if(AGEO.kiosk){asset('kiosk',-20,.15,0,0,1,0xe9e2d4);for(let k=0;k<6;k++)asset('cafe_set',-8+k*5,.15,-8,0,1,pickA(R,[0x8a3a2a,0x2f4a3a,0xd8cfbf]))}
 box(M.L.water,'pool',18,.18,8,14,.2,8,{edge:false});people(90,0,0,66,50);
 bldg({x:-58,z:0,w:30,d:44,fl:3,fh:4,use:'civic',mat:'timber',win:'tall',balc:'none',roof:'green',name:'Town library',label:true,shop:true,both:true});
 bldg({x:58,z:0,w:30,d:44,fl:4,fh:3.6,use:'civic',mat:'brick',win:'tall',balc:'none',roof:'gable',name:'Town hall',label:true});
 /* high street: shops below, homes above, every frontage different */
 road(0,48,380,9,{street:true,park:false});road(0,-48,380,9,{street:true,park:false});
 for(const s of[1,-1]){let x=-180;while(x<180){const w=8+R()*12;if(Math.abs(x+w/2)>44||true){const z=s*(48+12);
    if(Math.abs(x+w/2)<36&&s===1){x+=w;continue}
    bldg({x:x+w/2,z,w:w-.2,d:14,fl:3+((R()*3)|0),use:'mixed',shop:true,front:-s,mat:pickA(R,['brick','render','render','timber']),roof:pickA(R,['gable_x','gable_x','flat','terrace']),name:'High street building'})}x+=w}}
 for(let x=-170;x<180;x+=16)lampAt(x,0,48,0,'lamp_park');people(70,0,48,360,6);
 /* station and bus terminal at the end of the high street */
 tracks(140,2,800);train(-200,138,4,0xe9e6df);bldg({x:150,z:120,w:40,d:12,fl:1,fh:5,use:'civic',mat:'glass',win:'strip',balc:'none',roof:'flat',name:'Regional rail stop',label:true});
 box(M.L.ground,'stone',100,.13,100,60,.1,20,{edge:false});ZQ('Bus terminal',100,100,60,20);if(AGEO.bus_city){asset('bus_city',90,.15,98,0,1,0xd9b44a);asset('bus_city',112,.15,103,Math.PI,1,0xd9b44a)}
 /* blocks behind the high street and older villas around */
 streets([-190,-120,-60,0,60,120,190],[84,128],-190,190,84,128,6,{park:false});streets([-190,-120,-60,0,60,120,190],[-84,-150],-190,190,-150,-84,6,{park:true});
 for(const [a,b] of[[-190,-120],[-120,-60],[-60,0],[0,60],[60,120]])ublock({cx:(a+b)/2,cz:106,w:b-a-13,d:31,type:pickA(R,['rows','open','perimeter']),fl:[3,5],code:'T'})
 for(const [a,b] of[[-190,-120],[-120,-60],[-60,0],[0,60],[60,120],[120,190]])ublock({cx:(a+b)/2,cz:-117,w:b-a-13,d:53,type:pickA(R,['perimeter','open','rows','slabs']),n:2,fl:[3,5],code:'T'});
 for(let k=0;k<26;k++){const x=-180+R()*360,z=(R()<.5?-1:1)*(170+R()*30);house(x,z,9,11,2,R()*.3,'nordic')}
 garage(-160,0,30,40,4,'Edge parking garage');cars(16,-200,200,-48,0,{lane:2});context(280,500,40,6,16);M.R1=210;M.cy=5};
return function(p,R){M=K.M;gen(p,R);};
});

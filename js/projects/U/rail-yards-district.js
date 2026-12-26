/* Debnath Studio · Rail Yards District (rail-yards-district) · redesigned from scratch.
   Utrecht: a car-free neighbourhood on former rail yards, two listed locomotive sheds as its civic heart,
   a planted deck over the live line, courtyard blocks and townhouses, and two mobility hubs at the edge. */
Studio.register('rail-yards-district',function(K){'use strict';
const {ground,site,box,road,streets,ublock,bldg,court,tree,people,tracks,train,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground();site(460,320,0,0,'site');
 tracks(-170,5,900);train(-300,-172,6,0xe9e6df);train(60,-165,5,0xf2c230);
 const DK=8;box(M.L.building,'concrete',0,DK,-170,300,1,30).userData.unit={t:'Green deck over the live line',s:'300 m · park and cycle route to the old city'};
 box(M.L.building,'lawn',0,DK+.6,-170,296,.3,26,{edge:false});for(let x=-140;x<=140;x+=7)tree(x,-170+(R()-.5)*18,.8,'tree_birch',DK+.7);people(50,0,-170,280,20,{y:DK+.8});
 for(let x=-140;x<=140;x+=24)box(M.L.building,'concrete',x,DK/2,-170,1.4,DK,1.4);
 /* the two listed locomotive sheds, converted */
 [[-40,-10,'Loco shed North · food hall and makers'],[40,-10,'Loco shed South · library and sports']].forEach(([x,z,n])=>{bldg({x,z,w:60,d:24,fl:1,fh:9,use:'civic',mat:'brick',win:'tall',balc:'none',roof:'saw',name:n,label:true,shop:false})});
 box(M.L.ground,'stone',0,.13,-10,24,.1,26,{edge:false});for(let x=-150;x<=150;x+=3)box(M.L.ground,'rail',x,.17,24,2.4,.08,.18,{edge:false,plain:true});
 ZQ('Shed square · reused rails',0,-10,140,30);people(80,0,-10,140,40);if(AGEO.cafe_set)for(let k=0;k<10;k++)asset('cafe_set',-60+k*13,.15,10,0,1,pickA(R,[0x8a3a2a,0x2f4a3a,0xd8cfbf]));
 /* car-free core: shared lanes, courtyard blocks, townhouses, one tower */
 const XS=[-220,-150,-84,-20,40,104,160,220],ZA=[36,100,152],ZB=[-60,-130];
 streets(XS,ZA,-220,220,36,152,5.5,{park:false});streets(XS,ZB,-220,220,-130,-60,5.5,{park:false});
 for(let i=0;i<XS.length-1;i++){const a=XS[i],b=XS[i+1],cx=(a+b)/2,w=b-a-13;
  for(let j=0;j<2;j++){const cz=(ZA[j]+ZA[j+1])/2,dd=ZA[j+1]-ZA[j]-13,code='R'+(i+1)+'AB'[j];
   if(i===3&&j===0){box(M.L.ground,'lawn',cx,.15,cz,w,.1,dd,{edge:false,use:'green'});ZQ('Yard park · cleaned soil reused',cx,cz,w,dd);for(let t=0;t<14;t++)tree(cx+(R()-.5)*w,cz+(R()-.5)*dd,.9);if(AGEO.play_swing)asset('play_swing',cx,.2,cz);continue}
   ublock({cx,cz,w,d:dd,type:j===1&&i%3===0?'rows':pickA(R,['perimeter','open','perimeter','mixed']),code,fl:j===1?[3,5]:[5,7],shops:j===0?['s']:[]})}
  const cz=(ZB[0]+ZB[1])/2,dd=ZB[0]-ZB[1]-13;ublock({cx,cz,w,d:dd,type:pickA(R,['open','slabs','perimeter']),n:3,code:'R'+(i+1)+'C',fl:[4,6]})}
 garage(-210,-100,40,30,5,'Mobility hub West');garage(210,-100,40,30,5,'Mobility hub East');ZQ('Car-free core',0,40,400,200);
 road(0,190,520,10,{park:true});for(let x=-240;x<240;x+=12)tree(x,182,.8,'tree_lime');
 context(300,560,50,8,24);M.R1=230;M.cy=6};
return function(p,R){M=K.M;gen(p,R);};
});

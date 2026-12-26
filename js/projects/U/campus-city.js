/* Debnath Studio · Campus City (campus-city) · redesigned from scratch.
   Lund: a university opened to the city — faculties and labs mixed with student and staff housing,
   a green quad and axis, one mobility street with buses and a tram stop, sports, and 6,000 cycle spaces. */
Studio.register('campus-city',function(K){'use strict';
const {ground,site,box,road,streets,ublock,bldg,tree,people,cars,lampAt,garage,asset,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground();site(480,340,0,0,'site');M.birch=.35;
 /* green axis and quad */
 box(M.L.ground,'lawn',0,.15,0,90,.1,300,{edge:false,use:'green'});box(M.L.ground,'path',0,.22,0,6,.06,300,{edge:false});box(M.L.ground,'path',0,.22,0,90,.06,5,{edge:false});
 for(let z=-140;z<=140;z+=10)for(const x of[-40,40])tree(x,z,.95,'tree_lime');ZQ('Green axis and quad',0,0,90,300);people(120,0,0,80,280);
 bldg({x:0,z:-110,w:46,d:30,fl:5,use:'civic',mat:'concrete',win:'tall',balc:'none',roof:'green',name:'University library',label:true});
 /* mobility street with tram */
 road(0,150,500,14,{walk:true});for(const s of[-1.6,1.6])box(M.L.ground,'rail',0,.2,150+s,500,.18,.18,{edge:false});
 if(AGEO.tram)asset('tram',40,.15,151.6,0,1,0x2f5f8d);if(AGEO.bus_city)asset('bus_city',-90,.15,148.4,Math.PI,1,0xd9b44a);
 if(AGEO.bus_shelter){asset('bus_shelter',-30,.15,159,0);asset('bus_shelter',60,.15,141,Math.PI)}
 for(let x=-240;x<240;x+=14)tree(x,160,.8,'tree_birch');
 /* faculties and labs (west), mixed housing (east) */
 const XW=[-235,-170,-105,-50],XE=[50,105,170,235],ZS=[-150,-80,-10,60,130];
 streets(XW,ZS,-235,-50,-150,130,6.4,{park:false});streets(XE,ZS,50,235,-150,130,6.4,{park:false});
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){const a=XW[i],b=XW[i+1],c=ZS[j],d=ZS[j+1],cx=(a+b)/2,cz=(c+d)/2,w=b-a-14,dd=d-c-14;
  if(i===0&&j<2){box(M.L.ground,'lawn',cx,.15,cz,w,.1,dd,{edge:false,use:'green'});ZQ(j?'Sports hall':'Sports fields',cx,cz,w,dd);if(j)bldg({x:cx,z:cz,w:w*.8,d:dd*.6,fl:2,fh:5,use:'civic',mat:'timber',win:'strip',balc:'none',roof:'pv',name:'Sports hall',label:true});else people(30,cx,cz,w,dd);continue}
  const nm=pickA(R,['Faculty of Science','Engineering lab','Medical faculty','Design school','Humanities','Research centre']);
  bldg({x:cx-w/4,z:cz,w:w*.45,d:dd*.85,fl:3+((R()*3)|0),use:'work',mat:pickA(R,['brick','glass','concrete']),win:pickA(R,['strip','grid','tall']),balc:'none',roof:pickA(R,['saw','pv','green']),name:nm,label:j===2});
  bldg({x:cx+w/4,z:cz-dd/4,w:w*.42,d:dd*.4,fl:2+((R()*3)|0),use:'work',mat:pickA(R,['brick','timber']),balc:'none',roof:'green',name:nm+' · lab wing'});
  box(M.L.ground,'lawn',cx+w/4,.15,cz+dd/4,w*.4,.1,dd*.35,{edge:false});tree(cx+w/4,cz+dd/4,.8)}
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){const a=XE[i],b=XE[i+1],c=ZS[j],d=ZS[j+1],cx=(a+b)/2,cz=(c+d)/2,w=b-a-14,dd=d-c-14,code='C'+(i+1)+'ABCD'[j];
  ublock({cx,cz,w,d:dd,type:pickA(R,['perimeter','open','slabs','rows','open']),n:2,code,fl:[3,6],use:j===3?'mixed':'res',shops:j===3?['n']:[]})}
 /* cycle parking along the axis */
 for(let z=-120;z<=120;z+=40)for(let k=0;k<10;k++)if(AGEO.bicycle)asset('bicycle',-30+k*1.1,.15,z,Math.PI/2,1,pickA(R,[0x3d5a6e,0x7a3626,0x22252b]));
 garage(-150,-190,40,24,4,'Edge car park');context(300,600,50,8,22,(x,z)=>z<-200||z>200);M.R1=250;M.cy=6};
return function(p,R){M=K.M;gen(p,R);};
});

/* Debnath Studio · Logistics to Living (logistics-to-living) · redesigned from scratch.
   A Rotterdam logistics dock: the big concrete warehouses are kept, cut open with courtyards and topped
   with new homes; makers' workshops share the ground floors; loading yards become squares. */
Studio.register('logistics-to-living',function(K){'use strict';
const {ground,site,box,road,streets,ublock,bldg,court,tree,people,cars,garage,asset,boat,ZQ,context,pickA,AGEO}=K;
let M;
const gen=(p,R)=>{ground({water:110});site(440,200,0,0,'site');
 const XS=[-215,-130,-45,45,130,215];streets(XS,[-60,40],-215,215,-60,40,6.4,{park:true});
 for(let i=0;i<XS.length-1;i++){const a=XS[i],b=XS[i+1],cx=(a+b)/2,w=b-a-14,code='W'+(i+1);
  /* kept warehouse frame: long low plinth with workshops, courtyard cut through, new homes on top */
  const dd=86,cz=-10;bldg({x:cx,z:cz-dd/2+12,w,d:24,fl:2,fh:5,use:'work',mat:'concrete',win:'strip',balc:'none',roof:'green',name:`Warehouse ${code} · workshops`,shop:true,both:true,label:i===2});
  bldg({x:cx,z:cz+dd/2-12,w,d:24,fl:2,fh:5,use:'work',mat:'concrete',win:'strip',balc:'none',roof:'green',name:`Warehouse ${code} · makers`,shop:true,both:true});
  court(cx,cz,w-4,dd-50,0);
  let x=a+8;while(x<b-12){const pw=12+R()*12;bldg({x:x+pw/2,z:cz-dd/2+12,y0:10.2,w:pw-.1,d:16,fl:2+((R()*4)|0),use:'res',mat:pickA(R,['timber','zinc','brick','render']),roof:pickA(R,['gable_x','flat','pv','terrace']),name:'New homes on the warehouse roof'});x+=pw}
  x=a+8;while(x<b-12){const pw=12+R()*12;bldg({x:x+pw/2,z:cz+dd/2-12,y0:10.2,w:pw-.1,d:16,fl:2+((R()*4)|0),use:'res',mat:pickA(R,['timber','zinc','brick']),roof:pickA(R,['gable_x','saw','green']),name:'New homes on the warehouse roof'});x+=pw}}
 /* loading yards become squares along the dock */
 box(M.L.ground,'stone',0,.13,78,430,.1,40,{edge:false});ZQ('Dock promenade · former loading yards',0,78,430,40);
 for(let x=-200;x<=200;x+=14)tree(x,92,.85,'tree_plane');people(100,0,78,420,30);
 if(AGEO.cafe_set)for(let k=0;k<20;k++)asset(k%5?'cafe_set':'kiosk',-190+k*20,.15,70,0,1,pickA(R,[0x8a3a2a,0x2f4a3a,0xd8cfbf,0x3a4a6a]));
 if(AGEO.containers===undefined)for(let k=0;k<6;k++)box(M.L.building,'steel',-150+k*60,1.3,64,6,2.6,2.4,{edge:false});
 for(let k=0;k<10;k++)boat(-180+k*40,124+(k%2)*6,0,10+R()*10);
 /* new rows south of the street */
 ublock({cx:-130,cz:-88,w:150,d:28,type:'rows',code:'R'});ublock({cx:90,cz:-88,w:230,d:28,type:'open',fl:[4,6],code:'R2'});
 garage(-190,-90,36,22,4,'Mobility hub');road(0,-112,520,10,{park:true});cars(12,-240,240,-112,0,{lane:2});
 context(280,520,50,8,22,(x,z)=>z<-130);M.R1=220;M.cy=6};
return function(p,R){M=K.M;gen(p,R);};
});

/* Debnath Studio planting: trees grown in code (trunk, limbs and twigs that follow the crown), leaves from scanned foliage.
   Each species keeps the height and spread of the tree it replaces, so every garden stays as it was designed. */
(function(){'use strict';const T=window.THREE,X=window.GFX;if(!T||!X)return;
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
/* crown shapes: radius of the crown (0..1 of the half spread) at height k (0..1 of the crown) */
const SH={round:k=>Math.sqrt(Math.max(0,1-(2*k-.86)**2/1.3))*(.92+.08*Math.sin(k*9)),oval:k=>Math.pow(Math.sin(PI*Math.min(1,k*.92+.06)),.62),cone:k=>Math.pow(1-k,.82)*Math.min(1,k*9+.35),column:k=>Math.pow(Math.sin(PI*(k*.86+.12)),.5)*(1-.45*k),umbrella:k=>Math.sqrt(Math.max(0,1-k*k))*Math.min(1,.35+k*3.2),spread:k=>Math.pow(Math.sin(PI*Math.min(1,k*.80+.13)),.5)};
/* name: height, spread, crown base, shape, tile, clusters, cards per cluster, card size, trunk radius, options */
const SP={tree_lime:[11.2,7.3,.20,'oval',1,190,6,1.25,.19],tree_oak:[11.8,11.3,.17,'spread',0,260,6,1.5,.34],tree_plane:[15.3,12,.2,'round',0,300,6,1.65,.33],tree_maple:[9.2,7.6,.2,'round',0,180,6,1.25,.18],
 tree_birch:[12.7,4.9,.22,'oval',1,150,5,1.05,.11,{bark:1,droop:.5}],tree_cherry:[5.9,4.9,.26,'round',5,120,6,.85,.12],tree_street_young:[6.3,2.8,.32,'oval',1,64,6,.72,.055],tree_poplar:[17.5,2.7,.08,'column',1,190,5,1.0,.17,{up:1}],
 tree_willow:[8.7,8.8,.22,'round',7,150,5,1.35,.27,{weep:1}],tree_cypress:[11,1.8,.04,'column',3,170,6,.62,.12,{up:1.2}],tree_stonepine:[9.5,13.2,.70,'umbrella',2,250,6,1.35,.27,{flat:1}],tree_pine:[15.6,6.8,.42,'spread',2,170,6,1.35,.2],tree_spruce:[15.1,5.9,.07,'cone',3,260,5,1.15,.17,{tier:1}],
 shrub_round:[1.6,2.1,0,'round',1,46,6,.62,.02,{bush:1}],shrub_flowering:[1.3,2.1,0,'round',5,44,6,.58,.02,{bush:1}],leafball:[2,2,0,'ball',1,34,5,.92,0,{bush:1,ball:1}],hedge_unit:[1.3,1.3,0,'box',1,54,6,.52,0,{bush:1}]};
SH.ball=k=>Math.sqrt(Math.max(0,1-(2*k-1)**2));
const uvOf=t=>[(t%4)/4,t<4?.5:0];
function make(name){const d=SP[name],[H,Wd,cb,sh,tile,nC,nK,cs,tr,o0]=d,o=o0||{},R=rng(name.length*977+name.charCodeAt(name.length-1)*131+name.charCodeAt(5)*17),P=[],N=[],U=[],C=[],I=[],BP=[],BN=[],BU=[],BI=[];
 const y0=cb*H,hc=H-y0,rw=Wd/2,cy=o.flat?y0-hc*.3:y0+hc*.42,f=SH[sh],cl=[],lob=[...Array(9)].map(()=>[R()*6.28,R()*1,.12+R()*.16]);
 const env=(a,k)=>{let r=sh==='box'?1:f(k);for(const [b,q,s] of lob){const da=Math.cos(a-b);r*=1+(o.ball||o.up||sh==='box'?.2:1)*s*(Math.max(0,da)**3*Math.exp(-((k-q)**2)*22)-.12)}return Math.max(.05,r)*rw};
 for(let i=0;i<nC;i++){let k=(i+.5)/nC;k=o.tier?1-Math.sqrt(1-k*.98):o.flat?Math.pow(k,.75):k;const a=i*2.39996+R()*.5,sr=o.bush||o.up?.72+.22*R():Math.pow(.22+.78*R(),.42);let r=env(a,k)*sr-cs*.18,y=y0+hc*k*.97;if(o.tier){const tq=Math.round(k*13)/13;y=y0+hc*tq+.18*R()-r*.16}
  let x=Math.cos(a)*r,z=Math.sin(a)*r;if(sh==='box'){const s=.5*Wd*.86;x=(R()-.5)*2*s;z=(R()-.5)*2*s;if(R()<.8){const q=R()*3|0;if(q===0)x=Math.sign(x)*s;else if(q===1)z=Math.sign(z)*s;else y=H*.9}}
  if(r>-.2)cl.push(V(x,o.ball?y-1:y,z))}
 /* leaves: cards fan outwards from every cluster; the normals are those of the whole crown so it shades as one soft volume */
 const up=V(0,1,0),q=new T.Quaternion(),A=V(),B=V(),D=V(),nn=V(),cc=V(0,o.ball?0:cy,0),uv0=uvOf(tile),tg=V();
 for(const c of cl){D.copy(c).sub(cc);D.y*=o.flat?2.2:1;const dl=D.length()||1;D.divideScalar(dl);const depth=Math.min(1,Math.hypot(c.x,c.z)/Math.max(.4,env(Math.atan2(c.z,c.x),Math.min(1,Math.max(0,(c.y-(o.ball?-1:y0))/hc))))),ao=(.36+.64*depth**1.6)*(.72+.28*Math.min(1,Math.max(0,(c.y-(o.ball?-1:y0))/hc)*1.3));
  for(let j=0;j<nK;j++){const s=cs*(.72+.56*R());tg.set(R()*2-1,R()*2-1,R()*2-1).normalize();
   if(o.weep){A.set(D.x*.35+tg.x*.25,-1,D.z*.35+tg.z*.25).normalize()}else if(o.up){A.copy(D).multiplyScalar(.45).addScaledVector(tg,.45);A.y+=o.up;A.normalize()}else if(o.tier){A.set(D.x+tg.x*.4,-.10+tg.y*.12,D.z+tg.z*.4).normalize()}else{A.copy(D).addScaledVector(tg,.85);A.y+=o.droop?-.4*o.droop:.12;A.normalize()}
   B.crossVectors(A,o.tier||o.flat?(tg.multiplyScalar(.35).add(up)):tg).normalize();nn.crossVectors(B,A).normalize();if(nn.dot(D)<0)nn.negate();
   const ln=o.weep?s*1.7:s,wd=(o.weep?s*.8:s)*.5,b=P.length/3,ox=c.x+tg.x*s*.22,oy=c.y+tg.y*s*.15,oz=c.z+tg.z*s*.22,bend=(R()-.3)*.35*s;
   for(const [i0,v] of[[-1,0],[1,0],[-1,.5],[1,.5],[-1,1],[1,1]]){const bz=-bend*v*v,px=ox+A.x*(v-.28)*ln+B.x*i0*wd+nn.x*bz,py=oy+A.y*(v-.28)*ln+B.y*i0*wd+nn.y*bz-(o.weep?0:v*v*s*.08),pz=oz+A.z*(v-.28)*ln+B.z*i0*wd+nn.z*bz;P.push(px,Math.max(o.ball?-1.05:.02,py),pz);
    const wx=px-cc.x,wy=(py-cc.y)*(o.flat?2.2:1.1),wz=pz-cc.z,wl=Math.hypot(wx,wy,wz)||1;let mx=wx/wl+nn.x*.42,my=wy/wl+nn.y*.42+.12,mz=wz/wl+nn.z*.42;const ml=Math.hypot(mx,my,mz)||1;N.push(mx/ml,my/ml,mz/ml);U.push(uv0[0]+(i0*.5+.5)*.25*.985+.002,uv0[1]+v*.5*.985+.004);const a=ao*(.82+.18*v)*(.9+.2*R());C.push(a,a,a)}
   I.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4,b+3,b+5,b+4)}}
 /* wood: every cluster reaches back to the nearest limb already grown; limbs thicken by the number of twigs they carry */
 if(tr>.03){const nodes=[],nT=o.flat?7:9,lean=(R()-.5)*(o.flat?.9:.35),top=o.tier||o.up?.96:o.flat?.86:.62,TY=o.flat?y0+hc*.25:y0+hc*top;for(let i=0;i<=nT;i++){const t=i/nT;nodes.push({p:V(Math.sin(t*2.6)*lean*t*1.1,TY*t,Math.sin(t*3.4+1)*lean*t*.8),par:i-1,w:0})}
  const add=(i,w)=>{while(i>=0){nodes[i].w+=w;i=nodes[i].par}};const order=cl.map((c,i)=>[c,Math.hypot(c.x,c.z)+Math.abs(c.y-y0)*.25]).sort((a,b)=>a[1]-b[1]);let cnt=0;
  for(const [c] of order){if(o.up&&cnt++%4)continue;let bi=1,bd=1e9;for(let i=1;i<nodes.length;i++){const n=nodes[i];if(n.d>5)continue;const dx=c.x-n.p.x,dy=c.y-n.p.y,dz=c.z-n.p.z,e=Math.hypot(dx,dy,dz)+(dy<0?-dy*1.6:0)+(n.d||0)*.12;if(e<bd){bd=e;bi=i}}
   const n=nodes[bi],L=n.p.distanceTo(c),m=n.p.clone().lerp(c,.5);m.y+=(o.flat?-.02:-.06)*L+(R()-.5)*.12*L;m.x+=(R()-.5)*.14*L;m.z+=(R()-.5)*.14*L;const dd=(n.d||0);nodes.push({p:m,par:bi,w:0,d:dd+(L>.8?1:0)});nodes.push({p:c.clone(),par:nodes.length-1,w:0,d:dd+1});add(nodes.length-1,1)}
  const W=nodes[0].w||1,rad=n=>Math.max(.012*Math.sqrt(H/8),tr*Math.pow(Math.max(.4,n.w)/W,.46));
  const ring=(p,dir,r,sg,v)=>{const b=BP.length/3;q.setFromUnitVectors(up,dir);for(let i=0;i<=sg;i++){const a=i/sg*2*PI;A.set(Math.cos(a),0,Math.sin(a)).applyQuaternion(q);BP.push(p.x+A.x*r,p.y+A.y*r,p.z+A.z*r);BN.push(A.x,A.y,A.z);BU.push(i/sg,v)}return b};
  nodes.forEach((n,i)=>{if(n.par<0)return;const p=nodes[n.par],thick=rad(p.d==null&&n.d!=null?n:p),r1=rad(n),dir=n.p.clone().sub(p.p);const L=dir.length();if(L<.02)return;dir.divideScalar(L);if(r1<.02&&n.w<1.5&&R()<.35)return;const sg=thick>.1?9:thick>.04?6:4,flare=n.par===0?1.55:1;const a=ring(p.p,dir,(n.d!=null?Math.min(thick,r1*1.5):thick)*flare,sg,0),b=ring(n.p,dir,r1*(n.d!=null&&n.w<=1?.5:1),sg,1);for(let k=0;k<sg;k++)BI.push(a+k,b+k,a+k+1,a+k+1,b+k,b+k+1)})}
 const g=new T.BufferGeometry(),nL=P.length/3,k=BP.length/3,CB=new Array(k*3).fill(1);
 g.setAttribute('position',new T.Float32BufferAttribute(P.concat(BP),3));g.setAttribute('normal',new T.Float32BufferAttribute(N.concat(BN),3));g.setAttribute('uv',new T.Float32BufferAttribute(U.concat(BU),2));g.setAttribute('color',new T.Float32BufferAttribute(C.concat(CB),3));g.setIndex(I.concat(BI.map(i=>i+nL)));
 g.addGroup(0,I.length,0);if(BI.length)g.addGroup(I.length,BI.length,1);g.userData.plant=o.bark?2:1;g.computeBoundingSphere();g.computeBoundingBox();return g}
/* small ground plants: crossed cards */
function tuft(name){const S={grass_tuft:[7,.62,.62,6],wildflowers:[9,.62,.62,6],reeds_clump:[14,1.3,2.2,6]}[name],R=rng(name.length*31),P=[],N=[],U=[],C=[],I=[],[n,w,h,t]=S;
 const card=(x,z,a,w,h,t,y=0)=>{const u=uvOf(t),b=P.length/3,c=Math.cos(a)*w/2,s=Math.sin(a)*w/2,lx=(R()-.5)*h*.4,lz=(R()-.5)*h*.4;for(const [i,v] of[[-1,0],[1,0],[-1,1],[1,1]]){P.push(x+c*i+lx*v,y+h*v,z+s*i+lz*v);const nx=x*.5,nz=z*.5,l=Math.hypot(nx,1,nz);N.push(nx/l,1/l,nz/l);U.push(u[0]+(i*.5+.5)*.25*.985+.002,u[1]+v*.5*.985+.004);const k=.42+.58*v;C.push(k,k,k)}I.push(b,b+1,b+2,b+1,b+3,b+2)};
 for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*w*.45;card(Math.cos(a)*r,Math.sin(a)*r,R()*3.14,w*(.8+R()*.5),h*(.7+R()*.5),t)}
 if(name==='wildflowers')for(let i=0;i<9;i++){const a=R()*6.28,r=Math.sqrt(R())*.5;card(Math.cos(a)*r,Math.sin(a)*r,R()*3.14,.2,.2,5,.32+R()*.24)}
 const g=new T.BufferGeometry();[['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]].forEach(([k,a,n])=>g.setAttribute(k,new T.Float32BufferAttribute(a,n)));g.setIndex(I);g.addGroup(0,I.length,0);g.userData.plant=1;g.computeBoundingSphere();g.computeBoundingBox();return g}
/* date palm: a ringed trunk and arching fronds */
function palm(){const H=11.5,R=rng(77),P=[],N=[],U=[],C=[],I=[],BP=[],BN=[],BU=[],BI=[],u=uvOf(4),y=H-1.9;
 for(let f=0;f<46;f++){const a=f*2.39996,el=1.25-1.75*(f/46),L=3.5*(.85+.3*R()),w=.62,b0=P.length/3,n=7,ca=Math.cos(a),sa=Math.sin(a);let px=0,py=0,e=el;for(let i=0;i<=n;i++){const v=i/n;for(const s of[-1,1]){const lift=.16*(1-Math.abs(s)*1)*0,x=px*ca-sa*s*w*(.55+.45*Math.sin(PI*Math.min(1,v+.12))),z=px*sa+ca*s*w*(.55+.45*Math.sin(PI*Math.min(1,v+.12)));P.push(x,y+py-.12,z);const nx=-Math.sin(e)*ca*.6,nz=-Math.sin(e)*sa*.6,ny=Math.cos(e)+.35,l=Math.hypot(nx,ny,nz)||1;N.push(nx/l,ny/l,nz/l);U.push(u[0]+(s*.5+.5)*.246+.002,u[1]+v*.49+.005);const k=.5+.5*v;C.push(k,k,k)}
   px+=Math.cos(e)*L/n;py+=Math.sin(e)*L/n;e-=.20+.05*i}
  for(let i=0;i<n;i++){const b=b0+i*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}}
 const sg=12,rn=34;for(let i=0;i<=rn;i++){const t=i/rn,r=(.27-.07*t)*(1+.09*(i%2))+(t<.05?.12*(1-t*20):0);for(let k=0;k<=sg;k++){const a=k/sg*2*PI;BP.push(Math.cos(a)*r+Math.sin(t*2)*.16,t*(H-1.8),Math.sin(a)*r);BN.push(Math.cos(a),0,Math.sin(a));BU.push(k/sg,t)}}
 for(let i=0;i<rn;i++)for(let k=0;k<sg;k++){const a=i*(sg+1)+k;BI.push(a,a+sg+1,a+1,a+1,a+sg+1,a+sg+2)}
 const g=new T.BufferGeometry(),nL=P.length/3;g.setAttribute('position',new T.Float32BufferAttribute(P.concat(BP),3));g.setAttribute('normal',new T.Float32BufferAttribute(N.concat(BN),3));g.setAttribute('uv',new T.Float32BufferAttribute(U.concat(BU),2));g.setAttribute('color',new T.Float32BufferAttribute(C.concat(new Array(BP.length).fill(1)),3));g.setIndex(I.concat(BI.map(i=>i+nL)));g.addGroup(0,I.length,0);g.addGroup(I.length,BI.length,1);g.userData.plant=1;g.computeBoundingSphere();g.computeBoundingBox();return g}
const LIST=[...Object.keys(SP),'grass_tuft','wildflowers','reeds_clump','tree_palm'],GC={};
const geo=n=>GC[n]||(GC[n]=SP[n]?make(n):n==='tree_palm'?palm():tuft(n));
/* own leaf colour of each species, multiplied over the scan */
const TINT={tree_lime:[1.0,1.12,.95],tree_oak:[.82,.98,.85],tree_plane:[1.0,1.1,.95],tree_maple:[.95,1.06,.9],tree_birch:[1.12,1.2,.9],tree_cherry:[1.12,.98,1.0],tree_poplar:[1,1.12,1],tree_willow:[1.15,1.22,.95],tree_cypress:[.86,.9,.72],tree_stonepine:[.98,1.05,.88],tree_pine:[.92,1,.95],tree_spruce:[.92,1,1],tree_palm:[.85,.95,.85],shrub_flowering:[1.05,.9,.95],grass_tuft:[1,1.05,.95]};
const MC={};
function mats(n,real,G){const k=n+(real?'r':'m');if(MC[k])return MC[k];const map=X.load('assets/tex/leaf.webp',true),t=TINT[n]||[1,1.05,1];
 const lf=new T.MeshStandardMaterial({map,alphaTest:.42,side:T.DoubleSide,roughness:.72,metalness:0,vertexColors:true,color:0xffffff});lf.alphaToCoverage=true;lf.defines=Object.assign(lf.defines,{AL_LEAF:1,AL_WIND:real?'1.':'0.'});if(!real)lf.defines.AL_WHITE=1;if(real)lf.color.setRGB(t[0]*1.5,t[1]*1.5,t[2]*1.5);
 lf.userData.role='asset';const bk=new T.MeshStandardMaterial({color:real?(G.userData.plant===2?0xd8d4cc:n==='tree_stonepine'||n==='tree_pine'?0x8a5f44:n==='tree_plane'?0x9a9078:0x6e5c4c):0xe6e2da,roughness:.95});if(real){X.pbr(bk,'trunk')}bk.color.convertSRGBToLinear();bk.defines.AL_BARK=1;if(real)bk.defines.AL_WIND='0.';bk.userData.role='asset';
 return MC[k]=G.groups.length>1?[lf,bk]:[lf]}
X.plants={LIST,geo,mats,has:n=>LIST.includes(n)}})();

/* Debnath Studio rendering core (v7): physical sky, image-based light, two-step sun shadows, baked light volumes, scanned PBR materials,
   ambient occlusion, bloom, filmic colour and the accumulating photo mode. three.js r188, WebGL 2. */
(function(){'use strict';const T=window.THREE;if(!T)return;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mixN=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const low=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||(navigator.hardwareConcurrency||8)<4;
const tex3=(d,w,h,dp)=>{const t=new T.Data3DTexture(d,w,h,dp);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.ClampToEdgeWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t};
const V3=(x,y,z)=>new T.Vector3(x,y,z);
/* uniforms shared by every lit material */
const GU={alTime:{value:0},alWind:{value:0},alNear:{value:0},alV0:{value:tex3(new Uint8Array([128,128,128,255]),1,1,1)},alV1:{value:tex3(new Uint8Array([0,0,0,0]),1,1,1)},alV2:{value:tex3(new Uint8Array([0,0,0,0]),1,1,1)},alVox:{value:V3(.5,.5,.5)},
 alVMin:{value:V3()},alVInv:{value:V3(1,1,1)},alVOn:{value:0},alBounce:{value:V3()},alLampE:{value:V3()},alFogP:{value:V3(1e5,0,0)},alSunDir:{value:V3(0,1,0)},alSunHaze:{value:new T.Color(0,0,0)},tDt:{value:null},alNight:{value:0},alPhoto:{value:0},alDay:{value:V3(1,1,1)}};

/* ---------------------------------------------------------------- shader patches: applied once, to every MeshStandard / MeshPhysical material */
const VS_DECL='varying vec3 vWP;varying vec3 vWN;\n#ifdef AL_GRAIN\nvarying vec3 vLong;\n#endif\nuniform float alTime,alWind;\n#include <common>';
const VS_WIND=`#include <begin_vertex>
#ifdef AL_WIND
 {vec3 ip=vec3(0.);
 #ifdef USE_INSTANCING
  ip=instanceMatrix[3].xyz;
 #endif
  float hh=max(0.,position.y),ph=ip.x*.13+ip.z*.17;float g=.6+.4*sin(alTime*.37+ph);
  vec2 sway=vec2(sin(alTime*1.1+ph),cos(alTime*.83+ph*1.3))*.012*hh*g;vec2 fl=vec2(sin(alTime*3.7+position.x*5.+position.y*3.),cos(alTime*4.3+position.z*5.))*.018*AL_WIND;
  transformed.xz+=(sway+fl)*alWind;transformed.y+=fl.x*.5*alWind;}
#endif`;
const VS_WP=`#include <worldpos_vertex>
{vec4 alp=vec4(transformed,1.);vec3 aln=objectNormal;
#ifdef USE_INSTANCING
 alp=instanceMatrix*alp;mat3 im3=mat3(instanceMatrix);aln/=vec3(dot(im3[0],im3[0]),dot(im3[1],im3[1]),dot(im3[2],im3[2]));aln=im3*aln;
#endif
 mat3 mm3=mat3(modelMatrix);aln/=vec3(dot(mm3[0],mm3[0]),dot(mm3[1],mm3[1]),dot(mm3[2],mm3[2]));
 vWP=(modelMatrix*alp).xyz;vWN=normalize(mm3*aln);
#ifdef AL_GRAIN
 mat3 gm=mm3;
 #ifdef USE_INSTANCING
  gm=mm3*mat3(instanceMatrix);
 #endif
 vec3 gl=vec3(length(gm[0]),length(gm[1]),length(gm[2]));vLong=gl.x>gl.y*1.6&&gl.x>gl.z?gm[0]/gl.x:gl.z>gl.y*1.6&&gl.z>gl.x?gm[2]/gl.z:gl.y>1.6*max(gl.x,gl.z)?gm[1]/gl.y:vec3(0.);
#endif
}`;
const FS_DECL=()=>`#include <common>
varying vec3 vWP;varying vec3 vWN;
uniform highp sampler3D alV0,alV1,alV2;uniform vec3 alVox;uniform vec3 alVMin,alVInv,alBounce,alLampE,alFogP,alSunDir,alSunHaze;uniform float alVOn,alNear,alPhoto;
float alH(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float alNo(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(alH(i),alH(i+vec2(1,0)),f.x),mix(alH(i+vec2(0,1)),alH(i+vec2(1,1)),f.x),f.y);}
#ifdef AL_GRAIN
varying vec3 vLong;
#endif
#ifdef AL_PBR
uniform sampler2D tAl,tNr,tDt;
#ifdef AL_TOP
uniform sampler2D tAl2,tNr2;
#endif
uniform float alSc,alNs,alRb,alRm,alMac,alGrd,alAnti;
vec3 alT,alB,alNw,alTN;float alRgh;
#endif${FS_WINFN}`;
/* scanned texture mapping without UVs: walls use the horizontal direction of the face (snapped, so curved walls keep a straight weave), floors use the plan */
const FS_MAP=`#ifdef AL_PBR
 vec3 alN=normalize(vWN);vec2 alUV;
 if(abs(alN.y)>alGrd){alT=vec3(1.,0.,0.);alB=vec3(0.,0.,-1.);alUV=vec2(vWP.x,-vWP.z);}
 else{float an=atan(alN.z,alN.x),st=.19634954;an=floor(an/st+.5)*st;alT=vec3(-sin(an),0.,cos(an));float sl=sqrt(max(1.-alN.y*alN.y,.01));alB=vec3(0.,1.,0.);alUV=vec2(dot(vWP,alT),vWP.y/sl);}
 #ifdef AL_TRI
 vec3 tw=pow(abs(alN),vec3(5.));tw/=tw.x+tw.y+tw.z;{vec3 sg=sign(alN+1e-5);vec2 ua=vec2(vWP.z*-sg.x,vWP.y)*alSc,ub=vec2(vWP.x*sg.z,vWP.y)*alSc+.37,uc=vWP.xz*alSc;
  vec4 a=texture2D(tAl,ua)*tw.x+texture2D(tAl,ub)*tw.z+texture2D(tAl,uc)*tw.y;vec4 ma=texture2D(tNr,ua),mb=texture2D(tNr,ub),mc=texture2D(tNr,uc);float mc2=alNo(vWP.xz*.05+vWP.y*.03)*.5+alNo(vWP.xz*.21+vWP.y*.17+9.)*.5;
  diffuseColor.rgb*=a.rgb*2.*(1.+(mc2-.5)*alMac);alRgh=clamp(alRb+dot(vec3(ma.b,mc.b,mb.b),tw)*alRm,.04,1.);vec2 na=(ma.xy*2.-1.)*alNs,nb=(mb.xy*2.-1.)*alNs,nc=(mc.xy*2.-1.)*alNs;
  alTN=normalize(alN+(vec3(0.,na.y,-sg.x*na.x)*tw.x+vec3(sg.z*nb.x,nb.y,0.)*tw.z+vec3(nc.x,0.,-nc.y)*tw.y));}
 #else
 #ifdef AL_GRAIN
 if(abs(dot(vLong,alT))>abs(dot(vLong,alB))+.1){vec3 q=alT;alT=-alB;alB=q;alUV=vec2(-alUV.y,alUV.x);}
 #endif
 vec2 u1=alUV*alSc;vec4 alA,alM;
 #ifdef AL_TOP
 if(abs(alN.y)>.6){alA=texture2D(tAl2,u1);alM=texture2D(tNr2,u1);}else
 #endif
 {alA=texture2D(tAl,u1);alM=texture2D(tNr,u1);}
 if(alAnti>.5){vec2 u2=vec2(u1.y,-u1.x)*.37+17.3;float k=smoothstep(.35,.65,alNo(alUV*alSc*.55+3.1));vec4 a2=texture2D(tAl,u2),m2=texture2D(tNr,u2);m2.xy=vec2(1.-m2.y,m2.x);alA=mix(alA,a2,k);alM=mix(alM,m2,k);}
 {float mc=alNo(alUV*.045)*.5+alNo(alUV*.17+9.)*.3+alNo(alUV*.6+4.)*.2;alA.rgb*=1.+(mc-.5)*alMac;}
 diffuseColor.rgb*=alA.rgb*2.;alRgh=clamp(alRb+alM.b*alRm,.04,1.);
 vec2 nxy=(alM.xy*2.-1.)*alNs;{float nr=1.-smoothstep(1.2,11.,length(vWP-cameraPosition));if(nr>0.){vec3 dt=texture2D(tDt,alUV*2.6).xyz;
 #ifdef AL_GRAIN
 nr*=.35;
 #endif
 diffuseColor.rgb*=1.+(dt.z-.5)*.55*nr;alRgh=clamp(alRgh+(dt.z-.5)*.25*nr,.04,1.);nxy+=(dt.xy*2.-1.)*.45*nr;}}alNw=vec3(nxy,sqrt(max(0.,1.-dot(nxy,nxy))));
 #endif
#else
 #include <map_fragment>
 #ifdef AL_LEAF
  {float lod=log2(max(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*2048.,1.));diffuseColor.a*=1.+max(0.,lod-.5)*.28;float lg=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(vec3(lg),diffuseColor.rgb,.74);}
  #ifdef AL_WHITE
   diffuseColor.rgb=vec3(.86,.87,.83);
  #endif
 #endif
#endif`;
/* windows: a room is traced behind every pane (interior mapping), some of them lit after dark; clear glass: what you see through it, plus the true mirror share on top */
const FS_WINFN=`
#ifdef AL_WIN
uniform float alNight;uniform vec3 alDay;
vec3 alRoom(vec3 P,vec3 D,vec3 N){vec3 t=normalize(vec3(-N.z,0.,N.x)+1e-4);vec2 uv=vec2(dot(P,t)/3.6,P.y/3.2);vec2 c=floor(uv),f=uv-c;float id=alH(c+floor(vec2(dot(P,N)*.23,N.x*3.))),id2=alH(c.yx+4.7);
 vec3 d=vec3(dot(D,t)/3.6,D.y/3.2,max(-dot(D,N),.02)/(4.+3.*id2));vec3 m=vec3(d.x>0.?(1.-f.x)/d.x:-f.x/d.x,d.y>0.?(1.-f.y)/d.y:-f.y/d.y,1./d.z);float k=min(m.x,min(m.y,m.z));vec3 h=vec3(f+d.xy*k,d.z*k);
 vec3 wall=mix(vec3(.62,.57,.50),mix(vec3(.55,.60,.62),vec3(.70,.62,.52),id2),id);vec3 al;
 if(k==m.z){al=wall;float pic=step(abs(h.x-.35-.3*id2),.13)*step(abs(h.y-.55),.13);al=mix(al,vec3(.25+.4*id,.3,.35*id2+.1),pic);al=mix(al,vec3(.32,.22,.15),step(h.y,.24)*step(.12,h.x)*step(h.x,.12+.5*id2+.2));}
 else if(k==m.y)al=d.y>0.?vec3(.78):mix(vec3(.38,.26,.17),vec3(.45,.43,.40),step(.6,id2));else al=wall*.9;
 if(k!=m.y){float cu=step(.55,id)*(step(h.x,.12)+step(.88,h.x))*step(h.z,.12);al=mix(al,vec3(.75,.72,.66),cu);}
 float dep=exp(-h.z*2.1);float on=step(.42,id)*alNight;float lamp=.35+.9*exp(-6.*length(vec2(h.x-.5,h.y-.95)));
 return al*(alDay*dep*.30+on*lamp*mix(vec3(1.,.62,.30),vec3(1.,.80,.56),id2)*1.5);}
#endif`;
const FS_WIN=`#include <emissivemap_fragment>
#ifdef AL_WIN
 {vec3 wn=normalize(vWN);if(abs(wn.y)<.7){totalEmissiveRadiance+=alRoom(vWP,normalize(vWP-cameraPosition),wn);diffuseColor.rgb*=.12;}}
#endif`;
const FS_OUT=`#ifdef AL_GLASS
 {float nv=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);float F=.04+.96*pow(1.-nv,5.);F=min(1.,F*1.7);float a=diffuseColor.a+(1.-diffuseColor.a)*F;gl_FragColor=vec4((totalDiffuse+totalEmissiveRadiance)*diffuseColor.a+totalSpecular*1.7,a);}
#else
 #include <opaque_fragment>
#endif`;
const FS_ROUGH=`#include <roughnessmap_fragment>
#ifdef AL_PBR
 roughnessFactor=alRgh;
#endif`;
const FS_NORM=`#include <normal_fragment_maps>
#ifdef AL_TRI
 normal=normalize((viewMatrix*vec4(alTN,0.)).xyz);
#elif defined( AL_PBR )
 {vec3 ng=normalize(vWN);
 #ifdef DOUBLE_SIDED
  ng*=float(gl_FrontFacing)*2.-1.;
 #endif
 vec3 tt=normalize(alT-ng*dot(alT,ng)),bb=normalize(alB-ng*dot(alB,ng));vec3 nw=normalize(tt*alNw.x+bb*alNw.y+ng*alNw.z);normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}
#endif
#ifdef AL_LEAF
 normal=normalize((viewMatrix*vec4(normalize(vWN),0.)).xyz);
#endif`;
/* sky light that knows what it can see: the baked volume holds how much sky each point receives and from where, the light bounced by the surfaces around it, and the lamps */
const FS_GI=`#include <lights_fragment_maps>
#if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
 {vec3 nw=normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);
 if(alVOn>0.){vec3 q=(vWP+nw*alVox-alVMin)*alVInv;vec3 e=min(q,1.-q);float w=clamp(min(min(e.x,e.y),e.z)*16.,0.,1.)*alVOn;
  if(w>0.){q=q.xzy;vec4 a=texture(alV0,q);float sb=texture(alV1,q).r,lp=texture(alV2,q).r;lp*=lp*2.8;float kn=max(a.w+2.*dot(a.xyz,nw),0.);
   vec3 bd=normalize(a.xyz+nw*.12+vec3(0.,.06,0.));vec3 skyE=getIBLIrradiance(normalize((viewMatrix*vec4(bd,0.)).xyz))*kn/(.55+.45*bd.y);
   vec3 bnc=alBounce*(sb*sb*.8+sb*.2)*(.70-.30*nw.y)*.52+getIBLIrradiance(vec3(0.,1.,0.))*(.030+a.w*.20*(1.-nw.y));vec3 lmp=lp*alLampE*(.8+.2*nw.y);vec3 gi=(alPhoto>.5?vec3(0.):skyE)+bnc+lmp;
   irradiance=mix(irradiance,gi,w);
  #ifdef RE_IndirectSpecular
   vec3 rw=normalize((vec4(reflect(-geometryViewDir,geometryNormal),0.)*viewMatrix).xyz);float so=smoothstep(.10,.62,a.w+2.*dot(a.xyz,rw));so=mix(so,1.,smoothstep(.42,.5,a.w)*.8);
   radiance=mix(radiance,mix((bnc+lmp+skyE*.35)*.32,radiance,so),w);
  #endif
  }}
  else if(alPhoto>.5)irradiance=getIBLIrradiance(vec3(0.,1.,0.))*.06*(1.-nw.y);
 #ifdef AL_LEAF
  irradiance*=1.15;
 #endif
 }
#endif`;
const FS_SH2=`#include <shadowmap_pars_fragment>
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
float alSun(){vec3 c=vDirectionalShadowCoord[1].xyz;vec2 e=abs(c.xy-.5);float k=(1.-smoothstep(.44,.495,max(e.x,e.y)))*alNear*step(c.z,1.);float f=1.,n=1.;
 if(k<1.)f=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
 if(k>0.)n=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowIntensity,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
 return mix(f,n,k);}
#endif`;
const FS_FOG=`#ifdef USE_FOG
 {float d=vFogDepth;float h=max(vWP.y-alFogP.y,0.);float f=1.-exp(-pow(d/alFogP.x,1.35)*exp(-h*alFogP.z));vec3 vd=normalize(vWP-cameraPosition);float s=pow(max(dot(vd,alSunDir),0.),6.);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+alSunHaze*s,clamp(f,0.,1.));}
#endif`;
function patchDir(src){/* only light 0 lights the scene; light 1 just carries the near shadow map */
 const a='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
 if(src.indexOf(a)<0)console.warn('gfx: shadow patch point not found');
 return src.replace(a,`#if NUM_DIR_LIGHT_SHADOWS > 1
  #if UNROLLED_LOOP_INDEX == 0
  directLight.color *= ( directLight.visible && receiveShadow ) ? alSun() : 1.0;
  #else
  if(alPhoto>.5){float nl=dot(geometryNormal,directLight.direction);
   #ifdef AL_LEAF
    nl=abs(nl)*.75;
   #endif
   if(nl>0.)reflectedLight.directDiffuse+=directLight.color*nl*RECIPROCAL_PI*material.diffuseContribution*(receiveShadow?getShadow(directionalShadowMap[1],directionalLightShadow.shadowMapSize,1.,directionalLightShadow.shadowBias,1.,vDirectionalShadowCoord[1]):1.);}
  directLight.color *= 0.;
  #endif
 #else
 ${a}
 #endif`)}
T.ShaderChunk.lights_fragment_begin=patchDir(T.ShaderChunk.lights_fragment_begin);
for(const k of['standard','physical']){const L=T.ShaderLib[k];
 L.vertexShader=L.vertexShader.replace('#include <common>',VS_DECL).replace('#include <begin_vertex>',VS_WIND).replace('#include <worldpos_vertex>',VS_WP).replace('#include <color_vertex>',`#if defined( AL_LEAF ) || defined( AL_BARK )
 vColor=vec4(1.);
 #ifdef USE_COLOR
  vColor.rgb*=color.rgb;
 #endif
 #if defined( USE_INSTANCING_COLOR ) && defined( AL_LEAF ) && !defined( AL_WHITE )
  {vec3 ic=instanceColor.rgb;float mx=max(ic.r,max(ic.g,ic.b)),mn=min(ic.r,min(ic.g,ic.b)),st=(mx-mn)/max(mx,.001);float l=dot(ic,vec3(.3,.55,.15));float gr=step(ic.r,ic.g*1.05)*step(ic.b,ic.g*1.05);vec3 tn=gr>.5?mix(vec3(1.),ic/max(l,.001)*vec3(.62,.93,.95),.35)*clamp(.75+l*2.2,.7,1.25):ic/max(l,.02)*(.6+l*1.4)*1.25;vColor.rgb*=mix(vec3(1.),tn,smoothstep(.12,.3,st));}
 #endif
#elif defined( AL_PLAIN )
 #if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR )
 vColor=vec4(1.);
 #endif
#else
 #include <color_vertex>
#endif`);
 L.fragmentShader=L.fragmentShader.replace('#include <common>',FS_DECL()).replace('#include <map_fragment>',FS_MAP).replace('#include <roughnessmap_fragment>',FS_ROUGH).replace('#include <normal_fragment_maps>',FS_NORM)
  .replace('#include <emissivemap_fragment>',FS_WIN).replace('#include <opaque_fragment>',FS_OUT).replace('#include <lights_fragment_maps>',FS_GI).replace('#include <shadowmap_pars_fragment>',FS_SH2).replace('#include <fog_fragment>',FS_FOG)
  /* leaves let light through from behind */
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if defined( AL_LEAF ) && NUM_DIR_LIGHTS > 0
 {float bk=max(0.,dot(-geometryNormal,directionalLights[0].direction));float vb=pow(max(0.,dot(-geometryViewDir,directionalLights[0].direction)),3.);float sh=1.;
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
  sh=alSun();
 #endif
  reflectedLight.directDiffuse+=directionalLights[0].color*material.diffuseColor*vec3(1.05,1.25,.45)*(bk*.28+vb*.55)*sh*RECIPROCAL_PI*1.6;}
#endif`)}
const share=sh=>{for(const k in GU)sh.uniforms[k]=GU[k]};
T.MeshStandardMaterial.prototype.onBeforeCompile=share;

/* ---------------------------------------------------------------- scanned materials */
const TL=new T.TextureLoader(),TC={};let AN=4;
const px=(r,g,b,a)=>{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.fillStyle=`rgba(${r},${g},${b},${a})`;x.fillRect(0,0,1,1);return c};let wait=0;
function load(url,srgb){if(TC[url])return TC[url];/* a plain grey stands in until the scan has arrived */const t=new T.Texture(/leaf/.test(url)?px(90,110,60,.9):srgb?px(186,186,186,1):px(128,128,150,1));t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=AN;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;wait++;const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{t.dispose();t.image=im;t.needsUpdate=true;wait--;GFX.dirty=3};im.onerror=()=>{wait--;console.warn('texture',url)};im.src=url;return TC[url]=t}
/* role: [texture, size in metres, mean colour, normal strength, roughness base, roughness from scan, large-scale variation, ground?] */
const PBR={
 timber:['planks',1.9,0xa8713f,1,.18,.72,.18],louvre:['planks',1.9,0xa06a3c,1,.2,.7,.15],shell:['planks',1.9,0xb98251,1,.18,.7,.12],post:['planks',1.4,0x7a5636,1,.3,.6,.1],ftimber:['oldwood',2,0x9a7a58,1,.3,.6,.15],tar:['oldwood',2,0x2c2622,1,.3,.55,.15],
 brick:['brick',1.12,0xa05a42,1.1,.25,.75,.3],fbrick:['brick',1.12,0xa65a3f,1.1,.25,.75,.3],ybrick:['brick',1.12,0xb79a6a,1.1,.25,.75,.3],
 concrete:['concrete',2.7,0xbdb8ae,1.2,.2,.75,.28],core:['concrete',2.7,0x8a8c8e,1.2,.2,.75,.2],slab:['concrete',2.7,0xd2cdc3,.8,.25,.7,.15],plinth:['concrete',2.7,0x6d7074,1,.2,.75,.15],
 stone:['ashlar',1.9,0x9a948a,.8,.25,.7,.3],lioz:['limestone',2.4,0xddd3bf,1,.1,.95,.14],facade:['limestone',2.4,0xe4dccc,.8,.15,.9,.14],
 site:['paving',2,0xb4aea2,1,.12,.85,.3,1],kerb:['concrete',1.2,0xb0aca2,1,.3,.6,.1],road:['asphalt',2.1,0x4b4d50,1.4,.3,.65,.45,1],
 lawn:['grass',2.5,0x5b7a3a,1.2,.75,.25,.55,1],ground:['grass',2.5,0x6b7548,1.2,.8,.2,.6,1],terrain:['grass',2.5,0xffffff,1.2,.8,.2,.35,1],field:['grass',2.5,0x8f955f,1.2,.8,.2,.6,1],heather:['soil',3.2,0x6b5a55,1,.75,.25,.5,1],
 path:['gravel',2.1,0xc9bda2,1,.6,.4,.3,1],sand:['sand',5,0xdcc79a,.9,.7,.3,.3,1],cliff:['rock',9,0xffffff,1.7,.45,.55,.22],rock:['rock',6,0xb7a58b,1.5,.35,.65,.35],
 stucco:['plaster',2,0xe6dccb,1,.55,.4,.2],partition:['plaster',2,0xeeeae1,.5,.6,.35,.08],mass:['plaster',2,0xd9d0c2,.8,.55,.4,.15],
 roof:['seam',2.6,0x70757a,1,0,.95,.12],zinc:['seam',2.6,0x8c969b,1,0,.8,.12],roofdark:['slate',3,0x4a4e54,1,.2,.75,.2],tile:['tile',2.5,0xb0603f,1.1,.3,.65,.2],
 fabric:['linen',.6,0xeee9df,.7,.75,.25,.05],trunk:['bark',1.2,0x6b5644,1.2,.5,.5,.2],hedge:['grass',.8,0x3f5f2e,1.6,.8,.2,.3]};
const METAL={zinc:.75,roof:.45};
function pbr(m,role){if(!GU.tDt.value)GU.tDt.value=load('assets/tex/detail.webp',false);const d=PBR[role];if(!d)return false;m.defines=Object.assign(m.defines||{},{AL_PBR:1});if(role==='cliff'||role==='rock')m.defines.AL_TRI=1;if(/planks|oldwood/.test(d[0]))m.defines.AL_GRAIN=1;const u={tAl:{value:load('assets/tex/'+d[0]+'_a.webp',true)},tNr:{value:load('assets/tex/'+d[0]+'_n.webp',false)},alSc:{value:1/d[1]},alNs:{value:d[3]},alRb:{value:d[4]},alRm:{value:d[5]},alMac:{value:d[6]},alGrd:{value:d[7]?.35:.8},alAnti:{value:/grass|gravel|sand|asphalt|soil|rock|plaster/.test(d[0])?1:0}};
 if(role==='stone'){m.defines.AL_TOP=1;u.tAl2={value:load('assets/tex/paving_a.webp',true)};u.tNr2={value:load('assets/tex/paving_n.webp',false)}}m.userData.pbr=u;m.metalness=METAL[role]||0;m.onBeforeCompile=sh=>{share(sh);for(const k in u)sh.uniforms[k]=u[k]};m.customProgramCacheKey=()=>'alpbr';return true}

/* ---------------------------------------------------------------- the sky: one real atmosphere (Rayleigh + Mie, single scattering), clouds, stars and moon */
const ATM=`const float RE=6371e3,RA=6471e3;const vec3 BR=vec3(5.5e-6,13.0e-6,22.4e-6);const float BM=18e-6,HR=8e3,HM=1.2e3,G=.76;
vec2 rsi(vec3 o,vec3 d,float r){float lo=length(o),a=dot(d,d),b=2.*dot(d,o),c=(lo-r)*(lo+r),k=b*b-4.*a*c;if(k<0.)return vec2(1e5,-1e5);k=sqrt(k);return vec2(-b-k,-b+k)/(2.*a);}
vec3 atm(vec3 r,vec3 s,float I){vec3 o=vec3(0.,RE+60.,0.);vec2 p=rsi(o,r,RA);p.y=min(p.y,p.x>p.y?0.:p.y);float ds=(p.y-max(p.x,0.))/14.,t=max(p.x,0.),oR=0.,oM=0.;vec3 tR=vec3(0.),tM=vec3(0.);
 float mu=dot(r,s),pR=3./(16.*3.14159)*(1.+mu*mu),pM=3./(8.*3.14159)*((1.-G*G)*(mu*mu+1.))/(pow(1.+G*G-2.*mu*G,1.5)*(2.+G*G));
 for(int i=0;i<14;i++){vec3 x=o+r*(t+ds*.5);float h=length(x)-RE,dR=exp(-h/HR)*ds,dM=exp(-h/HM)*ds;oR+=dR;oM+=dM;float js=rsi(x,s,RA).y/6.,jt=0.,jR=0.,jM=0.;for(int j=0;j<6;j++){vec3 y=x+s*(jt+js*.5);float jh=length(y)-RE;jR+=exp(-jh/HR)*js;jM+=exp(-jh/HM)*js;jt+=js;}
  vec3 a=exp(-(BM*(oM+jM)+BR*(oR+jR)));tR+=dR*a;tM+=dM*a;t+=ds;}return I*(pR*BR*tR+pM*BM*tM);}`;
/* the same sums on the CPU, for the colour of the sun and of the haze */
const BRj=[5.5e-6,13e-6,22.4e-6],BMj=18e-6;
function trans(el){const s=[0,Math.sin(el),Math.cos(el)],o=6371e3+60;let r=0,m=0;const b=2*s[1]*o,c=o*o-6471e3**2,L=(-b+Math.sqrt(b*b-4*c))/2,n=24,ds=L/n;for(let i=0;i<n;i++){const t=(i+.5)*ds,h=Math.hypot(o+s[1]*t,s[2]*t)-6371e3;if(h<0)return[0,0,0];r+=Math.exp(-h/8e3)*ds;m+=Math.exp(-h/1.2e3)*ds}return BRj.map(k=>Math.exp(-(k*r+BMj*1.1*m)))}
const SKYF=`precision highp float;varying vec3 vD;uniform vec3 sd,md,ground,cloudL,cloudA,hzA,hzT;uniform float I,night,cov,seed;${ATM}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=d.y;vec3 du=normalize(vec3(d.x,max(y,.004),d.z));vec3 c=vec3(0.);
 vec3 sc=sd;sc.y=max(sc.y,-.12);c=atm(du,normalize(sc),I)*(1.-night*.97);{float l=dot(c,vec3(.3,.5,.2)),k=.62*exp(-du.y*4.5)*smoothstep(.02,.5,sd.y);c=mix(c,l*vec3(.93,1.,1.12),k);c+=l*.12*vec3(.5,.8,1.4)*(1.-night);}
 {vec2 fd=normalize(du.xz+1e-5),fs=normalize(sd.xz+1e-5);vec3 hz=hzA+hzT*pow(max(dot(fd,fs),0.),6.);c=mix(c,hz,exp(-du.y*11.));}
 c+=vec3(.0032,.0052,.0115)*night*(1.+1.6*exp(-du.y*5.));c+=vec3(.010,.0065,.0035)*night*exp(-du.y*9.);
 if(y>0.){vec2 st=du.xz/(1.+du.y)*220.;vec2 ci=floor(st);float r=h2(ci+7.);vec2 cf=fract(st)-.5-vec2(h2(ci+1.),h2(ci+2.))*.5+.25;float s=step(.982,r)*smoothstep(.12,.0,length(cf))*(.3+.7*h2(ci+3.));c+=s*night*vec3(.55,.6,.75)*smoothstep(.02,.3,y)*.35;
  float mu=dot(du,md);c+=night*(smoothstep(.99985,.9999,mu)*vec3(1.6,1.55,1.4)+vec3(.02,.024,.032)*pow(max(mu,0.),220.));
  /* clouds: thin fair-weather field, lit by the sun through its own depth */
  if(cov>0.){vec2 p=du.xz/(du.y+.12)*1.15+seed;float w=fb(p*1.7+fb(p*.9)*1.3),dn=smoothstep(1.-cov,1.-cov+.34,w);if(dn>0.){vec2 ls=normalize(sd.xz+1e-4)*.09;float o=0.;for(int i=1;i<4;i++)o+=smoothstep(1.-cov,1.-cov+.34,fb((p+ls*float(i))*1.7+fb((p+ls*float(i))*.9)*1.3));
   float mu=max(dot(du,sd),0.);vec3 lit=cloudL*(exp(-o*.75)*(.75+1.6*pow(mu,10.))+.12)+cloudA*(1.-dn*.35);float fade=smoothstep(.015,.22,du.y);c=mix(c,lit,dn*fade*.88);}}}
 if(y<=.004){vec3 hz=c;c=mix(hz,ground,smoothstep(.0,.22,-y));}
 gl_FragColor=vec4(max(c,0.),1.);}`;
const SKYV='varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const Sky={init(R){this.R=R;this.u={sd:{value:V3(0,1,0)},md:{value:V3(.35,.86,.38).normalize()},ground:{value:new T.Color(.2,.2,.18)},cloudL:{value:new T.Color()},cloudA:{value:new T.Color()},I:{value:22},hzA:{value:V3()},hzT:{value:V3()},night:{value:0},cov:{value:.46},seed:{value:3.7}};
  this.sc=new T.Scene();this.sc.add(new T.Mesh(new T.SphereGeometry(10,48,24),new T.ShaderMaterial({uniforms:this.u,vertexShader:SKYV,fragmentShader:SKYF,side:T.BackSide,depthWrite:false,toneMapped:false})));
  const n=low?512:((window.AL_TEST||{}).sky||1024);this.rt=new T.WebGLCubeRenderTarget(n,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});this.cc=new T.CubeCamera(.1,50,this.rt);this.pm=new T.PMREMGenerator(R);
  /* the dome the visitor sees: the baked cube, plus the disc of the sun */
  this.dome=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({uniforms:{t:{value:this.rt.texture},sd:this.u.sd,sc:{value:new T.Color()}},side:T.BackSide,depthWrite:false,depthTest:false,fog:false,toneMapped:false,
   vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform samplerCube t;uniform vec3 sd,sc;varying vec3 vP;void main(){vec3 d=normalize(vP);vec3 c=textureCube(t,d).rgb;c=max(vec3(0.),mix(vec3(dot(c,vec3(.25,.6,.15))),c,1.0+.32*smoothstep(.0,.35,d.y)));float m=dot(d,sd);c+=sc*(smoothstep(.99992,.99996,m)*30.+pow(max(m,0.),900.)*.35);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  this.dome.renderOrder=-10;this.dome.frustumCulled=false;this.dome.userData.sky=1;this.key='';return this.dome},
 /* everything about the light at one moment: sun, moon, sky, haze, exposure */
 state(el,dir){const night=sst(.045,-.13,el),day=1-night,tr=trans(Math.max(el,-.02)),up=Math.max(0,Math.sin(el));const sunI=15*sst(-.03,.05,el);
  return{night,day,sun:tr.map(v=>v*sunI),moon:[.16*night,.2*night,.3*night],up,el,
   /* metering: how bright an average grey card would be, eased so noon stays bright and dusk stays dusky */
   exp:mixN(3.45/(.72+3.1*Math.pow(up,.62)+(tr[1])*.35),5.2,night)}},
 bake(st,dir){const u=this.u;{const a=this.horizon(st,dir,-.25),b=this.horizon(st,dir,.96);st.hzA=a;st.hzT=b.map((v,k)=>Math.max(0,v-a[k])*.55);u.hzA.value.fromArray(a);u.hzT.value.fromArray(st.hzT)}u.sd.value.copy(dir);u.night.value=st.night;const c=st.sun,a=.06+.5*st.up;u.cloudL.value.setRGB(c[0]*.34,c[1]*.34,c[2]*.34);u.cloudA.value.setRGB(.24*a+.004,.3*a+.005,.4*a+.008).multiplyScalar(1-st.night*.9);
  const g=(.05+st.up)*.9*(1-st.night);u.ground.value.setRGB(.30*g*c[0]*.13+.001,.31*g*c[1]*.13+.0014,.25*g*c[2]*.13+.002);
  const R=this.R,rt0=R.getRenderTarget(),cp=R.clippingPlanes,ac=R.shadowMap.autoUpdate;R.clippingPlanes=[];this.cc.update(R,this.sc);if(this.env)this.env.dispose();this.env=this.pm.fromCubemap(this.rt.texture);R.setRenderTarget(rt0);R.clippingPlanes=cp;
  /* read the haze colour at the horizon from the same sums */
  this.dome.material.uniforms.sc.value.setRGB(c[0]*.5,c[1]*.5,c[2]*.5);return this.env.texture},
 zenith(st){const u=st.up,s=st.sun,n=st.night;return[.035+.16*Math.pow(u,.6)+s[0]*.012,.055+.27*Math.pow(u,.6)+s[1]*.012,.09+.46*Math.pow(u,.6)+s[2]*.012].map((v,k)=>v*(1-n*.985)*1.6+[.003,.005,.011][k]*n)},
 /* horizon radiance away from the sun, single scattering on the CPU */
 horizon(st,dir,toward){const sdy=Math.max(dir.y,-.12),n=12;const h=Math.hypot(dir.x,dir.z)||1;const mu=toward*Math.sqrt(1-sdy*sdy),rx=1,o=6371e3+60;const r=[0,.02,1];const L=6e5*.5,ds=L/n;let oR=0,oM=0;const tR=[0,0,0],tM=[0,0,0];const el=Math.asin(sdy);
  for(let i=0;i<n;i++){const t=(i+.5)*ds,hh=Math.hypot(o+r[1]*t,t)-6371e3,dR=Math.exp(-hh/8e3)*ds,dM=Math.exp(-hh/1.2e3)*ds;oR+=dR;oM+=dM;let jR=0,jM=0;const js=1.2e5/6/Math.max(.09,sdy+.09);for(let j=0;j<6;j++){const q=hh+sdy*(j+.5)*js+((j+.5)*js)**2*(1-sdy*sdy)/(2*6371e3);jR+=Math.exp(-q/8e3)*js;jM+=Math.exp(-q/1.2e3)*js}
   for(let k=0;k<3;k++){const a=Math.exp(-(BMj*(oM+jM)+BRj[k]*(oR+jR)));tR[k]+=dR*a;tM[k]+=dM*a}}
  const pR=3/(16*Math.PI)*(1+mu*mu),G=.76,pM=3/(8*Math.PI)*((1-G*G)*(mu*mu+1))/(Math.pow(1+G*G-2*mu*G,1.5)*(2+G*G));let q=tR.map((v,k)=>22*(pR*BRj[k]*v+pM*BMj*tM[k])*(1-st.night*.97));const l=q[0]*.3+q[1]*.5+q[2]*.2,kk=.62*sst(.02,.5,dir.y);q=q.map((v,k)=>mixN(v,l*[1.10,1.22,1.36][k],Math.min(1,kk*1.35))+l*.12*[.5,.8,1.4][k]*(1-st.night));return q.map((v,k)=>v+[.010,.010,.017][k]*st.night)}};

/* ---------------------------------------------------------------- water: wind waves from a tiling wave field, true Fresnel, planar reflection, shallows and foam */
function water(kind,U){const pool=kind==='pool',m=new T.ShaderMaterial({transparent:true,fog:false,uniforms:{tRef:U.tRef,tMat:U.tMat,time:U.time,rOn:U.rOn,sunDir:GU.alSunDir,sunCol:U.sunCol,skyA:U.skyA,tW:{value:load('assets/tex/water_n.webp',false)},pool:{value:pool?1:0},tSh:U.tSh,amp:U.amp,shM:U.shM,shOn:U.shOn,fogColor:U.fogC,alFogP:GU.alFogP,alSunHaze:GU.alSunHaze,
  wcol:{value:new T.Color(pool?0x2fc2d0:0x3a7078).convertSRGBToLinear()},deep:{value:new T.Color(pool?0x1590a8:0x14323a).convertSRGBToLinear()}},
 vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform sampler2D tRef,tW,tSh;uniform mat4 tMat,shM;uniform float time,rOn,pool,shOn,amp;uniform vec3 wcol,deep,sunDir,sunCol,skyA,fogColor,alFogP,alSunHaze;varying vec3 vW;
 vec2 wv(vec2 p){return texture2D(tW,p).xy*2.-1.;}
 void main(){vec3 Vv=cameraPosition-vW;float dist=length(Vv);vec3 V=Vv/dist;vec2 p=vW.xz;float t=time;
  vec2 s=pool>.5?(wv(p*.42+vec2(t*.03,t*.021))+wv(p.yx*.27-vec2(t*.022,-t*.017)))*.16:(wv(p*.021+vec2(t*.006,t*.0035))*.55+wv(p.yx*.057+vec2(-t*.009,t*.011))*.5+wv(p*.19+vec2(t*.021,-t*.017))*.4)*.42*amp;
  float calm=1./(1.+dist*dist*.000012);s*=mix(.35,1.,calm);vec3 N=normalize(vec3(-s.x,1.,-s.y));
  float nv=max(dot(N,V),.02);float F=.02+.98*pow(1.-nv,5.);F=mix(F,F*.75,smoothstep(100.,900.,dist));
  vec4 uv=tMat*vec4(vW,1.);uv.xy+=s*vec2(.06,.115)*uv.w*mix(1.,.45,smoothstep(20.,300.,dist));vec3 ref=rOn>.5?texture2DProj(tRef,uv).rgb:skyA*1.4;
  float prox=0.,raw=0.;if(shOn>.5){vec4 q=shM*vec4(vW,1.);vec2 z=q.xy;if(all(greaterThan(z,vec2(.002)))&&all(lessThan(z,vec2(.998)))){prox=textureLod(tSh,z,2.).r*.5+textureLod(tSh,z,4.).r*.9+textureLod(tSh,z,5.5).r*1.3;}}
  raw=prox;float sh=clamp(prox,0.,1.);vec3 body=mix(deep,wcol,clamp(sh*1.25+.12+.25*max(s.x,0.),0.,1.));if(pool<.5)body=mix(body,vec3(.16,.38,.36),smoothstep(.55,1.,sh)*.6);
  vec3 lit=body*(skyA*1.05+sunCol*max(sunDir.y,0.)*.30);
  if(pool>.5){vec2 c=p*1.15;float k=0.;for(int i=0;i<3;i++){c+=vec2(sin(c.y*1.7+t*.9+float(i)*1.3),cos(c.x*1.6-t*.8+float(i)))*.55;k+=1./(.35+abs(sin(c.x+t*.35)*cos(c.y-t*.3))*9.);}lit*=.8+k*.16;vec2 g=abs(fract(p*3.33)-.5);lit*=1.-.16*smoothstep(.46,.49,max(g.x,g.y))*smoothstep(26.,4.,dist);}
  vec3 H=normalize(V+sunDir);float nh=max(dot(N,H),0.),a2=pow(mix(.05,.13,smoothstep(20.,600.,dist)),2.);float D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.));vec3 spec=sunCol*D*.02*step(0.,sunDir.y)*(1.+8.*pow(1.-max(dot(V,H),0.),5.));
  vec3 c=mix(lit,ref,F)+min(spec,vec3(6.));
  if(pool<.5&&shOn>.5){float wob=wv(p*.11+t*.012).x*.5+wv(p*.31-t*.02).y*.5;float band=sin((sh*7.5-t*.42)+wob*2.6);float br=wv(p*.43+t*.02).x*.6+wv(p*1.3-t*.03).y*.4;float f=smoothstep(.80,1.05,sh+wob*.22+br*.16)*.7+smoothstep(.80,1.,band)*smoothstep(.22,.6,sh)*.42*smoothstep(-.1,.7,wob+br*.5);f*=.55+.45*smoothstep(-.4,.5,wv(p*.9+t*.03).x+wv(p*1.7).y);f*=1.-smoothstep(1.35,1.75,raw)*.92;c=mix(c,(skyA*.95+sunCol*max(sunDir.y,0.)*.32)*.85,clamp(f,0.,.85));}
  float fd=1.-exp(-pow(dist/alFogP.x,1.35));vec3 vd=-V;c=mix(c,fogColor+alSunHaze*pow(max(dot(vd,sunDir),0.),6.),clamp(fd,0.,1.));
  gl_FragColor=vec4(c,pool>.5?.97:mix(1.,.93,smoothstep(.5,1.,sh)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});m.userData.role=kind;m.userData.glow=0;return m}

/* ---------------------------------------------------------------- picture pipeline */
const FINAL=`uniform sampler2D t,tB,tE;uniform float eyeK,exposure,bloom,vig,grain,time,sat,con,dofK;uniform vec2 px;varying vec2 vUv;
vec3 agx(vec3 v){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
 v=A*v;v=clamp((log2(max(v,1e-10))+12.47393)/(4.026069+12.47393),0.,1.);vec3 x2=v*v,x4=x2*x2;v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
 float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(con));v=l*0.+mix(vec3(dot(v,vec3(.2126,.7152,.0722))),v,sat);v=B*v;return clamp(pow(max(v,0.),vec3(2.2)),0.,1.);}
/* sharp enlargement when the scene was computed smaller than the screen */
uniform vec2 res;vec3 cr(vec2 uv){vec2 p=uv*res,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,o12=w2/w12;vec2 a=(c-1.)*px,b=(c+o12)*px,d=(c+2.)*px;
 vec3 r=texture2D(t,vec2(b.x,a.y)).rgb*w12.x*w0.y+texture2D(t,vec2(a.x,b.y)).rgb*w0.x*w12.y+texture2D(t,b).rgb*w12.x*w12.y+texture2D(t,vec2(d.x,b.y)).rgb*w3.x*w12.y+texture2D(t,vec2(b.x,d.y)).rgb*w12.x*w3.y;return max(r/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y),0.);}
void main(){vec3 c=dofK>.5?cr(vUv):texture2D(t,vUv).rgb;vec3 e=texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb;vec3 sc=c/(1.+c),se=e/(4.+e);c=max(vec3(0.),c+(sc-se)*c*.55);
 c+=texture2D(tB,vUv).rgb*bloom;vec2 q=vUv-.5;c*=1.-vig*dot(q,q)*1.5;float ev=exposure*exp2(texture2D(tE,vec2(.5)).r)/.20;c=agx(c*exposure*clamp(pow(1./max(ev,.01),.55*eyeK),.72,2.1));
 float n=fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=n*(grain+1./255.);}`;
/* the eye adjusts: average brightness of the picture, eased over about a second */
const EYE='uniform sampler2D t,old;uniform float k;varying vec2 vUv;void main(){float s=0.,w=0.;for(int i=0;i<9;i++)for(int j=0;j<9;j++){vec2 u=(vec2(i,j)+.5)/9.;vec2 q=u-.5;float g=exp(-dot(q,q)*3.5)*(u.y>.72?.45:1.);s+=g*log2(clamp(dot(texture2D(t,u).rgb,vec3(.25,.65,.1)),1e-4,8.));w+=g;}gl_FragColor=vec4(mix(texture2D(old,vec2(.5)).r,s/w,k),0.,0.,1.);}';
const DOWN='uniform sampler2D t;uniform vec2 px;uniform float th;varying vec2 vUv;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 s=texture2D(t,vUv+vec2(i,j)*px).rgb;s=min(s,vec3(40.));if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(0.,l-th)/max(l,1e-4);}float w=(i==0?2.:1.)*(j==0?2.:1.)/16.;c+=s*w;}gl_FragColor=vec4(c,1.);}';
const UPS='uniform sampler2D t,b;uniform vec2 px;varying vec2 vUv;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(t,vUv+vec2(i,j)*px*1.2).rgb*(i==0?2.:1.)*(j==0?2.:1.)/16.;gl_FragColor=vec4(c*.85+texture2D(b,vUv).rgb,1.);}';
const QV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const quadM=(f,u)=>new T.FullScreenQuad(new T.ShaderMaterial({vertexShader:QV,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false}));
const uv=v=>({value:v});
const hdrRT=(w,h,o)=>new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),Object.assign({type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false},o||{}));
const Pipe={init(R,scene){this.R=R;this.scene=scene;this.q=GFX.quality;this.fin=quadM(FINAL,{t:uv(null),tB:uv(null),tE:uv(null),eyeK:uv(1),exposure:uv(1),bloom:uv(.055),vig:uv(.22),grain:uv(.006),time:uv(0),px:uv(new T.Vector2()),res:uv(new T.Vector2()),sat:uv(1.2),con:uv(1.24),dofK:uv(0)});this.dn=quadM(DOWN,{t:uv(null),px:uv(new T.Vector2()),th:uv(0)});this.ey=quadM(EYE,{t:uv(null),old:uv(null),k:uv(1)});const e1=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false});this.eA=e1();this.eB=e1();this.snap=1;this.up=quadM(UPS,{t:uv(null),b:uv(null),px:uv(new T.Vector2())});this.w=0},
 size(w,h){if(w===this.w&&h===this.h)return;this.w=w;this.h=h;if(this.ao)this.ao.dispose&&this.ao.dispose();[this.out,this.plain,...(this.bl||[]),...(this.bu||[])].forEach(t=>t&&t.dispose());this.ao=null;this.out=hdrRT(w,h);this.bl=[];this.bu=[];let a=w,b=h;for(let i=0;i<5;i++){a=Math.max(4,a>>1);b=Math.max(4,b>>1);this.bl.push(hdrRT(a,b));this.bu.push(hdrRT(a,b))}},
 aoPass(cam){if(!this.ao||this.ao.camera!==cam){const ms=this.ms!=null?this.ms:(low?2:4);if(this.ao)this.ao.dispose&&this.ao.dispose();const p=new T.N8AOPass(this.scene,cam,this.w,this.h);const b=p.beautyRenderTarget;b.samples=ms;b.depthTexture.dispose();b.depthTexture=new T.DepthTexture(this.w,this.h,T.FloatType);b.depthTexture.format=T.DepthFormat;
   Object.assign(p.configuration,{gammaCorrection:false,aoRadius:2.6,distanceFalloff:.6,intensity:2.4,aoSamples:low?8:16,denoiseSamples:8,denoiseRadius:8,halfRes:!!low,screenSpaceRadius:false});p.configuration.transparencyAware=false;p.autoDetectTransparency=false;this.ao=p}return this.ao},
 bloomOf(src){const R=this.R,dn=this.dn,u=dn.material.uniforms;let s=src;for(let i=0;i<5;i++){u.t.value=s.texture;u.px.value.set(1/s.width,1/s.height);u.th.value=i?0:this.th;R.setRenderTarget(this.bl[i]);dn.render(R);s=this.bl[i]}
  const v=this.up.material.uniforms;let t=this.bl[4];for(let i=3;i>=0;i--){v.t.value=t.texture;v.b.value=this.bl[i].texture;v.px.value.set(1/t.width,1/t.height);R.setRenderTarget(this.bu[i]);this.up.render(R);t=this.bu[i]}return t},
 render(cam,target,o={}){const R=this.R,sz=target?{x:target.width,y:target.height}:R.getDrawingBufferSize(this._v||(this._v=new T.Vector2()));const k=target||o.src?1:this.scale||1;if(o.src)this.size(o.src.width,o.src.height);else this.size(Math.round(sz.x*k),Math.round(sz.y*k));const dt=1/60;let src;
  this.th=1.6/this.exp;
  if(o.src)src=o.src;else if(cam.isPerspectiveCamera&&GFX.ao){const p=this.aoPass(cam);p.scene=this.scene;p.render(R,this.out,null,dt,false);src=this.out}
  else{if(!this.plain)this.plain=hdrRT(this.w,this.h,{depthBuffer:true,samples:4});R.setRenderTarget(this.plain);R.clear();R.render(this.scene,cam);src=this.plain}
  if(!o.eye){const e=this.ey.material.uniforms;e.t.value=this.bl[1]&&src.texture;e.old.value=this.eA.texture;e.k.value=this.snap||o.still?1:.05;this.snap=0;R.setRenderTarget(this.eB);this.ey.render(R);const x=this.eA;this.eA=this.eB;this.eB=x}
  const b=this.bloomOf(src),f=this.fin.material.uniforms;f.tE.value=o.eye||this.eA.texture;f.dofK.value=k<.99?1:0;f.res.value.set(this.w,this.h);f.eyeK.value=this.eyeK??1;f.t.value=src.texture;f.tB.value=b.texture;f.exposure.value=this.exp;f.time.value=o.still?1:performance.now()%1000;f.px.value.set(1/this.w,1/this.h);R.setRenderTarget(target||null);this.fin.render(R);R.setRenderTarget(null)}};

/* when the camera rests: the view is computed again at full screen resolution, 24 times with sub-pixel shifts, and averaged. Finer than any single frame. */
const Fine=Object.assign({},Pipe,{ms:0,n:low?10:24,i:0,
 begin(){this.i=0},
 step(cam){const R=this.R,v=R.getDrawingBufferSize(this._v||(this._v=new T.Vector2())),w=v.x,h=v.y;if(this.fw!==w||this.fh!==h){[this.A,this.B].forEach(t=>t&&t.dispose());this.A=hdrRT(w,h);this.B=hdrRT(w,h);this.fw=w;this.fh=h;this.i=0}
  if(!this.acc)this.acc=quadM('uniform sampler2D t,o;uniform float k;varying vec2 vUv;void main(){gl_FragColor=vec4(mix(texture2D(o,vUv).rgb,min(texture2D(t,vUv).rgb,vec3(40.)),k),1.);}',{t:uv(null),o:uv(null),k:uv(1)});
  this.exp=Pipe.exp;this.eyeK=Pipe.eyeK;this.size(w,h);const i=this.i,ht=(q,b)=>{let f=1,r=0;while(q>0){f/=b;r+=f*(q%b);q=Math.floor(q/b)}return r},P=cam.projectionMatrix,P0=(this.P0||(this.P0=new T.Matrix4())).copy(P),pe=cam.isPerspectiveCamera?8:12,sg=pe===8?1:-1;
  P.elements[pe]+=sg*(ht(i+1,2)-.5)*2/w;P.elements[pe+1]+=sg*(ht(i+1,3)-.5)*2/h;cam.projectionMatrixInverse.copy(P).invert();let src;
  if(cam.isPerspectiveCamera&&GFX.ao){const p=this.aoPass(cam);p.scene=this.scene;p.render(R,this.out,null,1/60,false);src=this.out}else{if(!this.plain)this.plain=hdrRT(w,h,{depthBuffer:true});R.setRenderTarget(this.plain);R.clear();R.render(this.scene,cam);src=this.plain}
  P.copy(P0);cam.projectionMatrixInverse.copy(P0).invert();const u=this.acc.material.uniforms;u.t.value=src.texture;u.o.value=this.A.texture;u.k.value=1/(i+1);R.setRenderTarget(this.B);this.acc.render(R);const x=this.A;this.A=this.B;this.B=x;this.i++;
  if(this.i>=4||this.n<4)this.render(cam,null,{src:this.A,eye:Pipe.eA.texture,still:1})}});
/* sharper scans for the materials in view, fetched once the building is on screen */
const HI=/^assets\/tex\/(planks|oldwood|brick|concrete|ashlar|paving|asphalt|grass|gravel|plaster|tile|slate|rock|limestone|seam)_a\.webp$/,hiQ=[];let hiB=0;
function hires(){if(low||window.AL_ONEFILE||(window.AL_TEST&&!AL_TEST.hi))return;for(const k in TC){const t=TC[k];if(HI.test(k)&&!t.userData.hi&&t.image&&t.image.width>1){t.userData.hi=1;hiQ.push([t,k.replace('/tex/','/tex2/')])}}const go=()=>{if(hiB>=2||!hiQ.length)return;hiB++;const [t,u]=hiQ.shift(),im=new Image();im.crossOrigin='anonymous';im.onload=()=>{const f=()=>{t.dispose();t.image=im;t.needsUpdate=true;GFX.dirty=2;hiB--;go()};im.decode?im.decode().then(f,f):f()};im.onerror=()=>{hiB--;go()};im.src=u;go()};go()}

const GFX={T,GU,Fine,hires,PBR,pbr,load,water,Sky,Pipe,ao:true,quality:low?0:1,low,dirty:0,share,sst,mixN,hdrRT,quadM,tex3,tex2:()=>{const t=new T.DataTexture(new Uint8Array([90,120,140,255]),1,1);t.needsUpdate=true;return t},setAniso(n){AN=n}};
Object.defineProperty(GFX,'waiting',{get:()=>wait});window.GFX=GFX})();

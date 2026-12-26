/* Debnath Studio living point cloud. Every point was measured on the real 3D models (tools/scan): place, kind of surface, storey, colour by day, colour by night.
   This file only draws: AL_CLOUD.make(canvas) gives an engine; js/core/story.js tells it what to show. */
(function(){'use strict';
const CK=[.72,.95,1.5,.5,.5,1.65,1.35,1];
const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 aP;layout(location=1) in uvec2 aC;layout(location=2) in vec3 aD;layout(location=3) in vec3 aN;layout(location=4) in vec2 aO;
layout(location=5) in vec3 bP;layout(location=6) in uvec2 bC;layout(location=7) in vec3 bD;layout(location=8) in vec3 bN;layout(location=9) in vec2 bO;
uniform mat4 uV,uP;uniform vec3 uE;uniform vec2 uR;
uniform vec4 uS[2];/* scale, base, storey gap, point size */uniform vec4 uQ[2];/* night 0-1, opened 0-1.., inside point size, city */uniform vec4 uW[2];/* one metre, -, sway, spread of repeated points */
uniform float uT,uM,uB,uK,uDpr,uMax,uPc,uBok,uFo,uAp,uTwo,uSz,uDim;uniform vec4 uL;/* lens x y radius on */uniform vec4 uPu[3];uniform float uMin,uHot,uSub,uSt,uJit;uniform vec2 uVel;uniform vec2 uPhS,uGl;uniform sampler2D tPh;
out vec3 vC;out float vG;flat out float vS;
const float CK[8]=float[8](.72,.95,1.5,.5,.5,1.65,1.35,1.);
uint hs(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float h1(uint x){return float(hs(x)>>8)/16777216.;}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);uvec2 q=uvec2(ivec2(i)+4096);
 float a=h1(q.x*7919u+q.y),b=h1((q.x+1u)*7919u+q.y),c=h1(q.x*7919u+q.y+1u),d=h1((q.x+1u)*7919u+q.y+1u);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
vec3 lin(vec3 c){return c*c*(.72+.28*c);}
/* a smooth swirling field with no sources: points in it move like smoke */
vec3 curl(vec3 p){vec3 r=vec3(0.);float a=1.;for(int i=0;i<3;i++){r+=a*vec3(cos(p.y*1.7+p.z*.6)-sin(p.z*1.3-p.y*.4),cos(p.z*1.5+p.x*.7)-sin(p.x*1.2+p.z*.5),cos(p.x*1.6-p.y*.5)-sin(p.y*1.4+p.x*.3));p=p.yzx*1.9+vec3(1.7,-2.3,.9);a*=.52;}return r*.5;}
struct Pt{vec3 p;vec3 d;vec3 n;float s;float w;float k;float room;};
Pt get(int j,vec3 q,uvec2 c,vec3 D,vec3 N,vec2 o,float h){Pt r;vec4 S=uS[j],Q=uQ[j],W=uW[j];uint kind=c.x&15u;bool ins=c.x>15u;float st=float(c.y);
 r.p=vec3((q.x-.5)*S.x,q.y*S.x+S.y,(q.z-.5)*S.x);r.d=D;r.n=N;r.k=float(kind);float city=Q.w;
 float rr=length(r.p.xz),nr=city>.5?1.:clamp(1.25-rr/1.14*.55,.7,1.25);r.s=(ins?Q.z:S.w)*CK[kind]/nr*2.;float big=kind==5u||kind==2u?1.22:1.;
 float u=W.x;/* one metre */
 /* every measured point stands for a patch: finer points are scattered over it, along the surface */
 if(uK>1.5||W.w>1.5){uint e=uint(gl_VertexID)*4u+uint(gl_InstanceID)*2654435u;float ce=r.s*.5*W.w;vec3 nn=vec3(o.x,1.-abs(o.x)-abs(o.y),o.y);if(nn.y<0.){vec2 t=(1.-abs(nn.zx))*vec2(nn.x>=0.?1.:-1.,nn.z>=0.?1.:-1.);nn.x=t.x;nn.z=t.y;}nn=normalize(nn);vec3 t1=normalize(cross(nn,abs(nn.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),t2=cross(nn,t1);float an=h1(e+3u)*6.283,rd=.72*sqrt(h1(e+29u))*big;r.p+=(t1*cos(an)+t2*sin(an))*rd*ce;if(kind==1u)r.p+=nn*(h1(e+53u)-.5)*ce*1.1;float v=.93+.14*h1(e+71u);r.d*=v;r.n*=v;}
 if(kind==1u){float ph=dot(r.p.xz,vec2(9.,7.));float g=.55+.45*sin(uT*.31+ph*.35);vec2 sw=vec2(sin(uT*1.25+ph*1.3+h*2.),cos(uT*1.05+ph+h*3.))*.34*g;r.p.xz+=sw*u*W.z;r.p.y+=sin(uT*2.1+h*40.)*.09*u*W.z;}
 else if(kind==2u){vec2 x=r.p.xz/u;float w=sin(x.x*.11+uT*.8)*.5+sin(x.y*.16-uT*.95+x.x*.05)*.35+sin((x.x+x.y)*.31+uT*1.6)*.15;r.p.y+=w*.42*u;vec2 vd=normalize(r.p.xz-uE.xz);float pa=pow(max(0.,dot(vd,uGl)),18.);float gl=pow(max(0.,sin(h*640.+uT*(1.+h*1.6)+w*2.)),34.)*step(.35,fract(h*57.))*(pa*1.5+.10);r.d=mix(r.d,vec3(1.,.93,.80),min(1.,gl));r.n+=gl*vec3(.42,.48,.62);r.s*=1.-.45*min(1.,gl);r.d*=.92+.16*w;r.n*=.9+.25*w;}
 else if(kind==3u){vec2 x=floor(r.p.xz/u/2.2);float a=h1(uint(int(x.x)+999)*31u+uint(int(x.y)+999))*6.283;r.p.xz+=vec2(cos(a),sin(a))*sin(uT*.22+a*3.)*1.1*u;r.p.y+=abs(sin(uT*3.2+a))*.05*u;}
 r.s*=big;float ex=Q.y;if(city<.5){if(st>1.)r.p.y+=(st-1.)*S.z*ex*(1.+.012*sin(uT*.7+st));if(ins)r.s*=smoothstep(.02,.4,ex);}
 /* rooms switch their lights on one after the other */
 float nt=Q.x;vec3 cell=floor(r.p/u/vec3(5.,1e5,5.));float rm=h1(uint(int(cell.x)+5000)*73u+uint(int(cell.z)+5000)*179u+c.y*911u);r.room=(kind==0u||kind==4u)&&(st>0.||city>.5)?rm:.12;r.w=nt;return r;}
void main(){uint id=uint(gl_VertexID)+uint(gl_InstanceID)*1000003u;float h=h1(id),h2=h1(id+77777u);vS=0.;
 Pt a=get(0,aP,aC,aD,aN,aO,h);vec3 p=a.p,D=a.d,N=a.n;float sz=a.s,w=a.w,room=a.room,kd=a.k,arc=0.,unit=uW[0].x;
 /* the hand of the visitor: points near a moving pointer lift off towards the next building and settle again */
 float ha=0.;if(uSt>.001){vec4 q=uP*(uV*vec4(a.p,1.));vec2 e=(q.xy/max(q.w,1e-4)-uL.xy)*vec2(uR.x/uR.y,1.);ha=smoothstep(uL.z*1.35,uL.z*.1,length(e))*uSt;}
 if(uTwo>.5){Pt b=get(1,bP,bC,bD,bN,bO,h);float s=1.9*(.74*clamp(a.p.x*.40+.5+.10*sin(a.p.z*3.+1.),0.,1.)+.14*clamp(a.p.y*1.2+.3,0.,1.)+.12*h);float t=clamp(uM*2.9-s,0.,1.);t=max(t,ha*(.04+.50*h*h));t=t*t*(3.-2.*t);arc=sin(t*3.14159265);
  p=mix(a.p,b.p,t);float an=arc*(.30+.35*h2);float cs=cos(an),sn=sin(an);p.xz=mat2(cs,-sn,sn,cs)*p.xz;
  p+=arc*(curl(p*1.5+vec3(uT*.06,uM*2.2,0.))*(.09+.10*h*h)+vec3(0.,.10+.26*h2*h2,0.));
  D=mix(a.d,b.d,t);N=mix(a.n,b.n,t);sz=mix(a.s,b.s,t);w=mix(a.w,b.w,t);room=mix(a.room,b.room,t);kd=t>.5?b.k:a.k;unit=mix(unit,uW[1].x,t);}
 else if(ha>0.)p+=(curl(p*3.+vec3(uT*.3,0.,h*2.))*.085+vec3(0.,.05*h2,0.))*ha*(.15+h*h);
 if(uJit>.0005)p+=curl(p*2.2+vec3(uT*.22,h*.6,0.))*uJit*(.12+h*h);
 /* birth: a line of light walks over the site and the points gather behind it */
 float hot=0.;if(uB<1.){float f=(p.x*.36+.5)*.72+(p.y*.55)*.4+(n2(p.xz*9.)-.5)*.05,k=uB*1.42-.06-f;float g=clamp(k*3.2,0.,1.);float e=1.-pow(1.-g,3.);
  if(k<0.){float sd=step(.965,h2);sz*=sd*.8;p+=curl(p*2.+uT*.1)*.10+vec3(0.,.1*h,0.);hot=sd*.25;}else{p+=(1.-e)*(vec3(-.05,.30+.45*h2,0.)+curl(p*2.6+h*3.)*.22);hot=exp(-k*k*1600.)*2.6+(1.-e)*.22;sz*=mix(.42,1.,e);}}
 for(int i=0;i<3;i++){if(uPu[i].w<=0.)continue;float t=uPu[i].w-1.,d=length((p-uPu[i].xyz)*vec3(1.,.5,1.)),g=exp(-pow((d-t*.62)*11.,2.))*exp(-t*1.5);p.y+=g*.055*(.5+h);p.xz+=normalize(p.xz-uPu[i].xz+1e-4)*g*.02;hot+=g*1.15;}
 vec4 v=uV*vec4(p,1.);v.xy+=uVel*ha*(.2+h)*(-v.z);vec4 c=uP*v;float z=-v.z;vec2 nd=c.xy/max(c.w,1e-4);
 /* the lens: near the pointer it is the other time of day */
 if(uL.w>0.){vec2 e=(nd-uL.xy)*vec2(uR.x/uR.y,1.);float d=length(e)+(h-.5)*.05,l=smoothstep(uL.z,uL.z*.62,d)*uL.w,rg=exp(-pow((d-uL.z*.86)*16.,2.))*uL.w;w=mix(w,1.-w,l);vec2 dr=e/max(length(e),1e-3);c.xy+=dr*vec2(uR.y/uR.x,1.)*rg*.018*c.w;hot+=rg*.16;sz*=1.+rg*.35;}
 float on=smoothstep(room*.72,room*.72+.26,w);
 float sh=smoothstep(.46,.78,n2(p.xz*1.7+vec2(uT*.035,uT*.018))*.65+n2(p.xz*4.3+vec2(uT*.06,0.))*.35);
 vec3 dl=lin(D)*mix(1.,.62,sh*uW[0].z)*1.12,nl=lin(N);float lu=dot(N,vec3(.3,.55,.15)),wm=clamp((N.r-N.b)*2.6,0.,1.);
 float em=smoothstep(.40,.92,lu)*wm*((kd<.5||(kd>3.5&&kd<4.5))?1.:.15);nl*=.92+em*2.6*(.94+.06*sin(uT*2.+room*60.));
 vec3 col=mix(dl,nl,on);
 if(uPc>0.){vec2 q=nd*uPhS*.5+.5;q.y=1.-q.y;vec3 ph=lin(textureLod(tPh,clamp(q,.001,.999),1.5).rgb);col=mix(col,ph,uPc);}
 col+=(col*1.7+vec3(.050,.036,.026))*arc*.9;col=mix(col,vec3(1.,.36,.13)*(.35+hot*.9),clamp(hot,0.,1.)*.86);if(uHot>=0.)col*=(uTwo<.5?(float(aC.y)==uHot?1.7:.72):1.);
 float foc=uP[1][1]*uR.y*.5;float s=sz*uSz*uSub*foc/max(z,.02)*(1.-arc*.34);float coc=abs(1./z-1./uFo)*uAp*foc;
 if(uBok>.5){/* second pass: bright points out of focus become soft discs of light */float b=max(col.r,max(col.g,col.b));if(b<.62||coc<3.*uDpr){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}float r=min(coc*1.5,7.*uDpr);vC=col*min(1.,b)*(s*s+1.)/(r*r)*2.4;vG=1.;gl_Position=c;gl_PointSize=r;vS=1.;return;}
 /* fine as dust: a point never grows into a disc, however near it is */vG=1.;s=clamp(s,uMin*uDpr,uMax*uDpr)*(.70+.60*h2);gl_PointSize=s;if(sz<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vC=col*uDim;vS=gl_PointSize;gl_Position=c;if(z<.012)gl_Position=vec4(2.,2.,2.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec3 vC;in float vG;flat in float vS;uniform float uBok;out vec4 o;void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(uBok>.5){if(r>1.)discard;o=vec4(vC*(.55+.75*smoothstep(.45,.95,r))*smoothstep(1.,.86,r),0.);return;}if(vS>2.5&&r>1.)discard;o=vec4(vC*(vS>4.?1.06-.26*r:1.),1.);}`;
/* birds and drifting motes need no data at all */
const BV=`#version 300 es
precision highp float;precision highp int;uniform mat4 uV,uP;uniform vec2 uR;uniform float uT,uDpr,uNb,uMode,uA,uNt,uFo,uAp;out vec3 vC;out float vG;flat out float vS;
uint hs(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h1(uint x){return float(hs(x)>>8)/16777216.;}
void main(){uint id=uint(gl_VertexID);vec3 p;float s;vG=1.;
 if(uMode<.5){uint b=id/11u;int k=int(id%11u)-5;float fl=float(b%3u),h=h1(b),g=h1(b+99u),e=h1(b+7u);float a=uT*(.085+.02*fl)+fl*2.3-h*.34;float R=.62+.22*fl+.10*sin(a*2.+fl);vec3 c=vec3(cos(a)*R,.50+.09*fl+.05*sin(a*3.+fl),sin(a)*R*.86);vec3 f=normalize(vec3(-sin(a),.08*cos(a*3.),cos(a)*.86));vec3 sd=normalize(cross(f,vec3(0.,1.,0.)));
  c+=sd*(g-.5)*.17+vec3(0.,(e-.5)*.08,0.)+vec3(sin(uT*.6+h*9.),cos(uT*.5+g*9.),sin(uT*.4+e*9.))*.012;float x=float(k)/5.;float fp=sin(uT*(6.+2.*h)+h*20.);float gld=smoothstep(-.2,.5,sin(uT*.35+h*6.));fp=mix(.25,fp,gld);p=c+sd*x*.0068-f*abs(x)*.0022+vec3(0.,abs(x)*fp*.0042,0.);s=.0014;vC=mix(vec3(.85,.84,.80),vec3(.16,.20,.28),uNt)*uA;}
 else{float a=h1(id)*6.283,r=sqrt(h1(id+5u))*1.35;p=vec3(cos(a)*r,h1(id+9u)*.85-.05,sin(a)*r);p+=vec3(sin(uT*.09+a*7.),sin(uT*.13+r*9.),cos(uT*.08+a*5.))*.06;s=.0011;vC=mix(vec3(.42,.36,.27),vec3(.55,.42,.22),uNt)*uA*(.35+.65*sin(uT*.5+a*20.)*sin(uT*.5+a*20.));}
 vec4 v=uV*vec4(p,1.);gl_Position=uP*v;float z=-v.z,foc=uP[1][1]*uR.y*.5;float px=s*foc/max(z,.05);vS=0.;if(uMode>.5){float coc=abs(1./z-1./uFo)*uAp*foc;px=max(px,1.4*uDpr);float q=min(max(px,coc*1.3),5.*uDpr);vC*=px*px/(q*q)*1.6;gl_PointSize=q;if(z<.08)gl_Position=vec4(2.);}else{gl_PointSize=max(px,1.15*uDpr);vS=1.;if(z<.55)gl_Position=vec4(2.);}}`;
const QV=`#version 300 es
precision highp float;out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const DN=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=texture(t,u).rgb*.25;vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,(i&1)==0?-1.:1.);s+=min(texture(t,u+d*px).rgb,vec3(8.));s+=min(texture(t,u+d*px*2.).rgb,vec3(8.))*.5;}c+=s*.125;if(th>0.){float b=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.4,b);}o=vec4(c,1.);}`;
const UP=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 s=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture(t,u+vec2(x,y)*px).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(s/16.*k,1.);}`;
const LZ=`uniform vec2 nf;float lz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}`;
const DF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;uniform highp sampler2D dp;uniform vec2 px;uniform float fo,ap,mx;${LZ}
float cc(vec2 q){float d=texture(dp,q).r;if(d>=1.)return .35*mx;float z=lz(d);return clamp((1./fo-1./z)*ap,-mx,mx);}
void main(){float c=cc(u);vec3 s=texture(t,u).rgb;float w=1.;for(int i=1;i<28;i++){float r=sqrt(float(i)/28.)*mx,a=float(i)*2.39996;vec2 q=u+vec2(cos(a),sin(a))*r*px;float k=cc(q);float g=k>c?min(abs(k),abs(c)*1.6+.5):abs(k);float m=smoothstep(r-1.,r+1.,g);s+=min(texture(t,q).rgb,vec3(6.))*m;w+=m;}o=vec4(s/w,smoothstep(.7,2.6,abs(c)));}`;
const CP=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t,tb,td,tPh;uniform highp sampler2D dp;uniform vec2 R,uPhS;uniform float T,edl,bl,ph,zn,zf,dof,nt,glow,vig,phz,al;uniform vec3 b0,b1;uniform float hz;${LZ}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 lin(vec3 c){return c*c*(.72+.28*c);}vec3 gm(vec3 c){c=max(c,0.);vec3 s=pow(c,vec3(1./2.06));return s;}
void main(){float d=texture(dp,u).r;vec3 c=texture(t,u).rgb;float a=al;vec2 e=1./R;
 vec3 bg=mix(b0,b1,exp(-pow((u.y-hz)*3.1,2.)));bg*=.86+.14*n(u*3.+T*.02);
 float z=d<1.?lz(d):1e3;
 if(d<1.){float s=0.,l=log2(z);for(int i=0;i<8;i++){float q=float(i)*.7854;float dn=texture(dp,u+vec2(cos(q),sin(q))*e*1.7).r;float k=dn<1.?log2(lz(dn)):l+.02;s+=clamp(l-k,0.,.06);}c*=mix(1.,exp(-s*26.),edl);float fg=smoothstep(zf*.62,zf*1.25,z);c=mix(c,bg,fg*.55);}
 else c=bg+c;
 vec4 q=texture(td,u);if(dof>.5){vec3 qb=q.rgb;c=mix(c,d<1.?qb+bg*.0:c+qb*.6,q.a*(d<1.?1.:.5));}
 vec3 bm=texture(tb,u).rgb;c+=bm*bl;
 if(ph>0.){vec2 v=(u*2.-1.)*uPhS*phz*.5+.5;v.y=1.-v.y;vec3 f=lin(texture(tPh,v).rgb);float dn=d<1.?clamp((z-zn)/(zf-zn),0.,1.):1.04;float g=dn+(n(u*vec2(R.x/R.y,1.)*7.)-.5)*.22+(h(floor(u*R/3.)*.37)-.5)*.10;float fr=ph*1.5-.2;float m=smoothstep(fr+.03,fr-.03,g);float ed=exp(-pow((g-fr)*18.,2.))*smoothstep(0.,.06,ph)*smoothstep(1.,.9,ph);c=mix(c,f,m);c+=vec3(1.,.55,.28)*ed*.35*glow*(d<1.?1.:.25);}
 float vg=1.-vig*dot(u-.5,u-.5)*(1.-ph)*1.5;c*=vg;vec3 s=c;float mxc=max(s.r,max(s.g,s.b));if(mxc>.8){float k=.8+(1.-exp(-(mxc-.8)/.55))*.28;s*=k/mxc;s=mix(s,vec3(dot(s,vec3(.333))),clamp((mxc-1.4)*.12,0.,.4));}
 s=gm(s);s+=(h(u*R+fract(T)*91.)-.5)*(.012*(1.-ph)+.004);o=vec4(s*a,a);}`;
/* ---------- small maths ---------- */
const persp=(f,a,n,F,o)=>{const t=1/Math.tan(f/2);o.fill(0);o[0]=t/a;o[5]=t;o[10]=(F+n)/(n-F);o[11]=-1;o[14]=2*F*n/(n-F);return o};
const look=(e,q,o,roll)=>{let zx=e[0]-q[0],zy=e[1]-q[1],zz=e[2]-q[2],l=1/Math.hypot(zx,zy,zz);zx*=l;zy*=l;zz*=l;let xx=zz,xy=0,xz=-zx;l=1/(Math.hypot(xx,xz)||1e-6);xx*=l;xz*=l;const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;o[0]=xx;o[1]=yx;o[2]=zx;o[3]=0;o[4]=xy;o[5]=yy;o[6]=zy;o[7]=0;o[8]=xz;o[9]=yz;o[10]=zz;o[11]=0;o[12]=-(xx*e[0]+xy*e[1]+xz*e[2]);o[13]=-(yx*e[0]+yy*e[1]+yz*e[2]);o[14]=-(zx*e[0]+zy*e[1]+zz*e[2]);o[15]=1;return o};
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
const inv=m=>{const o=new Float32Array(16),a=[];for(let i=0;i<4;i++){a.push([]);for(let j=0;j<4;j++)a[i].push(m[j*4+i]);for(let j=0;j<4;j++)a[i].push(i===j?1:0)}for(let i=0;i<4;i++){let p=i;for(let r=i+1;r<4;r++)if(Math.abs(a[r][i])>Math.abs(a[p][i]))p=r;[a[i],a[p]]=[a[p],a[i]];const d=a[i][i]||1e-9;for(let j=0;j<8;j++)a[i][j]/=d;for(let r=0;r<4;r++)if(r!==i){const f=a[r][i];for(let j=0;j<8;j++)a[r][j]-=f*a[i][j]}}for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=a[i][j+4];return o};
function make(cv,opt){opt=opt||{};
 const g=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:!!opt.keep});if(!g)return null;
 const hf=g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float');g.getExtension('OES_texture_float_linear');
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error('cloud shader: '+g.getShaderInfoLog(o));return o};
 const prog=(v,f)=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,v));g.attachShader(p,sh(g.FRAGMENT_SHADER,f));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('cloud link: '+g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=g.getActiveUniform(p,i).name;u[k.replace('[0]','')]=g.getUniformLocation(p,k)}return{p,u}};
 const PT=prog(VS,FS),BD=prog(BV,FS),dn=prog(QV,DN),up=prog(QV,UP),df=prog(QV,DF),cp=prog(QV,CP);const nov=g.createVertexArray();
 const tex=(w,h,F,ff,ty,fl)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,F,w,h);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,fl);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,fl);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t};
 const CF=hf?g.RGBA16F:g.RGBA8;const rt=(w,h,z)=>{w=Math.max(2,w|0);h=Math.max(2,h|0);const o={w,h,f:g.createFramebuffer(),t:tex(w,h,CF,0,0,g.LINEAR)};g.bindFramebuffer(g.FRAMEBUFFER,o.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,o.t,0);if(z){o.d=tex(w,h,g.DEPTH_COMPONENT24,0,0,g.NEAREST);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,o.d,0)}return o};
 const kill=o=>{if(!o)return;g.deleteFramebuffer(o.f);g.deleteTexture(o.t);o.d&&g.deleteTexture(o.d)};
 const blank=g.createTexture();g.bindTexture(g.TEXTURE_2D,blank);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
 let W=0,H=0,dpr=1,S=null,B=[],Dd=null,Q2=null;
 const E={g,lost:false,part:1,sub:2,n:0,
  size(w,h,d){w=Math.round(w*d);h=Math.round(h*d);dpr=d;if(w===W&&h===H&&S)return;W=w;H=h;cv.width=w;cv.height=h;kill(S);B.forEach(kill);kill(Dd);B=[];S=rt(w,h,true);let x=w/2,y=h/2;for(let i=0;i<6&&y>6;i++){B.push(rt(x,y));x/=2;y/=2}Dd=rt(w/2,h/2)},
  cloud(meta){const c={m:meta,b:g.createBuffer(),n:0,cap:meta.n,ok:false};g.bindBuffer(g.ARRAY_BUFFER,c.b);g.bufferData(g.ARRAY_BUFFER,meta.n*16,g.STATIC_DRAW);return c},
  /* parts may arrive in any order; only what is there from the start is drawn */
  fill(c,at,buf){g.bindBuffer(g.ARRAY_BUFFER,c.b);g.bufferSubData(g.ARRAY_BUFFER,at*16,buf);const k=at+buf.byteLength/16;if(at<=c.n)c.n=Math.max(c.n,k);c.ok=c.n>0},
  /* a small file is one even cloud in curve order; it is dealt out so that every part of the buffer holds the whole building */
  spread(c,buf,dup){const S=new Uint32Array(buf.buffer,buf.byteOffset,buf.byteLength/4),n=S.length/4,N=n*dup,o=new Uint32Array(N*4),bl=[0,N>>4,N>>3,N>>2,N>>1,N];for(let i=0;i<5;i++){const a=bl[i],L=bl[i+1]-a,k=n/L;for(let j=0;j<L;j++){const q=Math.min(n-1,((j+((j*7919)%97)/97)*k)|0)*4,d=(a+j)*4;o[d]=S[q];o[d+1]=S[q+1];o[d+2]=S[q+2];o[d+3]=S[q+3]}}c.dup=dup;E.fill(c,0,o)},
  drop(c){g.deleteBuffer(c.b);c.ok=false;c.n=0},
  photo(img){const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,img);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);const a=g.getExtension('EXT_texture_filter_anisotropic');a&&g.texParameterf(g.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);return{t,a:img.width/img.height}},
  unphoto(p){p&&g.deleteTexture(p.t)},
  V:new Float32Array(16),P:new Float32Array(16),
  /* a point of the picture -> a point of the site (reads one depth value) */
  pick(x,y){if(!S)return null;const f=g.createFramebuffer(),t=tex(1,1,g.RGBA8,0,0,g.NEAREST);if(!E.pk)E.pk=prog(QV,`#version 300 es
precision highp float;in vec2 u;uniform highp sampler2D dp;uniform vec2 q;out vec4 o;void main(){float m=1.;for(int i=-4;i<=4;i++)for(int j=-4;j<=4;j++)m=min(m,texture(dp,q+vec2(i,j)*.0022).r);float v=m;vec4 e=fract(v*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);o=e;}`);
   g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.viewport(0,0,1,1);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.useProgram(E.pk.p);g.bindVertexArray(nov);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,S.d);g.uniform1i(E.pk.u.dp,0);g.uniform2f(E.pk.u.q,x*.5+.5,y*.5+.5);g.drawArrays(g.TRIANGLES,0,3);const b=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);g.deleteFramebuffer(f);g.deleteTexture(t);const d=b[0]/255+b[1]/65025+b[2]/16581375;if(d>=.9999||(b[0]===0&&b[1]===0&&b[2]===0))return null;const m=inv(mul(E.P,E.V)),z=d*2-1,v=[x,y,z,1],o=[0,0,0,0];for(let i=0;i<4;i++)for(let k=0;k<4;k++)o[i]+=m[k*4+i]*v[k];return[o[0]/o[3],o[1]/o[3],o[2]/o[3]]},
  project(p){const m=mul(E.P,E.V),o=[0,0,0,0];for(let i=0;i<4;i++)o[i]=m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i];return[o[0]/o[3],o[1]/o[3],o[3]]},
  render(s){if(!S||g.isContextLost())return;const A=s.a,Bc=s.b||s.a;if(!A||!A.ok)return;const nf=s.near||.02,ff=s.far||9;look(s.eye,s.at,E.V);persp(s.fov*Math.PI/180,W/H,nf,ff,E.P);if(s.shift){E.P[8]=-s.shift[0];E.P[9]=-s.shift[1]}
   const att=(c,o)=>{g.bindBuffer(g.ARRAY_BUFFER,c.b);g.enableVertexAttribArray(o);g.vertexAttribPointer(o,3,g.UNSIGNED_SHORT,true,16,0);g.enableVertexAttribArray(o+1);g.vertexAttribIPointer(o+1,2,g.UNSIGNED_BYTE,16,6);g.enableVertexAttribArray(o+2);g.vertexAttribPointer(o+2,3,g.UNSIGNED_BYTE,true,16,8);g.enableVertexAttribArray(o+3);g.vertexAttribPointer(o+3,3,g.UNSIGNED_BYTE,true,16,11);g.enableVertexAttribArray(o+4);g.vertexAttribPointer(o+4,2,g.BYTE,true,16,14)};
   const two=!!s.b&&s.b!==s.a&&s.b.ok&&(s.mix>0||(s.stir>.01&&s.b.n>=A.n*.98)),u=PT.u;let n=two?Math.min(A.n,s.b.n):A.n;n=Math.max(1,Math.floor(n*Math.min(1,E.part*(s.part||1))));E.n=n;
   if(!E.va)E.va=g.createVertexArray();g.bindVertexArray(E.va);att(A,0);if(two)att(s.b,5);else for(let i=5;i<10;i++){g.disableVertexAttribArray(i);if(i===6)g.vertexAttribI4ui(6,0,0,0,0)}
   g.bindFramebuffer(g.FRAMEBUFFER,S.f);g.viewport(0,0,W,H);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);g.depthMask(true);g.clearColor(0,0,0,0);g.clearDepth(1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
   if(s.ph<1){g.useProgram(PT.p);g.uniformMatrix4fv(u.uV,false,E.V);g.uniformMatrix4fv(u.uP,false,E.P);g.uniform3fv(u.uE,s.eye);g.uniform2f(u.uR,W,H);
   const su=[],qu=[],wu=[];for(const[c,q]of[[A,s.qa],[two?s.b:A,two?s.qb:s.qa]]){const m=c.m,k=1/m.R1,w=c.dup>1?Math.sqrt(c.dup):1,z=w>1?1.12/w:c.half?.8:1;/* one measured point stands for several drawn ones */su.push(2*m.Rq*k,m.y0*k,(m.gap||0)*k,m.lo*k*z);qu.push(q.night,q.open||0,(m.li||m.lo)*k*z,m.city?1:0);wu.push(m.city?m.u||.006:k,0,q.sway===undefined?1:q.sway,w)}
   g.uniform4fv(u.uS,su);g.uniform4fv(u.uQ,qu);g.uniform4fv(u.uW,wu);
   /* fewer points on a weak machine: each one is drawn larger, so surfaces stay closed */const fill=Math.sqrt(Math.min(4,(A.full||A.m.n)/n));
   g.uniform1f(u.uT,s.time);g.uniform1f(u.uM,s.mix||0);g.uniform1f(u.uB,s.birth===undefined?1:s.birth);g.uniform1f(u.uDpr,dpr);g.uniform1f(u.uMax,s.max||1.7);g.uniform1f(u.uMin,s.min||.95);g.uniform1f(u.uPc,s.photo?s.pc||0:0);g.uniform1f(u.uFo,s.focus||1.5);g.uniform1f(u.uAp,s.ap||0);g.uniform1f(u.uTwo,two?1:0);g.uniform1f(u.uSz,(s.sz||1)*fill*.5*1.22);g.uniform1f(u.uDim,s.gain||1);g.uniform1f(u.uHot,s.hot===undefined?-1:s.hot);g.uniform1f(u.uSub,E.sub>1?1.48/Math.sqrt(E.sub):1);g.uniform1f(u.uK,E.sub);g.uniform1f(u.uSt,s.stir||0);g.uniform1f(u.uJit,s.jit||0);{const w=s.vel||[0,0];g.uniform2f(u.uVel,w[0],w[1])}{const w=s.sunDir||[-.5,-.86],l=Math.hypot(w[0],w[1]);g.uniform2f(u.uGl,w[0]/l,w[1]/l)}
   const l=s.lens||[0,0,.2,0];g.uniform4f(u.uL,l[0],l[1],l[2],l[3]);const pu=new Float32Array(12);(s.pulses||[]).slice(-3).forEach((p,i)=>{pu[i*4]=p[0];pu[i*4+1]=p[1];pu[i*4+2]=p[2];pu[i*4+3]=1+p[3]});g.uniform4fv(u.uPu,pu);
   g.uniform1f(u.uBok,0);}
   let phs=[1,1];if(s.photo){const a=W/H,q=s.photo.a;phs=a>q?[1,q/a]:[a/q,1]}
   if(s.ph<1){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,s.photo?s.photo.t:blank);g.uniform1i(u.tPh,0);g.uniform2f(u.uPhS,phs[0],phs[1]);
    g.drawArraysInstanced(g.POINTS,0,n,E.sub);
    g.useProgram(BD.p);const v=BD.u;g.bindVertexArray(nov);const bs=m=>{g.uniformMatrix4fv(v.uV,false,E.V);g.uniformMatrix4fv(v.uP,false,E.P);g.uniform2f(v.uR,W,H);g.uniform1f(v.uT,s.time);g.uniform1f(v.uDpr,dpr);g.uniform1f(v.uMode,m);g.uniform1f(v.uNt,s.nt||0);g.uniform1f(v.uFo,s.focus||1.5);g.uniform1f(v.uAp,s.ap||0);g.uniform1f(v.uBok,m)};
    if(s.birds>0){bs(0);g.uniform1f(v.uA,s.birds);g.drawArrays(g.POINTS,0,11*96)}
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.depthMask(false);if(s.motes>0){bs(1);g.uniform1f(v.uA,s.motes);g.drawArrays(g.POINTS,0,420)}
    if(s.ap>0){g.useProgram(PT.p);g.uniform1f(u.uBok,1);g.bindVertexArray(E.va);g.drawArrays(g.POINTS,0,Math.floor(n*.25))}g.depthMask(true);g.disable(g.BLEND)}
   g.disable(g.DEPTH_TEST);g.bindVertexArray(nov);const bt=(i,t,l)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(l,i)};
   if(s.ph<1){let src=S;g.useProgram(dn.p);B.forEach((b,i)=>{g.bindFramebuffer(g.FRAMEBUFFER,b.f);g.viewport(0,0,b.w,b.h);bt(0,src.t,dn.u.t);g.uniform2f(dn.u.px,.5/src.w*1.,.5/src.h);g.uniform1f(dn.u.th,i?0:.42);g.drawArrays(g.TRIANGLES,0,3);src=b});
   g.useProgram(up.p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);for(let i=B.length-1;i>0;i--){const b=B[i],d=B[i-1];g.bindFramebuffer(g.FRAMEBUFFER,d.f);g.viewport(0,0,d.w,d.h);bt(0,b.t,up.u.t);g.uniform2f(up.u.px,1/b.w,1/b.h);g.uniform1f(up.u.k,.85);g.drawArrays(g.TRIANGLES,0,3)}g.disable(g.BLEND);
   if(s.ap>0){g.useProgram(df.p);g.bindFramebuffer(g.FRAMEBUFFER,Dd.f);g.viewport(0,0,Dd.w,Dd.h);bt(0,S.t,df.u.t);bt(1,S.d,df.u.dp);g.uniform2f(df.u.px,1/W,1/H);g.uniform2f(df.u.nf,nf,ff);g.uniform1f(df.u.fo,s.focus||1.5);g.uniform1f(df.u.ap,s.ap*E.P[5]*H*.5*.55);g.uniform1f(df.u.mx,5*dpr);g.drawArrays(g.TRIANGLES,0,3)}}
   g.useProgram(cp.p);const c=cp.u;g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,H);bt(0,S.t,c.t);bt(1,B[0].t,c.tb);bt(2,Dd.t,c.td);bt(3,s.photo?s.photo.t:blank,c.tPh);bt(4,S.d,c.dp);g.uniform2f(c.R,W,H);g.uniform2f(c.uPhS,phs[0],phs[1]);g.uniform2f(c.nf,nf,ff);g.uniform1f(c.T,s.time);g.uniform1f(c.edl,s.edl===undefined?.55:s.edl);g.uniform1f(c.bl,s.bloom===undefined?.16:s.bloom);g.uniform1f(c.ph,s.photo?s.ph||0:0);g.uniform1f(c.phz,s.phz||1);g.uniform1f(c.zn,s.zn||.3);g.uniform1f(c.zf,s.zf||2.6);g.uniform1f(c.dof,s.ap>0?1:0);g.uniform1f(c.nt,s.nt||0);g.uniform1f(c.glow,1);g.uniform1f(c.vig,s.vig===undefined?.7:s.vig);g.uniform1f(c.al,s.fade===undefined?1:s.fade);g.uniform3fv(c.b0,s.b0||[.0030,.0044,.0066]);g.uniform3fv(c.b1,s.b1||[.018,.024,.030]);g.uniform1f(c.hz,s.hz===undefined?.42:s.hz);g.drawArrays(g.TRIANGLES,0,3)},
  free(){kill(S);B.forEach(kill);kill(Dd)}};
 return E}
window.AL_CLOUD={make,CK}})();

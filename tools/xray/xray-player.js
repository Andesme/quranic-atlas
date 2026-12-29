import*as y from"three";import*as e from"three";var P={bgMode:"color",bg1:"#05060a",bg2:"#1b2233",bgAngle:90,bgImage:"",count:6e5,size:2.4,sizeVar:.5,atten:.6,xray:.35,rim:.5,gain:1,edge:.25,volume:0,random:.004,shell:0,stray:.02,strayDist:.25,briVar:.35,sparkle:.25,noiseType:0,noiseAmp:.01,noiseScale:1.6,noiseSpeed:.15,noiseDetail:2,disp:0,dispDist:.6,dispScale:1.4,windX:.6,windY:.5,windZ:0,assemble:1,colorMode:0,c1:"#ff9a2e",c2:"#3b6cff",colorMix:0,sat:1.1,gamma:1,ambient:.05,relief:.8,fov:35,aperture:0,focus:5,bokehMax:40,bokehShape:0,camMotion:0,camAmp:12,loop:12,exposure:1,contrast:1.05,bloom:.35,bloomSize:.6,haze:.15,chroma:0,vignette:.35,grain:.03,mouse:0,mouseR:.35,mouseF:.25},L={name:"Light",on:!0,type:1,pos:[2.5,3,2.5],target:[0,0,0],color:"#ffffff",intensity:12,range:14,angle:32,soft:.6,shadow:!0,orbit:0},W=(c={})=>({...L,pos:[...L.pos],target:[...L.target],...c});var b=`precision highp float;precision highp int;precision highp sampler2D;
#define TAU 6.28318530718
`,M=`
uint hu(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float h1(uint i){return float(hu(i)>>8)/16777216.;}
vec4 h4(uint i){uint a=hu(i),b=hu(a^0x9e3779b9u),c=hu(b^0x85ebca6bu),d=hu(c^0xc2b2ae35u);return vec4(a>>8,b>>8,c>>8,d>>8)/16777216.;}
`,U="precision highp float;in vec3 position;out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}",ue=`
vec3 gh(ivec3 p){uint n=hu(uint(p.x)*1597334677u^uint(p.y)*3812015801u^uint(p.z)*2798796415u);return vec3(n&1023u,(n>>10)&1023u,(n>>20)&1023u)/511.5-1.;}
vec4 nd(vec3 x){ivec3 i=ivec3(floor(x));vec3 w=fract(x);vec3 u=w*w*w*(w*(w*6.-15.)+10.),du=30.*w*w*(w*(w-2.)+1.);
 vec3 ga=gh(i),gb=gh(i+ivec3(1,0,0)),gc=gh(i+ivec3(0,1,0)),gd=gh(i+ivec3(1,1,0)),ge=gh(i+ivec3(0,0,1)),gf=gh(i+ivec3(1,0,1)),gg=gh(i+ivec3(0,1,1)),gk=gh(i+ivec3(1,1,1));
 float va=dot(ga,w),vb=dot(gb,w-vec3(1,0,0)),vc=dot(gc,w-vec3(0,1,0)),vd=dot(gd,w-vec3(1,1,0)),ve=dot(ge,w-vec3(0,0,1)),vf=dot(gf,w-vec3(1,0,1)),vg=dot(gg,w-vec3(0,1,1)),vh=dot(gk,w-vec3(1,1,1));
 return vec4(va+u.x*(vb-va)+u.y*(vc-va)+u.z*(ve-va)+u.x*u.y*(va-vb-vc+vd)+u.y*u.z*(va-vc-ve+vg)+u.z*u.x*(va-vb-ve+vf)+(-va+vb+vc-vd+ve-vf-vg+vh)*u.x*u.y*u.z,
 ga+u.x*(gb-ga)+u.y*(gc-ga)+u.z*(ge-ga)+u.x*u.y*(ga-gb-gc+gd)+u.y*u.z*(ga-gc-ge+gg)+u.z*u.x*(ga-gb-ge+gf)+(-ga+gb+gc-gd+ge-gf-gg+gk)*u.x*u.y*u.z
 +du*(vec3(vb,vc,ve)-va+u.yzx*vec3(va-vb-vc+vd,va-vc-ve+vg,va-vb-ve+vf)+u.zxy*vec3(va-vb-ve+vf,va-vb-vc+vd,va-vc-ve+vg)+u.yzx*u.zxy*(-va+vb+vc-vd+ve-vf-vg+vh)));}
`,I=b+`
uniform sampler2D tPos,tNrm;uniform float uPhase;uniform float uSpan;
uniform float uRandom,uShell,uStray,uStrayDist,uNoiseAmp,uNoiseScale,uNoiseSpeed,uDisp,uDispDist,uDispScale,uAssemble,uMouseR,uMouseF;
uniform int uNoiseType,uNoiseDetail,uMouse;uniform vec3 uWind;uniform vec3 uRayO,uRayD;
out vec4 o;
`+M+ue+`
vec3 gauss(vec4 a,vec4 b){return vec3(sqrt(-2.*log(max(a.x,1e-6)))*cos(TAU*a.y),sqrt(-2.*log(max(a.x,1e-6)))*sin(TAU*a.y),sqrt(-2.*log(max(a.z,1e-6)))*cos(TAU*a.w));}
// Walking the noise field on a circle brings it back to its start after one loop.
vec3 loopOff(float k){float r=uNoiseSpeed*uSpan/TAU;return r*vec3(cos(uPhase+k)-cos(k),sin(uPhase+k)-sin(k),sin(uPhase+k*2.)-sin(k*2.));}
vec3 field(vec3 p){vec3 v=vec3(0);float a=1.;vec3 q=p*uNoiseScale;
 for(int i=0;i<uNoiseDetail;i++){vec3 f=q+loopOff(float(i)*1.7);
  if(uNoiseType==1){v+=a*1.2*cross(nd(f).yzw,nd(f+vec3(31.4,17.2,-9.1)).yzw);}
  else if(uNoiseType==2){vec3 n=vec3(nd(f).x,nd(f+19.7).x,nd(f-43.1).x);v+=a*(1.-2.*abs(n))*sign(n)*.8;}
  else if(uNoiseType==3){v+=a*vec3(0,sin(f.x*2.)*cos(f.z*2.),0)*.6;}
  else v+=a*1.6*vec3(nd(f).x,nd(f+19.7).x,nd(f-43.1).x);
  a*=.5;q=q*2.03+7.7;}
 return v;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy);uint id=uint(c.y)*uint(textureSize(tPos,0).x)+uint(c.x);
 vec4 rest=texelFetch(tPos,c,0);vec3 n=texelFetch(tNrm,c,0).xyz*2.-1.;if(dot(n,n)<.1)n=vec3(0);else n=normalize(n);
 vec4 a=h4(id),b=h4(id+0x51ed270bu);vec3 p=rest.xyz;float life=1.;
 vec3 g=gauss(a,b);vec3 dir=normalize(g+1e-4);
 p+=g*uRandom;
 p+=(dot(n,n)>0.?n:dir)*uShell*b.y;
 if(uStray>0.&&b.w<uStray){float e=-log(max(a.w,1e-3))*.4;p+=(dir+n*.7)*e*uStrayDist;p+=.06*uStrayDist*vec3(sin(uPhase+a.x*TAU),cos(uPhase+a.y*TAU),sin(uPhase+a.z*TAU));}
 if(uNoiseAmp>0.)p+=field(p)*uNoiseAmp;
 if(uDisp>0.){
  float m=nd(rest.xyz*uDispScale+5.3).x*.9+.5+(b.x-.5)*.35;
  float k=smoothstep(1.-uDisp,1.-uDisp+.3,m);
  // Released particles travel, fade and are released again a whole number of times per loop.
  float ph=fract(a.w+uPhase/TAU*(1.+floor(b.z*2.)));
  float go=step(b.y,k*.9);
  float far=ph*(.25+1.5*a.z*a.z);
  vec3 swirl=nd(rest.xyz*2.+far*1.5+a.x*.3).yzw*.35;
  p+=go*uDispDist*far*(uWind+dir*.3+swirl+n*.25);
  life*=mix(1.,smoothstep(0.,.06,ph)*(1.-ph)*(1.-ph)*1.6,go*smoothstep(0.,.1,uDispDist));
 }
 if(uAssemble<1.){float d=clamp((1.-uAssemble)*1.6-.6*b.x,0.,1.);d=d*d*(3.-2.*d);
  float an=d*(1.5+2.*a.z);vec3 s=p+dir*d*(1.2+2.2*a.x);s.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*s.xz;s+=nd(p*1.3+d).yzw*d*.6;p=s;life*=1.-d*.85;}
 if(uMouse>0){vec3 w=p-uRayO;vec3 perp=w-uRayD*dot(w,uRayD);float r=length(perp);float f=exp(-r*r/(uMouseR*uMouseR));
  vec3 u=perp/max(r,1e-4);
  if(uMouse==1)p+=u*f*uMouseF;else if(uMouse==2)p-=perp*f*min(uMouseF*2.,.95);else p+=cross(uRayD,perp)*f*uMouseF*4.;}
 o=vec4(p,life);}`,j=`
uniform int uLN;uniform vec4 uLPos[8],uLDir[8],uLCol[8];uniform vec4 uLPar[8];
uniform sampler2D tShadow;uniform mat4 uSM[4];uniform float uShadowOn;
float shadowAt(int s,vec3 p,float bias,bool soft){vec4 q=uSM[s]*vec4(p,1.);if(q.w<=0.)return 1.;vec3 c=q.xyz/q.w*.5+.5;if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.)return 1.;
 vec2 off=vec2(s&1,s>>1)*.5;float z=c.z-bias;vec2 u=c.xy*.5+off;float t=1./float(textureSize(tShadow,0).x);
 if(!soft)return step(z,texture(tShadow,u).r);
 float r=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)r+=step(z,texture(tShadow,u+vec2(x,y)*t*1.6).r);return r/9.;}
// Returns irradiance colour; L points from the particle to the light.
vec3 lightAt(int i,vec3 p,out vec3 L,bool soft){vec4 P=uLPos[i],D=uLDir[i],C=uLCol[i],R=uLPar[i];float at=1.;
 if(P.w>1.5){L=-D.xyz;at=.12;}
 else{vec3 d=P.xyz-p;float d2=dot(d,d);L=d/sqrt(d2+1e-6);float w=clamp(1.-d2*d2/(R.x*R.x*R.x*R.x),0.,1.);at=w*w/(d2+.04);
  if(P.w>.5)at*=smoothstep(D.w,C.w,dot(-L,D.xyz));}
 if(at<=0.)return vec3(0);
 if(R.y>=0.&&uShadowOn>.5)at*=shadowAt(int(R.y),p,R.z,soft);
 return C.rgb*at;}
`,X=b+`
uniform sampler2D tP,tPos,tNrm,tCol;uniform float uAmbient,uRelief,uRim,uSat,uGamma,uBriVar,uSparkle,uPhase,uColorMix;
uniform int uColorMode;uniform vec3 uC1,uC2,uEye,uMin,uMax;out vec4 o;
`+M+j+`
void main(){ivec2 c=ivec2(gl_FragCoord.xy);uint id=uint(c.y)*uint(textureSize(tPos,0).x)+uint(c.x);
 vec3 p=texelFetch(tP,c,0).xyz,rest=texelFetch(tPos,c,0).xyz;vec3 n=texelFetch(tNrm,c,0).xyz*2.-1.;float iso=step(dot(n,n),.1);n=iso>.5?vec3(0):normalize(n);
 vec4 h=h4(id+0x2545f491u);vec3 col=pow(texelFetch(tCol,c,0).rgb,vec3(2.2*uGamma));
 vec3 V=normalize(uEye-p);float nv=iso>.5?.6:abs(dot(n,V));
 vec3 s=(rest-uMin)/max(uMax-uMin,vec3(1e-4));
 float k=uColorMode==1?s.y:uColorMode==2?s.x:uColorMode==3?s.z:uColorMode==4?1.-nv:uColorMode==5?h.x:0.;
 float lum=dot(col,vec3(.2126,.7152,.0722));
 vec3 g=mix(uC1,uC2,clamp(k,0.,1.));col=mix(col,g*(.25+1.1*sqrt(lum)),uColorMix);
 lum=dot(col,vec3(.2126,.7152,.0722));col=max(mix(vec3(lum),col,uSat),0.);
 vec3 E=vec3(uAmbient);
 for(int i=0;i<uLN;i++){vec3 L;vec3 e=lightAt(i,p+n*.012,L,true);float d=iso>.5?.6:max(dot(n,L),0.);float thin=iso>.5?.6:.35+.25*abs(dot(n,L));E+=e*mix(thin,d,uRelief);}
 float tw=.5+.5*sin(uPhase*(1.+floor(h.y*5.))+h.z*TAU);tw=pow(tw,10.)*step(.72,h.w)*9.;
 col*=E*(1.+uBriVar*(h.x*h.x*2.6-.87))*(1.+uSparkle*tw);
 // alpha carries the x-ray weight: faces seen edge-on glow, faces seen flat turn to glass.
 float rim=mix(1.,.12+2.2*pow(1.-nv,2.),uRim);
 o=vec4(max(col,0.),rim);}`,Z=b+`
uniform sampler2D tP;uniform mat4 uM;uniform float uPt;
void main(){int w=textureSize(tP,0).x;vec4 p=texelFetch(tP,ivec2(gl_VertexID%w,gl_VertexID/w),0);gl_Position=p.w<.6?vec4(2,2,2,1):uM*vec4(p.xyz,1.);gl_PointSize=uPt;}`,Y="precision highp float;out vec4 o;void main(){o=vec4(1);}",J=b+`
uniform sampler2D tP,tC;uniform mat4 viewMatrix,projectionMatrix,modelMatrix;
uniform float uSize,uSizeVar,uAtten,uPx,uFocus,uAperture,uBokehMax,uXray,uGain,uNorm;uniform int uPass;
flat out vec4 vC;flat out float vSoft;flat out float vR;
`+M+`
void main(){int w=textureSize(tP,0).x;ivec2 c=ivec2(gl_VertexID%w,gl_VertexID/w);vec4 p=texelFetch(tP,c,0),col=texelFetch(tC,c,0);
 vec4 h=h4(uint(gl_VertexID)+0x9e37u);vec4 mv=viewMatrix*modelMatrix*vec4(p.xyz,1.);float d=-mv.z;
 gl_Position=projectionMatrix*mv;
 float s=uSize*mix(1.,.35+2.*h.x*h.x*h.x+.5*h.y,uSizeVar)*mix(1.,5./max(d,.2),uAtten)*uPx;
 s*=mix(1.,p.w,.5);
 float coc=min(uAperture*abs(d-uFocus)/max(d,.1)*60.,uBokehMax)*uPx*(.75+.5*h.w);
 float R=max(s*.5,.5)+coc;
 float blur=coc/(max(s*.5,.5));bool isBlur=blur>.75;
 float e=min(s*s,1.);                       // a point thinner than a pixel dims instead of shrinking
 float cov=max(s*s,1.)/(4.*R*R);           // energy of the sharp point spread over the disc
 // Large discs are thinned out and the survivors brightened: constant GPU cost and distinct bokeh balls.
 float c0=5.*uPx,keep=min(1.,c0*c0/(R*R));float kw=keep>=1.?1.:clamp((keep-h.z)/(keep*.35),0.,1.);
 bool drop=d<.02||p.w<=.003;float a=1.;vec3 rgb=col.rgb*uGain;
 if(uPass==0){drop=drop||isBlur||p.w<h.w*.7||h.z>e;vC=vec4(rgb*(1.-uXray*.5),1.);}
 else if(uPass==2){drop=drop||!isBlur||kw<=0.;a=min(cov*e/keep*kw*1.6,1.)*(1.-uXray)*p.w;vC=vec4(rgb*a,a);}
 else{drop=drop||kw<=0.;float x=cov*e/keep*kw*p.w*uXray*uNorm*col.a;vC=vec4(rgb*x,0.);}
 vR=R;vSoft=clamp(coc/max(R,1.),0.,1.);
 gl_PointSize=min(2.*R+(isBlur?1.:0.),500.);
 if(drop){gl_Position=vec4(2,2,2,1);gl_PointSize=0.;}
}`,$=b+`
flat in vec4 vC;flat in float vSoft;flat in float vR;uniform int uPass,uShape;uniform float uDirect;out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);
 if(uShape==1&&vR>5.){vec2 a=abs(q);r=max(a.x*.866+a.y*.5,a.y)*1.06;}
 if(uPass==0){if(r>1.)discard;o=vec4(vC.rgb*(1.-.35*r*r),1.);}
 else{float w=1.-smoothstep(1.-min(1.5/max(vR,1.5),1.),1.,r);if(w<=0.)discard;
  w*=mix(1.-.5*r*r,.8+.45*smoothstep(.55,.95,r),vSoft*step(4.,vR));o=vC*w;}
 if(uDirect>.5){vec3 c=o.rgb;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o.rgb=pow(clamp(c,0.,1.),vec3(1./2.2));}
}`,K=b+`
in vec2 vUv;uniform vec3 uEye;uniform mat4 uInvVP;uniform float uHaze,uFar;out vec4 o;
`+M+j+`
void main(){vec4 f=uInvVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(f.xyz/f.w-uEye);
 float j=h1(uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u);vec3 s=vec3(0);const int N=28;float st=uFar/float(N);
 for(int k=0;k<N;k++){vec3 p=uEye+d*(float(k)+j)*st;for(int i=0;i<uLN;i++){if(uLPos[i].w>1.5)continue;vec3 L;vec3 e=lightAt(i,p,L,false);float g=dot(d,L);s+=min(e,vec3(6.))*(.6+.6*g*g);}}
 o=vec4(s*st*uHaze*.022,1.);}`,Q=b+`
in vec2 vUv;uniform sampler2D tA;uniform vec2 uTx;uniform float uFirst;out vec4 o;
vec3 s(vec2 d){vec3 c=min(texture(tA,vUv+d*uTx).rgb,vec3(60.));return c;}
float k(vec3 c){return uFirst>.5?1./(1.+max(c.r,max(c.g,c.b))):1.;}
void main(){vec3 a=s(vec2(-1,-1)),b=s(vec2(1,-1)),c=s(vec2(-1,1)),d=s(vec2(1,1)),e=s(vec2(0));
 float ka=k(a),kb=k(b),kc=k(c),kd=k(d),ke=k(e)*4.;o=vec4((a*ka+b*kb+c*kc+d*kd+e*ke)/(ka+kb+kc+kd+ke),1.);}`,ee=b+`
in vec2 vUv;uniform sampler2D tA,tB;uniform vec2 uTx;uniform float uMixUp;out vec4 o;
void main(){vec3 s=texture(tA,vUv).rgb*4.;s+=(texture(tA,vUv+uTx*vec2(1,0)).rgb+texture(tA,vUv-uTx*vec2(1,0)).rgb+texture(tA,vUv+uTx*vec2(0,1)).rgb+texture(tA,vUv-uTx*vec2(0,1)).rgb)*2.;
 s+=texture(tA,vUv+uTx).rgb+texture(tA,vUv-uTx).rgb+texture(tA,vUv+uTx*vec2(1,-1)).rgb+texture(tA,vUv+uTx*vec2(-1,1)).rgb;
 o=vec4(mix(texture(tB,vUv).rgb,s/16.,uMixUp),1.);}`,te=b+`
in vec2 vUv;uniform sampler2D tA,tBloom,tHaze,tBg;uniform float uExposure,uContrast,uBloom,uHazeOn,uChroma,uVignette,uGrain,uAlphaOut,uBgAngle,uSeed;uniform int uBgMode;uniform vec3 uBg1,uBg2;uniform vec2 uRes,uBgFit;out vec4 o;
`+M+`
vec3 aces(vec3 c){return clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 enc(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
void main(){vec2 q=vUv-.5;float r2=dot(q*vec2(uRes.x/uRes.y,1.),q*vec2(uRes.x/uRes.y,1.));
 vec4 a=texture(tA,vUv);vec3 bl=texture(tBloom,vUv).rgb;
 if(uChroma>0.){vec2 d=q*uChroma*.012*(.4+2.*r2);a.r=texture(tA,vUv+d).r;a.b=texture(tA,vUv-d).b;bl.r=texture(tBloom,vUv+d*3.).r;bl.b=texture(tBloom,vUv-d*3.).b;}
 vec3 c=a.rgb;c=mix(c,bl,uBloom*.22)+bl*uBloom*.35;if(uHazeOn>.5)c+=texture(tHaze,vUv).rgb;
 float vg=mix(1.,smoothstep(1.05,.1,r2*1.6),uVignette);c*=uExposure*vg;c=aces(c);
 float cov=clamp(a.a,0.,1.);vec3 bg=vec3(0);
 if(uBgMode==1){float an=radians(uBgAngle);float t=dot(q,vec2(cos(an),sin(an)))/(abs(cos(an))+abs(sin(an)))+.5;bg=mix(uBg1,uBg2,smoothstep(0.,1.,t));}
 else if(uBgMode==2){bg=pow(texture(tBg,q*uBgFit+.5).rgb,vec3(2.2));}
 else bg=uBg1;
 vec3 g=vec3(h1(uint(gl_FragCoord.x)+uint(gl_FragCoord.y)*8191u+uint(uSeed)*131071u)-.5);
 if(uAlphaOut>.5){c=enc(c);c=clamp((c-.5)*uContrast+.5,0.,1.);float al=max(cov,max(c.r,max(c.g,c.b)));o=vec4(min(c,vec3(al)),al);return;}
 c=enc(c+bg*vg*(1.-cov)*(1.-c));c=(c-.5)*uContrast+.5;c+=g*(uGrain+.004);o=vec4(clamp(c,0.,1.),1.);}`;var T=2048,S=c=>new e.RawShaderMaterial({glslVersion:e.GLSL3,depthTest:!1,depthWrite:!1,...c}),ie=()=>{let c=new e.BufferGeometry;return c.setAttribute("position",new e.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),c},A=c=>{let a=new e.Color(c);return new e.Vector3(a.r,a.g,a.b)},n=c=>({value:c});function ae(c){let a=new e.DataTexture(new Uint8Array(c),1,1);return a.needsUpdate=!0,a}var H=class{constructor(){this.params={...P},this.lights=[],this.count=0,this.cap=0,this.time=0,this.phase=0,this.scene=new e.Scene,this.cam=new e.Camera,this.quad=new e.Mesh(ie()),this.quad.frustumCulled=!1,this.scene.add(this.quad),this.min=new e.Vector3(-1,-1,-1),this.max=new e.Vector3(1,1,1);let a=U,u=()=>Array.from({length:8},()=>new e.Vector4);this.shared={tPos:n(null),tNrm:n(null),tCol:n(null),tP:n(null),tC:n(null)},this.lu={uLN:n(0),uLPos:n(u()),uLDir:n(u()),uLCol:n(u()),uLPar:n(u()),tShadow:n(null),uSM:n(Array.from({length:4},()=>new e.Matrix4)),uShadowOn:n(0)};let t={};for(let i of["Random","Shell","Stray","StrayDist","NoiseAmp","NoiseScale","NoiseSpeed","Disp","DispDist","DispScale","Assemble","MouseR","MouseF"])t["u"+i]=n(0);this.posMat=S({vertexShader:a,fragmentShader:I,uniforms:{...t,tPos:this.shared.tPos,tNrm:this.shared.tNrm,uPhase:n(0),uSpan:n(12),uNoiseType:n(0),uNoiseDetail:n(2),uMouse:n(0),uWind:n(new e.Vector3),uRayO:n(new e.Vector3),uRayD:n(new e.Vector3(0,0,-1))}});let l={};for(let i of["Ambient","Relief","Rim","Sat","Gamma","BriVar","Sparkle","ColorMix"])l["u"+i]=n(0);this.colMat=S({vertexShader:a,fragmentShader:X,uniforms:{...l,...this.lu,tP:this.shared.tP,tPos:this.shared.tPos,tNrm:this.shared.tNrm,tCol:this.shared.tCol,uPhase:n(0),uColorMode:n(0),uC1:n(new e.Vector3),uC2:n(new e.Vector3),uEye:n(new e.Vector3),uMin:n(this.min),uMax:n(this.max)}}),this.geo=new e.BufferGeometry,this.geo.setDrawRange(0,0),this.shadowMat=S({vertexShader:Z,fragmentShader:Y,depthTest:!0,depthWrite:!0,uniforms:{tP:this.shared.tP,uM:n(new e.Matrix4),uPt:n(2)}}),this.shadowPts=new e.Points(this.geo,this.shadowMat),this.shadowPts.frustumCulled=!1,this.shadowScene=new e.Scene,this.shadowScene.add(this.shadowPts);let o={};for(let i of["Size","SizeVar","Atten","Px","Focus","Aperture","BokehMax","Xray","Gain","Norm","Direct"])o["u"+i]=n(0);o.uShape=n(0),o.uPx.value=1,this.du=o,this.object=new e.Group,this.passes=[0,2,1].map((i,h)=>{let r=S({vertexShader:J,fragmentShader:$,depthTest:!0,depthWrite:i===0,transparent:i>0,uniforms:{...o,tP:this.shared.tP,tC:this.shared.tC,uPass:n(i)}});i&&(r.blending=e.CustomBlending,r.blendSrc=e.OneFactor,r.blendDst=i===1?e.OneFactor:e.OneMinusSrcAlphaFactor,r.blendEquation=e.AddEquation),i===1&&(r.depthTest=!1);let s=new e.Points(this.geo,r);return s.frustumCulled=!1,s.renderOrder=h,this.object.add(s),s})}setData({count:a,pos:u,nrm:t,col:l}){let o=Math.max(1,Math.ceil(a/T)),i=T*o,h=new Float32Array(i*4),r=new Uint8Array(i*4),s=new Uint8Array(i*4),m=[1e9,1e9,1e9],x=[-1e9,-1e9,-1e9];for(let v=0;v<a;v++)for(let d=0;d<3;d++){let p=u[v*3+d];h[v*4+d]=p,p<m[d]&&(m[d]=p),p>x[d]&&(x[d]=p),r[v*4+d]=t[v*3+d]+128,s[v*4+d]=l[v*3+d]}a&&(this.min.set(...m),this.max.set(...x));let w=(v,d)=>{let p=new e.DataTexture(v,T,o,e.RGBAFormat,d);return p.minFilter=p.magFilter=e.NearestFilter,p.generateMipmaps=!1,p.unpackAlignment=4,p.needsUpdate=!0,p};for(let v of["tPos","tNrm","tCol"])this.shared[v].value?.dispose();if(this.shared.tPos.value=w(h,e.FloatType),this.shared.tNrm.value=w(r,e.UnsignedByteType),this.shared.tCol.value=w(s,e.UnsignedByteType),!this.rtP||this.H!==o){this.rtP?.dispose(),this.rtC?.dispose(),this.H=o;let v={depthBuffer:!1,stencilBuffer:!1,minFilter:e.NearestFilter,magFilter:e.NearestFilter,generateMipmaps:!1};this.rtP=new e.WebGLRenderTarget(T,o,{...v,type:e.FloatType}),this.rtC=new e.WebGLRenderTarget(T,o,{...v,type:e.HalfFloatType}),this.shared.tP.value=this.rtP.texture,this.shared.tC.value=this.rtC.texture}this.cap=a,this.data={count:a,pos:u,nrm:t,col:l}}sync(a,u){let t=this.params,l=Math.max(t.loop,.5),o=a%l/l*Math.PI*2;this.phase=o,this.count=Math.min(this.cap,Math.round(t.count));let i=this.posMat.uniforms;i.uPhase.value=o,i.uSpan.value=l,i.uRandom.value=t.random,i.uShell.value=t.shell,i.uStray.value=t.stray,i.uStrayDist.value=t.strayDist,i.uNoiseAmp.value=t.noiseAmp,i.uNoiseScale.value=t.noiseScale,i.uNoiseSpeed.value=t.noiseSpeed*t.noiseScale,i.uNoiseType.value=+t.noiseType,i.uNoiseDetail.value=Math.round(t.noiseDetail),i.uDisp.value=t.disp,i.uDispDist.value=t.dispDist,i.uDispScale.value=t.dispScale,i.uWind.value.set(t.windX,t.windY,t.windZ),i.uAssemble.value=t.assemble,i.uMouse.value=this.ray?+t.mouse:0,i.uMouseR.value=t.mouseR,i.uMouseF.value=t.mouseF*(this.rayForce??1),this.ray&&(i.uRayO.value.copy(this.ray.origin),i.uRayD.value.copy(this.ray.direction));let h=this.colMat.uniforms;h.uPhase.value=o,h.uAmbient.value=t.ambient,h.uRelief.value=t.relief,h.uRim.value=t.rim,h.uSat.value=t.sat,h.uGamma.value=t.gamma,h.uBriVar.value=t.briVar,h.uSparkle.value=t.sparkle,h.uColorMix.value=t.colorMix,h.uColorMode.value=+t.colorMode,h.uC1.value.copy(A(t.c1)),h.uC2.value.copy(A(t.c2)),h.uEye.value.copy(u);let r=this.du;r.uSize.value=t.size,r.uSizeVar.value=t.sizeVar,r.uAtten.value=t.atten,r.uFocus.value=t.focus,r.uAperture.value=t.aperture,r.uBokehMax.value=t.bokehMax,r.uShape.value=+t.bokehShape,r.uXray.value=t.xray,r.uGain.value=t.gain,r.uNorm.value=.9*Math.pow(5e5/Math.max(this.count,1),.6)/Math.max(1,Math.pow(t.size/2,1.3)),this.passes[0].visible=t.xray<1,this.passes[1].visible=t.xray<1&&t.aperture>0,this.passes[2].visible=t.xray>0,this.syncLights(o)}syncLights(a){let u=this.lu,t=0,l=0;this.shadowList=[];for(let o of this.lights){if(!o.on||t>=8)continue;let i=new e.Vector3(...o.pos),h=new e.Vector3(...o.target);o.orbit&&i.applyAxisAngle(new e.Vector3(0,1,0),a*o.orbit);let r=h.clone().sub(i),s=Math.max(r.length(),.001);r.divideScalar(s);let m=Math.cos(e.MathUtils.degToRad(o.angle)),x=Math.cos(e.MathUtils.degToRad(o.angle*(1-o.soft*.95)));u.uLPos.value[t].set(i.x,i.y,i.z,o.type),u.uLDir.value[t].set(r.x,r.y,r.z,m);let w=A(o.color).multiplyScalar(o.intensity);u.uLCol.value[t].set(w.x,w.y,w.z,Math.max(x,m+.001));let v=-1,d=0;if(o.shadow&&o.type>0&&l<4){v=l++;let p;if(o.type===1){let f=Math.max(.05,s*.08),g=Math.max(o.range,s*2);p=new e.PerspectiveCamera(Math.min(o.angle*2+2,150),1,f,g),d=.035*f*g/((g-f)*s*s)}else{let f=Math.max(2,this.max.distanceTo(this.min)*.55);p=new e.OrthographicCamera(-f,f,f,-f,.01,f*4),d=.035/(f*4),i.copy(h).addScaledVector(r,-f*2)}p.position.copy(i),Math.abs(r.y)>.999&&p.up.set(0,0,1),p.lookAt(h),p.updateMatrixWorld(),p.updateProjectionMatrix(),u.uSM.value[v].multiplyMatrices(p.projectionMatrix,p.matrixWorldInverse),this.shadowList.push(v)}u.uLPar.value[t].set(o.range,v,d,0),t++}u.uLN.value=t,u.uShadowOn.value=this.shadowList.length?1:0}pass(a,u,t,l){this.quad.material=u,t.viewport.set(0,0,T,l),t.scissor.set(0,0,T,l),t.scissorTest=!0,a.setRenderTarget(t),a.render(this.scene,this.cam)}update(a,u,t=this.time){this.time=t,u.updateMatrixWorld();let l=new e.Vector3().setFromMatrixPosition(u.matrixWorld);if(!this.cap)return;this.sync(t,l),this.geo.setDrawRange(0,this.count);let o=a.getRenderTarget(),i=a.autoClear;a.autoClear=!1;let h=Math.max(1,Math.ceil(this.count/T));if(!this.standaloneSize){let r=a.getDrawingBufferSize(new e.Vector2);this.du.uPx.value=r.y/1080}if(this.pass(a,this.posMat,this.rtP,h),this.shadowList.length){this.rtS||(this.rtS=new e.WebGLRenderTarget(4096,4096,{minFilter:e.NearestFilter,magFilter:e.NearestFilter,format:e.RedFormat,type:e.UnsignedByteType}),this.rtS.depthTexture=new e.DepthTexture(4096,4096,e.FloatType),this.lu.tShadow.value=this.rtS.depthTexture);let r=this.rtS.width/2,s=this.rtS;s.scissorTest=!1,s.viewport.set(0,0,r*2,r*2),a.setRenderTarget(s),a.clear(!0,!0,!1),this.geo.setDrawRange(0,Math.min(this.count,35e4)),this.shadowMat.uniforms.uPt.value=Math.min(14,Math.max(4,4*Math.sqrt(45e4/Math.min(this.count,35e4))));for(let m of this.shadowList)s.viewport.set((m&1)*r,(m>>1)*r,r,r),s.scissor.copy(s.viewport),s.scissorTest=!0,this.shadowMat.uniforms.uM.value.copy(this.lu.uSM.value[m]),this.shadowMat.uniformsNeedUpdate=!0,a.setRenderTarget(s),a.render(this.shadowScene,this.cam);this.geo.setDrawRange(0,this.count)}this.pass(a,this.colMat,this.rtC,h),a.setRenderTarget(o),a.autoClear=i}dispose(){for(let a of["tPos","tNrm","tCol"])this.shared[a].value?.dispose();for(let a of[this.rtP,this.rtC,this.rtS])a?.depthTexture?.dispose(),a?.dispose();this.geo.dispose(),this.quad.geometry.dispose();for(let a of[this.posMat,this.colMat,this.shadowMat,...this.passes.map(u=>u.material)])a.dispose()}},F=class{constructor(a,u){this.r=a,this.p=u,u.standaloneSize=!0,a.autoClear=!1,this.scene=new e.Scene,this.scene.add(u.object),this.scene.matrixWorldAutoUpdate=!0,this.fs=new e.Scene,this.quad=new e.Mesh(ie()),this.quad.frustumCulled=!1,this.fs.add(this.quad),this.cam=new e.Camera;let t=(o,i)=>S({vertexShader:U,fragmentShader:o,uniforms:i,blending:e.NoBlending});this.haze=t(K,{...u.lu,uEye:n(new e.Vector3),uInvVP:n(new e.Matrix4),uHaze:n(0),uFar:n(12)}),this.down=t(Q,{tA:n(null),uTx:n(new e.Vector2),uFirst:n(0)}),this.up=t(ee,{tA:n(null),tB:n(null),uTx:n(new e.Vector2),uMixUp:n(.5)});let l={};for(let o of["Exposure","Contrast","Bloom","HazeOn","Chroma","Vignette","Grain","AlphaOut","BgAngle","Seed","BgMode"])l["u"+o]=n(0);this.final=t(te,{...l,tA:n(null),tBloom:n(null),tHaze:n(null),tBg:n(ae([0,0,0,255])),uBg1:n(new e.Vector3),uBg2:n(new e.Vector3),uRes:n(new e.Vector2(1,1)),uBgFit:n(new e.Vector2(1,1))}),this.black=ae([0,0,0,255]),this.alpha=!1,this.view=new e.PerspectiveCamera(35,1,.02,200),this.w=this.h=0}setSize(a,u){if(a===this.w&&u===this.h)return;this.w=a,this.h=u,this.free();let t={type:e.HalfFloatType,generateMipmaps:!1,depthBuffer:!1,minFilter:e.LinearFilter,magFilter:e.LinearFilter};this.hdr=new e.WebGLRenderTarget(a,u,{...t,depthBuffer:!0});let l=Math.max(1,Math.min(1,480/u)*u);this.hz=new e.WebGLRenderTarget(Math.max(1,Math.round(a*l/u)),Math.round(l),t),this.hz2=this.hz.clone(),this.mips=[],this.ups=[];let o=a,i=u,h=Math.max(4,Math.round(Math.log2(u)-3));for(let r=0;r<h;r++)o=Math.max(2,o>>1),i=Math.max(2,i>>1),this.mips.push(new e.WebGLRenderTarget(o,i,t)),this.ups.push(new e.WebGLRenderTarget(o,i,t))}free(){for(let a of[this.hdr,this.hz,this.hz2,...this.mips||[],...this.ups||[]])a?.dispose()}setBackground(a){if(this.final.uniforms.tBg.value!==this.black&&this.final.uniforms.tBg.value.dispose(),!a){this.final.uniforms.tBg.value=this.black,this.bgA=1;return}let u=new e.Texture(a);u.minFilter=e.LinearFilter,u.generateMipmaps=!1,u.needsUpdate=!0,this.final.uniforms.tBg.value=u,this.bgA=a.width/a.height}blit(a,u){this.quad.material=a,this.r.setRenderTarget(u),this.r.render(this.fs,this.cam)}motionCamera(a,u,t){let l=this.p.params,o=this.view;o.fov=l.fov,o.aspect=this.w/this.h,o.position.copy(a.position),o.quaternion.copy(a.quaternion),o.up.copy(a.up);let i=t%l.loop/l.loop*Math.PI*2,h=new e.Vector3(0,1,0),r=+l.camMotion;if(r){let s=o.position.clone().sub(u),m=e.MathUtils.degToRad(l.camAmp);r===1?s.applyAxisAngle(h,i):r===2?s.applyAxisAngle(h,Math.sin(i)*m):r===3?s.multiplyScalar(1-(1-Math.cos(i))*.5*m*1.2):(s.applyAxisAngle(h,Math.sin(i)*m*.5),s.y+=Math.sin(i*2+1)*m*.3),o.position.copy(u).add(s),o.lookAt(u)}return o.updateProjectionMatrix(),o.updateMatrixWorld(),o}render(a,u,t=0){let l=this.r,o=this.p,i=o.params,h=this.w,r=this.h,s=this.final.uniforms;o.du.uPx.value=r/1080,o.update(l,a,u),l.setRenderTarget(this.hdr),l.setClearColor(0,0),l.clear(!0,!0,!1),o.cap&&l.render(this.scene,a);let m=i.haze>0&&o.lu.uLN.value>0;if(m){let v=this.haze.uniforms;v.uEye.value.setFromMatrixPosition(a.matrixWorld),v.uInvVP.value.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse).invert(),v.uHaze.value=i.haze,v.uFar.value=v.uEye.value.length()+4,this.blit(this.haze,this.hz);let d=this.up.uniforms;d.uMixUp.value=1,d.tB.value=this.black;for(let p=0;p<2;p++)d.tA.value=(p?this.hz2:this.hz).texture,d.uTx.value.set((p+1)*1.3/this.hz.width,(p+1)*1.3/this.hz.height),this.blit(this.up,p?this.hz:this.hz2)}if(i.bloom>0){let v=this.down.uniforms,d=this.up.uniforms,p=this.hdr;this.mips.forEach((g,z)=>{v.tA.value=p.texture,v.uTx.value.set(.5/p.width*2,.5/p.height*2),v.uFirst.value=z?0:1,this.blit(this.down,g),p=g}),d.uMixUp.value=.35+i.bloomSize*.6;let f=this.mips.at(-1);for(let g=this.mips.length-2;g>=0;g--)d.tA.value=f.texture,d.tB.value=this.mips[g].texture,d.uTx.value.set(1/f.width,1/f.height),this.blit(this.up,this.ups[g]),f=this.ups[g];s.tBloom.value=f.texture}else s.tBloom.value=this.black;s.tA.value=this.hdr.texture,s.tHaze.value=m?this.hz.texture:this.black,s.uHazeOn.value=m?1:0,s.uExposure.value=i.exposure,s.uContrast.value=i.contrast,s.uBloom.value=i.bloom,s.uChroma.value=i.chroma,s.uVignette.value=i.vignette,s.uGrain.value=i.grain,s.uAlphaOut.value=this.alpha?1:0,s.uBgMode.value={color:0,gradient:1,image:2}[i.bgMode]??0,s.uBg1.value.copy(A(i.bg1)),s.uBg2.value.copy(A(i.bg2)),s.uBgAngle.value=i.bgAngle,s.uSeed.value=t%977,s.uRes.value.set(h,r);let x=h/r,w=this.bgA||1;s.uBgFit.value.set(x>w?1:x/w,x>w?w/x:1),this.blit(this.final,null)}dispose(){this.free(),this.p.dispose(),this.quad.geometry.dispose()}};function N(c){let a=new Uint8Array(c);if(a[0]!==88||a[1]!==82||a[2]!==65||a[3]!==89)throw new Error("Not an .xray file");let u=new DataView(c).getUint32(4,!0),t=JSON.parse(new TextDecoder().decode(a.subarray(8,8+u))),l=t.count,o=8+u;if(c.byteLength<o+l*12)throw new Error(".xray file is cut short");let i=new Uint16Array(c,o,l*3),h=new Float32Array(l*3);for(let r=0;r<l*3;r++){let s=r%3;h[r]=t.min[s]+i[r]/65535*(t.max[s]-t.min[s])}return t.params={...P,...t.params},t.lights=(t.lights||[]).map(r=>W(r)),{meta:t,data:{count:l,pos:h,nrm:new Int8Array(c,o+l*6,l*3),col:new Uint8Array(c,o+l*9,l*3)}}}var oe=async c=>{if(typeof c!="string"&&!(c instanceof URL))return N(c);let a=await fetch(c);if(!a.ok)throw new Error(`${c}: HTTP ${a.status}`);return N(await a.arrayBuffer())};async function fe(c){let{meta:a,data:u}=await oe(c),t=new H;return t.setData(u),t.params=a.params,t.lights=a.lights,t.du.uDirect.value=1,t.meta=a,t}async function ge(c,a,{transparent:u=!1,controls:t=null,maxPixelRatio:l=1.5,autoplay:o=!0}={}){let{meta:i,data:h}=await oe(a),r=new y.WebGLRenderer({canvas:c,alpha:!0,antialias:!1,powerPreference:"high-performance"});r.outputColorSpace=y.LinearSRGBColorSpace;let s=new H,m=new F(r,s);if(s.setData(h),s.params=i.params,s.lights=i.lights,m.alpha=u,i.params.bgImage&&!u){let E=new Image;E.src=i.params.bgImage,await E.decode();let R=await createImageBitmap(E,{imageOrientation:"flipY"});m.setBackground(R),m.final.uniforms.tBg.value.flipY=!1}let x=new y.PerspectiveCamera(s.params.fov,1,.02,200),w=new y.Vector3(...i.camera.target);x.position.set(...i.camera.position),x.lookAt(w);let v=t?new t(x,c):null;v&&(v.target.copy(w),v.enableDamping=!0);let d=new y.Raycaster,p=new y.Vector2(9,9),f=0,g=0,z=E=>{let R=c.getBoundingClientRect();p.set((E.clientX-R.left)/R.width*2-1,1-(E.clientY-R.top)/R.height*2),f=1},V=()=>{f=0};c.addEventListener("pointermove",z),c.addEventListener("pointerleave",V);let C=0,G=0,_=0,se=0,D={particles:s,params:s.params,lights:s.lights,camera:x,renderer:r,playing:o,draw(E=G){let R=Math.min(devicePixelRatio,l),k=Math.max(2,Math.round(c.clientWidth*R)),B=Math.max(2,Math.round(c.clientHeight*R));(c.width!==k||c.height!==B)&&r.setSize(k,B,!1),m.setSize(k,B);let re=v?v.target:w,O=m.motionCamera(x,re,E);g+=(f-g)*.12,d.setFromCamera(p,O),s.ray=g>.01?d.ray:null,s.rayForce=g,m.render(O,E,se++)},dispose(){cancelAnimationFrame(C),c.removeEventListener("pointermove",z),c.removeEventListener("pointerleave",V),v?.dispose(),m.dispose(),r.dispose()}},q=E=>{C=requestAnimationFrame(q);let R=Math.min((E-_)/1e3,.1);_=E,D.playing&&(G+=R),v?.update(),D.draw()};return C=requestAnimationFrame(q),D}export{H as XrayParticles,F as XrayRenderer,fe as loadXray,ge as mountXray,N as unpack};

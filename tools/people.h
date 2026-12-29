#pragma once
#include "models.h"
// People of the caravan (12:19): plain figures like unpainted clay, never a prophet. y is up, they stand on y=0 and are about 44 tall.
inline f sect(V p,f w,f d){f k=len(V(p.x/w,0,p.z/d));return (k-1)*mn(w,d);}
// a hand: wrist, direction of the fingers, the side the thumb is on; fingers spread by `open`
inline f hand(V p,V w,V u,V side,f open,f k=1){V n=norm(cross(u,side));side=norm(cross(n,u));V q=p-w;V a(dot(q,side)/k,dot(q,u)/k,dot(q,n)/k);if(len(a-V(0,2,0))>5)return (len(a-V(0,2,0))-4)*k;f d=box(rX(a-V(0,1.35f,0),.06f),V(1.02f,1.25f,.4f),.38f);d=smin(d,rc(a,V(0,-.6f,0),V(0,.6f,0),.62f,.72f),.6f);
 f X[]={.78f,.27f,-.26f,-.76f},L[]={1.75f,2,1.85f,1.4f};for(int i=0;i<4;i++){f s=X[i]*open;V b(X[i],2.35f,0),m(X[i]+s*.32f,2.35f+L[i]*.55f,.06f),e(X[i]+s*.55f,2.35f+L[i],-.02f);d=smin(d,mn(rc(a,b,m,.29f,.26f),rc(a,m,e,.26f,.2f)),.16f);}
 V t(1.75f,1.75f,.12f);d=smin(d,mn(rc(a,V(.7f,.55f,0),t,.4f,.31f),rc(a,t,V(2.15f,2.65f,.1f),.3f,.22f)),.3f);return d*k;}
inline f foot(V p,V a,V dir){V s=norm(cross(V(0,1,0),dir));V q=p-V(a.x,0,a.z);V b(dot(q,s),q.y,dot(q,dir));f d=smin(rc(b,V(0,.95f,-.7f),V(0,.62f,2.2f),.95f,.62f),rc(b,V(.1f,.5f,1.6f),V(.1f,.42f,3.5f),.85f,.6f),.7f);d=smin(d,rc(b,V(0,1,-.2f),V(0,3,0),.85f,.8f),.9f);return mx(d,-p.y+.02f);}
inline f leg(V p,V hip,V knee,V ank,V back){f d=smin(rc(p,hip,knee,2.35f,1.45f),rc(p,knee,ank,1.3f,.78f),.9f);V m=mix(knee,ank,.3f)+back*.55f;d=smin(d,rc(p,mix(knee,ank,.12f)+back*.3f,m,1.0f,1.3f),1.1f);d=smin(d,rc(p,m,mix(knee,ank,.62f)+back*.15f,1.28f,.75f),.8f);return d;}
// the water-drawer, seen from behind: one hand on the rim, the other raised to the caravan. Skin and cloth are separate, so that cloth keeps its edge
inline Sdf drawerBody(){return [](V p){
 V pel(5.1f,21,0),wai(5,26.6f,.1f),ch(3.7f,32.6f,-.2f),nk(2.3f,36.6f,-.3f),sL(-.4f,34.3f,0),sR(7.5f,36.7f,0),eL(-4.7f,28.2f,1.3f),wL(-8.3f,25.2f,1.6f),eR(12.1f,39.3f,-.6f),wR(12.9f,44.2f,-1.2f);
 f d;{V a=wai,b=ch;f t=(p.y-24)/12.5f,u=cl(t);V c=u<.6f?mix(a,b,u/.6f*.9f):mix(mix(a,b,.9f),nk,(u-.6f)/.4f);f w=u<.25f?mix(3.95f,3.9f,u*4):u<.72f?mix(3.9f,4.75f,ss(.25f,.72f,u)):mix(4.75f,3.1f,ss(.72f,1,u));f dz=mix(2.6f,3.05f,ss(0,.6f,u))*(1-.25f*ss(.75f,1,u));V q=p-c;q.y=0;q=rZ(q,0);d=mx(sect(q,w,dz),fabsf(p.y-30.5f)-7);}
 // shoulder blades, the muscles of the back, the line of the spine
 d=smin(d,rc(p,V(.3f,33.6f,1.2f),V(2.3f,36,.6f),1.9f,1.5f),1.6f);d=smin(d,rc(p,V(7,35.8f,1.1f),V(3.2f,36.4f,.6f),1.9f,1.5f),1.6f);
 d=smin(d,ell(p-V(.9f,32.4f,1.75f),V(1.55f,2.4f,1.6f)),.7f);d=smin(d,ell(p-V(6.4f,33.7f,1.75f),V(1.5f,2.5f,1.6f)),.7f);
 d=smin(d,rc(p,V(-.1f,31.5f,.4f),V(2,27.6f,.6f),1.5f,1.4f),1.6f);d=smin(d,rc(p,V(7.9f,33,.4f),V(7.6f,27.8f,.6f),1.45f,1.3f),1.6f);
 for(f g:{-1.f,1.f})d=smin(d,rc(p,V(4.8f+g*1.15f,26,1.9f),V(3.8f+g*1.1f,31.5f,2.05f),.95f,.8f),.8f);
 {f t=cl((p.y-25)/10);V c=mix(V(4.95f,25,0),V(2.9f,35,0),t);f gr=expf(-powf((p.x-c.x-.15f)/.55f,2))*ss(24,27,p.y)*ss(36.2f,34,p.y)*(p.z>0);d+=.42f*gr;}
 // arms
 d=smin(d,ell(p-V(-.5f,34,.1f),V(1.95f,2.1f,1.9f)),1.2f);d=smin(d,ell(p-V(8,36.9f,0),V(2.1f,1.95f,1.9f)),1.2f);
 f a=smin(rc(p,sL,mix(sL,eL,.55f),1.6f,1.45f),rc(p,mix(sL,eL,.5f),eL,1.4f,1.08f),.7f);a=smin(a,rc(p,eL,mix(eL,wL,.4f),1.1f,1.2f),.6f);a=smin(a,rc(p,mix(eL,wL,.35f),wL,1.18f,.68f),.6f);
 a=smin(a,smin(rc(p,sR,mix(sR,eR,.55f),1.65f,1.42f),rc(p,mix(sR,eR,.5f),eR,1.4f,1.1f),.7f),.3f);a=smin(a,rc(p,eR,mix(eR,wR,.38f),1.12f,1.2f),.6f);a=smin(a,rc(p,mix(eR,wR,.33f),wR,1.18f,.66f),.6f);
 d=smin(d,a,1.1f);d=smin(d,hand(p,wR+V(0,.5f,0),norm(V(.02f,1,-.12f)),V(-1,0,0),1.05f),.4f);d=smin(d,hand(p,wL+V(-.3f,-.25f,0),norm(V(-1,-.13f,.1f)),V(0,0,1),.75f),.4f);
 d=smin(d,rc(p,nk+V(0,-1,0),V(1.9f,39,-.3f),1.7f,1.55f),1);
 V kL(1.1f,12.4f,-.5f),aL(.3f,2.1f,.1f),kR(9.5f,12.4f,-.7f),aR(12.4f,2.1f,.3f),bk(0,0,1);
 d=mn(d,leg(p,V(2.7f,20.5f,0),kL,aL,bk));d=mn(d,leg(p,V(7.4f,20.5f,0),kR,aR,bk));d=smin(d,foot(p,aL,norm(V(-.85f,0,-.35f))),.5f);d=smin(d,foot(p,aR,norm(V(.42f,0,-1))),.5f);return d*.72f;};}
inline Sdf drawerCloth(){return [](V p){f d;
 {f t=cl((26.9f-p.y)/13.2f);V c=mix(V(5,0,.1f),V(5.15f,0,.1f),t);V q=p-V(c.x,p.y,c.z);f a=atan2f(q.z,q.x);f w=mix(4.05f,6.35f,powf(t,.62f)),dz=mix(2.85f,4.5f,powf(t,.6f));f fo=.2f*t*(sinf(a*5+1.3f)+.8f*sinf(a*9-p.y*.12f))+.16f*(1-t)*sinf(a*14+p.y*.3f);w+=.55f*sinf(cl(t*1.5f)*3.14159f);dz+=.7f*sinf(cl(t*1.4f)*3.14159f);f hem=13.8f+.35f*sinf(a*2+.6f)-.05f*q.x;f o=sect(q,w,dz)-fo;d=smax(o,mx(hem-p.y,p.y-26.9f-.07f*q.x),.25f);d=mx(d,-mx(o+1.1f,p.y-hem-1.2f));
  f bl=mx(sect(q,4.3f,3.1f),fabsf(p.y-26.3f-.07f*q.x)-.62f)-.3f;d+=.35f*expf(-powf((p.y-24.9f-.07f*q.x)*1.6f,2));d=mn(d,bl);d=mn(d,mx(sect(q,4.36f,3.16f),fabsf(p.y-25.6f-.07f*q.x)-.09f)-.1f);}
 // head cloth over the head and down the neck, and the short cape on the shoulders
 {V q=rZ(p-V(1.55f,40.2f,-.35f),-.1f);f t=cl((.3f-q.y)/5),a=atan2f(q.z,q.x);f c;if(q.y>.3f)c=ell(q-V(0,.3f,0),V(3.05f,3.5f,3.2f));else c=smax(sect(V(q.x-.35f*t*t,0,q.z-.1f*t),mix(3.05f,4.1f,t*t*.6f+t*.4f),mix(3.2f,3.5f,t))-.16f*sinf(a*7+.8f)*t-.1f*sinf(a*12)*t,-4.9f-.35f*q.x*.3f-q.y,.3f);
  c+=.12f*expf(-powf((q.y-.6f-.35f*q.z*.3f)*3.2f,2));d=mn(d,c);
  V k=rZ(p-V(2.45f,36.2f,-.1f),-.2f);f r=hy(k.x/1.32f,k.z),cp=mx(fabsf(k.y+.42f*(r-2.5f))-.3f,r-3.95f)-.16f;d=smin(d,cp,.25f);}
 return d*.68f;};}
// someone of the caravan, walking toward +x: a tunic to the knee or a long robe, a cloth on the head. `reach`: the hand that holds the rope
inline Sdf walker(bool robe,f ph,V reach=V(0)){f st=3.1f*sinf(ph);return [=](V p){f d=1e9;V hp(0,22,0);f sw[2]={st,-st};
 for(int i=0;i<2;i++){f z=i?1.9f:-1.9f;V k(sw[i]*.55f+.9f,12.3f,z),a(sw[i]*1.15f-.3f,2.1f,z);d=mn(d,smin(leg(p,V(0,20.5f,z),k,a,V(-1,0,0)),foot(p,a,V(1,0,0)),.5f));}
 d=smin(d,rc(p,V(.2f,35,0),V(.8f,39,0),1.6f,1.5f),.8f);
 for(int i=0;i<2;i++){f z=i?1.f:-1.f;V s(0,34.6f,4.3f*z),e(-sw[i]*.5f-.4f,27.6f,5.5f*z),w=e+V(1.6f+sw[i]*-.4f,-6,-.2f*z);if(i&&reach.y>0){w=reach;e=mix(s,w,.5f)+V(-.8f,-1.6f,.7f);}f q=smin(rc(p,s,e,1.55f,1.1f),rc(p,e,w,1.15f,.68f),.6f);q=smin(q,hand(p,w,norm(w-e),V(1,0,0),.3f,.9f),.4f);d=mn(d,q);}
 // cloth
 f hem=robe?3.2f:13.4f;f t=cl((35-p.y)/(35-hem)),a=atan2f(p.z,p.x);f lean=robe?st*.25f*t:0;V q=p-V(lean,p.y,0);f w=p.y>26?mix(2.7f,2.95f,ss(26,33,p.y)):mix(2.7f,robe?4.7f:4.1f,ss(26,hem,p.y)),dz=p.y>26?mix(3.5f,4.7f,ss(26,33,p.y)):mix(3.5f,robe?5.1f:5.f,ss(26,hem,p.y));f sh=ss(33.2f,36.6f,p.y);w*=1-.5f*sh;dz*=1-.62f*sh;
 f o=sect(q,w,dz)-(.1f+.3f*ss(26,hem,p.y))*(sinf(a*6+ph*3)+.6f*sinf(a*11+p.y*.12f))*.6f;f c=smax(o,mx(hem+.4f*sinf(a*3)-p.y,p.y-36.8f),.3f);c=mx(c,-mx(o+1,p.y-hem-1.2f));c=mn(c,mx(sect(q,2.95f,3.75f),fabsf(p.y-25.8f)-.5f)-.1f);
 for(int i=0;i<2;i++){f z=i?1.f:-1.f;V s(0,34.4f,3.9f*z),e(-sw[i]*.3f-.2f,29.4f,5.3f*z);if(i&&reach.y>0)e=mix(s,reach,.35f)+V(0,-.6f,.4f);c=smin(c,rc(p,s,e,1.95f,1.9f),.7f);}
 d=mn(d,c);
 V h=p-V(1,40.3f,0);f f0=ell(h,V(2.6f,3.2f,2.3f));f0=smin(f0,rc(h,V(2.35f,.1f,0),V(2.75f,-.6f,0),.35f,.42f),.5f);f0+=.22f*expf(-(powf((h.y-.45f)*1.7f,2)+powf((fabsf(h.z)-.95f)*1.7f,2)))*(h.x>1);d=mn(d,f0);
 f cl0=ell(h-V(-.45f,.35f,0),V(3.05f,3.6f,2.95f));f u=cl((.8f-h.y)/6);f sk=mx(sect(V(h.x+.7f,0,h.z),mix(2.8f,3.2f,u),mix(2.95f,3.9f,u))-.1f*sinf(a*9)*u,fabsf(h.y+2.6f)-3.3f);cl0=smin(cl0,sk,.8f);cl0=mx(cl0,-mx(1.25f-h.x+.12f*fabsf(h.y),fabsf(h.z)-2.05f+.1f*h.y));d=mn(d,cl0);return d*.66f;};}

// Bakes a story scene into points: the scene is described as solid shapes, lit by real lights with shadows,
// photographed from five sides, and every bright spot becomes a particle. Output: scenes/<id>[-t].json
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <cstring>
#include <vector>
#include <string>
#include <functional>
#include <memory>
#include <thread>
#include <atomic>
#include <algorithm>
typedef float f;
struct V{f x,y,z;V(f a=0):x(a),y(a),z(a){}V(f a,f b,f c):x(a),y(b),z(c){}};
inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}inline V operator*(V a,f s){return{a.x*s,a.y*s,a.z*s};}inline V operator-(V a){return{-a.x,-a.y,-a.z};}
inline f dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}inline f len(V a){return sqrtf(dot(a,a));}inline V norm(V a){return a*(1/(len(a)+1e-9f));}
inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline f mn(f a,f b){return a<b?a:b;}inline f mx(f a,f b){return a>b?a:b;}inline f cl(f x,f a=0,f b=1){return x<a?a:x>b?b:x;}inline f mix(f a,f b,f t){return a+(b-a)*t;}inline V mix(V a,V b,f t){return a+(b-a)*t;}
inline f ss(f a,f b,f x){f t=cl((x-a)/(b-a));return t*t*(3-2*t);}
inline f smin(f a,f b,f k){f h=mx(k-fabsf(a-b),0)/k;return mn(a,b)-h*h*k*.25f;}inline f smax(f a,f b,f k){return -smin(-a,-b,k);}
inline f hy(f a,f b){return sqrtf(a*a+b*b);}
inline V rY(V p,f a){f c=cosf(a),s=sinf(a);return{c*p.x+s*p.z,p.y,-s*p.x+c*p.z};}inline V rX(V p,f a){f c=cosf(a),s=sinf(a);return{p.x,c*p.y-s*p.z,s*p.y+c*p.z};}inline V rZ(V p,f a){f c=cosf(a),s=sinf(a);return{c*p.x-s*p.y,s*p.x+c*p.y,p.z};}
inline f h1(f n){f x=sinf(n*12.9898f)*43758.5453f;return x-floorf(x);}
inline uint32_t ih(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u*3u+z*144665u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
inline f hv(int x,int y,int z){return (ih(x,y,z)&0xffffff)/16777215.f;}
inline f noise(V p){int X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z);f a=p.x-X,b=p.y-Y,c=p.z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
 return mix(mix(mix(hv(X,Y,Z),hv(X+1,Y,Z),a),mix(hv(X,Y+1,Z),hv(X+1,Y+1,Z),a),b),mix(mix(hv(X,Y,Z+1),hv(X+1,Y,Z+1),a),mix(hv(X,Y+1,Z+1),hv(X+1,Y+1,Z+1),a),b),c);}
inline f fbm(V p,int o=4){f t=0,a=.5;for(int i=0;i<o;i++){t+=a*noise(p);p=V(p.x*2.03f+7,p.y*2.01f+3,p.z*2.02f+5);a*=.5f;}return t;}
// shapes
inline f box(V p,V b,f r=0){V q(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);return len(V(mx(q.x,0),mx(q.y,0),mx(q.z,0)))+mn(mx(q.x,mx(q.y,q.z)),0)-r;}
inline f cyl(V p,f r,f h,f e=.05f){f a=hy(p.x,p.z)-r+e,b=fabsf(p.y)-h+e;return mn(mx(a,b),0)+hy(mx(a,0),mx(b,0))-e;}
inline f ell(V p,V r){f a=len(V(p.x/r.x,p.y/r.y,p.z/r.z)),b=len(V(p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)));return a*(a-1)/(b+1e-6f);}
inline f tor(V p,f R,f r){return hy(hy(p.x,p.z)-R,p.y)-r;}
inline f rc(V p,V a,V b,f ra,f rb){V d=b-a,q=p-a;f t=cl(dot(q,d)/(dot(d,d)+1e-9f));return len(q-d*t)-mix(ra,rb,t);}
inline f poly(f x,f y,const std::vector<std::pair<f,f>>&v){int n=v.size();f d=1e9,s=1;for(int i=0,j=n-1;i<n;j=i++){f ex=v[j].first-v[i].first,ey=v[j].second-v[i].second,wx=x-v[i].first,wy=y-v[i].second,t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey)),bx=wx-ex*t,by=wy-ey*t;d=mn(d,bx*bx+by*by);
 bool c1=y>=v[i].second,c2=y<v[j].second,c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s;}return s*sqrtf(d);}
#include "mesh.h"
struct Mat{V c=V(1);int tex=0;f bump=0,scale=1,spec=0,gloss=20;V emit=V(0);f sss=0;bool self=false;};
typedef std::function<f(V)> Sdf;typedef std::function<V(V)> Tint;
struct Obj{V c;f r;Mat m;Sdf d;Tint t;bool ghost=false;f w=1.7f;}; // w: how many of the points this object gets for its brightness
struct Light{int dir;V p,col;f R;f k;f skip;};
struct Rng{uint32_t s;f operator()(){s^=s<<13;s^=s>>17;s^=s<<5;return (s&0xffffff)/16777216.f;}};
struct Vol{f share;std::function<bool(Rng&,V&,f&,V&)> g;};
struct Scene{std::vector<Obj> o;std::vector<Light> l;std::vector<Vol> v;V amb=V(.05f);f aoS=1.2f,exp=1.6f,fog0=70,fogK=.012f;V cam,look;f fov=55,asp=1.9f;f gam=1.1f;V sky=V(0);bool clip=false,fine=false;V bl,bh;std::shared_ptr<Mesh> mesh;
 bool inbox(V ro,V rd,f&a,f&b)const{a=0;b=1e9;for(int k=0;k<3;k++){f o=(&ro.x)[k],d=(&rd.x)[k];d=fabsf(d)<1e-6f?1e-6f:d;f u=((&bl.x)[k]-o)/d,v=((&bh.x)[k]-o)/d;if(u>v)std::swap(u,v);a=mx(a,u);b=mn(b,v);}return a<b;}
 int add(V c,f r,Mat m,Sdf d,Tint t=nullptr){Obj q;q.c=c;q.r=r;q.m=m;q.d=d;q.t=t;o.push_back(q);return o.size()-1;}
 void sun(V d,V c,f soft=10){l.push_back({1,norm(d),c,0,soft,0});}void lamp(V p,V c,f R,f soft=10,f skip=0){l.push_back({0,p,c,R,soft,skip});}
 f map(V p,int*id=nullptr)const{f d=1e9;int k=-1;for(size_t i=0;i<o.size();i++){const Obj&q=o[i];V u=p-q.c;f e=0;if(q.r<900){e=len(u)-q.r;if(e>=d)continue;if(e>1.5f){d=e;k=-1;continue;}}e=q.d(u);if(e<d){d=e;k=i;}}if(id)*id=k;return d;}
 bool march(V ro,V rd,f tmax,f&t,int&id)const{f mt;int mi;bool mh=mesh&&mesh->see(ro,rd,tmax,mt,mi);if(mh)tmax=mt;if(solid(ro,rd,tmax,t,id))return true;if(mh){t=mt;id=mi;}return mh;}
 bool solid(V ro,V rd,f tmax,f&t,int&id)const{t=.1f;for(int i=0;i<260&&t<tmax;i++){f d=map(ro+rd*t);if(d<.0009f*t+.002f){map(ro+rd*t,&id);if(id>=0)return true;}t+=mx(d*.9f,.012f);}return false;}
 bool eye(V ro,V rd,f tmax,f&t,int&id)const{if(!clip)return march(ro,rd,tmax,t,id);f a,b;if(!inbox(ro,rd,a,b))return false;if(a>0){a+=.02f;for(int i=0;i<60&&map(ro+rd*a)<.02f;i++)a+=.35f;}bool h=march(ro+rd*a,rd,tmax-a,t,id);t+=a;return h;}
 V nrm(V p,f e)const{if(mesh&&Mesh::at(p))return Mesh::last().n;const f s=.5773f;V a(s,-s,-s),b(-s,-s,s),c(-s,s,-s),d(s,s,s);return norm(a*map(p+a*e)+b*map(p+b*e)+c*map(p+c*e)+d*map(p+d*e));}
 f shadow(V p,V d,f tmax,f k)const{if(mesh&&mesh->dark(p,d,tmax,k))return 0;f r=1,t=.25f;for(int i=0;i<90&&t<tmax;i++){f h=map(p+d*t);if(h<.004f)return 0;r=mn(r,k*h/t);t+=cl(h,.08f,12);}return r*r*(3-2*r);}
 static f th(int k,V p){switch(k){case 1:return fbm(p*1.7f,4)+.35f*noise(p*9);case 2:{f a=fbm(p*.8f,5);return a+.5f*fabsf(noise(p*2.3f)-.5f);}case 3:return .7f*fbm(V(p.x*4,p.y*.25f,p.z*4),4)+.3f*sinf((p.x+p.z*.7f)*7+4*noise(V(p.x,p.y*.15f,p.z)));
  case 4:return .5f+.12f*sinf(p.x*9)*sinf(p.y*9+p.z*9)+.5f*(fbm(p*1.6f,3)-.45f);case 5:return fbm(p*5,3);case 6:return .3f+.4f*noise(p*2.4f)+.22f*noise(p*6);case 7:return .7f*fbm(V(p.x*.25f,p.y*4,p.z*4),4);}return 0;}
 V shade(V p,V rd,f t,int id)const{const Obj&q=o[id];if(q.m.self)return q.t(p-q.c);V n=nrm(p,.0012f*t+.01f),u=p-q.c;f h0=1;if(q.m.tex){f e=.03f,s=q.m.scale;V a=u*s;h0=th(q.m.tex,a);f gx=th(q.m.tex,a+V(e,0,0))-h0,gy=th(q.m.tex,a+V(0,e,0))-h0,gz=th(q.m.tex,a+V(0,0,e))-h0;V g=V(gx,gy,gz)*(q.m.bump/e);g=g-n*dot(g,n);n=norm(n-g);}
  V al=q.m.c*(q.m.tex?.55f+.9f*cl(h0):1);if(q.t)al=al*q.t(u);if(mesh&&Mesh::at(p))al=al*Mesh::last().c;
  f ao=1;{f s=0,w=1;for(int i=1;i<=5;i++){f h=aoS*i*i*.12f;s+=(h-mx(0,map(p+n*h)))*w/h*.38f;w*=.78f;}ao=cl(1-s);if(mesh)ao*=mesh->open(p,n,9);}
  V c=amb*(ao*(.55f+.45f*n.y))+q.m.emit;f fr=powf(1-cl(-dot(n,rd)),4);
  for(auto&L:l){V d=L.p;f D=200,at=1;if(!L.dir){d=L.p-p;D=len(d);d=d*(1/D);at=L.R*L.R/(L.R*L.R+D*D);}f nl=dot(n,d);if(q.m.sss>0)nl=nl*(1-q.m.sss)+q.m.sss*fabsf(nl)+q.m.sss*.15f;if(nl<=0)continue;f sh=shadow(p+n*.08f,d,D-L.skip,L.k);if(sh<=0)continue;V hv=norm(d-rd);f sp=q.m.spec*powf(cl(dot(n,hv)),q.m.gloss);
   c=c+(al*nl+V(sp)*mix(V(1),al,.6f)+al*(fr*.6f*(.3f+q.m.spec)))*L.col*(at*sh);}
  c=c*mix(1,ao,.6f);f F=expf(-mx(0,t-fog0)*fogK);return c*F+sky*(1-F);}
 void ray(f u,f v,f yaw,f asp,V&ro,V&rd)const{V c=rY(cam,-yaw),k=rY(look,-yaw),w=norm(k-c),r=norm(cross(w,V(0,1,0))),up=cross(r,w);f T=tanf(fov*.5f*3.14159265f/180);ro=c;rd=norm(w+r*(u*T*asp)+up*(v*T));}
};
inline f lum(V c){return .35f*c.x+.5f*c.y+.15f*c.z;}
static const f YAW[5]={-.85f,-.42f,0,.42f,.85f},QUOTA[5]={.09f,.15f,.52f,.15f,.09f};
struct Pt{V p,c;f a;int m;};
inline void par(int n,std::function<void(int)> fn){std::vector<std::thread> t;for(int i=0;i<n;i++)t.emplace_back(fn,i);for(auto&x:t)x.join();}
inline void preview(Scene&s,const char*out,int W,f asp,f yaw){int H=W/asp;std::vector<uint8_t> b(W*H*3);std::atomic<int> row{0};par(4,[&](int){int y;while((y=row++)<H)for(int x=0;x<W;x++){V ro,rd;s.ray((x+.5f)/W*2-1,1-(y+.5f)/H*2,yaw,asp,ro,rd);f t;int id;V c(0);if(s.eye(ro,rd,420,t,id)&&!s.o[id].ghost)c=s.shade(ro+rd*t,rd,t,id);for(int k=0;k<3;k++)b[(y*W+x)*3+k]=255*powf(1-expf(-s.exp*(&c.x)[k]),1/1.6f);}});
 FILE*g=fopen(out,"wb");fprintf(g,"P6\n%d %d\n255\n",W,H);fwrite(b.data(),1,b.size(),g);fclose(g);}
inline void bake(Scene&s,const char*out,int N){std::vector<Pt> all;f vs=0;for(auto&v:s.v)vs+=v.share;int NS=N*(1-vs);std::vector<std::vector<Pt>> th(4);
 auto seen=[&](V p,V n,bool face,int view){int m=0;for(int k=0;k<5;k++){if(k==view){m|=1<<k;continue;}V c=rY(s.cam,-YAW[k]),d=c-p;f D=len(d);d=d*(1/D);if(face&&dot(d,n)<.04f)continue;f E=D-1;if(s.clip){f a,b;if(!s.inbox(p+d*.5f,d,a,b))continue;if(b+.5f<E)E=b+.45f;}f t;int id;V q=face?p+n*(.06f+.0015f*D):p;if(!s.march(q,d,E,t,id))m|=1<<k;}return m;};
 // a sample of the picture: where it lands and how bright it is, times the share its object gets
 auto look=[&](long i,int k,Rng&r,V&p,V&rd,f&t,int&id,f&w,f lim){double qa=.5+i*.8191725133961645,qb=.5+i*.6710436067037893;qa-=floor(qa);qb-=floor(qb);f su=qa*2-1+(r()-.5f)*.005f,sv=qb*2-1+(r()-.5f)*.008f;V ro;f vg=(1-.72f*ss(.5f,1.05f,hy(su*.88f,sv)))*(1-.85f*ss(.72f,1,fabsf(su)))*(1-.6f*ss(.8f,1,-sv));if(vg*1.7f<lim)return false;s.ray(su,sv,YAW[k],s.asp,ro,rd);if(!s.eye(ro,rd,420,t,id)||s.o[id].ghost)return false;w=s.o[id].w*vg;p=ro+rd*t;if(s.fine){f e=1-fabsf(dot(s.nrm(p,.0012f*t+.01f),rd));w*=.3f+2.1f*ss(.3f,.95f,e);}return w>lim;};
 for(int k=0;k<5;k++){int want=NS*QUOTA[k];const long M=want*10L;
  // first find how freely to accept, so that the budget is spent exactly once over all M samples: that keeps light and shade apart
  std::vector<std::vector<f>> pw(4);par(4,[&](int w){Rng r{(uint32_t)(w*131+k*17+5)};for(int i=0;i<5000;i++){V p,rd;f t,q;int id;if(!look(1000003L+w*5000+i,k,r,p,rd,t,id,q,0))continue;pw[w].push_back(q*powf(1-expf(-s.exp*lum(s.shade(p,rd,t,id))),s.gam));}});
  f a=0,b=400;for(int it=0;it<40;it++){f g=(a+b)/2,sum=0;for(auto&v:pw)for(f x:v)sum+=mn(1,g*x);(sum/20000*M<want?a:b)=g;}f G=(a+b)/2;
  std::atomic<int> got{0};std::atomic<long> tries{0};par(4,[&](int w){Rng r{(uint32_t)(w*7919+k*104729+17)};long i;while(got<want&&(i=tries++)<M*5/4){double qc=.5+i*.5497004779019703+.45*r();qc-=floor(qc);V p,rd;f t,q;int id;if(!look(i,k,r,p,rd,t,id,q,qc/G))continue;V c=s.shade(p,rd,t,id);f L=1-expf(-s.exp*lum(c));if(qc>G*q*powf(L,s.gam))continue;
   if(got++>=want)break;V n=s.nrm(p,.0012f*t+.01f);f mxc=mx(c.x,mx(c.y,c.z))+1e-6f;if(s.fine){ // grain: most points are dim, a few glint, and some have come loose from the surface
    f g=r(),a=(.1f+.9f*L)*(.34f+.5f*g);V q=c*(1/mxc);if(g>.93f){a=cl(a*2.1f);q=mix(q,V(1,.95f,.85f),.3f);}int m=seen(p,n,true,k);if(r()<.075f){f u=r();u=u*u*u*7;p=p+n*u+V((r()-.3f)*u*.8f,u*.55f*r(),(r()-.5f)*u*.6f);a*=.75f*expf(-u*.16f);}th[w].push_back({p,q,a,m});}
   else th[w].push_back({p,c*(1/mxc),.34f+.66f*L,seen(p,n,true,k)});}});}
 for(auto&v:s.v){int want=N*v.share;std::atomic<int> got{0};std::atomic<long> tries{0};par(4,[&](int w){Rng r{(uint32_t)(w*7919+int(v.share*1e6)+99)};while(got<want&&tries<want*400L){tries++;V p,c;f a=0;if(!v.g(r,p,a,c)||r()>a)continue;if(got++>=want)break;th[w].push_back({p,c,cl(.12f+.5f*a),seen(p,V(0),false,-1)});}});}
 for(auto&t:th)all.insert(all.end(),t.begin(),t.end());Rng r{4242};for(size_t i=all.size();i>1;i--)std::swap(all[i-1],all[(size_t)(r()*i)]);
 V lo(1e9),hi(-1e9);for(auto&q:all)for(int k=0;k<3;k++){(&lo.x)[k]=mn((&lo.x)[k],(&q.p.x)[k]);(&hi.x)[k]=mx((&hi.x)[k],(&q.p.x)[k]);}
 std::string raw;for(auto&q:all){uint64_t w=0;int sh=0;auto P=[&](uint64_t v,int b){w|=v<<sh;sh+=b;};for(int k=0;k<3;k++)P((uint64_t)(((&q.p.x)[k]-(&lo.x)[k])/((&hi.x)[k]-(&lo.x)[k]+1e-6f)*16383),14);P(q.m,5);P((int)(cl(q.a)*31),5);for(int k=0;k<3;k++)P((int)(cl((&q.c.x)[k])*15+.5f),4);raw.append((char*)&w,8);}
 static const char*B="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";std::string e;for(size_t i=0;i<raw.size();i+=3){uint32_t v=0;for(int k=0;k<3;k++)v=v<<8|(i+k<raw.size()?(uint8_t)raw[i+k]:0);for(int k=0;k<4;k++)e+=(i+k>raw.size())?'=':B[v>>(18-6*k)&63];}
 FILE*g=fopen(out,"w");fprintf(g,"{%s\"n\":%zu,\"lo\":[%.3f,%.3f,%.3f],\"hi\":[%.3f,%.3f,%.3f],\"d\":\"%s\"}\n",s.fine?"\"fine\":1,":"",all.size(),lo.x,lo.y,lo.z,hi.x,hi.y,hi.z,e.c_str());fclose(g);printf("%s %zu\n",out,all.size());}

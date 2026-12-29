// A finished 3D model (from an FBX) inside a baked scene: triangles in a box tree, next to the solid shapes of engine.h.
// The .bin comes from tools/fbx-prep/prep.py; every corner has place, normal, colour and a part number.
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <vector>
#include <algorithm>
struct Mesh{
 struct Vtx{V p,n,c;float part;};struct Node{V lo,hi;int a,b;}; // b>0: leaf with b triangles from a; b==0: children a and a+1
 std::vector<Vtx> v;std::vector<uint32_t> t;std::vector<Node> nd;int first=0;V at0; // first: id of the scene object that part 0 belongs to
 struct Hit{V p,n,c;int part=-1;};static Hit&last(){static thread_local Hit h;return h;}
 bool load(const char*fn,f k,V at){FILE*g=fopen(fn,"rb");if(!g){printf("%s is missing, see tools/fbx-prep\n",fn);exit(1);}uint32_t h[2];bool ok=fread(h,4,2,g)==2;v.resize(h[0]);t.resize(h[1]*3);ok=ok&&fread(v.data(),sizeof(Vtx),h[0],g)==h[0]&&fread(t.data(),12,h[1],g)==h[1];fclose(g);if(!ok){printf("%s is cut short\n",fn);exit(1);}at0=at;for(auto&q:v)q.p=q.p*k+at;grow();return true;}
 void fit(Node&n,int a,int b){n.lo=V(1e9);n.hi=V(-1e9);for(int i=a*3;i<b*3;i++){V p=v[t[i]].p;for(int k=0;k<3;k++){(&n.lo.x)[k]=mn((&n.lo.x)[k],(&p.x)[k]);(&n.hi.x)[k]=mx((&n.hi.x)[k],(&p.x)[k]);}}}
 void split(int i,int a,int b){Node n;fit(n,a,b);n.a=a;n.b=b-a;if(b-a>4){V e=n.hi-n.lo;int k=e.x>e.y?(e.x>e.z?0:2):(e.y>e.z?1:2);struct T3{uint32_t q[3];};T3*T=(T3*)t.data();int m=(a+b)/2;auto c=[&](const T3&q){return (&v[q.q[0]].p.x)[k]+(&v[q.q[1]].p.x)[k]+(&v[q.q[2]].p.x)[k];};std::nth_element(T+a,T+m,T+b,[&](const T3&x,const T3&y){return c(x)<c(y);});int ch=nd.size();nd.resize(ch+2);n.a=ch;n.b=0;nd[i]=n;split(ch,a,m);split(ch+1,m,b);}else nd[i]=n;}
 void grow(){nd.assign(1,Node());split(0,0,t.size()/3);}
 static bool slab(const Node&n,V o,V iv,f tm,f&a){f x0=(n.lo.x-o.x)*iv.x,x1=(n.hi.x-o.x)*iv.x,y0=(n.lo.y-o.y)*iv.y,y1=(n.hi.y-o.y)*iv.y,z0=(n.lo.z-o.z)*iv.z,z1=(n.hi.z-o.z)*iv.z;a=mx(mx(mn(x0,x1),mn(y0,y1)),mx(mn(z0,z1),0));return a<=mn(mn(mx(x0,x1),mx(y0,y1)),mn(mx(z0,z1),tm));}
 bool hit(V o,V d,f t0,f&tm,bool any,int*tri=nullptr,f*bu=nullptr,f*bv=nullptr)const{V iv(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[64],s=0;f e;bool h=false;if(!slab(nd[0],o,iv,tm,e))return false;st[s++]=0;
  while(s){const Node&n=nd[st[--s]];if(!slab(n,o,iv,tm,e))continue;if(n.b){for(int i=n.a;i<n.a+n.b;i++){V a=v[t[i*3]].p,x=v[t[i*3+1]].p-a,y=v[t[i*3+2]].p-a,q=cross(d,y);f dt=dot(x,q);if(fabsf(dt)<1e-12f)continue;f r=1/dt;V w=o-a;f u=dot(w,q)*r;if(u<0||u>1)continue;V z=cross(w,x);f vv=dot(d,z)*r;if(vv<0||u+vv>1)continue;f T=dot(y,z)*r;if(T>t0&&T<tm){tm=T;h=true;if(any)return true;if(tri){*tri=i;*bu=u;*bv=vv;}}}}
   else{f x,y;bool p=slab(nd[n.a],o,iv,tm,x),q=slab(nd[n.a+1],o,iv,tm,y);if(p&&q){if(x<y){st[s++]=n.a+1;st[s++]=n.a;}else{st[s++]=n.a;st[s++]=n.a+1;}}else if(p)st[s++]=n.a;else if(q)st[s++]=n.a+1;}}return h;}
 // nearest hit, remembered so that shading knows the smooth normal and the colour there
 bool see(V o,V d,f tmax,f&t1,int&id)const{int i;f a,b;t1=tmax;if(!hit(o,d,.1f,t1,false,&i,&a,&b))return false;const Vtx&x=v[t[i*3]],&y=v[t[i*3+1]],&z=v[t[i*3+2]];Hit&h=last();h.p=o+d*t1;h.n=norm(x.n*(1-a-b)+y.n*a+z.n*b);h.c=x.c*(1-a-b)+y.c*a+z.c*b;h.part=(int)(x.part+.5f);id=first+h.part;return true;}
 static bool at(V p){const Hit&h=last();return h.part>=0&&len(p-h.p)<.002f;}
 static uint32_t&seed(){static thread_local uint32_t s=2463534242u;return s;}
 static f rn(){uint32_t&s=seed();s^=s<<13;s^=s>>17;s^=s<<5;return (s&0xffffff)/16777216.f;}
 static V ball(){V p;do p=V(rn()*2-1,rn()*2-1,rn()*2-1);while(dot(p,p)>1);return p;}
 // is the light hidden; the light has a size, so edges of shadows are soft
 bool dark(V p,V d,f tmax,f k)const{V q=norm(d+ball()*(.7f/k));f T=tmax;return hit(p,q,.05f,T,true);}
 // how closed in a place is
 f open(V p,V n,f R)const{f s=0;const int N=10;for(int i=0;i<N;i++){V d=norm(n*1.02f+norm(ball()));f T=R;if(hit(p+n*.04f,d,.02f,T,false))s+=1-T/R;}return 1-s/N;}
};

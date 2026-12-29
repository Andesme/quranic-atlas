# The Tripo model of 12:20 (FBX from Magnific) -> build/savdo.bin for tools/scenes.cpp. Needs numpy, scipy, pillow and ufbx.c/.h (github.com/ufbx/ufbx).
#   gcc -O2 -I<ufbx> tools/fbx-prep/fbx2bin.c <ufbx>/ufbx.c -lm -o build/fbx2bin && build/fbx2bin arzon-baho.fbx build/soup.bin build/tex.img && python3 tools/fbx-prep/prep.py
# The FBX itself (39 MB) is not in the repository: project file misr-savdo/arzon-baho.fbx
import struct,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
Image.MAX_IMAGE_PIXELS=None
raw=open('build/soup.bin','rb').read();n=np.frombuffer(raw[:4],'u4')[0]
a=np.frombuffer(raw,'f4',offset=4).reshape(n,3,8)
P=a[...,:3].reshape(-1,3);N=a[...,3:6].reshape(-1,3);uv=a[...,6:].reshape(-1,2)
q=np.round(P*1e5).astype('i8');_,first,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
F=inv.reshape(-1,3);V=P[first];nv=len(V)
im=np.asarray(Image.open('build/tex.img').convert('RGB'),'f4')/255;H,W,_=im.shape
x=np.clip((uv[:,0]%1.0001)*W,0,W-1).astype(int);y=np.clip((1-uv[:,1]%1.0001)*H,0,H-1).astype(int)
col=im[y,x];C=np.zeros((nv,3));cnt=np.bincount(inv,minlength=nv)[:,None]
M=np.zeros((nv,3))
for k in range(3):C[:,k]=np.bincount(inv,col[:,k],nv);M[:,k]=np.bincount(inv,N[:,k],nv)
C/=cnt;M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-9
k,l=cc(coo_matrix((np.ones(2*n),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(nv,nv)),directed=False)
# the boy's face is smoothed to a plain oval, the awning is set behind the buyer, the boy becomes a part of his own
V=V.astype(float).copy()
hc=np.array([.32,.235,.73]);fd=np.array([-.7071,0,-.7071])
u=V-hc;r=np.linalg.norm(u,axis=1);w=(l==0)&(r<.16)&(V[:,1]>.12);D=u/r[:,None]
c=D@fd
def B(D):x,y,z=D.T;return np.stack([1+0*x,x,y,z,x*y,y*z,x*z,x*x-y*y,3*z*z-1],1)
# fit all of the head incl. cheeks and brow, so the oval keeps its size; nose, eyes, lips average out
a=w&(V[:,1]>.14);co=np.linalg.lstsq(B(D[a]),r[a],rcond=None)[0]
rs=B(D)@co
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
k=np.where(w,ss(.38,.58,c)*ss(.10,.145,V[:,1])*(1-ss(.33,.35,V[:,1])),0)
V=np.where(w[:,None],hc+D*(r*(1-k)+np.minimum(rs,r+.02)*k)[:,None],V)
# awning: larger, behind the buyer, feet on the ground
s=l==1;q=V[s];g=1.3;q[:,1]=(q[:,1]+.528)*g-.875;cx=q[:,[0,2]].mean(0);q[:,0]=(q[:,0]-cx[0])*g-.80;q[:,2]=(q[:,2]-cx[1])*g-.80;V[s]=q
# normals again
e=V[F];n=np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0]);N=np.zeros_like(V)
for i in range(3):
  for j in range(3):N[:,j]+=np.bincount(F[:,i],n[:,j],len(V))
if (N*M).sum()<0:N=-N
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
C=np.where((l==1)[:,None],np.clip(C*2.1,0,1),1.)
part=np.where(l==1,1,0)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
keep=(l==0)&~((V[:,1]>-.02)&(V[:,1]<.14)&(V[:,2]>.78));f=F[keep[F].all(1)];_,c2=cc(coo_matrix((np.ones(2*len(f)),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(len(V),)*2),directed=False)
boy=c2==c2[np.argmin(np.linalg.norm(V-[.32,.33,.73],axis=1)+(~keep)*9)];part=np.where(boy,3,part);assert 60000<boy.sum()<90000
T=np.stack([-V[:,2],V[:,1]+.875,V[:,0]],1);TN=np.stack([-N[:,2],N[:,1],N[:,0]],1)
with open('build/savdo.bin','wb') as f:
  f.write(struct.pack('<II',len(V),len(F)));f.write(np.concatenate([T,TN,C,part[:,None]],1).astype('f4').tobytes());f.write(F.astype('u4').tobytes())
for p,a in((0,l==0),(2,l==2),(1,l==1)):print(p,T[a].min(0).round(2),T[a].max(0).round(2))

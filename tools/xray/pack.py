# Puts an .xray scene that X-ray Particle Studio made from a picture on the site.
#   python3 tools/xray/pack.py scene.xray picture.png baho 3394000 0.75        (needs numpy, scipy, pillow)
# The export holds at most a sample of the points (300 000 of 3 394 000), so the site lays them out again: this writes the settings (-x.json),
# the picture (-x.jpg) and the depth found from the sample (-x.png, 12 bits in red and green). The last two arguments are Count and Size as the studio shows them.
import sys,json,struct,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
src,pic,id,count,size=sys.argv[1:6]
b=open(src,'rb').read();assert b[:4]==b'XRAY'
n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);c=h['count'];o=8+n
mn,mx=np.array(h['min']),np.array(h['max']);x,y,z=(mn+np.frombuffer(b,'<u2',c*3,o).reshape(-1,3)/65535*(mx-mn)).T;C=np.frombuffer(b,'u1',c*3,o+c*9).reshape(-1,3).astype('f4')
S=Image.open(pic).convert('RGB');E=5.;hx=1.6;hy=hx*S.height/S.width   # the studio's eye and picture plane
k=E/(E-z);u,v=x*k,y*k;assert abs(u.max()-hx)<.01 and abs(v.max()-hy)<.01,'the picture plane is not where it was expected'
W=1360;H=round(W*hy/hx);fx=(u+hx)/2/hx*W;fy=(hy-v)/2/hy*H;I=np.asarray(S.resize((W,H),Image.LANCZOS)).astype('f4')
e=np.abs(I[np.clip(fy.astype(int),0,H-1),np.clip(fx.astype(int),0,W-1)]-C).mean();assert e<8,f'the picture does not match the scene ({e:.1f})'
gx,gy=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5)
D,J=cKDTree(np.c_[fx,fy]).query(np.c_[gx.ravel(),gy.ravel()],k=10,workers=-1)
# neighbours of a like colour count most, so that outlines stay sharp
w=np.exp(-D**2/3)*np.exp(-np.abs(C[J]-I.reshape(-1,1,3)).sum(2)/24)+1e-9
Z=z[J];q=np.argsort(Z,1);Z=np.take_along_axis(Z,q,1);w=np.take_along_axis(w,q,1);s=np.cumsum(w,1);med=Z[np.arange(len(Z)),np.argmax(s>=s[:,-1:]/2,1)]
w=w*(np.abs(Z-med[:,None])<.03);Z=(w*Z).sum(1)/w.sum(1);lo,hi=float(z.min()),float(z.max())
q=np.round((Z-lo)/(hi-lo)*4095).clip(0,4095).astype('u2').reshape(H,W);d=np.zeros((H,W,3),'u1');d[...,0]=q>>4;d[...,1]=(q&15)<<4
Image.fromarray(d).save(f'scenes/{id}-x.png',optimize=True);S.resize((1920,round(1920*hy/hx)),Image.LANCZOS).save(f'scenes/{id}-x.jpg',quality=90,subsampling=0)
P=dict(h['params'],count=int(count),size=float(size));P.pop('bgImage',None)
json.dump(dict(count=int(count),eye=E,half=[hx,hy],lo=lo,hi=hi,params=P,lights=h['lights'],camera=h['camera']),open(f'scenes/{id}-x.json','w'),indent=1)

# Puts an .xray scene that X-ray Particle Studio made from a picture on the site.      (needs numpy, scipy, pillow)
#   python3 tools/xray/pack.py scene.xray karvon                                       the export holds every point (README in the zip: "Zarralar: n / n")
#   python3 tools/xray/pack.py scene.xray baho --pic picture.png --count 3394000 --size 0.85
#                                                                                      the export holds only a sample: Count and Size as the studio shows them
# The points themselves would be 24 MB, so the site lays them out again. This writes the settings (-x.json), the picture (-x.jpg) and
# a map (-x.png): depth in 12 bits of red and green, and in blue how thickly the points lie there. All are seen from the eye the studio pushed the points back from.
import argparse,json,struct,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.optimize import minimize
from scipy.ndimage import gaussian_filter
A=argparse.ArgumentParser();A.add_argument('src');A.add_argument('id');A.add_argument('--pic');A.add_argument('--count',type=int);A.add_argument('--size',type=float);A=A.parse_args()
b=open(A.src,'rb').read();assert b[:4]==b'XRAY'
n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);c=h['count'];o=8+n
mn,mx=np.array(h['min']),np.array(h['max']);x,y,z=(mn+np.frombuffer(b,'<u2',c*3,o).reshape(-1,3)/65535*(mx-mn)).T;C=np.frombuffer(b,'u1',c*3,o+c*9).reshape(-1,3).astype('f4')
def plane(e,ex,ey,m=None):
    k=e/(e-z[:m]);return ex+(x[:m]-ex)*k,ey+(y[:m]-ey)*k
if A.pic:
    S=Image.open(A.pic).convert('RGB');E=[0.,0.,5.];hx=1.6;hy=hx*S.height/S.width;u,v=plane(5.,0,0)
    assert abs(u.max()-hx)<.01 and abs(v.max()-hy)<.01,'the picture plane is not where it was expected'
    W=1360;H=round(W*hy/hx)
else:
    # the eye is where neighbours in the picture agree best in colour and depth
    def cost(p,m=500000):
        u,v=plane(*p,m);t=0
        for s in(0,.5):
            g=(np.floor(u*200+s)*100003+np.floor(v*200+s)).astype('i8');q=np.argsort(g,kind='stable');D=np.diff(g[q])==0;t+=np.abs(np.diff(z[:m][q]))[D].clip(0,.1).mean()*1000+np.abs(np.diff(C[:m][q],axis=0))[D].mean()
        return t
    d=h['camera']['position'][2];r=minimize(cost,(d,0,0),method='Nelder-Mead',options=dict(initial_simplex=[(d,0,0),(d+.4,0,0),(d,.05,0),(d,0,.05)],xatol=.003,fatol=.0005,maxiter=80)).x
    E=[float(r[1]),float(r[2]),float(r[0])];u,v=plane(*r);hx=float(np.abs(u).max())+.005;hy=float(np.abs(v).max())+.005;W=1600;H=round(W*hy/hx);print('eye',E,'half',hx,hy)
fx=(u+hx)/2/hx*W;fy=(hy-v)/2/hy*H;gx,gy=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5);T=cKDTree(np.c_[fx,fy]);G=np.c_[gx.ravel(),gy.ravel()]
if A.pic:
    I=np.asarray(S.resize((W,H),Image.LANCZOS)).astype('f4');e=np.abs(I[np.clip(fy.astype(int),0,H-1),np.clip(fx.astype(int),0,W-1)]-C).mean();assert e<8,f'the picture does not match the scene ({e:.1f})'
    D,J=T.query(G,k=10,workers=-1)
    # neighbours of a like colour count most, so that outlines stay sharp
    w=np.exp(-D**2/3)*np.exp(-np.abs(C[J]-I.reshape(-1,1,3)).sum(2)/24)+1e-9
    Z=z[J];q=np.argsort(Z,1);Z=np.take_along_axis(Z,q,1);w=np.take_along_axis(w,q,1);s=np.cumsum(w,1);med=Z[np.arange(len(Z)),np.argmax(s>=s[:,-1:]/2,1)]
    w=w*(np.abs(Z-med[:,None])<.03);Z=(w*Z).sum(1)/w.sum(1);S=S.resize((1920,round(1920*hy/hx)),Image.LANCZOS);dens=np.ones((H,W))
else:
    # picture and depth are taken from the same points, all on the surface of the nearest one
    D,J=T.query(G,k=5,workers=-1);Z=z[J];w=np.exp(-(D**2-D[:,:1]**2)/.6)*(np.abs(Z-Z[:,:1])<.03);s=w.sum(1);Z=(w*Z).sum(1)/s
    S=Image.fromarray(((w[...,None]*C[J]).sum(1)/s[:,None]).round().clip(0,255).astype('u1').reshape(H,W,3))
    dens=gaussian_filter(np.histogram2d(fy,fx,(H,W),((0,H),(0,W)))[0],4);dens=(dens/np.percentile(dens,97)).clip(0,1)
lo,hi=float(z.min()),float(z.max());q=np.round((Z-lo)/(hi-lo)*4095).clip(0,4095).astype('u2').reshape(H,W)
# the fourth bit from the top on is enough for the thickness; it also keeps the file small
d=np.stack([q>>4,(q&15)<<4,np.round(dens*31)*8],2).astype('u1');d[dens*31<.5]=0
Image.fromarray(d).save(f'scenes/{A.id}-x.png',optimize=True);S.save(f'scenes/{A.id}-x.jpg',quality=90,subsampling=0)
N=A.count or c;P=dict(h['params'],count=N);P['size']=A.size or P['size'];P.pop('bgImage',None)
json.dump(dict(count=N,eye=E,half=[hx,hy],lo=lo,hi=hi,params=P,lights=h['lights'],camera=h['camera']),open(f'scenes/{A.id}-x.json','w'),indent=1)

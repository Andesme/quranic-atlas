# Original deep-space bed for Qur'oniy Atlas, plus the low swell that follows the particles.
# Everything is synthesized here; no recording is used. Usage: python3 make.py <out folder>
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=44100; T=96; N=SR*T; rng=np.random.default_rng(12); t=np.arange(N)/SR; out=sys.argv[1]
fr=np.fft.rfftfreq(N,1/SR)
def loopnoise(lo,hi,s):                       # band noise that joins up with itself
    m=np.exp(-.5*(np.log2(np.maximum(fr,1)/np.sqrt(lo*hi))/(np.log2(hi/lo)/2))**2)
    r=np.random.default_rng(s); x=np.fft.irfft(m*np.exp(2j*np.pi*r.random(len(fr))),N); return x/np.std(x)
def cyc(f): return round(f*T)/T               # whole number of cycles per loop
def slow(k,ph): return np.sin(2*np.pi*k*t/T+ph)
mid=lambda n: 440*2**((n-69)/12)
L=np.zeros(N); R=np.zeros(N)
# ground: a held low D with its fifth, barely moving
for n,a in ((26,.11),(38,.17),(45,.075)):
    for d,p,w in ((-.03,.35,.85),(.04,.65,.2)):
        s=a*w*np.sin(2*np.pi*cyc(mid(n)+d)*t+rng.random()*6.28)*(1+.10*slow(rng.integers(2,6),rng.random()*6.28))
        L+=s*np.sqrt(1-p); R+=s*np.sqrt(p)
# eight slow breaths, open and dark, no tune: each one blooms, dims and leaves room for the next
chords=[(50,57,64,65),(50,55,62,69),(46,57,62,65),(50,57,60,64),(43,55,62,69),(50,57,64,67),(46,53,60,62),(45,57,60,64)]
starts=[0,12.6,24.1,36.8,48.2,60.4,72.9,84.3]
for c,(notes,s0) in enumerate(zip(chords,starts)):
    n=int(SR*21); u=np.arange(n)/SR
    env=(1-np.exp(-u/1.5))**2*np.exp(-np.maximum(u-3,0)/5.2)*np.clip((21-u)/4,0,1)
    dark=np.exp(-u/4.5)                       # the upper overtones close first
    for k,m in enumerate(notes):
        for d in (-1,0,1):
            f=mid(m)*2**(d*(3.0+k)/1200); p=.5+d*.33; ph=rng.random()*6.28; v=np.zeros(n)
            for h in range(1,7): v+=np.sin(2*np.pi*f*h*u+ph*h)/h**1.9*(dark**(.55*(h-1)))
            v*=env*.050*(.85 if k==3 else 1)*(1+.12*np.sin(2*np.pi*(.11+.05*k)*u+ph))
            i=(int(s0*SR)+int(rng.random()*.35*SR)+np.arange(n))%N
            np.add.at(L,i,v*np.sqrt(1-p)); np.add.at(R,i,v*np.sqrt(p))
# far air
for ch,s in ((L,1),(R,2)): ch+=.011*loopnoise(350,1300,s)*(1+.4*slow(3,s)); ch+=.012*loopnoise(90,260,s+5)
# large dark room, circular so the loop has no seam
def room(x,s):
    n=SR*7; r=np.random.default_rng(s); ir=r.standard_normal(n)*np.exp(-np.arange(n)/SR/1.7); ir=sosfilt(butter(2,[110,1700],'band',fs=SR,output='sos'),ir)
    ir/=np.sqrt((ir**2).sum()); h=np.zeros(N); h[:n]=ir; return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h),N)
L,R=L*.75+room(L,31)*.55,R*.75+room(R,32)*.55
bed=np.stack([L,R],1)
# the swell: soft low roar, wide, no pitch; the site opens and closes it with the particles
n2=SR*16; f2=np.fft.rfftfreq(n2,1/SR)
def roar(s):
    m=np.exp(-.5*(np.log2(np.maximum(f2,1)/135)/.62)**2)+.10*np.exp(-.5*(np.log2(np.maximum(f2,1)/420)/.8)**2)
    r=np.random.default_rng(s); x=np.fft.irfft(m*np.exp(2j*np.pi*r.random(len(f2))),n2); return x/np.std(x)
sw=np.stack([roar(61),roar(62)],1)
def save(name,x): wavfile.write(f'{out}/{name}.wav',SR,(np.clip(x,-1,1)*32767).astype(np.int16))
bed*=.033/np.sqrt((bed**2).mean()); sw*=.021
save('bed',bed); save('swell',sw)
# a listening demo: the bed with four strokes of scrolling, slow to fast
D=SR*70; k=np.zeros(D); td=np.arange(D)/SR
for a,b,g in ((14,18,.35),(27,32,.6),(41,47,1.),(58,61,.5)):
    k=np.maximum(k,g*np.clip((td-a)/1.4,0,1)*np.where(td<b,1,np.exp(-(td-b)/1.1)))
k=k*k*(3-2*k)*.5+k*.5
demo=bed[np.arange(D)%N]+sw[np.arange(D)%n2]*k[:,None]
demo*=(np.clip(td/2.5,0,1)*np.clip((70-td)/4,0,1))[:,None]
save('demo',demo)

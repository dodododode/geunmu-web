# 직접 만든 짧은 배경음 + 효과음 (남의 음원 없음). python3 audio.py 길이 이벤트JSON 출력 시드
import numpy as np,sys,json,wave,zlib
d=float(sys.argv[1]);ev=json.loads(sys.argv[2]);R=44100;N=int(d*R);o=np.zeros(N+R*2)
seed=zlib.crc32(sys.argv[4].encode());g=np.random.default_rng(seed)
def pluck(f,l,v):
    n=int(l*R);p=int(R/f);b=g.uniform(-1,1,p);b=np.convolve(b,np.ones(6)/6,'same');y=np.zeros(n)
    for i in range(0,n,p):
        m=min(p,n-i);y[i:i+m]=b[:m];b=.5*(b+np.roll(b,1))*.992
    return y*v*np.minimum(1,np.arange(n)[::-1]/(.05*R))
def add(y,t):
    i=int(t*R);k=min(len(y),len(o)-i)
    if k>0:o[i:i+k]+=y[:k]
m=lambda n:440*2**((n-69)/12)
key=[0,2,5,-3][seed%4];bpm=[104,112,118][seed%3];b=60/bpm
ch=[[60,64,67,72],[57,60,64,69],[65,69,72,77],[67,71,74,79]];t=0;k=0
while t<d:
    c=ch[(k//8)%4]
    if k%8==0: add(pluck(m(c[0]-12+key),1.6,.5),t)
    add(pluck(m(c[[0,2,1,3,2,1,3,2][k%8]]+key),.9,.34),t)
    if k%4==2: add(pluck(m(c[3]+[0,2,4,7][g.integers(4)]+key if g.random()<.5 else c[2]+12+key),.7,.22),t)
    t+=b/2;k+=1
T=lambda l:np.arange(int(l*R))/R
for a,e in ev:
    if e=='pop':x=T(.12);y=np.sin(2*np.pi*(500+2600*x)*x)*np.exp(-x*32)*.7
    elif e=='boing':x=T(.5);y=np.sin(2*np.pi*(260*x+22*np.sin(x*38)/6+180*x*x))*np.exp(-x*7)*.6
    elif e=='crunch':x=T(.55);y=g.normal(0,1,len(x));y=np.diff(y,prepend=0)*(np.sin(x*95)>.1)*np.exp(-x*5)*.35
    elif e=='sad':x=T(.9);y=np.sin(2*np.pi*(330*x-90*x*x))*np.exp(-x*3)*.45
    elif e=='ring':x=T(1.6);y=np.sign(np.sin(2*np.pi*(880+220*(np.floor(x*16)%2))*x))*(np.floor(x*1.6)%2==0)*.12
    add(y,a)
o=o[:N];o*=np.minimum(1,np.arange(N)[::-1]/(.25*R));o=np.tanh(o/np.abs(o).max()*1.3)*.72
w=wave.open(sys.argv[3],'wb');w.setparams((1,2,R,0,'NONE',''));w.writeframes((o*32767).astype('<i2').tobytes());w.close()

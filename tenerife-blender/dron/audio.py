# wind + four slightly detuned rotors + sea wash, all driven by the flight data
import numpy as np,wave
from scipy.signal import butter,sosfilt
SR=48000;DUR=20;n=SR*DUR;t=np.arange(n)/SR;f=t*30;P=np.load('path.npz');I=lambda a:np.interp(f,P['fr'],a)
sp=I(np.log(P['sp']));z=I(P['pos'][:,2]);dv=np.gradient(I(np.log(P['pos'][:,2])),t);roll=np.abs(np.gradient(I(P['roll']),t));rg=np.random.default_rng(3)
sm=lambda a,s:np.interp(t,t[::480],np.convolve(np.pad(a[::480],50,'edge'),np.ones(int(s*100))/int(s*100),'same')[50:-50])
thr=sm(np.clip(.55+.10*dv+.035*roll+.03*(sp-4),.35,1.25),.18)
L=np.zeros(n);R=np.zeros(n)
for k,(d,p) in enumerate(((1,.3),(1.013,.7),(.988,.6),(1.021,.4))):
    ph=2*np.pi*np.cumsum(175*thr*d*(1+.004*np.interp(t,np.arange(0,DUR+.1,.05),rg.normal(size=len(np.arange(0,DUR+.1,.05))))))/SR
    s=sum(np.sin(ph*h+k*h)/h**.9*g for h,g in((1,.5),(2,1),(3,.55),(4,.6),(6,.35),(8,.25),(12,.12)));L+=s*(1-p);R+=s*p
near=np.interp(np.log(z),[-2,1.5,4,6.5],[1,.8,.55,.12])
nz=rg.normal(size=(2,n));bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
lo,mi,hi=[np.stack([bp(q,a,b) for q in nz]) for a,b in((60,350),(350,1400),(1400,6000))]
w=np.clip((sp-1)/6,0,1);w=sm(w,.25);gust=1+.25*np.interp(t,np.arange(0,DUR+.3,.17),rg.normal(size=len(np.arange(0,DUR+.3,.17))))
wind=(lo*1.6*(.35+.65*w)+mi*1.1*w**1.3+hi*.55*w**2)*gust
sea=np.stack([bp(q,300,3500) for q in nz[::-1]])*np.clip(1.3-z/2.5,0,1)*(.7+.3*np.sin(2*np.pi*t*.45))
def whoosh(u,g,d=.2):
    fr=np.interp(u,P['unit'],P['fr'])
    e=np.exp(-((t-fr/30)/d)**2);return (mi*1.6+hi)*e*g*np.stack([.6+.4*np.tanh((t-fr/30)*9),.6-.4*np.tanh((t-fr/30)*9)])
o=np.stack([L,R])*.028*near+wind*.55*np.interp(I(P['unit']),[270,300],[1,.55])+sea*.35+whoosh(34.5,2.2)+whoosh(103,1.2,.25)+whoosh(166,1.2)+whoosh(203,1.8,.25)
o*=np.clip(t/.25,0,1)*np.clip((DUR-t)/.9,0,1);o=np.tanh(o/np.percentile(np.abs(o),99.7)*.85)*.8
W=wave.open('audio.wav','wb');W.setnchannels(2);W.setsampwidth(2);W.setframerate(SR);W.writeframes((o.T*32767).astype('<i2').tobytes());print(np.sqrt((o**2).mean()),[round(float(np.sqrt((o[:,i*SR:(i+1)*SR]**2).mean())),2) for i in range(DUR)])

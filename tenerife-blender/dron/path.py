# Drone path. Keys: x, y, z(abs, sea=0), pace k (scene heights/s), look (None=forward, or target xyz)
import numpy as np
from scipy.interpolate import CubicSpline,PchipInterpolator as Pc
from scipy.ndimage import gaussian_filter1d as gf,maximum_filter1d as mf
import sys
FPS,N=30,300;SUB=8
Z=np.load('z.npy')
def ground(x,y):
    from scipy.ndimage import map_coordinates as mc
    return np.maximum(mc(Z,[(34000-np.asarray(y)*100)/40-.5,(np.asarray(x)*100+41000)/40-.5],order=1,mode='nearest'),0)
A=(264.75,183.6,.45);F=(-394.795,65.996,.2);T=(-122,-15,40)
K=[ # name,x,y,z,k,look
('start',262.85,176.0,.42,7,A),
('agua',263.35,179.3,.11,9,A),
('sube',264.10,182.43,.23,9,None),
('arco',264.533,183.733,.518,9,None),
('fuera',265.00,185.13,.83,12,None),
('puerto',270.5,200,4,17,None),
('sc',298,220,14,22,None),
('anagaS',350,240,25,24,(362,300,6)),
('punta',412,275,25,22,(352,300,6)),
('roques',404,342,22,22,(345,312,6)),
('anagaN',330,350,23,24,None),
('hidalgo',205,345,31,27,None),
('norte',97,295,32,27,None),
('acentejo',30,212,28,27,None),
('puertocruz',-30,167,17,25,None),
('rambla',-130,157,23,27,None),
('garachico',-238,130,18,25,None),
('buenavista',-330,136,17,25,None),
('teno1',-399,95,5,14,F),
('faro1',-398.0,67.7,.8,4.0,F),
('faro2',-395.65,65.5,.37,2.6,F),
('faro3',-394.95,65.12,.32,3.2,None),
('salefaro',-392.3,62.6,.9,10,None),
('sube2',-370,36,13,14,None),
('masca',-338,2,17,11,None),
('borde',-318.5,-20,14,7,None),
('picado',-316.6,-31.5,5,8,None),
('ras',-321.5,-46,.95,15,None),
('ras2',-327,-72,2.6,24,None),
('isora',-309,-125,8,27,None),
('adeje',-250,-215,14,27,None),
('cristianos',-226,-272,15,26,None),
('rasca',-190,-345,27,26,None),
('roja',-88,-342,36,27,None),
('abona',55,-255,46,26,None),
('guimar',160,-95,66,22,T),
('cand',225,-10,95,16,T),
('subefin',290,-110,180,9,T),
('alto',295,-300,345,3.5,T),
('fin',130,-640,570,2.2,(-5,0,0)),
]
nm=[k[0] for k in K];P=np.array([k[1:4] for k in K]);kk=np.array([k[4] for k in K])
def smooth_path():
    # centripetal parameter, spline xy and log z
    d=np.linalg.norm(np.diff(P,axis=0),axis=1)**.5;u=np.r_[0,np.cumsum(d)]
    t=np.unique(np.concatenate([np.linspace(a,b,400) for a,b in zip(u,u[1:])]))
    # tangents limited per key so close-up and cruise segments join without overshoot
    m=np.zeros_like(P);L=np.diff(P,axis=0)/np.diff(u)[:,None]
    for i in range(1,len(P)-1):h0,h1=u[i]-u[i-1],u[i+1]-u[i];m[i]=(L[i-1]*h1+L[i]*h0)/(h0+h1)
    m[0]=L[0];m[-1]=L[-1]
    from scipy.interpolate import CubicHermiteSpline as H
    xy=H(u,P[:,:2],m[:,:2])(t);z=np.exp(Pc(u,np.log(P[:,2]))(t));return u,t,np.c_[xy,z]
u,t,p=smooth_path()
ds=np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1)];S=np.cumsum(ds)
sK=np.interp(u,t,S)
g=ground(p[:,0],p[:,1]);clr=p[:,2]-g
lowest=min((clr[(t>=u[i])&(t<=u[i+1])].min(),nm[i]) for i in range(len(u)-1))
# local scale: height, but near a subject the distance to it
sc=np.maximum(p[:,2]-.75*g,.12)
for q,r in((A,1.),(F,1.)):
    dist=np.linalg.norm(p-np.array(q),axis=1);sc=np.minimum(sc,np.maximum(dist*r,.42))
FR=dict(start=0,agua=14,sube=28,arco=36,fuera=42,puerto=52,sc=58,anagaS=65,punta=73,roques=80,anagaN=86,hidalgo=94,norte=101,acentejo=107,puertocruz=112,rambla=118,garachico=124,buenavista=131,teno1=138,faro1=146,faro2=159,faro3=170,salefaro=180,sube2=189,masca=195,borde=201,picado=206.5,ras=213,ras2=219,isora=226,adeje=232,cristianos=236,rasca=241,roja=247,abona=253,guimar=260,cand=265,subefin=271,alto=281,fin=301)
fr=np.arange(-SUB*2,(N+2)*SUB+1)/SUB
ff=np.array([FR[n] for n in nm],float)
s=Pc(np.r_[-12,ff,330],np.r_[sK[0]-(sK[1]-sK[0])*.8,sK,sK[-1]+6])(fr)

ip=lambda s,a:np.interp(s,S,a)
pos=np.c_[ip(s,p[:,0]),ip(s,p[:,1]),ip(s,p[:,2])]
w=SUB*1.6
lp=gf(np.c_[pos[:,:2],np.log(pos[:,2])],2.0*SUB,axis=0,mode='nearest');pos=np.c_[lp[:,:2],np.exp(lp[:,2])]
keyf=ff
n1=lambda a:a/np.linalg.norm(a,axis=-1,keepdims=True)
# forward: look ahead a fixed time, slightly down in cruise
ahead=np.interp(fr+7,fr,np.arange(len(fr)))
def at(a,i):return np.stack([np.interp(i,np.arange(len(a)),a[:,c]) for c in range(3)],-1)
fw=at(pos,ahead)-pos;fw[-8*SUB:]=fw[-8*SUB-1];fw=n1(fw)
sp=np.linalg.norm(np.gradient(pos,axis=0),axis=1)*SUB*FPS
extra=np.interp(fr,keyf,[{'start':0,'agua':0,'sube':0,'arco':-.0,'fuera':-.02,'puerto':-.10,'sc':-.16,'anagaS':-.16,'salefaro':.0,'sube2':-.10,'masca':-.10,'borde':-.75,'picado':-.55,'ras':.03,'ras2':-.0}.get(n,-.24) for n in nm])
inland=np.interp(fr,keyf,[{'sc':.12,'anagaS':.22,'anagaN':.35,'hidalgo':.38,'norte':.4,'acentejo':.4,'puertocruz':.35,'rambla':.38,'garachico':.35,'buenavista':.25,'ras2':.25,'isora':.4,'adeje':.42,'cristianos':.35,'rasca':.42,'roja':.45,'abona':.5}.get(n,0) for n in nm])
left=n1(np.c_[-fw[:,1],fw[:,0],0*fw[:,0]])
fw=n1(fw+left*inland[:,None]+np.array([0,0,1.])*extra[:,None])
look=np.zeros_like(pos)
for i,k in enumerate(K):
    wt=np.interp(fr,keyf,np.eye(len(K))[i]);wt=wt*wt*(3-2*wt)
    look+=wt[:,None]*(fw if k[5] is None else n1(np.array(k[5])-pos))
look=n1(gf(n1(look),3.4*SUB,axis=0,mode='nearest'))
# bank from turning of the travel direction
yaw=np.unwrap(np.arctan2(*np.gradient(pos,axis=0)[:,[1,0]].T));yr=gf(np.gradient(yaw)*SUB*FPS,3*SUB,mode='nearest')
fade=np.interp(fr,[N*.84,N*.95],[1,0])
bank=np.radians(np.interp(fr,[42,55,140,158,172,182,196,203,212],[34,30,30,46,46,30,30,42,28]))*np.tanh(-yr/2.6)*fade;bank=gf(bank,2*SUB,mode='nearest')
def flip(c,d,sg=1):
    x=np.clip((fr-c)/d+.5,0,1);return sg*2*np.pi*(x**3*(10-15*x+6*x*x))
fc=lambda n:keyf[nm.index(n)]
rol=flip((fc('norte')+fc('acentejo'))/2,16,-1)
roll=bank+rol
lens=np.interp(fr,keyf,[{'start':18,'agua':18,'sube':16,'arco':15,'fuera':16,'faro1':22,'faro2':20,'faro3':20,'borde':17,'picado':16,'ras':17,'guimar':24,'cand':27,'subefin':30,'alto':29,'fin':34}.get(n,20) for n in nm]);lens=gf(lens,4*SUB,mode='nearest')
# The flight above is laid out in 300 'units'. The film has NF frames: warp() says which unit each frame shows,
# giving more screen time to the long coastal runs than to the approach and the final hover.
NF=600
uu=np.linspace(-2,302,3041);wt=np.interp(uu,[0,24,30,42,50,88,96,130,140,178,186,212,220,262,274,300],[1.55,1.6,2.1,2.1,1.9,1.9,2.6,2.6,2.05,2.05,2.0,2.1,2.6,2.5,1.7,1.35])
wt=gf(wt,60,mode='nearest');J=np.r_[0,np.cumsum((wt[1:]+wt[:-1])/2*np.diff(uu))];J-=np.interp(0,uu,J);J*=NF/np.interp(300,uu,J)
fj=np.arange(-SUB*2,(NF+2)*SUB+1)/SUB;un=np.interp(fj,J,uu);R=lambda a:np.interp(un,fr,a) if a.ndim==1 else np.stack([np.interp(un,fr,a[:,c]) for c in range(a.shape[1])],-1)
out=dict(pos=R(pos),look=n1(R(look)),roll=R(roll),lens=R(lens))
np.savez('path.npz',fr=fj,unit=un,sp=np.linalg.norm(np.gradient(out['pos'],axis=0),axis=1)*SUB*FPS,SUB=SUB,**out)
if __name__=='__main__':
    gg=ground(pos[:,0],pos[:,1])
    print('min clearance',lowest,'')
    for n,f in zip(nm,keyf):
        i=int((f+2*SUB/SUB)*SUB);i=min(i,len(fr)-1);print(f'{n:11s} f{f:6.1f} z{pos[i,2]:7.2f} clr{pos[i,2]-gg[i]:7.2f} v{sp[i]:7.1f} v/h {sp[i]/sc[np.searchsorted(S,s[i]).clip(0,len(S)-1)]:5.1f} bank{np.degrees(bank[i]):6.0f}')
    print('min clr frames',min(zip((pos[:,2]-gg).round(3),fr)))
    dl=np.degrees(np.arccos(np.clip((look[SUB:]*look[:-SUB]).sum(1),-1,1)));print('max look deg/frame',dl.max(),fr[dl.argmax()])
    l=out['look'][2*SUB:-2*SUB:SUB];a=np.degrees(np.arccos(np.clip((l[1:]*l[:-1]).sum(1),-1,1)));print('film: max look deg/frame',a.max().round(1),a.argmax(),'max roll deg/frame',np.degrees(np.abs(np.diff(out['roll'][::SUB]))).max().round(1))
    print('film frames',{n:int(np.interp(f,uu,J)) for n,f in zip(nm,ff)})

import numpy as np,OpenEXR,sys,os
from scipy.ndimage import gaussian_filter,zoom
from PIL import Image
SKY=None;P=None
def tone(x):  # filmic shoulder on luminance-ish max, keeps hue
    a=.22;k=np.where(x<a,x,a+(1-a)*(1-np.exp(-(x-a)/(1-a))));return k
def frame(exr,f,grain=True):
    global SKY,P
    if SKY is None:SKY=np.load('sky.npy')*.85;P=np.load('path.npz')
    ch={k:v for p in OpenEXR.File(exr,separate_channels=True).parts for k,v in p.channels.items()};g=lambda s:next(np.asarray(v.pixels,'f4') for k,v in ch.items() if k.endswith(s))
    c=np.stack([g('Combined.R'),g('Combined.G'),g('Combined.B')],-1);m=g('Mist.Z')
    h,w,_=c.shape;i=int(round((f-1-P['fr'][0])*int(P['SUB'])));l=P['look'][i];R=np.cross(l,[0,0,1]);R/=np.linalg.norm(R);U=np.cross(R,l);r=P['roll'][i];R,U=R*np.cos(r)-U*np.sin(r),U*np.cos(r)+R*np.sin(r)
    fl=P['lens'][i]/36*w;x=(np.arange(w)+.5-w/2)/fl;y=-(np.arange(h)+.5-h/2)/fl
    d=l+R*x[None,:,None]+U*y[:,None,None];d/=np.linalg.norm(d,axis=-1,keepdims=True)
    z=np.maximum(d[...,2],0);n=np.hypot(d[...,0],d[...,1]);v=(np.arctan2(z,n)/np.pi+.5)*SKY.shape[0];u=(.5-np.arctan2(d[...,1],d[...,0])/(2*np.pi))*SKY.shape[1]
    fc=SKY[np.minimum(v,SKY.shape[0]-1).astype(int),u.astype(int)%SKY.shape[1]]
    F=1-np.exp(-(m*6)**1.35*.62)*(m<.999)
    c=c*(1-F[...,None])+fc*F[...,None]
    b=zoom(np.minimum(c,4),(1/4,1/4,1),order=1);hi=np.maximum(b-.95,0);bl=sum(gaussian_filter(hi,(s*w/1920,s*w/1920,0))for s in(3,12,34))/3
    bl=np.asarray([np.asarray(Image.fromarray(bl[...,k].astype('f4')).resize((w,h),Image.BILINEAR)) for k in range(3)]).transpose(1,2,0);c=c+bl*.35
    ex=np.interp(P['unit'][i],[1,22,32,42,60,80,95,130,145,172,180,196,212,225,262,285,300],[1.1,1.0,.80,1.0,1.1,1.3,1.3,1.25,1.15,1.05,.92,.85,.95,1.05,1.35,1.75,1.85]);c=np.maximum(c*ex,0);c=tone(c);lum=(c@np.array([.2126,.7152,.0722]))[...,None];c=np.clip(lum+(c-lum)*1.10,0,1)
    s=np.where(c<.0031308,12.92*c,1.055*c**(1/2.4)-.055);s=s+(s*s*(3-2*s)-s)*.28
    rr=(x*fl/(w/2))[None]**2+(y*fl/(w/2))[:,None]**2;s=s*1.05;s*=(1-.16*rr[...,None])
    if grain:s=s+np.random.default_rng(f).normal(0,.006,(h,w,1))
    return (np.clip(s,0,1)*255+.5).astype('u1')

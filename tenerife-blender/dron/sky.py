import numpy as np
SA,SE=np.radians(243),np.radians(15)  # sun azimuth (from north, clockwise) and elevation
SUN=np.array([np.sin(SA)*np.cos(SE),np.cos(SA)*np.cos(SE),np.sin(SE)])
W,H=2048,1024
def base(d):
    z=np.clip(d[...,2],0,1);xy=d[...,:2]/np.maximum(np.linalg.norm(d[...,:2],axis=-1,keepdims=True),1e-6)
    c=(xy@(SUN[:2]/np.linalg.norm(SUN[:2]))*.5+.5)**2.2
    warm=np.array([1.25,.70,.34]);cool=np.array([.74,.58,.64]);ze=np.array([.12,.21,.46])
    h=cool+(warm-cool)*c[...,None];f=(1-np.exp(-z*4.2))[...,None];o=h*(1-f)+ze*f
    a=np.clip(d@SUN,0,1)[...,None];return o+np.array([1.,.62,.28])*(a**24*.55+a**300*2.5)
def equirect():
    from scipy.ndimage import zoom,gaussian_filter
    # rows bottom->top (Blender pixel order); u: Blender equirect mapping
    v=(np.arange(H)+.5)/H;u=(np.arange(W)+.5)/W;th=(v-.5)*np.pi;ph=-(u-.5)*2*np.pi
    # Blender: u=-atan2(y,x)/2pi+.5
    d=np.stack([np.cos(th)[:,None]*np.cos(ph),np.cos(th)[:,None]*np.sin(ph),np.repeat(np.sin(th)[:,None],W,1)],-1)
    o=base(d)
    rg=np.random.default_rng(5);n=np.zeros((512,512))
    for k in range(3,9):n+=zoom(rg.random((2**k,2**k)),512//2**k,order=3,mode='grid-wrap',grid_mode=True)*.55**(k-3)
    n=(n-n.mean())/n.std()
    z=np.maximum(d[...,2],.02);px=(d[...,0]/(z+.12)*50+d[...,1]/(z+.12)*18)%512;py=(d[...,1]/(z+.12)*105)%512
    from scipy.ndimage import map_coordinates as mc
    m=mc(n,[py,px],order=1,mode='grid-wrap');a=np.clip((m-.35)/1.6,0,1)*np.clip((d[...,2]-.03)/.12,0,1)*.75
    s=np.clip(d@SUN,0,1)[...,None];cl=np.array([.95,.72,.62])+np.array([.8,.45,.15])*s**6
    o=o*(1-a[...,None])+cl*a[...,None]
    o[d[...,2]<0]=base(np.where(d[...,2:]<0,d*[1,1,0],d))[d[...,2]<0]
    return o.astype('f4')

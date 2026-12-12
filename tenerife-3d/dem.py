import numpy as np, math
from PIL import Image
from scipy import ndimage
D='/home/claude/dem/'
xs=range(927,933); ys=range(854,858)
M=np.zeros((256*4,256*6),np.float32)
for a,x in enumerate(xs):
  for b,y in enumerate(ys):
    im=np.asarray(Image.open(f'{D}t_{x}_{y}.png').convert('RGB')).astype(np.float32)
    M[b*256:(b+1)*256,a*256:(a+1)*256]=im[...,0]*256+im[...,1]+im[...,2]/256-32768
print('raw max',M.max(),'min',M.min())
LON0,LAT0,KX,KZ=-16.55,28.30,97.9,110.9
STEP=0.25;X0,X1,Z0,Z1=-40,45,-34,36
NX=int(round((X1-X0)/STEP))+1;NZ=int(round((Z1-Z0)/STEP))+1
I,J=np.meshgrid(np.arange(NX),np.arange(NZ))
x=X0+I*STEP;z=Z0+J*STEP
lat=LAT0-z/KZ;lon=LON0+x/KX
n=2**11
px=(lon+180)/360*n*256-927*256
lr=np.radians(lat);py=(1-np.log(np.tan(lr)+1/np.cos(lr))/math.pi)/2*n*256-854*256
E=ndimage.map_coordinates(M,[py-.5,px-.5],order=1,mode='nearest')
land=E>0.5
lab,nl=ndimage.label(land); sizes=ndimage.sum(land,lab,range(1,nl+1))
print('components',nl,sorted(sizes)[-5:])
# signed distance km
din=ndimage.distance_transform_edt(land)*STEP; dout=ndimage.distance_transform_edt(~land)*STEP
SD=np.where(land,din-STEP/2,-(dout-STEP/2))
print('grid',NX,NZ,'Emax',E.max())
e=np.clip(np.round(E+1000),0,65535).astype(np.uint16)
s=np.clip(np.round(128+SD*10),0,255).astype(np.uint8)
rgb=np.stack([(e>>8).astype(np.uint8),(e&255).astype(np.uint8),s],-1)
Image.fromarray(rgb,'RGB').save('/home/claude/masdemenos/tenerife-3d/dem.png',optimize=True)
np.save('/home/claude/dem/E.npy',E)
# preview
v=np.clip(E/3700*255,0,255).astype(np.uint8); Image.fromarray(v).save('/home/claude/dem/prev.png')

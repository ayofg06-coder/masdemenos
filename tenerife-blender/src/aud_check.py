# Overlays model line-work on the supplied drawings
import sys;sys.path.insert(0,"src");import numpy as np,auditorio as a
from PIL import Image,ImageDraw
D=sys.argv[1].rstrip("/")+"/"  # folder with the drawings
M=a.build();V=np.array(M.v);print(len(V),len(M.f),V.min(0),V.max(0))
def dep(img,px,depth,view,name):
    im=Image.open(D+img).convert("RGB");sc=1800/im.width;im=im.resize((1800,int(im.height*sc)));k=Image.new("L",im.size,0)
    d=ImageDraw.Draw(im,"RGBA");order=sorted((i for i,m in enumerate(M.m) if m!="junta"),key=lambda i:0)
    for i in order[0::1]:
        p=px(V[list(M.f[i])]);
        ImageDraw.Draw(k).polygon([tuple(x) for x in p],fill=255)
    lay=Image.new("RGB",im.size,(255,60,30));im=Image.composite(Image.blend(im,lay,.35),im,k);im.save(name)
dep("av_87986.webp",lambda p:np.c_[882-p[:,1]*22.75,1160-(p[:,2]-15)*22.75],0,None,"/tmp/o1.png")
dep("av_87997.webp",lambda p:np.c_[109.8+p[:,0]*12.19,847.8-(p[:,2]-3)*12.19],0,None,"/tmp/o2.png")
im=Image.open(D+"av_88003.webp").convert("RGB").resize((1057,1800));d=ImageDraw.Draw(im)
for f,m in zip(M.f,M.m):
    if m=="junta":continue
    p=V[list(f)]
    if p[:,2].min()<16:d.line([(556+y*12.98,117+x*12.98) for x,y,_ in p],fill=(255,60,30))
im.save("/tmp/o3.png")

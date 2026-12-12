from PIL import Image, ImageStat
im={k:Image.open(k+'.jpg').convert('RGB') for k in ['water','rock','veg','fac','beach']}
def C(k,x0,y0,x1,y1,ins=10): return im[k].crop((x0+ins,y0+ins,x1-ins,y1-ins)).resize((256,256),Image.LANCZOS)
rx=[(27,315),(368,656),(709,997),(1049,1338),(1391,1680),(1732,2020)]
V=lambda c,r:C('veg',c*512,r*512,c*512+512,r*512+512,16)
B=lambda c,r:C('beach',c*256,r*256,c*256+256,r*256+256,14)
W=lambda c,r:C('water',c*1024,r*1024,c*1024+1024,r*1024+1024,20)
f=1.06;cw=[round(i*193*f) for i in range(11)]
win=lambda c,r:C('fac',cw[c],round((775 if r==0 else 968)*f),cw[c+1],round((965 if r==0 else 1158)*f),8)
T=[C('rock',*rx[i],710,*(),997) if False else C('rock',rx[i][0],710,rx[i][1],997) for i in range(6)]
T+=[C('rock',1049,1733,1338,2019),C('rock',1391,1733,1680,2019)]
T+=[V(0,0),V(2,0),V(3,0),V(1,1),V(2,1),V(0,2),V(3,2),V(0,3)]
T+=[V(3,3),B(0,0),B(7,1),W(0,0),W(1,0),W(0,1),C('fac',0,20,408,408,8),C('fac',1640,20,2048,408,8)]
T+=[win(0,0),win(2,0),win(4,0),win(6,0),win(8,0),win(1,1),C('fac',1240,430,1630,800,20),B(7,4)]
A=Image.new('RGB',(2048,1024))
means=[]
for i,t in enumerate(T):
  A.paste(t,((i%8)*256,(i//8)*256)); means.append([round(v/255,3) for v in ImageStat.Stat(t).mean])
A.save('atlas.webp',quality=78,method=6)
A.resize((1024,512)).save('preview.jpg')
import json;print(json.dumps(means))

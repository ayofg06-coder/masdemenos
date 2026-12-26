"""Auditorio de Tenerife, measured on the drawings supplied by Ayoze (north elevation, long section, ground plan).
Local metres: u = distance from grid axis 1 towards the prow, v = distance from the symmetry plane, z = level on the drawings.
SEC() and ELE() turn drawing pixels into metres, so every curve below can be checked against the sheets."""
import numpy as np
from scipy.interpolate import PchipInterpolator as Pc
SEC=lambda p:np.array([((x+1000-183)/20.32,3+(1293-y)/20.32) for x,y in p])   # section 3000 px wide, crop origin (1000,120)
ELE=lambda p:np.array([((882-x)/22.75,15+(1160-y)/22.75) for x,y in p])      # elevation 1800 px wide, left half
A=920
OUT=SEC([(172-A,873),(205-A,790),(252-A,688),(307-A,590),(370-A,501),(443-A,417),(519-A,342),(603-A,274),(689-A,214),(782-A,162),(875-A,120),(970-A,88),(147,65),(243,52),(340,47),(434,53),(531,66),(633,87),(728,113),(816,145),(898,181),(975,220),(1045,263),(1110,309),(1169,357),(1256,443)])
VAL=SEC([(305-A,880),(318-A,800),(335-A,740),(365-A,680),(400-A,615),(430-A,560),(468-A,505),(530-A,440),(590-A,380),(660-A,325),(740-A,268),(825-A,222),(910-A,180),(1000-A,152),(170,130),(265,118),(355,112),(440,112),(530,118),(615,131),(700,150),(780,175),(860,204),(935,237),(1010,277),(1080,318),(1150,365),(1205,408),(1256,443)])
KEEL=SEC([(508-A,905),(520-A,865),(540-A,795),(570-A,720),(610-A,650),(660-A,583),(720-A,513),(780-A,448),(840-A,390),(895-A,347),(960-A,308),(110,262),(190,225),(280,202),(370,190),(460,185),(525,184),(610,189),(690,199),(770,216),(850,239),(930,268),(1000,297),(1080,338),(1160,384),(1256,446)])
RISE=ELE([(212,1063),(217,1010),(228,890),(240,778),(256,668),(275,567),(295,473),(318,387),(343,311),(371,243),(400,186),(432,135),(461,100),(493,75),(523,62),(560,55)])
FALL=ELE([(560,55),(620,68),(660,98),(700,150),(745,202),(770,246),(803,308),(835,385),(872,478)])
RIDGE=SEC([(58,305),(120,326),(200,353),(300,396),(400,445),(500,505),(600,570),(700,635),(800,708),(881,768),(935,821),(1030,917),(1155,1049)])
def arc(p,n):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.linspace(0,s[-1],n);return np.c_[Pc(s,p[:,0])(t),Pc(s,p[:,1])(t)]
def wing_curves(n):
    o,va,k=arc(OUT,n),arc(VAL,n),arc(KEEL,n);i=o[:,1].argmax();z=o[:,1];zs=z.copy();lo,hi=RISE[0,1],RISE[-1,1]
    zs=np.where(np.arange(n)<=i,lo+(z-z[0])*(hi-lo)/(z[i]-z[0]),FALL[-1,1]+(z-z[-1])*(hi-FALL[-1,1])/(z[i]-z[-1]))
    v=np.where(np.arange(n)<=i,Pc(RISE[:,1],RISE[:,0])(np.clip(zs,lo,hi)),Pc(FALL[::-1,1],FALL[::-1,0])(np.clip(zs,FALL[-1,1],hi)))
    j=np.arange(max(0,i-n//12),min(n,i+n//12));c=np.polyfit(j[[0,1,2,-3,-2,-1]],v[j[[0,1,2,-3,-2,-1]]],3);v[j]=np.polyval(c,j)  # the apex is flat in z
    return o,v,va,k
# shells
NB=Pc([43,52,62,72,82.3,89.2,94,96.9],[19.6,21,21.5,20.5,17.6,12,6,.05])
NR=Pc(RIDGE[:,0],RIDGE[:,1]);NR0=RIDGE[0,0]
def nut_v(u,z):
    r=NR(u);return NB(u)*np.clip((r-z)/np.maximum(r-15,.05),0,1)**.65
UC,VC,R0,LEAN=64,-24,51,.468     # sail: cone on a 51 m circular directrix, 25 degrees inward
def sail(th,z,off=0):R=R0-LEAN*(z-15)+off;return np.array([UC+R*np.sin(th),VC+R*np.cos(th),z])
SE=np.array([(44.5,15),(37,20.3),(29.5,25.5),(19,31.3),(12,33.5),(0,37),(-7,40),(-17,42.5),(-26.4,43.8)]);_p=np.polyfit(SE[:,0],SE[:,1],4);SZ=lambda x:np.polyval(_p,-np.asarray(x,float))  # free edge read on the elevation
NI=ELE([(655,1155),(655,1090),(600,940),(545,800),(540,775),(560,740),(600,680),(650,605)])
class Mesh:
    def __init__(s):s.v=[];s.f=[];s.m=[];s.sm=[]
    def grid(s,P,m,closed=False,smooth=True):
        P=np.asarray(P,float);r,c,_=P.shape;o=len(s.v);s.v+=P.reshape(-1,3).tolist()
        for i in range(r-1):
            for j in range(c if closed else c-1):
                k=(j+1)%c;s.f.append((o+i*c+j,o+i*c+k,o+(i+1)*c+k,o+(i+1)*c+j));s.m.append(m);s.sm.append(smooth)
    def both(s,P,m,**k):
        P=np.asarray(P,float);s.grid(P,m,**k);s.grid(P[:,::-1]*[1,-1,1],m,**k)
    def poly(s,p,m):o=len(s.v);s.v+=[tuple(x) for x in p];s.f.append(tuple(range(o,o+len(p))));s.m.append(m);s.sm.append(False)
    def solid(s,Q,P,m,mirror=False,edge=None):  # two offset sheets closed on their rim
        Q,P=np.asarray(Q,float),np.asarray(P,float)
        for f in((1,-1) if mirror else(1,)):
            q,p=Q*[1,f,1],P*[1,f,1];s.grid(q,m);s.grid(p[:,::-1],m)
            for a,b in((q[:,0],p[:,0]),(p[:,-1],q[:,-1]),(p[0],q[0]),(q[-1],p[-1])):s.grid(np.stack([a,b],1),edge or m,smooth=False)
    def box(s,p,z0,z1,mw,mt=None,q=None):  # prism, optionally with a different top outline
        q=p if q is None else q;p,q=np.asarray(p,float),np.asarray(q,float)
        if np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])<0:p,q=p[::-1],q[::-1]
        z0,z1=np.broadcast_to(z0,len(p)),np.broadcast_to(z1,len(p))
        a,b=np.c_[p,z0],np.c_[q,z1];s.grid(np.stack([a,b]),mw,closed=True,smooth=False);s.poly(b,mt or mw);s.poly(a[::-1],mw)
    def bar(s,a,b,w,m):
        a,b=np.asarray(a,float),np.asarray(b,float);d=(b-a)/np.linalg.norm(b-a);e=np.cross(d,[0,0,1]);e/=max(np.linalg.norm(e),1e-6)
        if abs(d[2])>.98:e=np.array([1.,0,0])
        n=np.cross(d,e);k=np.array([e+n,-e+n,-e-n,e-n])*w/2;s.grid(np.stack([a+k,b+k]),m,closed=True,smooth=False)
def build():
    M=Mesh();W="trencadis"
    # --- wing ---
    n=145;o,v,va,k=wing_curves(n);E=np.c_[o[:,0],v,o[:,1]];T=np.c_[va[:,0],np.zeros(n),va[:,1]];K=np.c_[k[:,0],np.zeros(n),k[:,1]]
    fade=np.clip((n-1-np.arange(n))/(n*.22),0,1)[:,None]**.8
    q=(K-E)/np.maximum(np.linalg.norm(K-E,axis=1),.3)[:,None];I=E+q*1.7*fade+np.array([0,0,-.02])
    K[-1]=T[-1]-[0,0,.35];E[-1]=[T[-1,0],.45,T[-1,2]];I[-1]=[T[-1,0],.4,T[-1,2]-.35]
    s=np.linspace(0,1,17)[None,:,None];top=T[:,None]*(1-s)+E[:,None]*s;bot=I[:,None]*(1-s)+K[:,None]*s
    M.both(top[:,::-1],W);M.both(bot[:,::-1],W);M.both(np.stack([I,E],1),W,smooth=False)
    M.both(top[:1].repeat(2,0)*np.array([1,1,1])-np.array([[[0,0,0]],[[0,0,.8]]]),W,smooth=False)
    M.both(np.stack([top[0],bot[0][::-1]]),W,smooth=False);M.both(np.stack([top[-1],bot[-1][::-1]]),W,smooth=False)
    for i in range(6,n-6,6):  # the 24 ribs, drawn as joints on both faces
        for S_,z_ in((top,.05),(bot,-.05)):
            d=S_[i+1]-S_[i-1];d/=np.linalg.norm(d,axis=1)[:,None];M.both(np.stack([S_[i]-d*.07,S_[i]+d*.07])+[0,0,z_],"junta")
    # skylights along the valley of the tip, seen from the front on the elevation
    ap=T[:,2].argmax()
    for z_ in(59.6,58.9,57.9,56.8,55.4,53.6):
        i=ap+abs(T[ap:,2]-z_).argmin();c=T[i];d=T[i+1]-T[i-1];d/=np.linalg.norm(d);h=np.interp(z_,[53,60],[.9,.45])
        for f in(1,-1):e=E[i]*[1,f,1]-c;e/=np.linalg.norm(e);M.poly([c+d*a*h+e*b+[0,0,.07] for a,b in((-1,0),(1,0),(1,.32),(-1,.32))][::f],"vidrio")
    # sloping slab the wing grows from
    vs=np.linspace(-1,1,33);r0=np.array([[-3.55+3.2*a*a,29.4*a,24.0-.3*abs(a)] for a in vs]);r1=np.array([[8.9-4.2*a*a,29.4*a,22.95+.4*a*a] for a in vs]);r2=np.array([[19.9-14.5*abs(a)**2.2,29.4*a,21.85+1.3*abs(a)**2] for a in vs])
    P=np.stack([r0,r1,r2]);M.solid(P,P-[0,0,.55],W)
    for f in(1,-1):  # legs that carry the wing corners down to the plinth
        a=np.array([(-.4,30.6),(5.2,30.2),(5.2,28.2),(.2,28.0)])*[1,f];b=np.array([(-.3,31.2),(3.4,31.2),(3.4,27.2),(.4,27)])*[1,f]
        M.box(b,8.5,23.6,W,q=a);c=np.array([(u,f*w) for u,w in((0,29.8),(22,29),(29,19.7),(5,22.5),(1.5,24.5))]);M.box(c,2,9.1,"hormigon","basalto")
    # --- nut: two halves meeting on the ridge ---
    us=NR0+(96.9-NR0)*np.linspace(0,1,81)**1.05;t=np.linspace(0,1,33)
    G=np.array([[(u,NB(u)*x**.65,NR(u)-(NR(u)-14.6)*x) for x in t**1.7] for u in us]);M.both(G[:,::-1],W)
    z0=34.6;ut=np.linspace(35.3,NR0,15);g=[]
    for a in ut:
        r=34.6+(NR(NR0)-34.6)*(a-35.3)/(NR0-35.3);wd=nut_v(NR0,34.6)*(.72+.28*(a-35.3)/(NR0-35.3));g.append([(a,wd*x**.65,r-(r-z0)*x) for x in t**1.7])
    M.both(np.array(g)[:,::-1],W);x=np.array(G[0]);M.poly(np.r_[x,(x*[1,-1,1])[::-1]],W)
    M.box([(29,-19.7),(NR0,-19.7),(NR0,19.7),(29,19.7)],14.5,26.2,W);M.box([(29,-10.6),(NR0,-10.6),(NR0,10.6),(29,10.6)],26,34.6,W)
    M.bar((NR0,0,51.2),(NR0,0,52.6),1.1,"acero")
    # --- sails ---
    th=np.radians(np.linspace(-26.4,44.5,97));zt=SZ(-np.degrees(th));dg=np.degrees(th)
    x=(dg-2)/24;zb=np.where(abs(x)<1,15.6+4.2*np.sqrt(np.clip(1-x**2,0,1)),np.where(dg<0,3,14.2));zb=np.minimum(zb,zt-.02)
    w=np.linspace(0,1,25);L=lambda off:np.array([[sail(a,b+(c-b)*y,off) for y in w] for a,b,c in zip(th,zb,zt)])
    M.solid(L(.35),L(-.35),W,mirror=True)
    for z in np.arange(20,43,4):  # lift joints
        i=np.nonzero(zt>z+.3)[0];i=i[zb[i]<z];M.both(np.array([[sail(a,z+d,.39) for d in(-.05,.05)] for a in th[i]]),"junta")
    a=th[abs(x)<.98];M.both(np.array([[sail(b,14.8,-.9),sail(b,c+.6,-.9)] for b,c in zip(a,zb[abs(x)<.98])]),"vidrio")
    # glazed louvre band between sail and nut
    ni=arc(NI,60);k=np.linspace(0,1,60);ed=[sail(np.radians(d),SZ(-d)-.3,-1.0) for d in np.interp(k,[0,.12,.38,.6,.68,.76,.86,1],[44.5,41,30,17,12,6,-3,-24])]
    inn=[]
    for (vv,zz),e in zip(ni,ed):
        uu=np.linspace(NR0+.5,96.8,400);f=nut_v(uu,zz);j=np.nonzero(f>=vv)[0];u=uu[j[-1]] if len(j) else uu[f.argmax()];inn.append((min(u,e[0]+3),nut_v(u,zz)-.15,zz))
    ed,inn=np.array(ed),np.array(inn);M.both(np.stack([inn,ed],1)-[0,0,.25],"vidrio")
    for a,b in zip(ed,inn):
        if np.linalg.norm(a-b)>.4:
            for f in(1,-1):M.bar(a*[1,f,1],b*[1,f,1],.28,W)
    # --- four fins and side canopies ---
    for u0,v0,u1,v1,c0,c1 in((44,21.5,38,30,34.6,40.2),(90,22,95,30,91.8,99.2)):
        for f in(1,-1):
            d=np.array([u1-u0,v1-v0],float);d/=np.hypot(*d);e=np.array([-d[1],d[0]])*.7;base=np.array([(u0,v0)+e,(u1,v1-.8)+e,(u1,v1-.8)-e,(u0,v0)-e]);tp=base+np.array([(0,0),(0,3.2),(0,3.2),(0,0)])
            M.box(base*[1,f],3,19.3,W,q=tp*[1,f])
            cb=np.array([(c0,29),(c1,29),(c1,30.1),(c0,30.1)]);M.box(cb*[1,f],3,[20.0,20.0,20.6,20.6] if f>0 else [20.6,20.6,20.0,20.0],W,q=(cb+[0,3.4])*[1,f])
    uu=np.linspace(41,92,61);ug=np.linspace(43.5,89.5,61);co=lambda u:32.7-(u-64)**2/(2*146);ci=lambda u:VC+np.sqrt(R0**2-(u-UC)**2)
    C=np.array([[(u,(1-s_)*(ci(u)-1)+s_*co(u),15+1.3*s_**2) for s_ in np.linspace(0,1,7)] for u in uu]);Cb=C-np.array([0,0,.6])*(1-.6*np.linspace(0,1,7))[None,:,None]
    M.solid(C[:,::-1],Cb[:,::-1],W,mirror=True)
    M.both(np.array([[(u,ci(u)-.3,z) for z in(3,14.6)] for u in ug]),"vidrio")
    for u in np.linspace(46,86,41):
        for f in(1,-1):M.bar((u,f*ci(u),3),(u,f*(ci(u)+.9),14.6),.38,W)
    for f in(1,-1):M.bar((44,f*ci(44),8.6),(64,f*27,8.6),.3,W);M.bar((64,f*27,8.6),(88,f*ci(88),8.6),.3,W)
    # --- plinth, plaza and prow ---
    ring=[(u,ci(u)-1.5) for u in np.linspace(46,90,15)]
    nrm=np.array([24.5,22.2]);nrm/=np.hypot(*nrm);al=np.array([-22.2,24.5]);al/=np.hypot(*al)
    def onprow(s_,off):return np.array([122.7,0])+al*s_+nrm*off
    body=[(29,19.7),(38,22)]+ring+[tuple(onprow(33,-3.4)),tuple(onprow(12,-3.4)),tuple(onprow(12,-.1))]
    M.box(np.array(body+[(122.6,0)]+[(u,-v) for u,v in body[::-1]]),2,15,"hormigon","basalto")
    prof=[(2,3.0),(5.8,3.0),(9,1.3),(12.5,.1),(14.2,.0),(15,.35),(16,1.0),(16,.6),(15,-.1)]
    # stair behind the prow wall: three flights and two landings; the wall top follows it
    fl=[];z=15.;s0=12.
    for flight in range(3):
        for j in range(18):z-=.17;fl.append((s0,s0+.3,z));s0+=.3
        if flight<2:fl.append((s0,s0+1.7,z));s0+=1.7
    ztop=lambda s_:16. if s_<11.5 else np.interp(s_,[(a+b)/2 for a,b,_ in fl],[c for *_,c in fl])+1.05
    pz=np.array(prof);oz=pz[:7];pr=[]
    ss=np.r_[np.linspace(0,11.4,8),np.linspace(11.6,33,60)]
    for h in np.linspace(0,1,15):
        row=[]
        for s_ in ss:zt_=ztop(s_);z=2+(zt_-2)*h;row.append((s_,np.interp(z,oz[:,0],oz[:,1]),z))
        pr.append(row)
    def side(rows,f,d=0):return np.array([[(*((onprow(s_,o_+d)+([.4142*(o_+d)*nrm[0]*1.0+0,0] if s_==0 else [0,0]))*[1,f if s_ else 0]),z) for s_,o_,z in r] for r in rows])
    for f in(1,-1):
        a,b=side(pr,f),side(pr,f,-.45)
        M.solid(a if f>0 else a[:,::-1],b if f>0 else b[:,::-1],W)
        for a,b,zz in fl:M.box(np.array([onprow(a,-3.4),onprow(b,-3.4),onprow(b,-.4),onprow(a,-.4)])*[1,f],2.2,zz,"basalto")
    for f in(1,-1):
        for i in range(3):
            for j in range(3):  # 3x3 portholes per side
                z=10.9-i*1.05;s_=3.3+j*1.15+i*.25;off=np.interp(z,[p[0] for p in prof[:5]],[p[1] for p in prof[:5]])+.06;a=np.linspace(0,2*np.pi,20,endpoint=False)
                for rad,m,h in((.42,W,0),(.29,"vidrio",.05)):
                    M.poly([(*(onprow(s_+rad*np.cos(t_),off+h-.35*rad*np.sin(t_))*[1,f]),z+rad*np.sin(t_)) for t_ in a],m)
        dz=np.linspace(3.2,8.4,9);do=np.interp(dz,pz[:5,0],pz[:5,1])
        for g_,m,h in((0,W,.05),(.22,"vidrio",.09)):  # tapering side door with its white frame
            M.grid(np.array([[(*(onprow(18.0+g_+.10*(z-3.2),o_+h)*[1,f]),z-(g_ if k==8 else 0)),(*(onprow(20.7-g_-.22*(z-3.2),o_+h)*[1,f]),z-(g_ if k==8 else 0))] for k,(z,o_) in enumerate(zip(dz,do))]),m,smooth=False)
    for f in(1,-1):M.box(np.array([(87.5,ci(87.5)+.3),(97.5,24.2),(97.5,20),(87.5,17)])*[1,f],2,14.95,"hormigon","basalto")
    # south wing: terrace, dressing-room front, brise-soleil
    M.box([(3,-22),(29,-19.7),(29,19.7),(3,22)],2,15,"hormigon","basalto")
    ar=np.linspace(-1,1,41);fr=lambda a,o_:(4.4-2.6*(1-a*a)-o_,21.5*a)
    M.solid(np.array([[(*fr(a,h),15.0+1.2*h) for h in(0,.9)] for a in ar]),np.array([[(*fr(a,h-.3),14.6+1.2*h) for h in(0,.9)] for a in ar]),W)
    M.grid(np.array([[(*fr(a,-.3),z) for z in(9,14.7)] for a in ar]),"vidrio")
    for a in ar:M.bar((*fr(a,.3),9),(*fr(a,.6),14.8),.35,W)
    for y in np.linspace(-13,13,27):M.bar((16.2,y,15),(15.4,y,22),.3,W)
    M.grid(np.array([[(16.8,y,z) for z in(15,22.2)] for y in(-13.5,13.5)]),"vidrio")
    return M

def world(cx,cy):
    """Fit of the plan outline to the real footprint (IoU 0.88): rotation 158.484 deg, centroid offset (-4.512, 1.783) m, pivot u=60."""
    a=np.radians(158.484);c,s_=np.cos(a),np.sin(a);return a,(cx-4.512-60*c,cy+1.783-60*s_)

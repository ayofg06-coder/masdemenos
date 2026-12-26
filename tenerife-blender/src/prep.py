# Real data -> numpy arrays for Blender. Scene unit = 100 m, origin at the centre of the grid, Z x1.3.
import numpy as np,pyarrow.parquet as pq,shapely,pickle,unicodedata
from shapely.ops import unary_union
from pyproj import Transformer
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from rasterio.features import rasterize
from rasterio.transform import from_origin
from PIL import Image
W,N,X,Y=310000,3164000,82000,68000;CX,CY=W+X/2,N-Y/2;ZX=1.3;U=100.
T=Transformer.from_crs(4326,32628,always_xy=True)
utm=lambda g:shapely.transform(g,lambda c:np.c_[T.transform(c[:,0],c[:,1])])
rd=lambda n,c:pq.read_table(f"data/{n}.parquet",columns=c)
geo=lambda t:utm(shapely.from_wkb(np.array(t["geometry"].to_pylist(),object)))
rng=np.random.default_rng(1)
# municipalities / coastline
t=rd("division_area",["names","subtype","class","geometry"]);g=geo(t)
mun={}
for x,s,c,p in zip(t["names"].to_pylist(),t["subtype"].to_pylist(),t["class"].to_pylist(),g):
    if s=="locality" and c=="land" and "Palm-Mar" not in x["primary"]:mun[x["primary"]]=shapely.make_valid(p)
assert len(mun)==31,len(mun)
names=sorted(mun);polys=[mun[n] for n in names];isl=unary_union(polys)
print("island km2",isl.area/1e6)  # official 2034
pickle.dump((names,polys),open("data/mun.pkl","wb"))
R=20;tr=from_origin(W,N,R,R);sh=(Y//R,X//R)
def ras(gs,r=R,**k):return rasterize(gs,out_shape=(Y//r,X//r),transform=from_origin(W,N,r,r),dtype="uint8",**k)
land=ras([isl]).astype(bool)
sdf=(nd.distance_transform_edt(land)-nd.distance_transform_edt(~land))*R
dem=np.load("data/dem20.npy")
# buildings
b=rd("building",["id","names","height","num_floors","class","subtype","has_parts","is_underground","geometry"]);bg=geo(b)
ids=b["id"].to_pylist();hp=np.array([bool(v) for v in b["has_parts"].to_pylist()])
p=rd("building_part",["building_id","height","num_floors","geometry"]);pg=geo(p)
pid=set(p["building_id"].to_pylist())
f=lambda t,c:np.array([np.nan if v is None else v for v in t[c].to_pylist()],float)
under=np.array([bool(v) for v in b["is_underground"].to_pylist()])
from landmarks import LM
nn=[v and v["primary"] for v in b["names"].to_pylist()];lmk={}
for m_,s_ in LM.items():
    q_=polys[names.index(m_)];c_=[i for i,v in enumerate(nn) if v==s_ and bg[i].intersects(q_)];assert c_,(m_,s_)
    lmk[m_]=max(c_,key=lambda i:bg[i].area)
lid={ids[i] for i in lmk.values()};LG={m_:bg[i] for m_,i in lmk.items()};PB=np.array([v in lid for v in p["building_id"].to_pylist()])
keep=~np.isin(np.arange(len(ids)),list(lmk.values()))&~(np.array([i in pid for i in ids])|under)
cls=np.array([v or "" for v in b["class"].to_pylist()])
G=np.r_[bg[keep],pg[~PB]];H=np.r_[f(b,"height")[keep],f(p,"height")[~PB]];F=np.r_[f(b,"num_floors")[keep],f(p,"num_floors")[~PB]];K=np.r_[cls[keep],np.full((~PB).sum(),"")]
H[H>130]=np.nan  # one OSM typo (289 m)
h=np.where(np.isfinite(H),H,F*3.1+.4)
cen=shapely.centroid(G);xy=np.c_[shapely.get_x(cen),shapely.get_y(cen)];ar=shapely.area(G)
ok=(ar>12)&shapely.dwithin(isl,cen,150)&np.isin(shapely.get_type_id(G),(3,6))
G,h,xy,ar,K=G[ok],h[ok],xy[ok],ar[ok],K[ok]
kn=np.isfinite(h)&(h>0);tree=cKDTree(xy[kn]);d,i=tree.query(xy[~kn],k=7,distance_upper_bound=300,workers=-1)
hk=np.r_[h[kn],np.nan];e=np.nan_to_num(np.nanmedian(hk[i],axis=1),nan=3.5);e[ar[~kn]<40]=3.0;h[~kn]=np.clip(e,3,16)
print("buildings",len(G),"known height %",100*kn.mean(),"max h",h.max())
# DEM is a surface model: flatten building bumps in dense urban cells
bm=ras(list(G),20,all_touched=False);dens=nd.uniform_filter(bm.astype("f4"),9)
low=nd.gaussian_filter(nd.grey_opening(dem,(7,7)),1.5);w=nd.gaussian_filter(np.clip((dens-.12)/.15,0,1),2)
dem=dem*(1-w)+low*w
# the surface model includes the Auditorio itself: bring its plot down to quay level (+3.4 m)
af=ras([LG["Santa Cruz de Tenerife"]],all_touched=True).astype(bool);ad=nd.distance_transform_edt(~af)*R
dem=np.minimum(dem,3.4+np.maximum(ad-45,0)*.12)
z=np.where(sdf>0,np.maximum(dem,np.clip(sdf*.06,0,3)),np.maximum(sdf*.12,-60))
np.save("data/z20.npy",z.astype("f4"))
def samp(x,y):return nd.map_coordinates(z,[(N-y)/R-.5,(x-W)/R-.5],order=1,mode="nearest")
# terrain mesh height at 40 m vertices
m=2;zz=nd.uniform_filter(z,2)[1::m,1::m]
np.save("data/zmesh.npy",zz.astype("f4"));RM=R*m
def zm(x,y):return nd.map_coordinates(zz,[(N-y)/RM-.5,(x-W)/RM-.5],order=1,mode="nearest")
L_={m_:(shapely.get_coordinates(max(shapely.get_parts(g_),key=lambda a:a.area).exterior),float(zm(*np.array(g_.centroid.coords).T)[0])) for m_,g_ in LG.items()}
pickle.dump(L_,open("data/landmarks.pkl","wb"))
# buildings -> polygon soup per municipality
st=shapely.STRtree(polys);qi,qp=st.query(shapely.points(xy),predicate="dwithin",distance=200);mi=np.zeros(len(G),int)-1;mi[qi[::-1]]=qp[::-1]
qi,qp=st.query(shapely.points(xy),predicate="within");mi[qi]=qp
ROOF=np.array([[.80,.33,.18],[.72,.28,.16],[.86,.80,.70],[.74,.72,.69],[.88,.55,.36],[.60,.24,.15]]);PR=[.24,.16,.24,.14,.14,.08]
WALL=np.array([[.95,.93,.88],[.96,.88,.70],[.93,.78,.62],[.90,.68,.55],[.78,.86,.88],[.95,.84,.55]]);PW=[.50,.16,.11,.07,.06,.10]
out=[dict(v=[],l=[],n=[],c=[],o=0) for _ in names]
for k in range(len(G)):
    if mi[k]<0:continue
    o=out[mi[k]];big=ar[k]>3000 or K[k] in("industrial","warehouse","greenhouse","hotel","hospital")
    rc=(ROOF[[2,3][int(rng.random()<.5)]] if big or h[k]>14 else ROOF[rng.choice(6,p=PR)])*rng.uniform(.9,1.06);wc=WALL[rng.choice(6,p=PW)]*rng.uniform(.93,1.03)
    for q in shapely.get_parts(G[k]):
        r=shapely.get_coordinates(shapely.simplify(shapely.orient_polygons(q).exterior if hasattr(shapely,"orient_polygons") else q.normalize().reverse().exterior,.4))[:-1]
        n=len(r)
        if n<3:continue
        if np.sum(r[:,0]*np.roll(r[:,1],-1)-np.roll(r[:,0],-1)*r[:,1])<0:r=r[::-1]
        g0=zm(r[:,0],r[:,1]);lo=g0.min()-1;hi=np.median(g0)+h[k]+rng.random()*.25;hi=max(hi,g0.max()+2)
        s=(r-[CX,CY])/U
        o["v"].append(np.r_[np.c_[s,np.full(n,lo*ZX/U)],np.c_[s,np.full(n,hi*ZX/U)]])
        a=np.arange(n);j=(a+1)%n
        o["l"].append(np.r_[np.c_[a,j,j+n,a+n].ravel(),a+n]+o["o"]);o["n"].append(np.r_[np.full(n,4),n]);o["c"].append(np.r_[np.tile(wc,(n,1)),[rc]]);o["o"]+=2*n
B={}
for n,o in zip(names,out):B[n]=(np.concatenate(o["v"]).astype("f4"),np.concatenate(o["l"]).astype("i4"),np.concatenate(o["n"]).astype("i4"),np.clip(np.concatenate(o["c"]),0,1).astype("f4"))
pickle.dump(B,open("data/bld.pkl","wb"));print({n:int((mi==i).sum()) for i,n in enumerate(names)})
# roads as draped ribbons
WD=dict(motorway=13,trunk=11,primary=9,secondary=8,tertiary=7,residential=6,unclassified=5,living_street=5,pedestrian=5,unknown=4,service=4)
t=rd("segment",["class","subtype","geometry","road_flags"]);s=geo(t);V=[];L=[];C=[];off=0
for c,sb,q,fl in zip(t["class"].to_pylist(),t["subtype"].to_pylist(),s,t["road_flags"].to_pylist()):
    if sb!="road" or c not in WD or not q.intersects(isl):continue
    if any("is_tunnel" in (z["values"] or []) for z in fl or []):continue
    q=shapely.segmentize(shapely.simplify(q,.7),20);r=shapely.get_coordinates(q);n=len(r)
    if n<2 or q.length<4:continue
    d=np.gradient(r,axis=0);d/=np.maximum(np.hypot(*d.T),1e-6)[:,None];nn=np.c_[-d[:,1],d[:,0]]*WD[c]/2
    a,e=r+nn,r-nn;zz_=np.maximum(np.maximum(zm(*a.T),zm(*e.T)),zm(*r.T))+(2.2 if WD[c]>8 else 1.6)
    v=np.empty((2*n,3));v[::2,:2]=(a-[CX,CY])/U;v[1::2,:2]=(e-[CX,CY])/U;v[:,2]=np.repeat(zz_,2)*ZX/U
    i=np.arange(n-1)*2+off;V.append(v);L.append(np.c_[i+1,i+3,i+2,i]);C.append(np.full(n-1,2 if WD[c]>9 else 1 if WD[c]>6 else 0));off+=2*n
np.savez("data/roads.npz",v=np.concatenate(V).astype("f4"),l=np.concatenate(L).astype("i4"),c=np.concatenate(C));print("road quads",sum(map(len,L)))
# ground colour: Sentinel 10 m, graded toward the miniature palette
t=rd("land",["subtype","class","geometry"]);lg=geo(t);lc=np.array(t["class"].to_pylist())
poly=np.isin(shapely.get_type_id(lg),(3,6));wood=ras(list(lg[poly&np.isin(lc,("wood","forest"))])).astype(bool)
beach=ras(list(lg[poly&(lc=="beach")]),10,all_touched=True).astype(bool)
im=np.asarray(Image.open("data/s2.png")).astype("f4")/255;i10=np.asarray(Image.open("data/s2_10.png")).astype("f4")/255
c=np.clip(i10*1.12,0,1)**.92;gray=c.mean(-1,keepdims=True);c=gray+(c-gray)*1.12;c*=np.array([1.0,1.0,.93],"f4")
up=lambda a:np.repeat(np.repeat(a,2,0),2,1)
wo=nd.gaussian_filter(wood.astype("f4"),1.5)
ex=np.clip(nd.gaussian_filter(im[...,1]-im[...,0],1)*9,0,1);ex=np.maximum(ex,wo*np.clip((.42-nd.gaussian_filter(im.mean(-1),1))*6,0,.8))
e2=up(ex)[...,None].astype("f4");c=c*(1-e2*.55)+np.array([.16,.33,.10],"f4")*e2*.55
c[beach]=c[beach]*.35+np.array([.90,.78,.54],"f4")*.65
c[up(sdf)<-10]=[.50,.42,.32]
Image.fromarray((np.clip(c,0,1)*255).astype("uint8")).save("data/ground.png")
dd=np.clip(-sdf,0,6000)[...,None];s1,s2,s3=np.array([.36,.84,.78]),np.array([.05,.62,.68]),np.array([.02,.45,.58])
yy,xx=np.mgrid[:sh[0],:sh[1]];edge=np.clip(np.minimum.reduce([yy,xx,sh[0]-1-yy,sh[1]-1-xx])/150,0,1)[...,None]
a=np.clip(dd/300,0,1);e=1-(1-np.clip((dd-300)/4500,0,1))*edge;Image.fromarray(((s1*(1-a)+s2*a)*(1-e)*255+s3*e*255).astype("uint8")).save("data/sea.png")
# trees: mapped woodland, thinned by satellite greenness
yy,xx=np.nonzero(land&(nd.gaussian_filter(im.mean(-1),1)<.42)&(wood|((im[...,1]-im[...,0])>.035))&(bm==0)&(sdf>60))
pr=np.clip(.10+ex[yy,xx]*.5,0,.6);k=rng.random(len(yy))<pr;yy,xx=yy[k],xx[k]
x=W+(xx+rng.random(len(xx)))*R;y=N-(yy+rng.random(len(yy)))*R;zt=zm(x,y)
np.save("data/trees.npy",np.c_[(x-CX)/U,(y-CY)/U,zt*ZX/U,zt].astype("f4"));print("trees",len(x))

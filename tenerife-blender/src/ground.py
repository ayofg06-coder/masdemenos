# DEM (Copernicus 30 m) + Sentinel-2 cloud-screened median composite, both on one UTM 28N grid.
import requests,re,numpy as np,rasterio,json
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_origin
from concurrent.futures import ThreadPoolExecutor
W,N,X,Y=310000,3164000,82000,68000  # UTM28N, metres
def grid(r): return from_origin(W,N,r,r),(Y//r,X//r)
env=dict(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",AWS_NO_SIGN_REQUEST="YES")
def warp(url,res,rs,dt="float32"):
    t,s=grid(res);o=np.zeros(s,dt)
    with rasterio.Env(**env),rasterio.open(url) as d: reproject(rasterio.band(d,1),o,dst_transform=t,dst_crs="EPSG:32628",resampling=rs)
    return o
C="https://copernicus-dem-30m.s3.amazonaws.com/"
dem=np.zeros(grid(20)[1],"f4")
for la in(27,28):
    for lo in(16,17):
        n=f"Copernicus_DSM_COG_10_N{la}_00_W0{lo}_00_DEM"
        try: dem=np.maximum(dem,warp(f"{C}{n}/{n}.tif",20,Resampling.cubic))
        except Exception as e: print(n,str(e)[:80])
np.save("data/dem20.npy",dem);print("dem",dem.shape,dem.max(),flush=True)
B="https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
sc=[]
for m in(5,6,7,8,9):
    x=requests.get(B,params={"list-type":2,"prefix":f"sentinel-s2-l2a-cogs/28/R/CS/2026/{m}/","delimiter":"/"}).text
    sc+=re.findall(r"<Prefix>(sentinel[^<]*S2[^<]*/)</Prefix>",x)
def cc(p):
    j=requests.get(f"{B}{p}{p.split('/')[-2]}.json").json()["properties"];return j.get("eo:cloud_cover",100),j.get("s2:nodata_pixel_percentage",0),p
with ThreadPoolExecutor(12) as e: q=sorted(e.map(cc,sc))
print(q[:10],flush=True)
q=[p for c,nd,p in q if nd<60][:6]
def scene(p):
    s=warp(B+p+"SCL.tif",20,Resampling.nearest,"uint8")
    v=warp(B+p+"TCI.tif",20,Resampling.nearest,"uint8")
    return np.isin(s,(4,5,6,7,11))
def rgb(p):
    t,s=grid(20);o=np.zeros((3,)+s,"uint8")
    with rasterio.Env(**env),rasterio.open(B+p+"TCI.tif") as d: reproject(rasterio.band(d,[1,2,3]),o,dst_transform=t,dst_crs="EPSG:32628",resampling=Resampling.average)
    return o
with ThreadPoolExecutor(6) as e: ok=list(e.map(scene,q));im=list(e.map(rgb,q))
a=np.ma.masked_array(np.stack(im),np.broadcast_to(~np.stack(ok)[:,None],(len(q),)+im[0].shape))
out=np.ma.median(a,axis=0).filled(0).astype("uint8")
fb=np.min(np.where(np.stack(im)==0,255,np.stack(im)),axis=0)
miss=out.sum(0)==0;out[:,miss]=fb[:,miss]
print("no clear pixel on land %",100*(miss&(dem>1)).sum()/(dem>1).sum())
from PIL import Image
Image.fromarray(out.transpose(1,2,0)).save("data/s2.png")

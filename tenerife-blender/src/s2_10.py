import numpy as np,rasterio
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_origin
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B="https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/28/R/CS/2026/"
def g(p):
    o=np.zeros((3,6800,8200),"uint8")
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR"),rasterio.open(B+p+"/TCI.tif") as d:reproject(rasterio.band(d,[1,2,3]),o,dst_transform=from_origin(310000,3164000,10,10),dst_crs="EPSG:32628",resampling=Resampling.cubic)
    return o
with ThreadPoolExecutor(3) as e:a,b,c=e.map(g,["9/S2A_28RCS_20260903_0_L2A","8/S2A_28RCS_20260804_0_L2A","7/S2A_28RCS_20260715_0_L2A"])
m=np.maximum(np.minimum(a,b),np.minimum(np.maximum(a,b),c)) # median of three, uint8
Image.fromarray(m.transpose(1,2,0)).save("data/s2_10.png")

"""Terrain heights of tenerife.blend as a 40 m grid (z.npy), used by path.py and scene.py."""
import bpy,numpy as np,os
bpy.ops.wm.open_mainfile(filepath=os.environ.get("BLEND","../tenerife.blend"))
m=bpy.data.objects["Relieve"].data;v=np.empty(len(m.vertices)*3,"f4");m.vertices.foreach_get("co",v);v=v.reshape(-1,3)
g=np.full((1700,2050),-.4,"f4");c=np.round((v[:,0]*100+41000)/40-.5).astype(int);r=np.round((34000-v[:,1]*100)/40-.5).astype(int);g[r,c]=v[:,2];np.save("z.npy",g)

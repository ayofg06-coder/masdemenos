# Assembles the island in Blender from data/*, saves tenerife.blend.
import bpy,numpy as np,pickle,sys,math
W,N,X,Y,RM=310000,3164000,82000,68000,40;U=100.;ZX=1.3
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;D=bpy.data
def coll(n,p=None):c=D.collections.new(n);(p or S.collection).children.link(c);return c
def mesh(n,v,l,cnt,c,mats,col=None,mi=None,uv=None,smooth=False):
    m=D.meshes.new(n);m.vertices.add(len(v));m.vertices.foreach_set("co",np.asarray(v,"f4").ravel())
    m.loops.add(len(l));m.loops.foreach_set("vertex_index",np.asarray(l,"i4"))
    m.polygons.add(len(cnt));m.polygons.foreach_set("loop_start",np.r_[0,np.cumsum(cnt)[:-1]].astype("i4"))
    if uv is not None:m.uv_layers.new(name="UV").data.foreach_set("uv",np.asarray(uv,"f4")[l].ravel())
    m.update(calc_edges=True)
    if col is not None:a=m.attributes.new("Col","FLOAT_COLOR","FACE");a.data.foreach_set("color",np.c_[col,np.ones(len(col))].astype("f4").ravel())
    for x in mats:m.materials.append(x)
    if mi is not None:m.polygons.foreach_set("material_index",np.asarray(mi,"i4"))
    m.polygons.foreach_set("use_smooth",np.full(len(cnt),smooth))
    o=D.objects.new(n,m);c.objects.link(o);return o
def mat(n,rough=.8,rgb=None,attr=False,img=None):
    m=D.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes["Principled BSDF"];b.inputs["Roughness"].default_value=rough
    if rgb:b.inputs["Base Color"].default_value=(*rgb,1)
    if attr:a=t.nodes.new("ShaderNodeAttribute");a.attribute_name="Col";t.links.new(a.outputs["Color"],b.inputs["Base Color"])
    if img:i=t.nodes.new("ShaderNodeTexImage");i.image=D.images.load(img);i.interpolation="Cubic";t.links.new(i.outputs["Color"],b.inputs["Base Color"]);i.image.pack()
    return m,b,t
root="data/"
# terrain
z=np.load(root+"zmesh.npy");h,w=z.shape
xx,yy=np.meshgrid((np.arange(w)+.5)*RM-X/2,Y/2-(np.arange(h)+.5)*RM)
v=np.c_[xx.ravel()/U,yy.ravel()/U,z.ravel()*ZX/U]
i=np.arange(h*w).reshape(h,w);q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4)
q=q[z.ravel()[q].max(1)>-25]
u,ix=np.unique(q,return_inverse=True);v=v[u];q=ix.reshape(-1,4)
uv=np.c_[v[:,0]*U/X+.5,v[:,1]*U/Y+.5]
C=coll("Terreno");gm,_,_=mat("Suelo",.95,img=root+"ground.png");mesh("Relieve",v,q.ravel(),np.full(len(q),4),C,[gm],uv=uv,smooth=True)
# sea
sm,b,t=mat("Mar",.12,img=root+"sea.png");b.inputs["IOR"].default_value=1.33
n=t.nodes.new("ShaderNodeTexNoise");n.inputs["Scale"].default_value=900;n.inputs["Detail"].default_value=3
bp=t.nodes.new("ShaderNodeBump");bp.inputs["Strength"].default_value=.12;bp.inputs["Distance"].default_value=.05
tc=t.nodes.new("ShaderNodeTexCoord");t.links.new(tc.outputs["UV"],n.inputs["Vector"]);t.links.new(n.outputs[0],bp.inputs["Height"]);t.links.new(bp.outputs[0],b.inputs["Normal"])
next(x for x in t.nodes if x.type=="TEX_IMAGE").extension="EXTEND"
k=6;sv=np.array([[-X*k,-Y*k,0],[X*k,-Y*k,0],[X*k,Y*k,0],[-X*k,Y*k,0]],float)/2/U
mesh("Mar",sv,[0,1,2,3],[4],C,[sm],uv=np.c_[sv[:,0]*U/X+.5,sv[:,1]*U/Y+.5])
# buildings, one collection per municipality
bm,_,_=mat("Edificios",.75,attr=True);M=coll("Municipios")
for nme,(bv,bl,bn,bc) in pickle.load(open(root+"bld.pkl","rb")).items():mesh(nme+" · edificios",bv,bl,bn,coll(nme,M),[bm],col=bc**2.2)
# emblematic buildings
sys.path.insert(0,"src");import landmarks as lk
PAL=dict(blanco=(.88,.88,.85),piedra=(.33,.30,.27),plaza=(.55,.51,.45),rojo=(.62,.04,.03),vidrio=(.10,.22,.28),basalto=(.17,.13,.10),pendiente=(.85,.82,.74),teja=(.48,.12,.05))
MT={k:mat("Hito "+k,.35 if k=="blanco" else .75,c)[0] for k,c in PAL.items()};POS={}
for m_,(ring,z0) in pickle.load(open(root+"landmarks.pkl","rb")).items():
    if m_=="Santa Cruz de Tenerife":  # detailed model from the drawings
        import shapely,mathutils as mu,auditorio,auditorio_blend as ab;c0=shapely.Polygon(ring).centroid;an,(ox,oy)=auditorio.world(c0.x,c0.y)
        ab.objects(D.collections[m_],mu.Matrix.Translation(((ox-W-X/2)/U,(oy-N+Y/2)/U,0))@mu.Matrix.Rotation(an,4,"Z")@mu.Matrix.Diagonal((1/U,1/U,ZX/U,1)),1/U);POS[m_]=np.array([(c0.x-W-X/2)/U,(c0.y-N+Y/2)/U,.36]);continue
    v,f,ms,done=lk.make(m_,ring,z0);me=D.meshes.new(lk.LM[m_]);me.from_pydata(v.tolist(),[],f);ks=sorted(set(ms))
    for k in ks:me.materials.append(MT[k])
    me.polygons.foreach_set("material_index",[ks.index(k) for k in ms]);me.update()
    o=D.objects.new(f"{lk.LM[m_]} ({m_})"+("" if done else " · volumen"),me);D.collections[m_].objects.link(o);POS[m_]=v.mean(0)
# roads
r=np.load(root+"roads.npz");RC=[mat("Calle",.9,(.42,.40,.37))[0],mat("Carretera",.9,(.23,.23,.24))[0],mat("Autopista",.85,(.12,.13,.15))[0]]
mesh("Carreteras",r["v"],r["l"].ravel(),np.full(len(r["l"]),4),coll("Carreteras"),RC,mi=r["c"])
# trees: vertex instancing of two low-poly crowns
tr=np.load(root+"trees.npy");VC=coll("Vegetación");hi=tr[:,3]>1050;rg=np.random.default_rng(2)
def crown(n,prof,rgb,s=7):
    vs=[];fs=[];a=np.linspace(0,2*np.pi,s,endpoint=False)
    for rad,zz in prof:vs+=[(rad*np.cos(t),rad*np.sin(t),zz) for t in a]
    for j in range(len(prof)-1):fs+=[(j*s+q_,j*s+(q_+1)%s,(j+1)*s+(q_+1)%s,(j+1)*s+q_) for q_ in range(s)]
    m=D.meshes.new(n);m.from_pydata(vs,[],fs);m.materials.append(mat(n,.95,rgb)[0]);return m
P=crown("Pino",[(.01,0),(.075,.02),(.05,.11),(.06,.11),(.004,.25)],(.035,.12,.035));L=crown("Laurisilva",[(.03,0),(.085,.05),(.075,.11),(.004,.15)],(.05,.19,.035))
for nm,me,sel in(("Pinar",P,hi),("Laurisilva y monteverde",L,~hi)):
    g=rg.integers(0,4,sel.sum())
    for s in range(4):
        pv=tr[sel][g==s][:,:3];m=D.meshes.new(f"{nm} {s}");m.vertices.add(len(pv));m.vertices.foreach_set("co",pv.astype("f4").ravel());o=D.objects.new(m.name,m);VC.objects.link(o)
        c=D.objects.new(f"{nm} modelo {s}",me);VC.objects.link(c);c.scale=[.75+.22*s]*3;c.parent=o;o.instance_type="VERTS"
# warm late-morning light
sun=D.objects.new("Sol",D.lights.new("Sol","SUN"));S.collection.objects.link(sun);sun.data.energy=4.2;sun.data.angle=.02;sun.data.color=(1,.93,.82);sun.rotation_euler=(math.radians(48),0,math.radians(-62))
wd=D.worlds.new("Cielo");S.world=wd;wd.use_nodes=True;wd.node_tree.nodes["Background"].inputs[0].default_value=(.62,.80,1,1);wd.node_tree.nodes["Background"].inputs[1].default_value=.75
def cam(n,tgt,dist,az,el,lens):
    c=D.objects.new(n,D.cameras.new(n));S.collection.objects.link(c);c.data.lens=lens;c.data.clip_end=20000;c.data.clip_start=.1
    a,e=math.radians(az),math.radians(el);d=np.array([math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e)])
    c.location=np.array(tgt)+d*dist
    import mathutils;c.rotation_euler=mathutils.Vector(-d).to_track_quat("-Z","Y").to_euler();return c
def ll(lon,lat):
    from pyproj import Transformer;x,y=Transformer.from_crs(4326,32628,always_xy=True).transform(lon,lat);return((x-W-X/2)/U,(y-N+Y/2)/U)
cam("Isla",(5,-10,0),1420,200,46,50)
cam("Santa Cruz",(*ll(-16.2535,28.4640),1),62,140,30,45)
cam("La Laguna",(*ll(-16.3155,28.4880),7),40,165,35,45)
cam("Teide",(*ll(-16.640,28.262),35),260,170,22,45)
cam("Auditorio",tuple(POS["Santa Cruz de Tenerife"]),3.0,12,15,46)
cam("Auditorio y ciudad",tuple(POS["Santa Cruz de Tenerife"]+[-.6,.8,0]),5.2,118,24,38)

cam("Faro de Teno",tuple(POS["Buenavista del Norte"]),1.3,250,14,45)
cam("Garachico",tuple(POS["Garachico"]),1.5,330,28,40)
S.camera=D.objects["Isla"]
S.render.engine="CYCLES";y=S.cycles;y.samples=48;y.use_denoising=True;y.max_bounces=4;S.view_settings.view_transform="Khronos PBR Neutral";S.view_settings.exposure=-.1
bpy.ops.wm.save_as_mainfile(filepath="tenerife.blend",compress=True)

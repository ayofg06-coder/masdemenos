import bpy,numpy as np,os,sys,math,time
from mathutils import Vector,Matrix,Quaternion
sys.path.insert(0,'.');import sky
def build(blur=.5):
    bpy.ops.wm.open_mainfile(filepath=os.environ.get('BLEND','../tenerife.blend'));S=bpy.context.scene;D=bpy.data
    # light
    L=D.objects['Sol'];L.rotation_euler=Vector(-sky.SUN).to_track_quat('-Z','Y').to_euler();L.data.energy=4.3;L.data.color=(1,.70,.42);L.data.angle=.012
    e=sky.equirect();np.save('sky.npy',e);im=D.images.new('CieloAtardecer',sky.W,sky.H,float_buffer=True);im.colorspace_settings.name='Linear Rec.709'
    im.pixels.foreach_set(np.concatenate([e,np.ones_like(e[...,:1])],-1).ravel());im.update();im.pack()
    t=S.world.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputWorld');b=t.nodes.new('ShaderNodeBackground');i=t.nodes.new('ShaderNodeTexEnvironment');i.image=im
    t.links.new(i.outputs[0],b.inputs[0]);t.links.new(b.outputs[0],o.inputs[0]);b.inputs[1].default_value=.85
    # ground: multi-scale detail where the 10 m satellite colour runs out
    t=D.materials['Suelo'].node_tree;N=t.nodes;b=N['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket
    tc=N.new('ShaderNodeTexCoord')
    def noise(s,d,r=.6):
        n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=d;n.inputs['Roughness'].default_value=r;t.links.new(tc.outputs['Object'],n.inputs['Vector']);return n
    n1=noise(7,7,.68);r=N.new('ShaderNodeMapRange');r.inputs[1].default_value=.3;r.inputs[2].default_value=.7;r.inputs[3].default_value=.62;r.inputs[4].default_value=1.32;t.links.new(n1.outputs[0],r.inputs[0])
    m=N.new('ShaderNodeVectorMath');m.operation='SCALE';t.links.new(src,m.inputs[0]);t.links.new(r.outputs[0],m.inputs['Scale']);t.links.new(m.outputs[0],b.inputs['Base Color'])
    bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.035;t.links.new(n1.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal'])
    # sea: swell + chop, reaching the horizon
    o=D.objects['Mar'];me=o.data
    for v in me.vertices:v.co.x*=12;v.co.y*=12
    for l in me.uv_layers[0].data:l.uv=((l.uv[0]-.5)*12+.5,(l.uv[1]-.5)*12+.5)
    t=D.materials['Mar'].node_tree;N=t.nodes;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=.10
    tc=N.new('ShaderNodeTexCoord');last=None
    for s,dist,st in((1.1,.10,.5),(9,.012,.6)):
        n=noise(s,4);bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=st;bp.inputs['Distance'].default_value=dist;t.links.new(n.outputs[0],bp.inputs['Height'])
        if last:t.links.new(last.outputs[0],bp.inputs['Normal'])
        last=bp
    t.links.new(last.outputs[0],b.inputs['Normal'])
    # sailing boats near the route
    z=np.load('path.npz');rg=np.random.default_rng(11);Z=np.load('z.npy')
    wm=D.materials.new('Barco');wm.use_nodes=True;wm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.9,.9,.87,1)
    vs=[(-.5,-.13,.1),(.25,-.13,.1),(.55,0,.13),(.25,.13,.1),(-.5,.13,.1),(-.42,-.07,0),(.35,0,0),(-.42,.07,0),(.08,0,.14),(.08,0,1.25),(-.45,.05,.18),(.5,0,.16),(.1,0,1.1)]
    me=D.meshes.new('Velero');me.from_pydata(vs,[],[(0,1,2,3,4),(0,5,6,1),(1,6,2),(2,6,3),(3,6,7,4),(0,4,7,5),(8,9,10),(8,11,12)]);me.materials.append(wm)
    c=D.collections.new('Veleros');S.collection.children.link(c);k=0
    fr=z['fr'];P=z['pos']
    while k<70:
        i=rg.integers(16,len(fr)-60*8);h=P[i,2];d=min(max(h*4,2.5),40)*rg.uniform(.6,1.6);a=rg.uniform(0,6.28);x,y=P[i,0]+d*np.cos(a),P[i,1]+d*np.sin(a)
        r_,c_=int((34000-y*100)/40),int((x*100+41000)/40)
        inside=2<r_<1698 and 2<c_<2048
        if inside and Z[r_-2:r_+3,c_-2:c_+3].max()>-.3:continue
        if np.linalg.norm(P[:,:2]-[x,y],axis=1).min()<.7:continue
        o=D.objects.new(f'Velero {k}',me);o.location=(x,y,0);o.rotation_euler=(rg.uniform(-.15,.15),0,rg.uniform(0,6.28));o.scale=[rg.uniform(.16,.3)]*3;c.objects.link(o);k+=1
    # drone camera
    cd=D.cameras.new('Dron');cam=D.objects.new('Dron',cd);S.collection.objects.link(cam);S.camera=cam;cd.clip_start=.004;cd.clip_end=60000;cam.rotation_mode='QUATERNION'
    SUB=int(z['SUB']);prev=None
    for f in range(-1,int(fr[-1])):
        i=int(round((f-fr[0])*SUB));l=Vector(z['look'][i]);q=l.to_track_quat('-Z','Y')@Quaternion((0,0,1),float(-z['roll'][i]))
        if prev and prev.dot(q)<0:q.negate()
        prev=q.copy();cam.location=P[i];cam.rotation_quaternion=q;cd.lens=float(z['lens'][i])
        cam.keyframe_insert('location',frame=f+1);cam.keyframe_insert('rotation_quaternion',frame=f+1);cd.keyframe_insert('lens',frame=f+1)
    S.frame_start=1;S.frame_end=int(fr[-1])-2;S.render.fps=30
    y=S.cycles;S.render.use_motion_blur=blur>0;S.render.motion_blur_shutter=blur or .1
    y.max_bounces=3;y.diffuse_bounces=1;y.glossy_bounces=2;y.sample_clamp_indirect=3;y.sample_clamp_direct=3.2;y.caustics_reflective=False;y.caustics_refractive=False
    y.use_denoising=True;y.use_adaptive_sampling=True;y.adaptive_threshold=.03
    S.render.use_persistent_data=True;S.view_layers[0].use_pass_mist=True;S.render.resolution_percentage=100
    for o in D.objects:
        if o.type=='MESH':o.cycles.use_motion_blur=False
    return S,cam
def mistlen(z):return 300+8*z
def go(S,cam,frames,w,h,spp,out):
    os.makedirs(out,exist_ok=True);S.render.resolution_x,S.render.resolution_y,S.cycles.samples=w,h,spp
    I=S.render.image_settings
    if hasattr(I,'media_type'):I.media_type='MULTI_LAYER_IMAGE'
    I.file_format='OPEN_EXR_MULTILAYER';I.color_depth='16';I.exr_codec='ZIP'
    for f in frames:
        fp=f'{out}/{f:04d}.exr'
        try:os.close(os.open(fp,os.O_CREAT|os.O_EXCL))  # claim, so several workers can share one folder
        except FileExistsError:continue
        S.frame_set(f);ms=S.world.mist_settings;ms.start=0;ms.depth=6*mistlen(cam.location.z);ms.falloff='LINEAR'
        t=time.time();S.render.filepath=fp[:-4]+'_.exr';bpy.ops.render.render(write_still=True);os.replace(fp[:-4]+'_.exr',fp);print('F',f,round(time.time()-t,1),flush=True)

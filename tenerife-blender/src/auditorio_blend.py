# Standalone Auditorio in real metres -> auditorio.blend, plus review cameras
import bpy,sys,math,numpy as np,mathutils;sys.path.insert(0,"src");import auditorio as a
D=bpy.data
def objects(coll,matrix=None,scale=1.):
    """One object per material, meshes in metres; matrix places them, scale = scene units per metre (bump depth)."""
    M=a.build();V=np.array(M.v);out=[]
    for k in sorted(set(M.m)):
        ix=[i for i,m in enumerate(M.m) if m==k];u,inv=np.unique(np.concatenate([M.f[i] for i in ix]),return_inverse=True);p=0;F=[]
        for i in ix:n=len(M.f[i]);F.append(inv[p:p+n].tolist());p+=n
        me=D.meshes.new("Auditorio "+k);me.from_pydata(V[u].tolist(),[],F);me.polygons.foreach_set("use_smooth",[M.sm[i] for i in ix]);me.materials.append(material(k,scale));me.update()
        o=D.objects.new("Auditorio · "+k,me);coll.objects.link(o);out.append(o)
        if matrix is not None:o.matrix_world=matrix
    return out
def material(k,scale):
    m=D.materials.new("Auditorio "+k);m.use_nodes=True;t=m.node_tree;b=t.nodes["Principled BSDF"];I=b.inputs;N=t.nodes.new;L=t.links.new
    col,ro=dict(trencadis=((.83,.83,.80),.22),hormigon=((.50,.49,.46),.8),basalto=((.085,.08,.08),.6),vidrio=((.03,.055,.07),.06),junta=((.42,.42,.40),.7),acero=((.5,.5,.5),.3))[k]
    I["Base Color"].default_value=(*col,1);I["Roughness"].default_value=ro
    if k=="acero":I["Metallic"].default_value=1
    if k in("trencadis","basalto"):  # broken white tile / stone paving: cells of 0.22 m and 0.9 m
        c=N("ShaderNodeTexCoord");v=N("ShaderNodeTexVoronoi");v.inputs["Scale"].default_value=(4.5 if k=="trencadis" else 1.1);L(c.outputs["Object"],v.inputs["Vector"])
        h=N("ShaderNodeSeparateColor");L(v.outputs["Color"],h.inputs[0]);r=N("ShaderNodeMapRange");L(h.outputs[0],r.inputs[0]);r.inputs[3].default_value=.86 if k=="trencadis" else .6;r.inputs[4].default_value=1.05 if k=="trencadis" else 1.5
        x=N("ShaderNodeVectorMath");x.operation="SCALE";x.inputs[0].default_value=col;L(r.outputs[0],x.inputs["Scale"]);L(x.outputs[0],I["Base Color"])
        e=N("ShaderNodeTexVoronoi");e.feature="DISTANCE_TO_EDGE";e.inputs["Scale"].default_value=v.inputs["Scale"].default_value;L(c.outputs["Object"],e.inputs["Vector"])
        q=N("ShaderNodeMapRange");q.inputs[2].default_value=.06;L(e.outputs[0],q.inputs[0]);bp=N("ShaderNodeBump");bp.inputs["Strength"].default_value=.25;bp.inputs["Distance"].default_value=.02*scale;L(q.outputs[0],bp.inputs["Height"]);L(bp.outputs[0],I["Normal"])
    return m
if __name__=="__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
    c=D.collections.new("Auditorio de Tenerife");S.collection.children.link(c);objects(c)
    me=D.meshes.new("Suelo");me.from_pydata([(-900,-900,3.2),(900,-900,3.2),(900,900,3.2),(-900,900,3.2)],[],[(0,1,2,3)]);g=D.objects.new("Suelo",me);S.collection.objects.link(g);m=D.materials.new("Suelo");m.use_nodes=True;m.node_tree.nodes["Principled BSDF"].inputs[0].default_value=(.33,.30,.26,1);me.materials.append(m)
    l=D.objects.new("Sol",D.lights.new("Sol","SUN"));l.data.energy=3.1;l.data.angle=.02;l.data.color=(1,.94,.85);l.rotation_euler=(math.radians(50),0,math.radians(65));S.collection.objects.link(l)
    w=D.worlds.new("Cielo");S.world=w;w.use_nodes=True;w.node_tree.nodes["Background"].inputs[0].default_value=(.42,.62,.95,1);w.node_tree.nodes["Background"].inputs[1].default_value=.8
    def cam(n,p,t,lens):
        o=D.objects.new(n,D.cameras.new(n));o.data.lens=lens;o.data.clip_end=5000;o.location=p;o.rotation_euler=(mathutils.Vector(t)-mathutils.Vector(p)).to_track_quat("-Z","Y").to_euler();S.collection.objects.link(o);return o
    S.camera=cam("Lateral",(78,-215,32),(60,0,30),42);cam("Tres cuartos",(205,-120,58),(62,0,27),40);cam("Frente",(255,0,24),(60,0,30),52);cam("Desde el mar",(-95,-125,45),(50,0,26),36);cam("Detalle",(128,-62,20),(76,-6,26),34)
    S.render.engine="CYCLES";S.cycles.samples=64;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.view_settings.view_transform="Khronos PBR Neutral"
    S.unit_settings.system="METRIC";bpy.ops.wm.save_as_mainfile(filepath="auditorio.blend",compress=True)

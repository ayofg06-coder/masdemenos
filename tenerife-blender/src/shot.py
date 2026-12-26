import bpy,sys
bpy.ops.wm.open_mainfile(filepath=__import__("os").environ.get("BLEND","tenerife.blend"));S=bpy.context.scene
w,h,sm=map(int,sys.argv[1:4]);S.render.resolution_x=w;S.render.resolution_y=h;S.cycles.samples=sm;S.render.use_persistent_data=True;S.render.image_settings.file_format="PNG"
for c in sys.argv[4:]:
    S.camera=bpy.data.objects[c];S.render.filepath=f"out/{c}.png";bpy.ops.render.render(write_still=True)

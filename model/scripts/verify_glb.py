# Import a GLB into an empty scene, print parts/tris/attributes/animation, render front views.
#   blender -b --factory-startup --python verify_glb.py -- <glb> <outdir>
import bpy, sys, math
argv = sys.argv[sys.argv.index("--") + 1:]
GLB, OUT = argv[0], argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
sc = bpy.context.scene
dg = bpy.context.evaluated_depsgraph_get()
tot = 0
for o in sorted(sc.objects, key=lambda o: o.name):
    if o.type == 'MESH':
        me = o.data; me.calc_loop_triangles()
        print(f"OBJ {o.name:18s} tris={len(me.loop_triangles):6d} attrs={[a.name for a in me.color_attributes]} mats={[m.name for m in me.materials]} parent={o.parent.name if o.parent else None}")
        if o.name != 'Body_Section': tot += len(me.loop_triangles)
    else:
        print(f"OBJ {o.name:18s} ({o.type}) parent={o.parent.name if o.parent else None}")
print("TRIS total without Body_Section:", tot)
print("ACTIONS:", [(a.name, tuple(a.frame_range)) for a in bpy.data.actions])
fe = int(max(a.frame_range[1] for a in bpy.data.actions))
for fr in (1, 13, 25, 37, fe):
    sc.frame_set(fr)
    print("FRAME", fr, {o.name: (round(o.matrix_world.translation.z * 1000, 2), round(math.degrees(o.matrix_world.to_euler().z), 1))
                        for o in sc.objects if o.name in ('Body', 'Gasket', 'Plug', 'Cap_Shell', 'Carry_Loop_Group', 'Foot_Pad')})
# render check of the section after compression
sc.frame_set(fe)
for o in sc.objects:
    if o.name.startswith('Body') and not o.name.startswith('Body_Section'): o.hide_render = True
w = bpy.data.worlds.new("W"); sc.world = w
cam_d = bpy.data.cameras.new("C"); cam = bpy.data.objects.new("C", cam_d); sc.collection.objects.link(cam); sc.camera = cam
ld = bpy.data.lights.new("K", 'SUN'); ld.energy = 3; L = bpy.data.objects.new("K", ld); sc.collection.objects.link(L)
L.rotation_euler = (math.radians(60), 0, math.radians(-35))
cam_d.type = 'ORTHO'; cam.rotation_euler = (math.radians(90), 0, 0)
sc.render.resolution_x = sc.render.resolution_y = 900
for name, z, s, x in (("glb-exploded", 0.199, 0.45, 0.0), ("glb-neck", 0.21, 0.09, 0.02)):
    cam_d.ortho_scale = s; cam.location = (x, -2, z)
    sc.render.filepath = OUT + "/" + name + ".png"; bpy.ops.render.render(write_still=True)

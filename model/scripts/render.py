# Preview renders for the model checkpoint (EEVEE, paper background). Does not save the .blend.
#   blender -b model/datum-750.blend --python render.py -- [outdir] [only]
import bpy, math, sys, os
import numpy as np
from mathutils import Vector

PROJ = "C:/Users/ASUS/karims-studio/projects/water-bottle"
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else PROJ + "/handoffs/renders"
ONLY = argv[1].split(",") if len(argv) > 1 else None
sc = bpy.context.scene
KEY = float(argv[2]) if len(argv) > 2 else 10.0

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple([x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1.0])

engines = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in engines else engines[0]
try: sc.view_settings.view_transform = 'Standard'
except TypeError as e: print(e)
sc.view_settings.look = 'None'
sc.render.film_transparent = False
try:
    sc.eevee.taa_render_samples = 64
    sc.eevee.use_raytracing = True
except Exception as e: print("eevee", e)

w = sc.world
try: w.use_nodes = True
except Exception: pass
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs[0].default_value = (0.6, 0.6, 0.6, 1); bg.inputs[1].default_value = 0.35   # light seen by the object
nt = w.node_tree
paper = nt.nodes.new('ShaderNodeBackground'); paper.inputs[0].default_value = srgb('#F2EEE4'); paper.inputs[1].default_value = 1.0
lp = nt.nodes.new('ShaderNodeLightPath'); mix = nt.nodes.new('ShaderNodeMixShader')
out = next(n for n in nt.nodes if n.type == 'OUTPUT_WORLD')
nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs[0])
nt.links.new(bg.outputs[0], mix.inputs[1]); nt.links.new(paper.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], out.inputs[0])

def area(name, loc, target, power, size):
    ld = bpy.data.lights.new(name, 'AREA'); ld.energy = power; ld.size = size
    ob = bpy.data.objects.new(name, ld); sc.collection.objects.link(ob); ob.location = loc
    d = Vector(target) - Vector(loc); ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ob
area("Key", (-0.55, -0.75, 0.45), (0, 0, 0.14), KEY, 0.6)
area("Rim", (0.6, 0.35, 0.35), (0, 0, 0.14), KEY*0.6, 0.4)
area("Fill", (0.5, -0.8, 0.1), (0, 0, 0.14), KEY*0.2, 0.8)

cam_d = bpy.data.cameras.new("Cam"); cam = bpy.data.objects.new("Cam", cam_d); sc.collection.objects.link(cam)
sc.camera = cam

def ortho_front(zc, scale, xc=0.0):
    cam_d.type = 'ORTHO'; cam_d.ortho_scale = scale
    cam.location = (xc, -2.0, zc); cam.rotation_euler = (math.radians(90), 0, 0)
    cam_d.clip_end = 10

def persp(az, el, dist, target, lens=70):
    cam_d.type = 'PERSP'; cam_d.lens = lens
    t = Vector(target); a, e = math.radians(az), math.radians(el)
    cam.location = t + dist * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    cam.rotation_euler = (t - cam.location).to_track_quat('-Z', 'Y').to_euler()

def render(name, rx=1200, ry=1200, debug=False):
    if (ONLY and name not in ONLY) or (debug and not ONLY): return
    sc.render.resolution_x = rx; sc.render.resolution_y = ry; sc.render.resolution_percentage = 100
    sc.render.filepath = OUT + "/" + name + ".png"
    bpy.ops.render.render(write_still=True); print("RENDERED", name)

body = bpy.data.objects["Body"]; sec = bpy.data.objects["Body_Section"]
def show_section(on):
    body.hide_render = on; sec.hide_render = not on

def top_z(frame):
    sc.frame_set(frame); dg = bpy.context.evaluated_depsgraph_get()
    return max((o.matrix_world @ v.co).z for o in sc.objects if o.type == 'MESH' and not o.hide_render
               for v in o.evaluated_get(dg).data.vertices)
show_section(False)
H = top_z(1); E = top_z(sc.frame_end)            # framing follows the model (old: H 0.265, E 0.3965)
NECK = max((v.co.z for v in body.data.vertices))  # body neck top, assembled
print(f"FRAMING assembled {H*1000:.1f} mm, exploded {E*1000:.1f} mm, neck top {NECK*1000:.1f} mm")
sc.frame_set(1)
ortho_front(H / 2, H * 1.17); render("01-front-assembled")
persp(-35, 12, 0.62 * H / 0.265, (0, 0, H * 0.49), 70); render("04-three-quarter-assembled")
# engraved mark close-up: front, assembled, 60 x 30 mm
ortho_front(0.01125, 0.06); render("06-mark-detail", 1600, 800)
sc.frame_set(sc.frame_end)
ortho_front(E / 2, E * 1.135); render("02-front-exploded")
show_section(True); render("03-front-section-exploded")
ortho_front(NECK + 0.014 - 0.012, 0.07, 0.02); render("03b-section-detail-shoulder")
# debug close-ups (only when asked by name)
ortho_front(0.03, 0.07, 0.02); render("dbg-section-base", debug=True)
ortho_front(0.01125, 0.06, 0.0); render("dbg-section-mark", 1600, 800, debug=True)
persp(-30, 20, 0.85 * H / 0.265, (0, 0, E / 2), 70); render("dbg-exploded-34", debug=True)
show_section(False)
sc.frame_set(1)

# four finishes side by side
FIN = [("Raw Steel", '#A7AEB4'), ("Graphite", '#2E3338'), ("Frost", '#DCE3E6'), ("Layout Blue", '#1F3F8A')]
if not ONLY or "05-finishes" in ONLY:
    parts = [o for o in bpy.data.objects if o.type == 'MESH' and o.name != 'Body_Section']
    fin = bpy.data.materials["Finish"]
    sp = 0.125
    groups = []
    for i, (nm, hx) in enumerate(FIN):
        m = fin.copy(); m.name = "Finish_" + nm
        b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = srgb(hx)
        groups.append([])
        for o in parts:
            c = o.copy(); groups[-1].append(c); c.data = o.data.copy(); c.animation_data_clear(); c.parent = None
            c.location = ((i - 1.5) * sp, 0, 0); c.rotation_euler = (0, 0, 0)
            sc.collection.objects.link(c)
            for si, slot in enumerate(c.data.materials):
                if slot and slot.name == 'Finish': c.data.materials[si] = m
    for o in parts: o.hide_render = True
    # One render per finish with only that bottle present, composited by column: side by side in one
    # scene, the rim light threw each neighbour's shadow onto the next body (the old speckled patches).
    W, HP, SCL = 1600, 900, 0.58
    ortho_front(H / 2, SCL)
    sc.eevee.taa_render_samples = 128
    sc.render.resolution_x = W; sc.render.resolution_y = HP; sc.render.resolution_percentage = 100
    out = None
    for i, g in enumerate(groups):
        for j, gg in enumerate(groups):
            for c in gg: c.hide_render = (j != i)
        tmp = OUT + f"/_fin{i}.png"; sc.render.filepath = tmp
        bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(tmp); px = np.empty(W * HP * 4, dtype=np.float32); im.pixels.foreach_get(px)
        px = px.reshape(HP, W, 4)
        if out is None: out = px.copy()
        x0 = int(round(((i - 2) * sp + SCL / 2) / SCL * W)); x1 = int(round(((i - 1) * sp + SCL / 2) / SCL * W))
        x0, x1 = max(x0, 0) if i else 0, min(x1, W) if i < 3 else W
        out[:, x0:x1] = px[:, x0:x1]
        bpy.data.images.remove(im); os.remove(tmp)
    res = bpy.data.images.new("fin", W, HP); res.pixels.foreach_set(out.ravel())
    res.filepath_raw = OUT + "/05-finishes.png"; res.file_format = 'PNG'; res.save(); print("RENDERED 05-finishes")

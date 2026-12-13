# 07-section-gap: shoulder close-up of Body_Section, exploded, with the site's styling for the section:
# Cut bright matte #ECE7DD (+0.18 emission), Gap near-black #0A0B0D, on a dark ground. Does not save.
#   blender -b model/datum-750.blend --python render_gap.py
import bpy, sys
PROJ = "C:/Users/ASUS/karims-studio/projects/water-bottle"
sys.argv = [sys.argv[0], "--", PROJ + "/handoffs/renders", "07-section-gap"]
exec(open(PROJ + "/model/scripts/render.py").read())
cut = bpy.data.materials['Cut']; b = next(n for n in cut.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
b.inputs['Base Color'].default_value = srgb('#ECE7DD'); b.inputs['Roughness'].default_value = 0.45; b.inputs['Metallic'].default_value = 0
b.inputs['Emission Color'].default_value = srgb('#ECE7DD'); b.inputs['Emission Strength'].default_value = 0.18
paper.inputs[0].default_value = srgb('#121417')            # dark ground behind the object
show_section(True); sc.frame_set(sc.frame_end)
for o in bpy.data.objects:
    if o.type == 'MESH' and o.name not in ('Body_Section',): o.hide_render = True
ortho_front(NECK + 0.014 - 0.022, 0.09, 0.022)               # shoulder, where the gap closes into the solid neck
render("07-section-gap", 1200, 1200)

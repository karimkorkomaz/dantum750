# Datum 750 model build (Blender 5.3, run headless):
#   blender -b --factory-startup --python build.py
# Builds every part from profiles (mm, Z-up), materials, the engraved mark, the Explode action, bakes AO
# (2048 samples, adaptive off, smoothed), saves model/datum-750.blend and exports model/datum-750.raw.glb.
# Checkpoint-2 revision: body solved for ~750 ml, cap 15% lower and narrower, gasket 3.5 mm, DATUM 750 mark.
import bpy, bmesh, math, os
from mathutils import Vector

PROJ = "C:/Users/ASUS/karims-studio/projects/water-bottle"
MM = 0.001
N = 96
A0 = math.pi / N          # half-segment offset: no vertex lies on the X or Y plane (clean section cut)
G = 14.0                  # exploded gap between parts, mm

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.name = "Explode"
sc.unit_settings.system = 'METRIC'
sc.unit_settings.scale_length = 1.0

# ---------------------------------------------------------------- materials
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple([x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1.0])

def material(name, hexc, metallic, rough):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(hexc)
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Roughness'].default_value = rough
    m.diffuse_color = srgb(hexc)
    m.metallic = metallic; m.roughness = rough
    return m

M = {
    'Finish':    material('Finish',    '#A7AEB4', 0.15, 0.42),   # satin powder coat, tinted by the site
    'Steel_Raw': material('Steel_Raw', '#C4C9CD', 1.00, 0.30),
    'Plug':      material('Plug',      '#3B4148', 0.00, 0.62),
    'Gasket':    material('Gasket',    '#B4281F', 0.00, 0.55),
    'Silicone':  material('Silicone',  '#2E3338', 0.00, 0.72),
    'Cut':       material('Cut',       '#CFC7B6', 0.00, 1.00),
    'Gap':       material('Gap',       '#0A0B0D', 0.00, 1.00),   # vacuum-gap linings in Body_Section only: reads as "nothing"
    'Mark':      material('Mark',      '#7D8288', 0.50, 0.62),   # laser-etched steel, low gloss, mid tone: darker than light coats, lighter than dark ones; never tinted
}

# ---------------------------------------------------------------- helpers
def arc(cx, cz, r, a0, a1, n):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def revolve(bm, prof, mats, closed=False, n=N, sharp=35.0):
    rings = []
    for (r, z) in prof:
        if r < 1e-6:
            v = bm.verts.new((0, 0, z * MM)); rings.append([v] * n)
        else:
            rings.append([bm.verts.new((r * MM * math.cos(A0 + 2 * math.pi * j / n),
                                        r * MM * math.sin(A0 + 2 * math.pi * j / n), z * MM)) for j in range(n)])
    L = len(prof)
    segs = list(range(L - 1)) + ([L - 1] if closed else [])
    faces = []
    for i in segs:
        A = rings[i]; B = rings[(i + 1) % L]
        mi = mats[i] if isinstance(mats, list) else mats
        for j in range(n):
            j2 = (j + 1) % n
            vs = []
            for v in (A[j], A[j2], B[j2], B[j]):
                if v not in vs: vs.append(v)
            if len(vs) >= 3:
                f = bm.faces.new(vs); f.material_index = mi; f.smooth = True; faces.append(f)
    for i in range(L):
        if not closed and (i == 0 or i == L - 1): continue
        p0 = Vector(prof[i - 1]); p1 = Vector(prof[i]); p2 = Vector(prof[(i + 1) % L])
        d1 = p1 - p0; d2 = p2 - p1
        if d1.length < 1e-9 or d2.length < 1e-9 or prof[i][0] < 1e-6: continue
        if math.degrees(d1.angle(d2)) > sharp:
            R = rings[i]
            for j in range(n):
                e = bm.edges.get((R[j], R[(j + 1) % n]))
                if e: e.smooth = False
    return faces

def helix_ridge(bm, r_root, r_crest, z0, turns, pitch, mat, w_root=2.0, w_crest=0.6,
                spt=64, taper_deg=60.0, phase=0.0):
    ns = int(turns * spt); tot = 360.0 * turns
    rings = []
    for s in range(ns + 1):
        f = s / ns; th = phase + 2 * math.pi * turns * f; z = z0 + pitch * turns * f
        deg = tot * f
        k = max(0.06, min(1.0, deg / taper_deg, (tot - deg) / taper_deg))
        rc = r_root + (r_crest - r_root) * k
        sec = [(r_root, z - w_root / 2), (rc, z - w_crest / 2), (rc, z + w_crest / 2), (r_root, z + w_root / 2)]
        rings.append([bm.verts.new((r * MM * math.cos(th), r * MM * math.sin(th), zz * MM)) for r, zz in sec])
    faces = []
    for s in range(ns):
        A = rings[s]; B = rings[s + 1]
        for i in range(4):
            faces.append(bm.faces.new((A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i])))
    faces.append(bm.faces.new(rings[0][::-1])); faces.append(bm.faces.new(rings[-1]))
    for f in faces: f.material_index = mat; f.smooth = True
    for s in range(ns + 1):
        if s < ns:
            for i in range(4):
                e = bm.edges.get((rings[s][i], rings[s + 1][i]))
                if e: e.smooth = False
    for f in faces[-2:]:
        for e in f.edges: e.smooth = False
    return faces

def make_obj(name, bm, mats, parent=None, recalc=True):
    if recalc:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    if parent: ob.parent = parent
    return ob

def empty(name, parent=None):
    e = bpy.data.objects.new(name, None); e.empty_display_type = 'PLAIN_AXES'; e.empty_display_size = 0.03
    sc.collection.objects.link(e)
    if parent: e.parent = parent
    return e

def replace_with_evaluated(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    old = ob.data; ob.modifiers.clear(); ob.data = me
    bpy.data.meshes.remove(old); me.name = ob.name

# ---------------------------------------------------------------- body profiles
# Checkpoint-2 revision: body radius R and straight-wall top HS are parameters; HS is solved below so the
# modelled cavity (exaggerated 1.0 mm walls + 3.0 mm gap) holds ~750 ml. The shoulder keeps the sketch's
# curve, scaled in height with the radius step. Everything above the neck is placed relative to the neck
# top NT through U(z) (the original numbers were drawn for NT = 212).
R = 40.0                                   # outer body radius (was 37.5)
WALL, GAP = 1.0, 3.0
TARGET_ML = 752.0                          # stopper-in capacity (cavity up to the plug's stopper face)
KS = (R - 24.0) / 13.5                     # shoulder height scale vs the sketch (37.5 -> 24 over 28 mm)
HS = 170.0
def setup(hs):
    global HS, B0, B1, B2, B3, SH, NT, DZ
    HS = hs
    B0, B1, B2, B3 = (R, HS), (R, HS + 16 * KS), (26.0, HS + 20 * KS), (24.0, HS + 28 * KS)
    SH = B3[1]; NT = SH + 14.0; DZ = NT - 212.0
def U(z): return z + DZ
setup(HS)
def bz(t):
    u = 1 - t
    return Vector([u**3 * B0[k] + 3 * u * u * t * B1[k] + 3 * u * t * t * B2[k] + t**3 * B3[k] for k in (0, 1)])
def bzd(t):
    u = 1 - t
    return Vector([3 * u * u * (B1[k] - B0[k]) + 6 * u * t * (B2[k] - B1[k]) + 3 * t * t * (B3[k] - B2[k]) for k in (0, 1)])
def shoulder(d, t1=1.0, n=24):
    pts = []
    for i in range(n + 1):
        t = t1 * i / n
        p = bz(t); dv = bzd(t).normalized(); nrm = Vector((dv[1], -dv[0]))
        q = p - d * nrm; pts.append((q[0], q[1]))
    return pts
def layer(d, rc, t1=1.0, n=24):
    zb = 2.5 + d; Rd = R - d
    pts = [(0.0, zb), (Rd - rc, zb)] + arc(Rd - rc, zb + rc, rc, -90, 0, 4)[1:] + [(Rd, HS)]
    return pts + shoulder(d, t1, n)[1:]

def cavity():
    c = layer(2 * WALL + GAP, 3.0, 1.0, 20)
    k = next(i for i in range(2, len(c)) if c[i][0] <= 19.5 and c[i][1] > HS)
    a, b = c[k - 1], c[k]; s = (a[0] - 19.5) / (a[0] - b[0]); zc = a[1] + s * (b[1] - a[1])
    return c[:k] + [(19.5, zc)]

NGON = (N / (2 * math.pi)) * math.sin(2 * math.pi / N)    # area of the 96-gon vs the circle
def volume_ml(ztop):
    """Volume of revolution of the cavity + bore, filled up to ztop, as the 96-segment mesh holds it."""
    pts = cavity() + [(19.5, NT - 0.6), (19.5, NT)]
    v = 0.0
    for (r1, z1), (r2, z2) in zip(pts, pts[1:]):
        if z1 >= ztop: break
        if z2 > ztop:
            r2 = r1 + (r2 - r1) * (ztop - z1) / (z2 - z1); z2 = ztop
        v += (z2 - z1) * (r1 * r1 + r1 * r2 + r2 * r2) / 3.0
    return math.pi * v * NGON / 1000.0
for _ in range(4):                          # volume is linear in HS: Newton converges at once
    v = volume_ml(U(196.0))
    setup(HS + (TARGET_ML - v) / (math.pi * (R - 5.0) ** 2 * NGON / 1000.0))
VOL_PLUG, VOL_BRIM = volume_ml(U(196.0)), volume_ml(NT)
print(f"VOLUME R={R} HS={HS:.2f} SH={SH:.2f} NT={NT:.2f} stopper-in={VOL_PLUG:.1f} ml brim={VOL_BRIM:.1f} ml")

# cross-check on a real mesh: the cavity revolved at N segments, closed at the stopper face and at the brim
for ztop, lab in ((U(196.0), 'stopper-in'), (NT, 'brim')):
    pts = [p_ for p_ in cavity() + [(19.5, NT - 0.6), (19.5, NT)] if p_[1] < ztop] + [(19.5, ztop), (0.0, ztop)]
    bmv = bmesh.new(); revolve(bmv, pts, 0); bmesh.ops.remove_doubles(bmv, verts=bmv.verts[:], dist=1e-7)
    print(f"VOLUME mesh {lab}: {bmv.calc_volume(signed=False) * 1e6:.1f} ml"); bmv.free()
MARK_TEXT, MARK_Z0, MARK_CAP, MARK_DEPTH, MARK_TRACK = "DATUM 750", 9.0, 4.5, 0.3, 1.12
outer = layer(0.0, 1.0)
# extra rings around the mark band: the boolean then only re-cuts short faces there. Without them the wall
# is one 178 mm quad row, the cut makes full-height slivers and the letters' AO streaks up the whole body.
_i = outer.index((R, HS))
outer = outer[:_i] + [(R, z_) for z_ in (MARK_Z0 - 1.5, MARK_Z0 - 0.4, MARK_Z0 + MARK_CAP + 0.4, MARK_Z0 + MARK_CAP + 1.5)] + outer[_i:]
neck = [(22.0, SH), (22.0, NT - 0.6)] + arc(21.4, NT - 0.6, 0.6, 0, 90, 3)[1:] + [(20.1, NT)] + arc(20.1, NT - 0.6, 0.6, 90, 180, 3)[1:]
cav = cavity()
body_prof = outer + neck + cav[::-1]
body_mats = [0] * (len(outer) - 1) + [1] * (len(body_prof) - len(outer))
gap_prof = layer(WALL, 0.5, 0.8, 14) + layer(WALL + GAP, 2.0, 0.8, 14)[::-1]

root = empty("Datum_750")

# Body (one welded part: outer wall, vacuum gap, inner wall, threaded neck)
bm = bmesh.new()
gl = bm.faces.layers.int.new("gap")
revolve(bm, body_prof, body_mats)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
gf = revolve(bm, gap_prof, 1)
bmesh.ops.recalc_face_normals(bm, faces=gf)
bmesh.ops.reverse_faces(bm, faces=gf)          # gap is a void: normals point into it
for f in gf: f[gl] = 1                         # temporary tag, carried through the booleans, removed before export
body = make_obj("Body", bm, [M['Finish'], M['Steel_Raw'], M['Cut']], root, recalc=False)

bm = bmesh.new()
helix_ridge(bm, 21.8, 22.9, U(200.5), 2.25, 3.2, 1)
thread = make_obj("_neck_thread", bm, [M['Finish'], M['Steel_Raw']])
mod = body.modifiers.new("thread", 'BOOLEAN'); mod.operation = 'UNION'; mod.object = thread
mod.solver = 'EXACT'
try: mod.material_mode = 'INDEX'
except Exception: pass
replace_with_evaluated(body)
bpy.data.objects.remove(thread)
for m in [M['Finish'], M['Steel_Raw'], M['Cut']]:
    if m.name not in [x.name for x in body.data.materials if x]: body.data.materials.append(m)

# Engraved mark "DATUM 750": laser-engraved through the coat, 0.3 mm deep, on the front (-Y) near the base.
# DejaVu Sans Mono (Blender's bundled mono, close to Plex Mono in build), cap height 4.5 mm, wrapped onto
# the cylinder so the engraving depth is even. Cut before the section copy, so Body_Section carries it too.
def mark_cutter():
    fp = None
    try:
        import glob
        fd = bpy.utils.system_resource('DATAFILES', path="fonts")
        fp = next(iter(glob.glob(fd + "/DejaVuSansMono*")), None)
    except Exception as e: print("font lookup", e)
    font = bpy.data.fonts.load(fp) if fp else bpy.data.fonts.load('<builtin>')
    print("MARK font:", fp or '<builtin>')
    cu = bpy.data.curves.new("_mark", 'FONT'); cu.body = MARK_TEXT; cu.font = font
    cu.size = 1.0; cu.align_x = 'CENTER'; cu.space_character = MARK_TRACK; cu.resolution_u = 4
    tmp = bpy.data.objects.new("_mark", cu); sc.collection.objects.link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp); bpy.data.curves.remove(cu)
    bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-6)
    ys = [v.co.y for v in bm.verts]; k = MARK_CAP / (max(ys) - min(ys)); y0 = min(ys)   # caps/digits: extent = cap height
    for v in bm.verts: v.co.x *= k; v.co.y = (v.co.y - y0) * k; v.co.z = 0.0
    base = set(bm.verts)
    ex = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:] + bm.edges[:] + bm.verts[:])
    for v in bm.verts:
        r = (R + 1.0) if v not in base else (R - MARK_DEPTH)
        th = -math.pi / 2 + v.co.x / R                       # arc length at R; +x reads left-to-right from the front
        v.co = Vector((r * math.cos(th) * MM, r * math.sin(th) * MM, (MARK_Z0 + v.co.y) * MM))
    for f in bm.faces: f.material_index = 3; f.smooth = False   # engraving: matte etched steel (Mark)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    xs = [v.co.x / MM for v in bm.verts]
    print(f"MARK width {max(xs) - min(xs):.1f} mm, cap {MARK_CAP} mm, baseline z={MARK_Z0} mm, depth {MARK_DEPTH} mm")
    return make_obj("_mark_cutter", bm, [M['Finish'], M['Steel_Raw'], M['Cut'], M['Mark']], recalc=False)

def fix_mark_normals(ob):
    """Sharp edges around the letters, and radial custom normals on the straight cylinder and the engraving
    floor, so the boolean's re-triangulated facets shade exactly like the untouched cylinder."""
    me = ob.data
    bm = bmesh.new(); bm.from_mesh(me)
    for e in bm.edges:
        if len(e.link_faces) != 2: continue
        c = (e.verts[0].co + e.verts[1].co) / 2 / MM
        if c.y < 0 and (MARK_Z0 - 1) < c.z < (MARK_Z0 + MARK_CAP + 1) and math.hypot(c.x, c.y) > R - 0.6:
            if e.calc_face_angle(0.0) > math.radians(30): e.smooth = False
    bm.to_mesh(me); bm.free()
    cn = [Vector(c.vector) for c in me.corner_normals]
    n_set = 0
    for p in me.polygons:
        c = p.center / MM; rr = math.hypot(c.x, c.y)
        if rr < 1e-6: continue
        radial = Vector((c.x / rr, c.y / rr, 0.0))
        if p.normal.dot(radial) > 0.95 and 3.6 < c.z < HS - 0.5 and rr > R - MARK_DEPTH - 0.05:
            for li in p.loop_indices:
                v = me.vertices[me.loops[li].vertex_index].co
                q = Vector((v.x, v.y, 0.0))
                if q.length > 0: cn[li] = q.normalized(); n_set += 1
    me.normals_split_custom_set(cn)
    print(f"NORMALS {ob.name}: radial custom normals on {n_set} corners")

cutter = mark_cutter()
body.data.materials.append(M['Mark'])        # slot 3 on Body, matching the cutter's index for material_mode INDEX
mod = body.modifiers.new("mark", 'BOOLEAN'); mod.operation = 'DIFFERENCE'; mod.object = cutter; mod.solver = 'EXACT'
try: mod.material_mode = 'INDEX'
except Exception: pass
replace_with_evaluated(body)
bpy.data.objects.remove(cutter)
fix_mark_normals(body)

# Body_Section: half-section A-A, front-right quarter removed so the cut faces the front camera (-Y)
sec = body.copy(); sec.data = body.data.copy(); sec.name = "Body_Section"; sec.data.name = "Body_Section"
sc.collection.objects.link(sec); sec.parent = root
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1.0)
for v in bm.verts:
    v.co.x = 0.0 if v.co.x < 0 else 0.2
    v.co.y = -0.2 if v.co.y < 0 else 0.0
    v.co.z = -0.1 if v.co.z < 0 else 0.4
for f in bm.faces: f.material_index = 2
cutter = make_obj("_cutter", bm, [M['Finish'], M['Steel_Raw'], M['Cut']])
mod = sec.modifiers.new("section", 'BOOLEAN'); mod.operation = 'DIFFERENCE'; mod.object = cutter; mod.solver = 'EXACT'
try: mod.material_mode = 'INDEX'
except Exception: pass
replace_with_evaluated(sec)
bpy.data.objects.remove(cutter)
ci = [m.name for m in sec.data.materials].index('Cut')
for p in sec.data.polygons:
    c = p.center
    if (abs(c.y) < 1e-6 and c.x > 0) or (abs(c.x) < 1e-6 and c.y < 0):
        p.material_index = ci; p.use_smooth = False
fix_mark_normals(sec)
# Gap: the faces lining the vacuum void (inner face of the outer wall, outer face of the inner wall, the void's
# closed ends) get their own near-black material in Body_Section only; Body keeps Steel_Raw there.
sec.data.materials.append(M['Gap']); gi = len(sec.data.materials) - 1
ga = sec.data.attributes['gap'].data
ng = 0
for p in sec.data.polygons:
    if ga[p.index].value == 1 and p.material_index != ci: p.material_index = gi; ng += 1
print("GAP faces in Body_Section:", ng, "| tagged in Body:", sum(a.value for a in body.data.attributes['gap'].data))
for ob_ in (body, sec): ob_.data.attributes.remove(ob_.data.attributes['gap'])
# Cut must be only the flat section faces on the two cut planes
bad = [p.index for p in sec.data.polygons if p.material_index == ci and not (
       (abs(p.center.y) < 1e-6 and abs(abs(p.normal.y) - 1) < 1e-4) or (abs(p.center.x) < 1e-6 and abs(abs(p.normal.x) - 1) < 1e-4))]
print("CUT faces:", sum(p.material_index == ci for p in sec.data.polygons), "off-plane:", bad)

# Foot pad
PR = R - 4.5                                # pad inset 4.5 mm from the body edge (33 on the 37.5 body)
pad_prof = [(0, 0), (PR - 0.6, 0)] + arc(PR - 0.6, 0.6, 0.6, -90, 0, 3)[1:] + [(PR, 1.9)] + arc(PR - 0.6, 1.9, 0.6, 0, 90, 3)[1:] + [(0, 2.5)]
bm = bmesh.new(); revolve(bm, pad_prof, 0)
pad = make_obj("Foot_Pad", bm, [M['Silicone']], root)

# Gasket: flat silicone ring seated on the neck lip, 3.5 mm tall (checkpoint 2; was 2.5)
GK_H = 3.5
gk = arc(20.3, U(212.5), 0.5, 180, 270, 2) + arc(22.5, U(212.5), 0.5, 270, 360, 2)[1:] + \
     arc(22.5, U(212.0 + GK_H - 0.5), 0.5, 0, 90, 2)[1:] + arc(20.3, U(212.0 + GK_H - 0.5), 0.5, 90, 180, 2)[1:-1]
bm = bmesh.new(); revolve(bm, gk, 0, closed=True)
gasket = make_obj("Gasket", bm, [M['Gasket']], root)

# Plug: insulated PP plug; stopper into the bore, skirt with an internal thread onto the neck
# Checkpoint 2: cap ~15% lower (46 -> 39 mm) and narrower (54 -> 51.6 mm), so the plug head is shorter
# (to 233) and slimmer (outer r 25.0 -> 24.4, skirt bore 23.5 -> 23.3).
PG = 212.0 + GK_H                           # plug head seats on the gasket
PLUG_TOP, CAP_TOP, BOSS_TOP = 233.0, 235.0, 238.0
plug_prof = [(0, U(196.0)), (18.4, U(196.0)), (19.2, U(196.8)), (19.2, U(PG)), (23.3, U(PG)), (23.3, U(200.5)),
             (23.8, U(200.0)), (24.0, U(200.0)), (24.4, U(200.4)), (24.4, U(PLUG_TOP - 0.4)), (24.0, U(PLUG_TOP)), (0, U(PLUG_TOP))]
bm = bmesh.new(); revolve(bm, plug_prof, 0)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
pt = helix_ridge(bm, 23.5, 22.5, U(202.0), 2.25, 3.2, 0, phase=math.pi)
bmesh.ops.recalc_face_normals(bm, faces=pt)
plug = make_obj("Plug", bm, [M['Plug']], root, recalc=False)

# Cap shell: steel cup, 36-pitch grip ribs with one rib left out at the front as the turn index
CR = 25.8                                   # cap outer radius (was 27.0); ribs stand 0.7 mm proud
cap_prof = [(0, U(PLUG_TOP)), (24.0, U(PLUG_TOP)), (24.5, U(PLUG_TOP - 0.5)), (24.5, U(199.5)), (25.0, U(199.0)), (CR - 0.6, U(199.0)), (CR, U(199.6)),
            (CR, U(CAP_TOP - 0.8))] + arc(CR - 0.8, U(CAP_TOP - 0.8), 0.8, 0, 90, 3)[1:] + [(16.0, U(CAP_TOP)), (16.0, U(BOSS_TOP - 0.6)), (15.4, U(BOSS_TOP)), (0, U(BOSS_TOP))]
bm = bmesh.new(); cf = revolve(bm, cap_prof, 0)
bmesh.ops.recalc_face_normals(bm, faces=cf)
for kk in range(36):
    if kk == 27: continue                       # 270 deg = -Y = facing the front camera
    th = math.radians(kk * 10.0); c, s_ = math.cos(th), math.sin(th)
    def P(u, t, z): return bm.verts.new(((u * c - t * s_) * MM, (u * s_ + t * c) * MM, z * MM))
    o = [P(CR + 0.7, -0.55, U(204.0)), P(CR + 0.7, 0.55, U(204.0)), P(CR + 0.7, 0.55, U(CAP_TOP - 5.0)), P(CR + 0.7, -0.55, U(CAP_TOP - 5.0))]
    i_ = [P(CR - 0.2, -0.95, U(203.1)), P(CR - 0.2, 0.95, U(203.1)), P(CR - 0.2, 0.95, U(CAP_TOP - 4.1)), P(CR - 0.2, -0.95, U(CAP_TOP - 4.1))]
    fs = [bm.faces.new(o), bm.faces.new(i_[::-1])]
    for q in range(4):
        fs.append(bm.faces.new((i_[q], i_[(q + 1) % 4], o[(q + 1) % 4], o[q])))
    for f in fs: f.material_index = 0; f.smooth = False
    bmesh.ops.recalc_face_normals(bm, faces=fs)
cap = make_obj("Cap_Shell", bm, [M['Finish']], root, recalc=False)

# Carry loop: steel wire bail on the cap boss, silicone sleeve over the arch
loop_grp = empty("Carry_Loop_Group", root)
def tube(name, pts2d, radius, mat):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts2d) - 1)
    for p, (x, z) in zip(sp.points, pts2d): p.co = (x * MM, 0.0, z * MM, 1.0)
    cu.bevel_depth = radius * MM; cu.bevel_resolution = 3; cu.use_fill_caps = True
    tmp = bpy.data.objects.new(name + "_tmp", cu); sc.collection.objects.link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg)); me.name = name
    bpy.data.objects.remove(tmp); bpy.data.curves.remove(cu)
    for p in me.polygons: p.use_smooth = len(p.vertices) <= 4
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.parent = loop_grp
    return ob
LOOP_BASE = BOSS_TOP - 2.0                  # wire legs drop 2 mm into the boss
wire_pts = [(-12.5, U(LOOP_BASE))] + arc(0, U(LOOP_BASE + 7.0), 12.5, 180, 0, 32) + [(12.5, U(LOOP_BASE))]
wire = tube("Carry_Loop", wire_pts, 1.5, M['Steel_Raw'])
sleeve = tube("Carry_Loop_Sleeve", arc(0, U(LOOP_BASE + 7.0), 12.5, 152, 28, 24), 2.6, M['Silicone'])

# ---------------------------------------------------------------- explode action
# one step = 8 frames move + 4 frames hold (240 ms + 120 ms at the site's tick); 8 steps, frames 1..97
# each part rises so its bounding box clears the exploded top of the part below by exactly G
STACK = [('Foot_Pad', 0.0, 2.5), ('Body', 2.5, NT), ('Gasket', NT, U(PG)), ('Plug', U(196.0), U(PLUG_TOP)),
         ('Cap_Shell', U(199.0), U(BOSS_TOP)), ('Carry_Loop_Group', U(LOOP_BASE), U(LOOP_BASE + 7.0 + 12.5 + 2.6))]   # sleeve top
OFF = {'Foot_Pad': 0.0}
for (n0, b0, t0), (n1, b1, t1) in zip(STACK, STACK[1:]):
    OFF[n1] = OFF[n0] + (t0 - b1) + G
H_ASM = STACK[-1][2]; H_EXP = H_ASM + OFF['Carry_Loop_Group']
print("STACK mm:", [(n, round(b, 2), round(t, 2), round(OFF[n], 2), round(b + OFF[n], 2), round(t + OFF[n], 2)) for n, b, t in STACK])
print(f"HEIGHT assembled {H_ASM:.2f} mm, exploded {H_EXP:.2f} mm, ratio {H_EXP / H_ASM:.3f}")
OFF['Body_Section'] = OFF['Body']
SEP = ['Carry_Loop_Group', 'Cap_Shell', 'Plug', 'Gasket', 'Body']
def f0(k): return 1 + 12 * k
def f1(k): return 9 + 12 * k
LAST = 97
sc.frame_start = 1; sc.frame_end = LAST; sc.render.fps = 24
try: bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
except Exception: pass

act = bpy.data.actions.new("Explode")
objs = {o.name: o for o in sc.objects}
anim_names = ['Foot_Pad', 'Body', 'Body_Section', 'Gasket', 'Plug', 'Cap_Shell', 'Carry_Loop_Group']
for nm in anim_names:
    ob = objs[nm]; ob.animation_data_create(); ob.animation_data.action = act
def key(ob, frame, z=None, rz=None):
    if z is not None:
        ob.location = (0, 0, z * MM); ob.keyframe_insert('location', frame=frame)
    if rz is not None:
        ob.rotation_euler = (0, 0, math.radians(rz)); ob.keyframe_insert('rotation_euler', frame=frame)
for nm in anim_names:
    ob = objs[nm]; key(ob, 1, z=0.0); key(ob, LAST, z=OFF[nm])
for nm in ['Cap_Shell', 'Plug']:
    ob = objs[nm]
    key(ob, 1, rz=0)
    for kk in range(3):
        key(ob, f0(kk), rz=90 * kk); key(ob, f1(kk), rz=90 * (kk + 1))
    key(ob, LAST, rz=270)
for kk, nm in enumerate(SEP, start=3):
    names = [nm] + (['Body_Section'] if nm == 'Body' else [])
    for n2 in names:
        ob = objs[n2]; key(ob, f0(kk), z=0.0); key(ob, f1(kk), z=OFF[nm])
nk = 0
for layer_ in act.layers:
    for strip in layer_.strips:
        for cb in strip.channelbags:
            for fc in cb.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = 'LINEAR'; nk += 1
print("LINEAR keys:", nk)
print("ACTION slots:", [s.name_display for s in act.slots] if hasattr(act, 'slots') else 'n/a')
sc.frame_set(1)

# ---------------------------------------------------------------- AO bake (each part alone: self-occlusion only)
sc.render.engine = 'CYCLES'
sc.cycles.samples = 2048          # was 256: per-corner AO grain (see 06 handoff)
sc.cycles.use_adaptive_sampling = False   # adaptive sampling stopped the AO bake early: the real cause of the grain
sc.cycles.use_denoising = False
world = bpy.data.worlds.new("World"); sc.world = world
world.light_settings.distance = 0.03
sc.render.bake.target = 'VERTEX_COLORS'
meshes = [o for o in sc.objects if o.type == 'MESH']
for o in meshes:
    ca = o.data.color_attributes.new('AO', 'BYTE_COLOR', 'CORNER')
    o.data.color_attributes.active_color = ca
    o.data.color_attributes.render_color_index = o.data.color_attributes.active_color_index
for o in meshes:
    for p in meshes: p.hide_render = (p is not o)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
for p in meshes: p.hide_render = False

def smooth_ao(o, iters=4, lam=0.6):
    """Denoise the baked corner AO: average the corners that share a vertex on one smooth surface
    (face normals within ~45 deg), then a few distance-weighted passes along each face's edges.
    Sharp creases (rib sides, lips, letter walls) keep their own values."""
    me = o.data; ca = me.color_attributes['AO']; nl = len(me.loops)
    vals = [ca.data[i].color[0] for i in range(nl)]
    lv = [l.vertex_index for l in me.loops]; co = [v.co.copy() for v in me.vertices]
    lp = [0] * nl; pn = [p.normal.copy() for p in me.polygons]
    for p in me.polygons:
        for li in p.loop_indices: lp[li] = p.index
    nb = [[] for _ in range(nl)]
    for p in me.polygons:
        L = list(p.loop_indices); n = len(L)
        for k_, li in enumerate(L):
            for lj in (L[k_ - 1], L[(k_ + 1) % n]):
                nb[li].append((lj, 1.0 / max((co[lv[li]] - co[lv[lj]]).length, 0.0005)))
    byv = {}
    for li, v in enumerate(lv): byv.setdefault(v, []).append(li)
    for ls in byv.values():
        if len(ls) > 64: continue                 # axis poles: corners already sample the same point
        for li in ls:
            for lj in ls:
                if lj != li and pn[lp[li]].dot(pn[lp[lj]]) > 0.7: nb[li].append((lj, 1000.0))
    for _ in range(iters):
        new = vals[:]
        for i in range(nl):
            if nb[i]:
                sw = sum(w for _, w in nb[i]); m_ = sum(vals[j] * w for j, w in nb[i]) / sw
                new[i] = (1 - lam) * vals[i] + lam * m_
        vals = new
    ca.data.foreach_set('color', [c for v in vals for c in (v, v, v, 1.0)])
for o in meshes: smooth_ao(o)
sec.hide_render = True; sec.hide_set(True)
sec["hidden_by_default"] = True

# ---------------------------------------------------------------- report + save + export
dg = bpy.context.evaluated_depsgraph_get()
total = 0
for o in sorted(meshes, key=lambda o: o.name):
    me = o.evaluated_get(dg).data
    me.calc_loop_triangles(); t = len(me.loop_triangles); total += t if o.name != 'Body_Section' else 0
    zs = [ (o.matrix_world @ v.co).z for v in me.vertices]
    print(f"PART {o.name:18s} tris={t:6d} z=[{min(zs)*1000:.2f},{max(zs)*1000:.2f}] mats={[m.name for m in o.data.materials]}")
print("TRIS assembled (without Body_Section):", total)
print("OFFSETS mm:", OFF)

sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else sc.render.engine
bpy.ops.wm.save_as_mainfile(filepath=PROJ + "/model/datum-750.blend")

props = bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
kw = dict(filepath=PROJ + "/model/datum-750.raw.glb", export_format='GLB', use_selection=False,
          export_apply=True, export_animations=True, export_animation_mode='ACTIONS', export_merge_animation='ACTION', export_anim_slide_to_zero=True,
          export_optimize_animation_keep_anim_object=True, export_force_sampling=True,
          export_cameras=False, export_lights=False, export_yup=True, export_image_format='WEBP',
          export_vertex_color='NAME', export_vertex_color_name='AO', export_extras=True)
kw = {k_: v for k_, v in kw.items() if k_ in props or k_ == 'filepath'}
missing = [k_ for k_ in ['export_vertex_color', 'export_vertex_color_name', 'export_animation_mode'] if k_ not in props]
print("EXPORT missing props:", missing)
bpy.ops.export_scene.gltf(**kw)
print("DONE")

# Renders the 12 Staunton pieces as transparent WebP sprites and writes them into src/sprites.js.
# Run from the repo root: blender -b -P scripts/render-pieces.py -- src/sprites.js
# Turned pieces are original lathe profiles at FIDE sizes; the knight is the Cburnett outline
# (Colin M.L. Burnett, Wikimedia Commons, used under BSD: https://opensource.org/license/bsd-3-clause) extruded and bevelled. Blender is only needed to re-render.
import base64, bpy, bmesh, json, math, os, sys, tempfile
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

TARGET = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "src/sprites.js"
OUT = tempfile.mkdtemp(prefix="pieces-")
ELEV, TARGET_Z, ORTHO, RES = 28, 4.7, 11.2, (160, 240)

def arc(cx, cz, r, a0, a1, n=18):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def bez(p0, p1, p2, p3, n=22):
    out = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        out.append(tuple(u**3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t**3 * d for a, b, c, d in zip(p0, p1, p2, p3)))
    return out

# Real Staunton sizes in cm (FIDE handbook): heights K 9.5, Q 8.5, B 7.0, N 6.0, P 5.0; base diameters
# 3.9 / 3.6 / 3.2 / 3.2 / 2.9. The rook is drawn a little larger than FIDE's 5.5 x 3.2 (5.9 x 3.5, still
# under the knight) at the owner's request, so its turret reads in the small card sizes. A 5.2 cm square puts the king's base at 75% of it.
def base(R):
    return [(0, 0), (R, 0), (R, .07 * R)] + arc(.96 * R, .16 * R, .095 * R, -70, 95) + [(.84 * R, .28 * R)] + arc(.80 * R, .335 * R, .055 * R, -80, 90, 12) + [(.72 * R, .40 * R), (.70 * R, .42 * R)]

def collar(z, r_in, r_out, h):
    return [(r_in, z), (r_out, z + .03)] + arc(r_out, z + h / 2 + .03, h / 2, -90, 90, 10) + [(r_in, z + h + .06)]

PROFILES = {
    "P": base(1.45) + bez((1.015, .609), (0.78, 0.95), (0.50, 1.75), (0.43, 2.45)) + collar(2.45, 0.43, 0.82, 0.2) + arc(0, 4.07, 0.93, -64.6, 90, 30),
    "R": base(1.75) + bez((1.225, .735), (1.12, 1.2), (1.06, 1.7), (1.05, 2.1)) + arc(1.05, 2.18, .08, -90, 90, 8) + bez((1.05, 2.26), (1.03, 2.8), (1.0, 3.4), (1.02, 3.95))
         + [(1.2, 4.02), (1.25, 4.15)] + bez((1.25, 4.15), (1.18, 4.36), (1.3, 4.52), (1.4, 4.68))
         + [(1.41, 4.86), (1.35, 4.88), (1.35, 4.94), (1.41, 4.96), (1.41, 5.18), (1.35, 5.2), (1.35, 5.26), (1.41, 5.28), (1.41, 5.9), (1.1, 5.9), (1.1, 5.5), (0, 5.5)],
    "B": base(1.6) + bez((1.12, .672), (0.85, 1.2), (0.52, 3.3), (0.46, 4.25)) + collar(4.25, 0.46, 0.92, 0.2) + bez((0.46, 4.51), (1.02, 4.9), (0.98, 5.95), (0.14, 6.5)) + arc(0, 6.76, 0.24, -55, 90, 14),
    "Q": base(1.8) + bez((1.26, .756), (0.95, 1.4), (0.60, 3.9), (0.54, 5.35)) + collar(5.35, 0.54, 1.02, 0.22) + collar(5.63, 0.50, 0.86, 0.14) + bez((0.50, 5.83), (0.62, 6.3), (0.95, 6.85), (1.05, 7.2)) + [(1.08, 7.62), (0.88, 7.62), (0.86, 7.3)]
         + bez((0.86, 7.3), (0.8, 7.7), (0.5, 7.88), (0.2, 7.92)) + [(0.26, 7.97), (0.26, 8.03), (0.16, 8.06)] + arc(0, 8.27, 0.23, -45, 90, 14),
    "K": base(1.95) + bez((1.365, .819), (1.0, 1.5), (0.64, 4.4), (0.58, 6.0)) + collar(6.0, 0.58, 1.10, 0.24) + collar(6.33, 0.54, 0.92, 0.14) + bez((0.54, 6.53), (0.66, 6.95), (1.0, 7.5), (1.1, 7.85)) + [(1.1, 7.97), (0.9, 7.97)] + bez((0.9, 7.97), (0.86, 8.22), (0.55, 8.36), (0.3, 8.4))
         + [(0.36, 8.43), (0.36, 8.49), (0.2, 8.52)] + arc(0, 8.66, 0.17, -60, 90, 12),
    "N": base(1.6) + [(1.12, 0.8), (0, 0.8)],
}

def lathe(name, prof, seg=128):
    bm = bmesh.new()
    rings = []
    for r, z in prof:
        if r < 1e-4:
            rings.append([bm.verts.new((0, 0, z))])
        else:
            rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        if len(a) == 1 and len(b) == 1: continue
        for i in range(seg):
            if len(a) == 1: bm.faces.new((a[0], b[i], b[(i + 1) % seg]))
            elif len(b) == 1: bm.faces.new((a[i], a[(i + 1) % seg], b[0]))
            else: bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    return ob

def cut(ob, cutter):
    m = ob.modifiers.new("cut", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = cutter; m.solver = "EXACT"
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.data.objects.remove(cutter)

def cube(size, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); c = bpy.context.object; c.scale = size; return c

def smooth(ob, angle=38):
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle)); ob.select_set(False)

# Cburnett knight outline (45x45 drawing, y down): body and head as cubic segments.
BODY = [(22, 10), ("C", (32.5, 11), (38.5, 18), (38, 39)), ("L", (15, 39)), ("C", (15, 30), (25, 32.5), (23, 18)), ("L", (22, 10))]
HEAD = [(24, 18), ("C", (24.38, 20.91), (18.45, 25.37), (16, 27)), ("C", (13, 29), (13.18, 31.34), (11, 31)), ("C", (9.958, 30.06), (12.41, 27.96), (11, 28)),
        ("C", (10, 28), (11.19, 29.23), (10, 30)), ("C", (9, 30), (5.997, 31), (6, 26)), ("C", (6, 24), (12, 14), (12, 14)), ("C", (12, 14), (13.89, 12.1), (14, 10.5)),
        ("C", (13.27, 9.506), (13.5, 8.5), (13.5, 7.5)), ("C", (14.5, 6.5), (16.5, 10), (16.5, 10)), ("L", (18.5, 10)), ("C", (18.5, 10), (19.28, 8.008), (21, 7)),
        ("C", (22, 7), (22, 10), (22, 10)), ("L", (24, 18))]

def knight_part(name, path, depth, s=0.161):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    cu.extrude = depth; cu.bevel_depth = 0.9; cu.bevel_resolution = 4; cu.resolution_u = 24
    pts = [path[0]]; hands = []  # (left, right) handles per point
    segs = path[1:]
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(segs) - 1); sp.use_cyclic_u = True
    P = lambda p: Vector((p[0], -p[1], 0))
    prev = path[0]
    for i, seg in enumerate(segs):
        end = seg[-1]
        if seg[0] == "C": c1, c2 = seg[1], seg[2]
        else: c1 = tuple(a + (b - a) / 3 for a, b in zip(prev, end)); c2 = tuple(a + 2 * (b - a) / 3 for a, b in zip(prev, end))
        bp_prev = sp.bezier_points[i - 1] if i else sp.bezier_points[-1]
        bp = sp.bezier_points[i]
        bp_prev.handle_right_type = "FREE"; bp.handle_left_type = "FREE"
        bp_prev.handle_right = P(c1); bp.co = P(end); bp.handle_left = P(c2)
        prev = end
    ob = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(ob)
    ob.scale = (s * 0.8, s, s); ob.rotation_euler = (math.radians(90), 0, 0); ob.location = (-25 * s * 0.8, 0, 0.8 + 39.3 * s)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.convert(target="MESH"); ob.select_set(False)
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-3); bm.to_mesh(ob.data); bm.free()
    return ob

KS = 0.161
def kn(X, Y, zext=0.0):  # a point of the 45-unit knight drawing (y down) in world cm, as knight_part places it
    return Vector((KS * 0.8 * (X - 25), -KS * zext, 0.8 + KS * (39.3 - Y)))

def cubic(p, t):
    u = 1 - t
    return tuple(u**3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t**3 * d for a, b, c, d in zip(*p))

def mane(parts):
    # Carved locks along the back of the neck (the body's back curve), proud of the silhouette.
    p = ((22, 10), (32.5, 11), (38.5, 18), (38, 39)); ts = [0.04 + 0.064 * i for i in range(8)]
    for i, t in enumerate(ts):
        (x, y), (x2, y2) = cubic(p, t), cubic(p, t + .01)
        tx, ty = x2 - x, y2 - y; L = math.hypot(tx, ty); nx, ny = ty / L, -tx / L
        w = kn(x + 1.3 * nx, y + 1.3 * ny); d = kn(x2, y2) - kn(x, y)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=w, segments=20, ring_count=10)
        lock = bpy.context.object; lock.scale = (0.32, 0.34 - 0.014 * i, 0.24); lock.rotation_euler = (0, math.atan2(-d.z, d.x), 0)
        parts.append(lock)

def ball(r, loc, seg=20):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2); return bpy.context.object

def build(kind):
    ob = lathe(kind, PROFILES[kind])
    if kind == "R":
        for a in (0, 60, 120): cut(ob, cube((4, 0.46, 1.0), (0, 0, 5.95), (0, 0, math.radians(a))))
    if kind == "B":
        cut(ob, cube((0.14, 3, 1.2), (0.36, 0, 5.6), (0, math.radians(-38), 0)))
    parts = [ob]
    if kind == "Q":  # coronet: eight V-notches leave eight points, each tipped with a ball
        for i in range(8):
            a = 2 * math.pi * i / 8
            cut(ob, cube((0.9, 0.36, 0.36), (1.0 * math.cos(a), 1.0 * math.sin(a), 7.62), (math.radians(45), 0, a)))
            b = a + math.pi / 8; parts.append(ball(0.12, (1.0 * math.cos(b), 1.0 * math.sin(b), 7.64)))
    if kind == "K":  # beaded crown rim, then a collar, an orb and a plain bevelled cross
        for i in range(22):
            a = 2 * math.pi * i / 22; parts.append(ball(0.075, (1.1 * math.cos(a), 1.1 * math.sin(a), 7.9), 12))
        for size, loc in (((0.32, 0.32, 0.74), (0, 0, 9.13)), ((0.9, 0.28, 0.28), (0, 0, 9.2))):
            c = cube(size, loc); bv = c.modifiers.new("bv", "BEVEL"); bv.width = 0.05; bv.segments = 3; parts.append(c)
    if kind == "N":
        head = knight_part("Nh", HEAD, 4.0); n0 = len(head.data.vertices)
        for side in (1, -1):  # eye and nostril, bolder than life so they survive at card size
            cut(head, ball(0.24, kn(14.5, 15.8, 4.9 * side) + Vector((0, -0.07 * side, 0))))
            cut(head, ball(0.17, kn(8.6, 26.2, 4.9 * side) + Vector((0, -0.05 * side, 0))))
        assert len(head.data.vertices) != n0, "knight eye/nostril booleans did not cut"
        parts += [knight_part("Nb", BODY, 4.2), head]; mane(parts)
    for p in parts: smooth(p)
    return parts

def material(name, rgb, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = 0.0; b.inputs["Specular IOR Level"].default_value = 0.22
    return m

def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = "CYCLES"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences; prefs.compute_device_type = "METAL"; prefs.get_devices()
        for d in prefs.devices: d.use = True
        sc.cycles.device = "GPU"
    except Exception as e: print("GPU unavailable, CPU render:", e)
    sc.cycles.samples = 160; sc.cycles.use_denoising = True
    sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = RES; sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "WEBP"; sc.render.image_settings.color_mode = "RGBA"; sc.render.image_settings.quality = 90
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.62, 0.62, 0.64, 1); bg.inputs[1].default_value = 0.42
    e = math.radians(ELEV)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = "ORTHO"; cam.data.ortho_scale = ORTHO
    cam.location = (0, -20 * math.cos(e), TARGET_Z + 20 * math.sin(e)); cam.rotation_euler = (math.radians(90 - ELEV), 0, 0)
    for name, loc, size, energy in (("key", (-9, -11, 16), 13, 5200), ("fill", (11, -8, 6), 10, 1500), ("rim", (4, 12, 14), 8, 2600)):
        L = bpy.data.objects.new(name, bpy.data.lights.new(name, "AREA")); L.data.size = size; L.data.energy = energy; sc.collection.objects.link(L)
        L.location = loc; L.rotation_euler = (Vector((0, 0, 4.0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return sc, cam

sc, cam = setup()
mats = {"w": material("ivory", (0.76, 0.64, 0.45), 0.62), "b": material("charcoal", (0.034, 0.033, 0.036), 0.6)}
meta = {}
for kind in "PRBQKN":
    parts = build(kind)
    pivot = bpy.data.objects.new("pivot", None); sc.collection.objects.link(pivot)
    for p in parts: p.parent = pivot
    pivot.rotation_euler.z = math.radians({"N": -28, "B": -20, "R": 22}.get(kind, 0))
    for col in "wb":
        for p in parts: p.data.materials.clear(); p.data.materials.append(mats[col])
        sc.render.filepath = os.path.join(OUT, f"{col}{kind}.webp")
        bpy.ops.render.render(write_still=True)
    for p in parts: bpy.data.objects.remove(p)
    bpy.data.objects.remove(pivot)
    a = world_to_camera_view(sc, cam, Vector((0, 0, 0)))
    meta[kind] = {"ax": round(a.x, 4), "ay": round(1 - a.y, 4)}
anchor = meta["P"]  # every piece stands on the world origin, so all anchors match
sprites = {f"{c}{k}": "data:image/webp;base64," + base64.b64encode(open(os.path.join(OUT, f"{c}{k}.webp"), "rb").read()).decode() for k in "PRBQKN" for c in "wb"}
info = {"w": RES[0], "h": RES[1], "ax": anchor["ax"], "ay": anchor["ay"], "cmWide": round(ORTHO * RES[0] / RES[1], 4), "squareCm": 5.2}
with open(TARGET, "w") as f:
    f.write("// Generated by scripts/render-pieces.py (Blender). Do not edit by hand.\n")
    f.write("// 3D Staunton sprites: turned pieces are original; the knight is the Cburnett outline (BSD).\n")
    f.write(f"export const SPRITE_META = {json.dumps(info)};\n")
    f.write("export const SPRITES = {\n" + ",\n".join(f'  {k}: "{v}"' for k, v in sprites.items()) + "\n};\n")
print("wrote", TARGET, info)

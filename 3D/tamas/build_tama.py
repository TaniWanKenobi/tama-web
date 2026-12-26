"""
Build a web model (static/tamas/<id>.glb) for an extra tamagotchi from its
STEP assembly, driven by one JSON config per tamagotchi (3D/tamas/<id>.json).

No Blender needed: STEP part colours become the materials, then the config
  - drops parts hidden inside the case (`drop`, regexes on the part path),
  - adds the board art from the creator's KiCad file (`silkscreen`, optional)
  - restyles parts (`styles`: regex -> colour / metalness / roughness /
    alpha, where alpha < 1 means clear, tinted plastic),
  - names the buttons (`buttons`: one regex per button, in SW1..SWn order).
    Match only what a finger moves (a cap or plunger), never the whole switch;
    `plungers` cuts a plunger out of a switch modelled in one piece.
  - gives each part a role (`roles`: [regex, role] pairs, first match wins,
    else `default_role`), which the site uses to tie the part to the matching
    part of the tutorial model so it follows the intro animation (case lid,
    bottom, PCB, screws...). Roles in `each_roles` (screws) keep one node per
    part, so each can follow its own tutorial screw.
  - merges more STEPs into the main one (`extra_steps`, optional), when the
    case and the PCB are separate files.
Within a role, parts are merged by material, so the browser draws a handful
of meshes instead of hundreds. Then it's Draco-compressed with
gltf-transform (npx), which the site already decodes (useDraco).

Run:  python 3D/tamas/build_tama.py 3D/tamas/leebyte.json
      (pip install cascadio trimesh numpy; Node for npx)
Prints a parts list (parts.txt beside the config) to write `drop` from.
"""
import json, os, re, subprocess, sys, tempfile
import numpy as np
import cascadio, trimesh
from trimesh.visual.material import PBRMaterial

cfg_path = sys.argv[1]
cfg = json.load(open(cfg_path, encoding="utf-8"))
here = os.path.dirname(os.path.abspath(cfg_path))
repo = os.path.abspath(os.path.join(here, "..", ".."))
# The STEP comes from the creator's repo (`step_url`), cached in .cache/.
src = os.path.join(here, ".cache", cfg["id"] + ".step")
if not os.path.exists(src):
    import urllib.request
    os.makedirs(os.path.dirname(src), exist_ok=True)
    print("downloading", cfg["step_url"])
    urllib.request.urlretrieve(cfg["step_url"], src)
out = os.path.join(repo, "static", "tamas", cfg["id"] + ".glb")
os.makedirs(os.path.dirname(out), exist_ok=True)
tmp = tempfile.mkdtemp()

# 1. STEP -> glTF with the STEP's colours (OpenCASCADE via cascadio).
def load_step(path):
    raw = os.path.join(tempfile.mkdtemp(dir=tmp), "raw.glb")
    cascadio.step_to_glb(path, raw, tol_linear=cfg.get("tol_linear", 0.1),
                         tol_angular=cfg.get("tol_angular", 0.5))
    scene = trimesh.load(raw)
    G = scene.graph

    def path_of(node):
        parts = []
        while node is not None and node != G.base_frame:
            parts.append(node)
            node = G.transforms.parents.get(node)
        return "/".join(reversed(parts))

    # Every part as (path, mesh in the STEP's coordinates, metres).
    return [(path_of(n), scene.geometry[G[n][1]].copy().apply_transform(G[n][0]))
            for n in G.nodes_geometry]

def extra_transform(t):
    """`transform` of an extra STEP: a 4x4 matrix (rows, translation in mm),
    or {"rotate": [x, y, z] degrees (applied in that order), "translate":
    [x, y, z] mm}. Either is in the main STEP's (Z-up) coordinates."""
    if t is None:
        return np.eye(4)
    if isinstance(t, list):
        M = np.array(t, float).reshape(4, 4)
        M[:3, 3] /= 1000
        return M
    M = np.eye(4)
    for axis, deg in zip("xyz", t.get("rotate", [0, 0, 0])):
        R = trimesh.transformations.rotation_matrix(np.radians(deg), {"x": [1, 0, 0], "y": [0, 1, 0], "z": [0, 0, 1]}[axis])
        M = R @ M
    M[:3, 3] += np.array(t.get("translate", [0, 0, 0]), float) / 1000
    return M

parts = load_step(src)
# Extra STEPs (`extra_steps`: [{url, name?, transform?}]) merged into the
# main one, for designs whose case and PCB are separate files. Their part
# paths start with `<name>/` (default `extra<n>`), so regexes can tell them
# apart. Cached in .cache/<id>-<name>.step.
for n, ex in enumerate(cfg.get("extra_steps", [])):
    name = ex.get("name", f"extra{n + 1}")
    ex_src = os.path.join(here, ".cache", f"{cfg['id']}-{name}.step")
    if not os.path.exists(ex_src):
        import urllib.request
        print("downloading", ex["url"])
        urllib.request.urlretrieve(ex["url"], ex_src)
    M = extra_transform(ex.get("transform"))
    parts += [(f"{name}/{p}", g.apply_transform(M)) for p, g in load_step(ex_src)]

# Optional `silkscreen`: {"kicad_pcb": url, "transform"?}. The board art
# (silkscreen) from the creator's KiCad file, exported by kicad-cli as flat
# faces (STEP files from KiCad usually leave it out). KiCad's STEP export
# uses the same origin, so it lines up with a STEP exported from that board
# (else give `transform`, as for extra_steps). Parts are "silk/...". Needs
# KiCad: set KICAD_CLI to kicad-cli(.exe) or put it on PATH; skipped without.
if "silkscreen" in cfg:
    import shutil
    kicad = os.environ.get("KICAD_CLI") or shutil.which("kicad-cli")
    if not kicad:
        print("no kicad-cli: skipped the board art (set KICAD_CLI)")
    else:
        pcb = os.path.join(here, ".cache", f"{cfg['id']}.kicad_pcb")
        if not os.path.exists(pcb):
            import urllib.request
            print("downloading", cfg["silkscreen"]["kicad_pcb"])
            urllib.request.urlretrieve(cfg["silkscreen"]["kicad_pcb"], pcb)
        silk = os.path.join(tmp, "silk.step")
        subprocess.run([kicad, "pcb", "export", "step", "--force", "--no-board-body",
                        "--no-components", "--include-silkscreen", "-o", silk, pcb],
                       check=True, stdout=subprocess.DEVNULL)
        M = extra_transform(cfg["silkscreen"].get("transform"))
        parts += [(f"silk/{p}", g.apply_transform(M)) for p, g in load_step(silk)]

# CAD is Z-up; glTF is Y-up: (x, y, z) -> (x, z, -y), as Blender exports.
Z_UP_TO_Y_UP = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1]], float)

drop = [re.compile(r) for r in cfg.get("drop", [])]
buttons = [re.compile(r) for r in cfg.get("buttons", [])]
styles = [(re.compile(r), s) for r, s in cfg.get("styles", {}).items()]
roles = [(re.compile(r), role) for r, role in cfg.get("roles", [])]
each_roles = set(cfg.get("each_roles", []))
default_role = cfg.get("default_role", "body")

# Optional `extra_meshes`: parts the STEP lacks but the repo ships as STL
# (e.g. the case): [{"name", "url", "matrix"}], `matrix` = 4x4 (mm) from
# the STL into the STEP's frame. Their path is "extra/<name>".
for ex in cfg.get("extra_meshes", []):
    f = os.path.join(here, ".cache", f"{cfg['id']}-{ex['name']}.stl")
    if not os.path.exists(f):
        import urllib.request
        print("downloading", ex["url"])
        urllib.request.urlretrieve(ex["url"], f)
    M = np.array(ex.get("matrix", np.eye(4)), float)
    M[:3, 3] /= 1000
    mesh = trimesh.load(f, force="mesh")
    mesh.apply_scale(0.001)
    parts.append((f"extra/{ex['name']}", mesh.apply_transform(M)))

# Optional `carve`: [{part, box: [[x,y,z],[x,y,z]] (mm, CAD axes), name}].
# The triangles of a matching part that lie wholly inside the box become a
# part of their own, "<part path>/<name>" (to pull, say, a button cap out of
# a part the CAD export fused with others).
def rgba_of(g):
    m = getattr(g.visual, "material", None)
    return [int(c) for c in m.baseColorFactor] if getattr(m, "baseColorFactor", None) is not None else [200, 200, 200, 255]
carved_rgba = {}
for rule in cfg.get("carve", []):
    lo_b, hi_b = np.array(rule["box"], float) / 1000
    for k, (p, g) in enumerate(list(parts)):
        if g is None or not re.search(rule["part"], p):
            continue
        inside = np.all((g.vertices >= lo_b) & (g.vertices <= hi_b), axis=1)[g.faces].all(1)
        if not inside.any():
            continue
        rgba = carved_rgba.get(p) or rgba_of(g)
        name = f"{p}/{rule['name']}"
        carved_rgba[name] = carved_rgba[p] = rgba
        parts.append((name, g.submesh([np.nonzero(inside)[0]], append=True)))
        parts[k] = (p, g.submesh([np.nonzero(~inside)[0]], append=True) if (~inside).any() else None)
parts = [(p, g) for p, g in parts if g is not None]

# Optional `plungers`: [{part, radius, height}] (mm). Cuts the round plunger
# out of the middle of each matching switch part: the triangles within
# `radius` of its centre and at most `height` below its top. They become
# "<part path>/plunger", for `buttons` to match, so a click moves only the
# plunger and the switch's housing stays put (CAD often fuses the two).
PLUNGER = "/plunger"
for rule in cfg.get("plungers", []):
    cut = 0
    for k, (p, g) in enumerate(list(parts)):
        if p.endswith(PLUNGER) or not re.search(rule["part"], p):
            continue
        mid, top = g.bounds.mean(0), g.bounds[1][2]
        eps = 2e-5
        near = np.hypot(*(g.vertices[:, :2] - mid[:2]).T) <= rule["radius"] / 1000 + eps
        high = g.vertices[:, 2] >= top - rule["height"] / 1000 - eps
        inside = (near & high)[g.faces].all(1)
        if not inside.any() or inside.all():
            raise SystemExit(f"plungers: {rule['part']} doesn't split {p}")
        carved_rgba[p + PLUNGER] = carved_rgba[p] = carved_rgba.get(p) or rgba_of(g)
        parts.append((p + PLUNGER, g.submesh([np.nonzero(inside)[0]], append=True)))
        parts[k] = (p, g.submesh([np.nonzero(~inside)[0]], append=True))
        cut += 1
    if not cut:
        raise SystemExit(f"plungers: nothing matches {rule['part']}")

groups = {}  # key -> list of meshes; key = ("btn", i) or ("mat", style tuple)
report = []
for p, g in parts:
    g = g.copy()
    g.apply_transform(Z_UP_TO_Y_UP)
    rgba = carved_rgba.get(p) or rgba_of(g)
    dropped = any(r.search(p) for r in drop)
    report.append(f"{'DROP' if dropped else 'keep'} | {len(g.faces):6d} | {rgba} | {p}")
    if dropped:
        continue
    style = {"color": rgba, "metallic": 0.0, "roughness": 0.6}
    for r, s in styles:
        if r.search(p.removesuffix(PLUNGER)):  # a plunger looks like its switch
            style.update(s)
            break
    color = style["color"]
    if isinstance(color, str):
        color = [int(color[i:i + 2], 16) for i in (1, 3, 5)] + [255]
    if "alpha" in style:  # see-through plastic (the site renders it as clear)
        color = [*color[:3], round(style["alpha"] * 255)]
    skey = (tuple(color), style["metallic"], style["roughness"])
    btn = next((i for i, r in enumerate(buttons) if r.search(p)), None)
    role = next((role for r, role in roles if r.search(p)), default_role)
    if btn is not None:
        key = ("btn", btn)
    elif role in each_roles:
        # One node per part: the part is the path's first `each_depth` levels
        # (default 2; deeper when the screws sit inside a sub-assembly).
        key = ("each", role, "/".join(p.split("/")[:cfg.get("each_depth", 2)]))
    else:
        key = ("part", role)
    groups.setdefault(key, {}).setdefault(skey, []).append(g)

open(os.path.join(here, cfg["id"] + ".parts.txt"), "w", encoding="utf-8").write("\n".join(sorted(report, key=lambda l: l.split(" | ")[3])))

def material(skey):
    color, metallic, roughness = skey
    # STEP and config colours are sRGB; glTF's baseColorFactor is linear.
    srgb = np.array(color[:3]) / 255
    linear = np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)
    return PBRMaterial(baseColorFactor=[*linear, color[3] / 255], metallicFactor=metallic,
                       roughnessFactor=roughness, doubleSided=False,
                       alphaMode="BLEND" if color[3] < 255 else None)

# 2. Merge: per group (a role, a single part, a button), one mesh per material.
out_scene = trimesh.Scene()
centre = None
body = []
for (kind, *rest), by_style in sorted(groups.items(), key=lambda kv: tuple(map(str, kv[0]))):
    for i, (skey, meshes) in enumerate(by_style.items()):
        mesh = trimesh.util.concatenate(meshes)
        # Smooth normals, split at edges sharper than `crease` degrees, so
        # curves shade smoothly and edges stay crisp (with no normals the
        # browser shades every triangle flat).
        mesh.merge_vertices()
        mesh = trimesh.graph.smooth_shade(mesh, angle=np.radians(cfg.get("crease", 30)),
                                          facet_minarea=None)
        mesh.visual = trimesh.visual.TextureVisuals(material=material(skey))
        body.append((kind, rest, i, mesh))

allpts = np.vstack([m.bounds for *_, m in body])
lo, hi = allpts.min(0), allpts.max(0)
centre = (lo + hi) / 2
each_index = {}
for kind, rest, i, mesh in body:
    mesh.apply_translation(-centre)  # model centred on the origin
    if kind == "btn":
        parent = f"{cfg['id']}-sw{rest[0] + 1}"  # what the site presses
    elif kind == "each":
        role, part = rest
        n = each_index.setdefault((role, part), len([k for k in each_index if k[0] == role]))
        parent = f"{cfg['id']}-{role}-{n}"
    else:
        parent = f"{cfg['id']}-{rest[0]}"
    if parent not in out_scene.graph.nodes:
        out_scene.graph.update(frame_to=parent, frame_from=out_scene.graph.base_frame)
    name = f"{parent}-{i}"
    out_scene.add_geometry(mesh, node_name=name, geom_name=name, parent_node_name=parent)

# 3. The screen: a quad just above the display's glass (`screen.part`), the
#    size of its active area (`screen.size`, mm, centred + `screen.offset`),
#    with UVs (0,0) bottom left as seen from the front. The site draws the
#    tamagotchi's screen onto it (`<id>-screen`).
if "screen" in cfg:
    sc = cfg["screen"]
    glass = [g for p, g in parts if re.search(sc["part"], p)]
    lo_g, hi_g = np.min([g.bounds[0] for g in glass], 0), np.max([g.bounds[1] for g in glass], 0)
    cx, cy = (lo_g[:2] + hi_g[:2]) / 2 + np.array(sc.get("offset", [0, 0])) / 1000
    w, h = np.array(sc["size"]) / 1000
    z = hi_g[2] + 0.00005
    verts = np.array([[cx - w/2, cy - h/2, z], [cx + w/2, cy - h/2, z],
                      [cx + w/2, cy + h/2, z], [cx - w/2, cy + h/2, z]])
    verts = trimesh.transform_points(verts, Z_UP_TO_Y_UP) - centre
    quad = trimesh.Trimesh(verts, [[0, 1, 2], [0, 2, 3]], process=False)
    quad.visual = trimesh.visual.TextureVisuals(
        # `flip_v`: true if the picture comes out upside down on the display.
        uv=[[0, 1], [1, 1], [1, 0], [0, 0]] if sc.get("flip_v") else [[0, 0], [1, 0], [1, 1], [0, 1]],
        material=PBRMaterial(baseColorFactor=[0, 0, 0, 1]))
    out_scene.add_geometry(quad, node_name=f"{cfg['id']}-screen", geom_name=f"{cfg['id']}-screen")

mid = os.path.join(tmp, "merged.glb")
out_scene.export(mid, include_normals=True)
faces = sum(len(m.faces) for *_, m in body)
print(f"size {np.round((hi - lo) * 1000, 1)} mm, {faces} triangles, {len(body)} meshes")

# 4. Weld + Draco (gltf-transform). Node names are kept.
npx = "npx.cmd" if os.name == "nt" else "npx"
subprocess.run([npx, "-y", "@gltf-transform/cli@4", "weld", mid, mid], check=True)
subprocess.run([npx, "-y", "@gltf-transform/cli@4", "draco", mid, out,
                "--quantize-position", "14", "--quantize-normal", "8"], check=True)

# 5. Bake ambient occlusion into the vertex colours with Blender (bake_ao.py),
#    if it's installed: set BLENDER to its blender.exe, or put it on PATH.
#    `ao_distance` (m) in the config sets how far crevices darken.
import shutil
blender = os.environ.get("BLENDER") or shutil.which("blender")
if blender and cfg.get("bake_ao", True):
    subprocess.run([blender, "-b", "--factory-startup", "-P", os.path.join(here, "bake_ao.py"),
                    "--", out, out, str(cfg.get("ao_distance", 0.004))], check=True,
                   stdout=subprocess.DEVNULL)
    print("baked ambient occlusion")
else:
    print("no Blender: skipped the ambient occlusion bake (set BLENDER)")
print("wrote", os.path.relpath(out, repo), os.path.getsize(out), "bytes")

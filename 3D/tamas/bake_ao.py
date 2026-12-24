"""Bakes ambient occlusion into a tamagotchi .glb's vertex colours (COLOR_0),
so its crevices (seams, bezels, around the buttons) darken softly in the
browser at no runtime cost. Run by build_tama.py when Blender is found:
  blender -b --factory-startup -P bake_ao.py -- in.glb out.glb [distance_m] [samples]
Node names and the hierarchy are kept; the screen quad is left out."""
import bpy, sys

argv = sys.argv[sys.argv.index("--") + 1:]
src, dst = argv[0], argv[1]
distance = float(argv[2]) if len(argv) > 2 else 0.004
samples = int(argv[3]) if len(argv) > 3 else 64

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = samples
sc.world = bpy.data.worlds.new("w")
sc.world.light_settings.distance = distance

meshes = [o for o in sc.objects if o.type == "MESH" and not o.name.endswith("-screen")]
for o in meshes:
    attrs = o.data.color_attributes
    attrs.active_color = attrs.get("ao") or attrs.new("ao", "BYTE_COLOR", "POINT")

# Each part group (a top-level node: top, bottom, pcb, a button, a screw)
# is baked alone: the parts come apart on the page, so one part must not
# darken another (the PCB would stay dark as if the case still covered it).
def group_of(o):
    while o.parent:
        o = o.parent
    return o.name
groups = {}
for o in meshes:
    groups.setdefault(group_of(o), []).append(o)
for name, members in groups.items():
    for o in meshes:
        o.hide_render = o not in members
    bpy.ops.object.select_all(action="DESELECT")
    for o in members:
        o.select_set(True)
    bpy.context.view_layer.objects.active = members[0]
    bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
for o in meshes:
    o.hide_render = False
print("groups", sorted(groups))

bpy.ops.export_scene.gltf(
    filepath=dst, export_format="GLB", use_selection=False,
    export_vertex_color="ACTIVE", export_all_vertex_colors=False,
    export_yup=True, export_apply=False, export_extras=True,
    export_draco_mesh_compression_enable=True,
    export_draco_position_quantization=14, export_draco_normal_quantization=8,
    export_draco_color_quantization=8,
)
print("baked", len(meshes), "meshes ->", dst)

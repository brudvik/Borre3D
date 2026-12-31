"""Pictures of a cast figure, for comparing with the photographs. Used by ``cast.py --look``."""
import math

import bpy
from mathutils import Vector


def _light(turn, high, strength, size):
    """A sun lamp from a direction in degrees."""
    lamp = bpy.data.lights.new("sun", "SUN")
    lamp.energy, lamp.angle = strength, size
    thing = bpy.data.objects.new("sun", lamp)
    thing.rotation_euler = (math.radians(90 - high), 0, math.radians(turn))
    bpy.context.collection.objects.link(thing)


def take_pictures(things, folder, name, face=None, views=((0, "front"), (35, "left"), (-50, "right"), (180, "back"))):
    """One picture from each side. Degrees are counted towards the left side of the figure.

    ``face`` is (u, y, v, distance) for two pictures from near by."""
    scene = bpy.context.scene
    folder.mkdir(parents=True, exist_ok=True)
    metal = bpy.data.materials.new("bronze")
    metal.use_nodes = True
    shader = metal.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (.13, .115, .085, 1)
    shader.inputs["Metallic"].default_value = .35
    shader.inputs["Roughness"].default_value = .45
    for thing in things:
        thing.data.materials.clear()
        thing.data.materials.append(metal)
    _light(-40, 45, 5, .02)
    _light(120, 30, 1.2, .5)
    world = bpy.data.worlds.new("sky")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (.6, .7, .8, 1)
    scene.world = world
    corners = [Vector(c) for thing in things for c in thing.bound_box]
    low = Vector(min(c[i] for c in corners) for i in range(3))
    high = Vector(max(c[i] for c in corners) for i in range(3))
    middle, size = (low + high) / 2, (high - low)
    lens = bpy.data.cameras.new("camera")
    camera = bpy.data.objects.new("camera", lens)
    bpy.context.collection.objects.link(camera)
    scene.camera = camera
    lens.lens = 70
    scene.render.engine = "BLENDER_EEVEE"
    scene.view_settings.view_transform = "Standard"
    wide = max(size.x, size.y)
    scene.render.resolution_y = 1000
    scene.render.resolution_x = int(1000 * min(1.4, max(.55, wide / size.z * 1.1)))
    far = max(size.z, wide) * 2.35
    shots = [(turn, side, middle, far) for turn, side in views]
    if face:
        # y up and v forward in the clay
        aim = Vector((face[0], -face[2], face[1]))
        shots += [(turn, f"face{i}", aim, face[3]) for i, turn in enumerate((10, 55))]
    for turn, side, aim, away in shots:
        a = math.radians(turn)
        spot = aim + Vector((math.sin(a) * away, -math.cos(a) * away, -away * (.02 if "face" in side else .1)))
        camera.location = spot
        camera.rotation_euler = (aim - spot).to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = str(folder / f"{name}-{side}.png")
        bpy.ops.render.render(write_still=True)

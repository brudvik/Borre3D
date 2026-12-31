"""Casts the statues: Blender makes the surface of the clay, keeps the points that matter, and stores the shape.

Usage,
from the folder ``pilot``: blender -b --factory-startup -P pipeline/sculpture/cast.py -- [names] [--look folder]

Without names all are made. With ``--look`` it also makes pictures of each figure, for comparing with the photographs.
"""
import base64
import importlib
import json
import pathlib
import sys

import bpy
import numpy as np
import openvdb

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

FIGURES = json.loads((HERE / "figures.json").read_text(encoding="utf8"))
OUT = HERE.parent.parent / "data" / "sculptures"
STEPS = 32767  # the places are stored in this many steps along the longest side


def surface(clay):
    """The surface of the clay as a mesh in Blender."""
    grid = openvdb.FloatGrid(.25)
    grid.copyFromArray(clay.field)
    points, triangles, quads = grid.convertToPolygons(0, 0)
    # Blender has z up; the figure has y up and looks along v
    points = points * clay.cell + clay.low
    mesh = bpy.data.meshes.new("figure")
    faces = [*triangles.tolist(), *quads.tolist()]
    mesh.from_pydata(np.stack([points[:, 0], -points[:, 2], points[:, 1]], 1).tolist(), [], faces)
    mesh.update()
    return mesh


def simplify(mesh, triangles):
    """Fewer triangles, and more of them where the shape bends."""
    thing = bpy.data.objects.new("figure", mesh)
    bpy.context.collection.objects.link(thing)
    cut = thing.modifiers.new("cut", "TRIANGULATE")
    fewer = thing.modifiers.new("fewer", "DECIMATE")
    fewer.ratio = min(1, triangles / sum(len(p.vertices) - 2 for p in mesh.polygons))
    assert cut
    ready = thing.evaluated_get(bpy.context.evaluated_depsgraph_get())
    small = bpy.data.meshes.new_from_object(ready)
    thing.modifiers.clear()
    thing.data = small
    small.shade_smooth()
    return thing


def directions(clay, points):
    """Which way the surface looks at each point, read from the clay, so that small shapes show in the light."""
    at = (points - clay.low) / clay.cell
    found = np.zeros_like(points)
    for axis in range(3):
        for side in (-1, 1):
            step = np.zeros(3)
            step[axis] = side * 1.2
            found[:, axis] += side * sample(clay.field, at + step)
    return found / np.maximum(np.linalg.norm(found, axis=1, keepdims=True), 1e-9)


def sample(field, at):
    """Values between the cubes."""
    at = np.clip(at, 0, np.array(field.shape) - 1.001)
    base = at.astype(int)
    part = at - base
    total = 0
    for corner in np.ndindex(2, 2, 2):
        weight = np.prod(np.where(np.array(corner), part, 1 - part), axis=1)
        total = total + weight * field[tuple((base + corner).T)]
    return total


def measure(clay, thing):
    """Places, directions and corners of one piece, in the coordinates of the clay."""
    mesh = thing.data
    points = np.empty(len(mesh.vertices) * 3, "f4")
    mesh.vertices.foreach_get("co", points)
    points = points.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1]
    return points, directions(clay, points), np.array([p.vertices[:] for p in mesh.polygons])


def store(name, pieces):
    """Writes the shape as short numbers, with all its pieces in one."""
    points, looks, corners = (np.vstack(parts) for parts in zip(*pieces))
    starts = np.cumsum([0, *(len(piece[0]) for piece in pieces)])
    corners = corners + np.repeat(starts[:-1], [len(piece[2]) for piece in pieces])[:, None]
    assert corners.shape[1] == 3 and len(points) < 65536
    low = points.min(0)
    step = float((points.max(0) - low).max() / STEPS)
    pack = lambda a: base64.b64encode(a.tobytes()).decode()
    record = {
        "low": [round(float(x), 5) for x in low],
        "step": step,
        "points": pack(np.round((points - low) / step).astype("<u2")),
        "directions": pack(np.round(looks * 127).astype("i1")),
        "corners": pack(corners.astype("<u2")),
    }
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{name}.json").write_text(json.dumps(record) + "\n", encoding="utf8", newline="\n")
    size = (OUT / f"{name}.json").stat().st_size // 1024
    print(f"{name}: {len(points)} points, {len(corners)} triangles, {size} KB, {np.ptp(points, 0).round(2)} m")


def main():
    """Makes the figures that are asked for."""
    asked = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    look = asked[asked.index("--look") + 1] if "--look" in asked else None
    names = [a for a in asked if not a.startswith("--") and a != look] or list(FIGURES)
    for name in names:
        bpy.ops.object.select_all(action="SELECT")
        bpy.ops.object.delete()
        module = importlib.import_module(f"sculpture.{FIGURES[name]['file']}")
        # a figure is one or more pieces of clay, each with the number of triangles it may have
        pieces = getattr(module, name.replace("-", "_"))()
        things = [simplify(surface(clay), triangles) for clay, triangles in pieces]
        ready = [measure(clay, thing) for (clay, _), thing in zip(pieces, things)]
        store(name, ready)
        if look:
            for thing, (_, looks, _) in zip(things, ready):
                thing.data.normals_split_custom_set_from_vertices((looks[:, [0, 2, 1]] * [1, -1, 1]).tolist())
            importlib.import_module("sculpture.look").take_pictures(
                things, pathlib.Path(look), name, FIGURES[name].get("face"))


main()

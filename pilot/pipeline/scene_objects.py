"""Hedges, fences, walls, poles, cars and other single objects, placed from ``config/scene-objects.json``."""
from .points import resolve_line, resolve_point


def _line(entry):
    """The points of an object, with its hand-made correction if it has one."""
    points = resolve_line(entry["line"], decimals=1)
    if "offset" in entry:
        dx, dy = entry["offset"]
        points = [[x + dx, y + dy] for x, y in points]
    return points


def place_objects(config):
    """Return the objects under the names they have in scene.json, except the plants."""
    return dict(
        hedges=[[_line(hedge), hedge["height"], hedge["width"]] for hedge in config["hedges"]],
        fences=[[_line(fence), fence["kind"], fence["height"]] for fence in config["fences"]],
        stoneWalls=[config["churchyardWall"], *config["otherWalls"]],
        poles=[[*resolve_point(pole["at"]), pole["height"], pole["kind"]] for pole in config["poles"]],
        cars=[[*resolve_point(car["at"]), car["kind"], car["colour"], car["heading"]]
              for car in config["cars"]],
        railway=config["railway"],
        greenhouses=[[*_line(house), house["width"]] for house in config["greenhouses"]],
        boilerHouse=resolve_line(config["boilerHouse"], decimals=1),
        boilerChimney=resolve_point(config["boilerChimney"]))

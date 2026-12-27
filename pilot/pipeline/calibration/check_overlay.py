"""Draws the houses and roads of the model on the 1960 photos, to check positions by eye."""
import cv2
import numpy as np

from . import output_folder
from ..camera import load_camera, project
from ..houses import house_corners, load_houses
from ..photos import inside_frame, load_photo, on_ground
from ..raster import smooth_line
from ..roads import ASPHALT, near_roads

RED, YELLOW, ORANGE = (0, 0, 255), (0, 255, 255), (0, 140, 255)
GROUND_EDGES = (("G++", "G+-"), ("G+-", "G--"), ("G--", "G-+"), ("G-+", "G++"))
ROOF_EDGES = (("E+-", "E--"), ("E-+", "E++"), ("R+", "R-"), ("R+", "E++"), ("R+", "E+-"), ("R-", "E-+"),
              ("R-", "E--"))


def _draw_house(image, photo, box):
    """Draw the outline of a house that is completely inside the photo."""
    corners = house_corners(box)
    camera = load_camera(photo)
    pixels, depth = project(camera, np.array(list(corners.values())))
    if (depth <= 0).any() or not inside_frame(photo, pixels, 0, 1500, 0, 1).all():
        return
    position = dict(zip(corners, pixels.astype(int).tolist()))
    for edges, colour in ((GROUND_EDGES, RED), (ROOF_EDGES, YELLOW)):
        for start, end in edges:
            cv2.line(image, position[start], position[end], colour, 4, cv2.LINE_AA)


def _draw_road(image, photo, road):
    """Draw both edges of a road."""
    line = smooth_line(road.line)
    direction = np.gradient(line, axis=0)
    direction /= np.hypot(*direction.T)[:, None]
    sideways = np.c_[-direction[:, 1], direction[:, 0]] * road.width / 2
    for edge in (line - sideways, line + sideways):
        pixels, depth = project(load_camera(photo), on_ground(edge[:, 0], edge[:, 1]))
        visible = (depth > 0) & inside_frame(photo, pixels, 0, 1500, 0, 1)
        colour = YELLOW if road.surface == ASPHALT else ORANGE
        cv2.polylines(image, [pixels[visible].astype(int)], False, colour, 5, cv2.LINE_AA)


def main():
    """Write one picture for each photo, a third of the full size."""
    for photo in (1, 2):
        image = load_photo(photo)
        for road in near_roads():
            _draw_road(image, photo, road)
        for house in load_houses():
            _draw_house(image, photo, house["box"])
        small = cv2.resize(image, None, fx=.33, fy=.33, interpolation=cv2.INTER_AREA)
        path = output_folder() / f"overlay-{photo}.jpg"
        cv2.imwrite(str(path), small)
        print(path)


if __name__ == "__main__":
    main()

"""Finds the camera of Widerøe 128834 from 24 June 1959, used to place the houses south of Borre."""
import numpy as np
from scipy.optimize import least_squares

from . import output_folder
from ..camera import project
from ..terrain import ground_height

IMAGE_CENTRE = 330, 216.2
# The points were read in three enlarged cut-outs: left, top and scale.
CUT_OUTS = dict(a=(30, 185, 5.4167), b=(200, 220, 9.5), c=(390, 260, 9.0476))


def _pixel(cut_out, x, y):
    """The position in the whole photo of a point in a cut-out."""
    left, top, scale = CUT_OUTS[cut_out]
    return left + x / scale, top + y / scale


# Pixel in the photo, position on the ground, and height above the ground.
POINTS = [(_pixel("b", 560, 440), (32.2, -350), 2), (_pixel("b", 1370, 900), (98, -401), 2),
          (_pixel("b", 1180, 450), (58.7, -339.5), 2), (_pixel("b", 800, 190), (17, -303), 2),
          (_pixel("b", 930, 660), (68, -381), 2), (_pixel("b", 290, 410), (20, -350.5), 1.5),
          ((551, 158), (76, -7), 14), ((464, 182.4), (36.2, -75.5), 1.2),
          (_pixel("a", 665, 380), (-26, -349.5), 2), (_pixel("a", 400, 385), (-41, -361), 1.5)]


def fit_camera():
    """Fit the camera from several starting positions and return the best."""
    pixels = np.array([pixel for pixel, _, _ in POINTS])
    points = np.array([[*position, float(ground_height(*position)[0]) + height]
                       for _, position, height in POINTS])

    def errors(camera):
        """Distances in pixels between the points and where the camera sees them."""
        return (project(np.r_[camera[:7], IMAGE_CENTRE], points)[0] - pixels).ravel()

    best = None
    for focal in (500, 700, 900, 1300):
        for x, y in ((200, -550), (250, -500), (300, -600), (150, -650), (350, -500)):
            start = [x, y, 120, np.arctan2(20 - x, -300 - y), -.2, 0, focal]
            result = least_squares(errors, start, loss="soft_l1", f_scale=3, max_nfev=3000,
                                   x_scale=[50, 50, 20, .05, .05, .03, 100])
            if best is None or result.cost < best.cost:
                best = result
    print("errors in pixels:", np.hypot(*errors(best.x).reshape(-1, 2).T).round(1))
    return np.r_[best.x[:7], IMAGE_CENTRE]


def main():
    """Write the camera."""
    camera = fit_camera()
    print("camera", camera.round(2))
    np.save(output_folder() / "camera-128834.npy", camera)


if __name__ == "__main__":
    main()

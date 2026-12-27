"""Finds the cameras of the two 1960 colour photos (Widerøe 2594 and 2595).

First, photo 1 is fitted to points that can be recognised both in the photo and on the 1964 map. Then the
two photos are matched with each other, and both cameras are adjusted together with 900 shared points.
"""
import cv2
import numpy as np
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix

from . import output_folder
from ..camera import pixel_to_ground, project
from ..photos import load_photo
from ..terrain import ground_height

UNIT_1 = 7835 / 1500  # the points were read in a copy 1500 pixels wide
CENTRE_1 = np.array([754 * UNIT_1, 508 * UNIT_1])
CENTRE_2 = np.array([752., 555.]) * 7626 / 1500

# Points in photo 1: x, y, height above the ground, and the pixel in the small copy.
POINTS_1 = [((36, -75, 0), (733, 912)), ((39, -40, 0), (958, 857)), ((-3, -52.5, 0), (668, 792)),
            ((-157, 33, 0), (464, 467)), ((-30, 0, 0), (816.8, 674)), ((-17, 2.5, 0), (889.6, 688.8)),
            ((3, 20, 0), (1069, 694.6)), ((16.5, 22, 0), (1157.6, 703.6)), ((-28, -51.5, 0), (562, 738)),
            ((-88, 140, 1.5), (1155, 473)), ((-28, 152, 1.5), (1405, 520)), ((-5, -30, 0), (803, 745))]
# These three were too uncertain for the final adjustment.
UNCERTAIN = ((-28, 152), (-5, -30), (16.5, 22))

# Points in photo 2: x, y on the ground, and the pixel in the full scan.
POINTS_2 = [((-52.5, -134), (3657, 3371)), ((-79.5, -107.5), (3447, 2971)), ((-72.5, -97), (3850, 2936)),
            ((-80, -125), (3071, 3189)), ((-116, -126.5), (2114, 2960)), ((-35.5, -116.5), (4522, 3310)),
            ((-32.5, -112), (4692, 3284)), ((-3, -52.5), (6594, 2875))]

# Typical sizes of position, angles and focal length, so the solver takes sensible steps.
CAMERA_SCALE = [50, 50, 20, .1, .1, .02, 1000]
MATCH_SCALE = .4
SHARED_POINTS = 900


def _limited_ground(points):
    """Ground heights under points, kept inside the terrain grid."""
    return ground_height(np.clip(points[:, 0], -890, 890), np.clip(points[:, 1], -890, 890))


def fit_initial_camera():
    """Photo 1 alone, from many starting positions; the best result is returned."""
    ground = np.array([point for point, _ in POINTS_1], float)
    pixels = np.array([(u * UNIT_1, v * UNIT_1) for _, (u, v) in POINTS_1], float)
    points = np.c_[ground[:, :2], ground_height(ground[:, 0], ground[:, 1]) + ground[:, 2]]

    def errors(camera):
        """Distances in the photo, in units of ten pixels."""
        return ((project(np.r_[camera, CENTRE_1], points)[0] - pixels) / 10).ravel()

    starts = [[x, y, height, yaw, -.3, 0, focal] for x, y in ((130, -200), (60, -300), (200, -150))
              for height in (100, 170) for yaw in (-.4, -.8) for focal in (9000, 14000)]
    results = [least_squares(errors, start, loss="soft_l1", x_scale=CAMERA_SCALE, max_nfev=2000)
               for start in starts]
    return np.r_[min(results, key=lambda result: result.cost).x, CENTRE_1]


def _features(photo):
    """Recognisable points in a photo, without its frame."""
    small = cv2.resize(photo, None, fx=MATCH_SCALE, fy=MATCH_SCALE, interpolation=cv2.INTER_AREA)
    grey = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    height, width = grey.shape
    mask = np.zeros_like(grey)
    mask[int(.06 * height):int(.93 * height), int(.075 * width):int(.93 * width)] = 255
    keypoints, descriptors = cv2.SIFT_create(14000, contrastThreshold=.02).detectAndCompute(grey, mask)
    return np.array([keypoint.pt for keypoint in keypoints]) / MATCH_SCALE, descriptors


def match_photos():
    """The same points in both photos, checked against the geometry of two cameras."""
    points_1, descriptors_1 = _features(load_photo(1))
    points_2, descriptors_2 = _features(load_photo(2))
    pairs = [(first.queryIdx, first.trainIdx)
             for first, second in cv2.BFMatcher().knnMatch(descriptors_1, descriptors_2, k=2)
             if first.distance < .75 * second.distance]
    pixels_1 = points_1[[i for i, _ in pairs]]
    pixels_2 = points_2[[j for _, j in pairs]]
    _, good = cv2.findFundamentalMat(pixels_1, pixels_2, cv2.USAC_MAGSAC, 3, .9999, 20000)
    good = good.ravel() > 0
    print(f"{len(pairs)} matches, {good.sum()} accepted")
    return pixels_1[good], pixels_2[good]


def _fit_second_camera(camera_1, points, pixels_2, control, control_pixels):
    """A first estimate of camera 2: near camera 1, but turned further to the left."""
    best = None
    for yaw in (-1.0, -.83, -.65):
        for dx, dy in ((0, 0), (-60, -60), (-120, -40)):
            start = np.r_[camera_1[0] + dx, camera_1[1] + dy, camera_1[2], yaw, camera_1[4], 0, camera_1[6]]
            result = least_squares(
                lambda camera: ((project(np.r_[camera, CENTRE_2], points)[0] - pixels_2) / 15).ravel(),
                start, loss="soft_l1", x_scale=CAMERA_SCALE, max_nfev=300)
            if best is None or result.cost < best.cost:
                best = result

    def errors(camera):
        """Matched points and the points from the map together."""
        camera = np.r_[camera, CENTRE_2]
        return np.r_[((project(camera, points)[0] - pixels_2) / 40).ravel(),
                     ((project(camera, control)[0] - control_pixels) / 8).ravel()]

    return least_squares(errors, best.x, loss="soft_l1", x_scale=CAMERA_SCALE, max_nfev=None).x


def _split(values):
    """Both cameras and the shared points from the list of unknowns. The focal length is common."""
    camera_1 = np.r_[values[:7], CENTRE_1]
    # The factors cancel out, but they change the last digit. The solver stops before it has fully settled,
    # so the sum must be written like this to give exactly the cameras in ``inputs``.
    focal = values[6] * 7626 / 7835 * 7835 / 7626
    camera_2 = np.r_[values[7:13], focal, CENTRE_2]
    return camera_1, camera_2, values[13:].reshape(-1, 3)


def _sparsity(count, control_rows):
    """Which unknowns every error depends on; without this the adjustment is far too slow."""
    rows = 4 * count + control_rows
    pattern = lil_matrix((rows + count, 13 + 3 * count), dtype=int)
    pattern[:, :13] = 1
    for i in range(count):
        for row in (2 * i, 2 * i + 1, 2 * count + 2 * i, 2 * count + 2 * i + 1, rows + i):
            pattern[row, 13 + 3 * i:16 + 3 * i] = 1
    return pattern


def adjust_both(camera_1):
    """Adjust both cameras and the shared points until they agree with photos, map and terrain."""
    pixels_1, pixels_2 = match_photos()
    points = pixel_to_ground(camera_1, pixels_1)
    near = np.linalg.norm(points[:, :2] - [-60, 0], axis=1) < 420
    points, pixels_1, pixels_2 = points[near], pixels_1[near], pixels_2[near]

    reliable = [(ground, pixel) for ground, pixel in POINTS_1 if ground[:2] not in UNCERTAIN]
    control_1 = np.array([[x, y, ground_height(x, y)[0] + height] for (x, y, height), _ in reliable], float)
    control_pixels_1 = np.array([(u * UNIT_1, v * UNIT_1) for _, (u, v) in reliable], float)
    control_2 = np.array([[x, y, ground_height(x, y)[0]] for (x, y), _ in POINTS_2], float)
    control_pixels_2 = np.array([pixel for _, pixel in POINTS_2], float)
    second = _fit_second_camera(camera_1, points, pixels_2, control_2, control_pixels_2)

    chosen = np.random.default_rng(1).permutation(len(points))[:SHARED_POINTS]
    points, pixels_1, pixels_2 = points[chosen], pixels_1[chosen], pixels_2[chosen]

    def errors(values):
        """Pixel errors for shared and control points, and the distance from the points to the terrain."""
        first, other, shared = _split(values)
        return np.r_[((project(first, shared)[0] - pixels_1) / 2).ravel(),
                     ((project(other, shared)[0] - pixels_2) / 2).ravel(),
                     ((project(first, control_1)[0] - control_pixels_1) / 12).ravel(),
                     ((project(other, control_2)[0] - control_pixels_2) / 12).ravel(),
                     (shared[:, 2] - _limited_ground(shared)) / 6]

    count = len(points)
    result = least_squares(
        errors, np.r_[camera_1[:7], second[:6], points.ravel()], loss="soft_l1", max_nfev=150,
        jac_sparsity=_sparsity(count, 2 * len(control_1) + 2 * len(control_2)),
        x_scale=np.r_[CAMERA_SCALE, CAMERA_SCALE[:6], np.full(3 * count, 3.)])
    first, other, shared = _split(result.x)
    other[6] = first[6]
    for name, camera, pixels in (("photo 1", first, pixels_1), ("photo 2", other, pixels_2)):
        print(name, camera.round(3), "median error in pixels:",
              np.median(np.abs(project(camera, shared)[0] - pixels)).round(2))
    return first, other


def main():
    """Write the initial camera and the two final cameras."""
    folder = output_folder()
    initial = fit_initial_camera()
    np.save(folder / "camera-2594-initial.npy", initial)
    first, second = adjust_both(initial)
    np.save(folder / "camera-2594.npy", first)
    np.save(folder / "camera-2595.npy", second)


if __name__ == "__main__":
    main()

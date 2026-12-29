"""The bottom of the sea near the land. The laser does not see it, so its slope is assumed."""
import cv2
import numpy as np

LOW_SHORE = 1.1  # metres; higher ground beside the sea is a quay or a rock, and falls steeply
SLOPE = .085  # metres down for each metre out from a beach


def shelving_bed(heights, sea, scale):
    """Let the bottom fall slowly outside low shores. ``sea`` is where the water is, ``scale`` pixels for each metre."""
    beside_water = cv2.dilate(sea.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    shore = beside_water & ~sea & (heights < LOW_SHORE)
    distance = cv2.distanceTransform((~shore).astype(np.uint8), cv2.DIST_L2, 5) / scale
    return np.where(sea, np.maximum(heights, .25 - SLOPE * distance), heights).astype("f4")

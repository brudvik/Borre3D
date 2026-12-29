"""The camera model that ties the oblique photos to the ground.

A camera is an array: position x, y, z, then yaw, pitch and roll in radians, the focal length and the
image centre (cx, cy) in pixels of the full scan.
"""
from functools import lru_cache

import numpy as np

from .paths import INPUTS
from .terrain import ground_height

# Widerøe 2594, 2595 and 2608 from 19 July 1960. The third shows the vicarage, and is only used to read off points.
PHOTO_NUMBERS = {1: "2594", 2: "2595", 3: "2608"}


@lru_cache(maxsize=None)
def load_camera(photo):
    """The calibrated camera of one of the photos (see ``calibration/camera_1960.py``)."""
    return np.load(INPUTS / f"camera-{PHOTO_NUMBERS[photo]}.npy")


def camera_axes(camera):
    """Unit vectors forward, to the right and up, as seen in the photo."""
    yaw, pitch, roll = camera[3:6]
    forward = np.array([np.sin(yaw) * np.cos(pitch), np.cos(yaw) * np.cos(pitch), np.sin(pitch)])
    level_right = np.array([np.cos(yaw), -np.sin(yaw), 0])
    level_up = np.cross(level_right, forward)
    right = level_right * np.cos(roll) + level_up * np.sin(roll)
    up = -level_right * np.sin(roll) + level_up * np.cos(roll)
    return forward, right, up


def project(camera, points):
    """Photo pixels of points in metres, and their distance in front of the camera."""
    focal, cx, cy = camera[6:9]
    forward, right, up = camera_axes(camera)
    offsets = np.atleast_2d(points) - camera[:3]
    depth = offsets @ forward
    return np.c_[cx + focal * (offsets @ right) / depth, cy - focal * (offsets @ up) / depth], depth


def pixel_rays(camera, pixels):
    """Directions from the camera through photo pixels, one row per pixel."""
    pixels = np.atleast_2d(pixels).astype(float)
    focal, cx, cy = camera[6:9]
    forward, right, up = camera_axes(camera)
    return forward + ((pixels[:, 0:1] - cx) / focal) * right - ((pixels[:, 1:2] - cy) / focal) * up


def pixel_to_ground(camera, pixels, height=0):
    """Where the rays through photo pixels hit the terrain, or a level ``height`` metres above it."""
    position = camera[:3]
    rays = pixel_rays(camera, pixels)
    distance = (position[2] - 30 - height) / -rays[:, 2]  # the ground is about 30 m above the sea
    # Fixed-point iteration: look up the height where the ray lands, and aim again.
    for _ in range(12):
        points = position + rays * distance[:, None]
        limited = np.clip(points[:, 0], -890, 890), np.clip(points[:, 1], -890, 890)
        distance = (position[2] - ground_height(*limited) - height) / -rays[:, 2]
    return position + rays * distance[:, None]

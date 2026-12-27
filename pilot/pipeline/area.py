"""The coordinate system and the detailed area around Kirkebakken.

Local coordinates are metres: x to the east and y to the north of a fixed point in UTM zone 33.
"""
ORIGIN_EAST = 242100
ORIGIN_NORTH = 6591430

# The near area, which has its own ground texture and road mask.
X_MIN, X_MAX, Y_MIN, Y_MAX = -480, 350, -480, 220
SCALE = 4  # texture pixels per metre
WIDTH = (X_MAX - X_MIN) * SCALE
HEIGHT = (Y_MAX - Y_MIN) * SCALE

"""One-off tools that made some of the files in ``pipeline/inputs``.

They are not part of the normal pipeline. Run one with, for example, ``python -m
pipeline.calibration.camera_1960`` from the ``pilot`` folder. The results go to ``work/calibration``; compare
them with the files in ``inputs`` before replacing anything, since everything in the model depends on them.
"""
from ..paths import WORK

OUTPUT = WORK / "calibration"


def output_folder():
    """The folder for calibration results, created when needed."""
    OUTPUT.mkdir(parents=True, exist_ok=True)
    return OUTPUT

"""Step ``harbour-sound``: waves, water against a quay, gulls and creaking ropes, cut from CC0 recordings.

The number of each recording is its number at freesound.org. See docs/SOURCES.md.
"""
import numpy as np
from scipy.signal import butter, sosfiltfilt

from .nature_sound import RATE, _above, _loop, _read, _write

# Seconds for each cry or creak in its file, as in sound/harbour-sound.js.
SLOT = 5

# Name, and for each cry or creak: the recording, where it starts and ends, and the deepest and highest sound to keep
# in hertz. Insects sing above 4 kHz behind the ropes of the boat.
SINGLE = {
    "gulls": [
        (538016, 8.25, 12.75, 350, 12000),
        (538016, 13.35, 14.35, 350, 12000),
        (538016, 20.85, 21.45, 700, 12000),
        (73497, 0, 2.95, 350, 12000),
    ],
    "ropes-boat": [
        (439365, 1.8, 3.6, 150, 4000),
        (439365, 4.8, 6.8, 150, 4000),
        (439365, 11.8, 13.8, 150, 4000),
        (439365, 18.3, 20.6, 150, 4000),
    ],
    "ropes-ship": [
        (145721, 30.6, 34.1, 110, 9000),
        (145721, 35.8, 40.7, 110, 9000),
        (145721, 53.6, 56.9, 110, 9000),
        (145721, 57.8, 62.6, 110, 9000),
    ],
}


def _one_by_one(pieces):
    """Cries or creaks after each other, equally strong, each at the start of its own slot."""
    result = np.zeros(len(pieces) * SLOT * RATE)
    for i, (number, start, end, deepest, highest) in enumerate(pieces):
        sound = _above(_read(number), deepest)
        sound = sosfiltfilt(butter(6, highest, "lowpass", fs=RATE, output="sos"), sound)
        sound = sound[int(start * RATE):int(end * RATE)]
        times = np.arange(len(sound)) / RATE
        sound = sound * np.clip(times / .06, 0, 1) * np.clip((times[-1] - times) / .25, 0, 1)
        loud = np.percentile(np.abs(sound), 98)
        result[i * SLOT * RATE:][:len(sound)] = np.tanh(sound / loud * .6)
    return result


def run():
    """Write data/sounds/<name>.mp3."""
    _write("waves", _loop(_above(_read(443018, 54, 28), 90)), "56k")
    _write("lapping", _loop(_above(_read(260263, 2, 26), 110)), "56k")
    for name, pieces in SINGLE.items():
        _write(name, _one_by_one(pieces), "64k")

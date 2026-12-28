"""Step ``nature-sound``: the church bell, wind, birds and footsteps, cut from CC0 recordings from freesound.org.

The number of each recording is its number at freesound.org. See docs/SOURCES.md.
"""
import subprocess

import imageio_ffmpeg
import numpy as np
from scipy.signal import butter, sosfiltfilt

from .paths import DATA, RESEARCH

SOURCE = RESEARCH / "01_fritt_public-domain/freesound_cc0"
RATE = 32000

# Seconds that are the same at both ends of a loop, as in sound/ambience.js, and seconds for each step.
MARGIN, FADE, STEP = .2, 2, .5

# Surface, recording, when each step starts, how long it lasts, and the deepest sound to keep in hertz.
STEPS = [
    ("asphalt", 637556, [1.36, 2.50, 3.10, 3.70, 4.30, 4.90], .30, 60),
    ("stone", 784301, [.03, 1.02, 2.02, 3.03, 4.03, 5.05], .30, 60),
    ("gravel", 556002, [.46, 1.58, 2.57, 3.70, 5.89, 6.98, 8.12], .46, 60),
    ("grass", 764531, [1.02, 1.60, 2.14, 2.68, 3.82, 7.12], .24, 150),
]


def _read(number, start=0, seconds=None):
    """Read a part of a recording as one channel."""
    limit = ["-t", str(seconds)] if seconds else []
    command = [imageio_ffmpeg.get_ffmpeg_exe(), "-v", "quiet", "-ss", str(start), "-i", str(SOURCE / f"{number}.mp3"),
               *limit, "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(command, capture_output=True, check=True).stdout, np.float32).astype(float)


def _write(name, sound, quality):
    """Write an mp3 that uses the whole range."""
    folder = DATA / "sounds"
    folder.mkdir(exist_ok=True)
    data = (sound / np.abs(sound).max() * .9).astype(np.float32).tobytes()
    command = [imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
               "-i", "-", "-b:a", quality, str(folder / f"{name}.mp3")]
    subprocess.run(command, input=data, check=True)


def _above(sound, hertz):
    """Remove what is deeper than this."""
    return sosfiltfilt(butter(3, hertz, "highpass", fs=RATE, output="sos"), sound)


def _loop(sound):
    """Fade the start into the end, and repeat a little of the start after it."""
    size = FADE * RATE
    fade = np.sqrt(np.linspace(0, 1, size))
    loop = sound[size:].copy()
    loop[-size:] = loop[-size:] * fade[::-1] + sound[:size] * fade
    return np.concatenate([loop, loop[:int(MARGIN * RATE)]])


def _bell():
    """One stroke. The clapper touches the bell again after a second, and that is softened."""
    sound = _above(_read(321628), 120)
    soft = sosfiltfilt(butter(4, 900, "lowpass", fs=RATE, output="sos"), sound)
    times = np.arange(len(sound)) / RATE
    share = np.clip((times - .95) / .08, 0, 1) * np.clip((1.6 - times) / .2, 0, 1)
    sound = sound * (1 - share) + soft * share
    start = max(0, int(np.argmax(np.abs(sound) > .2 * np.abs(sound).max())) - 100)
    sound = sound[start:start + 10 * RATE]
    sound[:60] *= np.linspace(0, 1, 60)
    return sound * np.clip((10 - np.arange(len(sound)) / RATE) / 3, 0, 1)


def _steps(number, starts, length, deepest):
    """Several steps after each other, equally strong, each in its own half second."""
    recording = _above(_read(number), deepest)
    result = np.zeros(int(len(starts) * STEP * RATE))
    size = int(length * RATE)
    shape = np.minimum(np.linspace(0, 40, size), 1) * np.minimum(np.linspace(3, 0, size), 1)
    for i, start in enumerate(starts):
        step = recording[int(start * RATE):][:size] * shape
        place = int((i * STEP + .02) * RATE)
        result[place:place + size] = step / np.sqrt(np.mean(step**2))
    return np.tanh(result / 6)


def run():
    """Write data/sounds/<name>.mp3."""
    _write("bell", _bell(), "80k")
    _write("wind", _loop(_above(_read(817192, 3, 26), 70)), "56k")
    _write("birds", _loop(_above(_read(687148, 9, 42), 700)), "64k")
    for surface, number, starts, length, deepest in STEPS:
        _write(f"steps-{surface}", _steps(number, starts, length, deepest), "80k")

"""Step ``bus-sound``: the engine of the bus, cut from a film of a Volvo B615 from 1964.

The film is used by agreement with its owner, who must be credited. See docs/SOURCES.md. People talk in most of it, so
only the parts without speech are used. The door and the horn come from other recordings, and were cut by hand.
"""
import subprocess

import imageio_ffmpeg
import numpy as np
from scipy.signal import butter, sosfiltfilt

from .nature_sound import RATE, _write
from .paths import RESEARCH

SOURCE = RESEARCH / "02e_avtale_med_kreditering/youtube/volvo-b615-1964_C4hBCoeT9f0.webm"

# Seconds in the film: standing still, pulling away, and driving at an even speed.
IDLE, START, DRIVE = (159.7, 163.6), (190.7, 194.7), (378.7, 384.2)

# Seconds that are the same at both ends of a loop, and seconds of fading between its ends.
MARGIN, FADE = .2, .8


def _read(start, end):
    """Read a part of the film as one channel, without the deepest rumble."""
    command = [imageio_ffmpeg.get_ffmpeg_exe(), "-v", "quiet", "-ss", str(start), "-i", str(SOURCE),
               "-t", str(end - start), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"]
    sound = np.frombuffer(subprocess.run(command, capture_output=True, check=True).stdout, np.float32)
    return sosfiltfilt(butter(3, 40, "highpass", fs=RATE, output="sos"), sound.astype(float))


def _pitch(sound):
    """The strongest tone between 60 and 160 hertz: the engine."""
    size = 1 << 18
    strength = np.abs(np.fft.rfft(sound * np.hanning(len(sound)), size))
    tones = np.fft.rfftfreq(size, 1 / RATE)
    strength[(tones < 60) | (tones > 160)] = 0
    return tones[np.argmax(strength)]


def _steady(sound):
    """Stretch the sound a little more towards the end, so that the engine keeps the tone it starts with."""
    size = int(1.2 * RATE)
    rise = _pitch(sound[-size:]) / _pitch(sound[:size])
    speed = np.linspace(1, 1 / rise, int(len(sound) * (1 + rise) / 2))
    places = np.cumsum(speed)
    return np.interp(places[places < len(sound) - 1], np.arange(len(sound)), sound)


def _loop(sound):
    """Fade the start into the end, and repeat a little of the start after it."""
    size = int(FADE * RATE)
    fade = np.sqrt(np.linspace(0, 1, size))
    loop = sound[size:].copy()
    loop[-size:] = loop[-size:] * fade[::-1] + sound[:size] * fade
    return np.concatenate([loop, loop[:int(MARGIN * RATE)]])


def _fade_ends(sound, first, last):
    """Fade the sound in and out over this many seconds."""
    times = np.arange(len(sound)) / RATE
    return sound * np.clip(times / first, 0, 1) * np.clip((times[-1] - times) / last, 0, 1)


def run():
    """Write data/sounds/bus-<name>.mp3."""
    _write("bus-idle", _loop(_read(*IDLE)), "80k")
    _write("bus-drive", _loop(_steady(_read(*DRIVE))), "80k")
    _write("bus-start", _fade_ends(_read(*START), .5, 1.5), "80k")

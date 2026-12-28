"""Step ``train-sound``: the whistle and the rolling train, cut from a recording of El 1 no. 2001.

The recording is used by agreement with its owner, who must be credited. See docs/SOURCES.md.
"""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfiltfilt

from .paths import DATA, RESEARCH

SOURCE = RESEARCH / "02e_avtale_med_kreditering/youtube/el1-2001-bryn_DJonIXu1KD0.wav"

# Samples per second in the finished files. There is nothing of interest above 6 kHz in the recording.
RATE = 14700

# Seconds in the recording: the whistle, the even part of it, and the train while it passes.
WHISTLE = (30.80, 31.95)
EVEN = (30.95, 31.33)
PASSING = (14.0, 22.5)

# Seconds of a short and a long blast. The rules of NSB say 1-1.5 and 3-5.
SHORT, LONG = 1.2, 3.6


def _join(first, second, overlap):
    """Put two sounds together, and fade from one to the other."""
    fade = np.linspace(0, 1, overlap)
    middle = first[-overlap:] * (1 - fade) + second[:overlap] * fade
    return np.concatenate([first[:-overlap], middle, second[overlap:]])


def _best_start(sound, piece, overlap):
    """Where in the piece the waves fit the end of the sound, so that the joint is not heard."""
    end = sound[-overlap:]
    starts = range(0, len(piece) // 3)
    fits = [np.dot(end, piece[i:i + overlap]) / (np.linalg.norm(piece[i:i + overlap]) + 1e-9) for i in starts]
    return int(np.argmax(fits))


def _blast(sound, seconds):
    """The whistle, made longer by repeating its even part."""
    start, first, last, end = (int(t * RATE) for t in (WHISTLE[0], *EVEN, WHISTLE[1]))
    even, overlap = sound[first:last], int(.06 * RATE)
    blast = sound[start:last]
    while len(blast) < seconds * RATE:
        blast = _join(blast, even[_best_start(blast, even, overlap):], overlap)
    blast = blast[:int(seconds * RATE)]
    tail = sound[last - 2 * overlap:end]
    blast = _join(blast, tail[_best_start(blast, tail[:3 * overlap], overlap):], overlap)
    blast[:80] *= np.linspace(0, 1, 80)
    blast[-1500:] *= np.linspace(1, 0, 1500)
    return blast


def _rolling(sound):
    """The passing train at an even strength, with an end that fits its start."""
    part = sound[int(PASSING[0] * RATE):int(PASSING[1] * RATE)]
    window = np.hanning(2 * RATE)
    strength = np.sqrt(np.convolve(np.pad(part**2, RATE, "reflect"), window / window.sum(), "same")[RATE:-RATE])
    part = part / strength
    overlap = RATE
    fade = np.sqrt(np.linspace(0, 1, overlap))
    loop = part[overlap:].copy()
    loop[-overlap:] = loop[-overlap:] * fade[::-1] + part[:overlap] * fade
    return loop


def _write(name, sound):
    """Write 16-bit mono sound that uses the whole range."""
    folder = DATA / "sounds"
    folder.mkdir(exist_ok=True)
    wavfile.write(folder / f"{name}.wav", RATE, (sound / np.abs(sound).max() * 30000).astype(np.int16))


def run():
    """Write data/sounds/<name>.wav."""
    rate, raw = wavfile.read(SOURCE)
    sound = resample_poly(raw / 32768, RATE, rate)
    # the rumble of the train that has just passed is lower than the whistle
    whistle = sosfiltfilt(butter(4, 330, "highpass", fs=RATE, output="sos"), sound)
    _write("whistle-short", _blast(whistle, SHORT))
    _write("whistle-long", _blast(whistle, LONG))
    _write("train-rolling", _rolling(sosfiltfilt(butter(2, 45, "highpass", fs=RATE, output="sos"), sound)))

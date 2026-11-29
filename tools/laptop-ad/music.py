"""Original synthesised music beds for The Satin Seal promo videos.
Usage: python3 music.py out.wav seconds variant
variant 'launch' (warm, uplifting) or 'last' (slightly more driving).
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100
out, dur, variant = sys.argv[1], float(sys.argv[2]), sys.argv[3]
shift = int(sys.argv[4]) if len(sys.argv) > 4 else 0
bpm_override = float(sys.argv[5]) if len(sys.argv) > 5 else None
N = int(SR * dur)
t = np.arange(N) / SR
mix = np.zeros((N, 2))
rng = np.random.default_rng(7 if variant == "launch" else 11)

bpm = bpm_override or (96 if variant == "launch" else 108)
beat = 60 / bpm
bar = beat * 4


def midi(m):
    return 440 * 2 ** ((m + shift - 69) / 12)


def lp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2), "low")
    return lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2), "high")
    return lfilter(b, a, x)


def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mix[i : i + len(sig), 0] += sig * l
    mix[i : i + len(sig), 1] += sig * r


def piano(f, length=1.6, vel=1.0):
    n = int(length * SR)
    tt = np.arange(n) / SR
    env = np.exp(-tt * 2.6) * (1 - np.exp(-tt * 400))
    s = (np.sin(2 * np.pi * f * tt) + 0.45 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 3)
         + 0.18 * np.sin(2 * np.pi * 3 * f * tt) * np.exp(-tt * 5) + 0.06 * np.sin(2 * np.pi * 4.01 * f * tt) * np.exp(-tt * 7))
    return s * env * vel


def bell(f, length=2.5, vel=1.0):
    n = int(length * SR)
    tt = np.arange(n) / SR
    env = np.exp(-tt * 2.2) * (1 - np.exp(-tt * 800))
    s = np.sin(2 * np.pi * f * tt + 1.2 * np.sin(2 * np.pi * f * 3.5 * tt) * np.exp(-tt * 4))
    return s * env * vel


def pad(freqs, length):
    n = int(length * SR)
    tt = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for d in (-0.12, 0.0, 0.13):
            ph = rng.uniform(0, 2 * np.pi)
            s += 2 * ((tt * f * (1 + d / 100) + ph / (2 * np.pi)) % 1) - 1
    s = lp(s, 1400) / (len(freqs) * 3)
    att = min(0.4, length / 3)
    env = np.minimum(1, tt / att) * np.minimum(1, (length - tt) / 0.35).clip(0)
    return s * env


def bass(f, length):
    n = int(length * SR)
    tt = np.arange(n) / SR
    env = (1 - np.exp(-tt * 200)) * np.exp(-tt * 1.2)
    return (np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * 2 * f * tt)) * env


def shaker(length=0.08, vel=1.0):
    n = int(length * SR)
    tt = np.arange(n) / SR
    s = hp(rng.standard_normal(n), 6000) * np.exp(-tt * 60)
    return s * vel


def kick(vel=1.0):
    n = int(0.3 * SR)
    tt = np.arange(n) / SR
    f = 50 + 70 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * vel


# D major: I - vi - IV - V  (D, Bm, G, A) ; 'last' uses Bm - G - D - A (more urgent)
prog = {
    "launch": [(62, [62, 66, 69, 74]), (59, [59, 62, 66, 71]), (55, [55, 59, 62, 67]), (57, [57, 61, 64, 69])],
    "last": [(59, [59, 62, 66, 71]), (55, [55, 59, 62, 67]), (62, [62, 66, 69, 74]), (57, [57, 61, 64, 69])],
}[variant]

nbars = int(np.ceil(dur / bar)) + 1
for b in range(nbars):
    root, chord = prog[b % 4]
    t0 = b * bar
    add(pad([midi(m) for m in chord[:3]], bar + 0.3), t0, 0, 0.22)
    add(bass(midi(root - 24), bar), t0, 0, 0.35 if b > 0 else 0.0)
    # piano broken chord pattern on eighths
    pattern = [0, 2, 1, 3, 2, 1, 3, 2]
    for k, idx in enumerate(pattern):
        m = chord[idx] + 12
        vel = 0.28 if k % 2 == 0 else 0.2
        add(piano(midi(m), 1.2, vel), t0 + k * beat / 2, 0.25 if k % 2 else -0.25)
    # rhythm from bar 2 on
    if b >= 1:
        for k in range(8):
            add(shaker(vel=0.07 if k % 2 else 0.04), t0 + k * beat / 2, 0.4)
        for k in range(4):
            add(kick(0.28 if variant == "last" else 0.2), t0 + k * beat)

# intro sparkle: rising bell arpeggio (matches the seal / reveal moments)
arp = [74, 78, 81, 86, 90]
for i, m in enumerate(arp):
    add(bell(midi(m), 2.0, 0.12), 0.15 + i * 0.09, -0.5 + i * 0.25)
# second sparkle at the reveal of the offer card
reveal_t = 9.6 if variant == "launch" else 8.0
for i, m in enumerate([86, 90, 93, 98]):
    add(bell(midi(m), 2.2, 0.1), reveal_t + i * 0.08, 0.5 - i * 0.3)

# simple stereo reverb (feedback delays)
wet = np.zeros_like(mix)
for d, g in [(0.031, 0.35), (0.047, 0.3), (0.071, 0.25), (0.113, 0.2), (0.173, 0.15)]:
    k = int(d * SR)
    wet[k:, 0] += mix[:-k, 1] * g
    wet[k:, 1] += mix[:-k, 0] * g
wet = np.stack([lp(wet[:, 0], 5000), lp(wet[:, 1], 5000)], axis=1)
mix = mix + 0.6 * wet

# fades + normalise to around -16 LUFS-ish (RMS target), limit peaks
fade_in, fade_out = 0.05, 1.5
env = np.minimum(1, t / fade_in) * np.minimum(1, (dur - t) / fade_out).clip(0)
mix *= env[:, None]
rms = np.sqrt(np.mean(mix ** 2))
mix *= 10 ** (-18 / 20) / rms
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
peak = np.abs(mix).max()
if peak > 0.95:
    mix *= 0.95 / peak
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
print(out, "peak", round(float(np.abs(mix).max()), 3), "rms dB", round(20 * np.log10(np.sqrt(np.mean(mix ** 2))), 1))

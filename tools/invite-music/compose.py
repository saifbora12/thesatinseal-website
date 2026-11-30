"""The Satin Seal's own music library for "music as it opens".

Every track here is composed from scratch in this file and synthesised with
numpy, so The Satin Seal owns it outright: no samples, no loops from
libraries, no melodies borrowed from existing songs.

Each track is a seamless loop (its reverb tail is wrapped back onto the
start), so the invitation can play it on repeat without a gap.

Usage:  python3 compose.py OUT_DIR [track-id ...]
Writes OUT_DIR/<id>.mp3 (and keeps nothing else). Needs numpy, scipy, ffmpeg.
"""
import os
import subprocess
import sys
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, lfilter

SR = 44100
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def m(name):
    """'C#5' -> MIDI number."""
    n = NAMES[name[0]]
    i = 1
    while i < len(name) and name[i] in '#b':
        n += 1 if name[i] == '#' else -1
        i += 1
    return n + 12 * (int(name[i:]) + 1)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def lp(x, fc, order=2):
    b, a = butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low')
    return lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2), 'high')
    return lfilter(b, a, x)


def bp(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band')
    return lfilter(b, a, x)


def tt(length):
    return np.arange(int(length * SR)) / SR


def phrase(text, start_beat=0.0):
    """'A4:2 C5:1 r:1' -> [(beat, midi, beats)]. 'r' is a rest."""
    out, b = [], start_beat
    for tok in text.split():
        name, d = tok.split(':')
        d = float(d)
        if name != 'r':
            out.append((b, m(name), d))
        b += d
    return out


# ------------------------------------------------------------------ instruments
class Inst:
    def __init__(self, seed):
        self.rng = np.random.default_rng(seed)

    def piano(self, f, length=2.0, vel=1.0):
        t = tt(length)
        env = np.exp(-t * (1.6 + f / 900)) * (1 - np.exp(-t * 500))
        s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.001 * f * t) * np.exp(-t * 2.5)
             + 0.22 * np.sin(2 * np.pi * 3.003 * f * t) * np.exp(-t * 4)
             + 0.08 * np.sin(2 * np.pi * 4.01 * f * t) * np.exp(-t * 6)
             + 0.3 * np.sin(2 * np.pi * f * 1.0015 * t))
        rel = np.minimum(1, (length - t) / 0.08).clip(0)
        return s * env * rel * vel * 0.6

    def musicbox(self, f, length=2.2, vel=1.0):
        t = tt(length)
        s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.8)
             + 0.35 * np.sin(2 * np.pi * 4.07 * f * t) * np.exp(-t * 6)
             + 0.12 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 14))
        return s * (1 - np.exp(-t * 2000)) * vel

    def bell(self, f, length=3.0, vel=1.0, ratio=3.5, depth=1.2):
        t = tt(length)
        env = np.exp(-t * 1.6) * (1 - np.exp(-t * 900))
        return np.sin(2 * np.pi * f * t + depth * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t * 3)) * env * vel

    def pluck(self, f, length=2.0, vel=1.0, bright=0.6, decay=0.996, buzz=0.0):
        """Karplus-Strong string."""
        n = int(length * SR)
        p = max(2, int(round(SR / f)))
        x = np.zeros(n)
        burst = self.rng.uniform(-1, 1, p)
        burst = lp(burst, 1500 + 9000 * bright)
        x[:p] = burst
        a = np.zeros(p + 2)
        a[0] = 1
        a[p] = -0.5 * decay
        a[p + 1] = -0.5 * decay
        y = lfilter([1.0], a, x)
        if buzz:
            y = np.tanh(y * (1 + 6 * buzz)) / (1 + 2 * buzz) + buzz * 0.4 * hp(y, 2500)
        t = np.arange(n) / SR
        return y * np.minimum(1, (length - t) / 0.1).clip(0) * vel

    def pad(self, freqs, length, cutoff=1400, attack=0.8, release=0.8, vel=1.0):
        t = tt(length)
        s = np.zeros(len(t))
        for f in freqs:
            for d in (-0.15, 0.0, 0.14):
                ph = self.rng.uniform(0, 1)
                s += 2 * ((t * f * (1 + d / 100) + ph) % 1) - 1
        s = lp(s, cutoff) / (len(freqs) * 3)
        env = np.minimum(1, t / attack) * np.minimum(1, (length - t) / release).clip(0)
        return s * env * vel

    def bass(self, f, length, vel=1.0):
        t = tt(length)
        env = (1 - np.exp(-t * 150)) * np.exp(-t * 0.9) * np.minimum(1, (length - t) / 0.06).clip(0)
        return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)) * env * vel

    def kick(self, vel=1.0):
        t = tt(0.35)
        f = 48 + 80 * np.exp(-t * 32)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * vel

    def clap(self, vel=1.0):
        t = tt(0.25)
        s = bp(self.rng.standard_normal(len(t)), 900, 4000)
        env = np.zeros(len(t))
        for o in (0, 0.011, 0.022):
            env += (t >= o) * np.exp(-(t - o).clip(0) * 60)
        env += np.exp(-t * 18) * 0.5
        return s * env * vel * 0.5

    def shaker(self, length=0.09, vel=1.0):
        t = tt(length)
        return hp(self.rng.standard_normal(len(t)), 6500) * np.exp(-t * 55) * (1 - np.exp(-t * 400)) * vel

    def jingle(self, vel=1.0):
        """Small sleigh-bell cluster."""
        t = tt(0.5)
        s = np.zeros(len(t))
        for _ in range(5):
            f = self.rng.uniform(5200, 8800)
            o = self.rng.uniform(0, 0.025)
            tt_ = (t - o).clip(0)
            s += np.sin(2 * np.pi * f * tt_ + 2 * np.sin(2 * np.pi * f * 1.41 * tt_)) * np.exp(-tt_ * 14) * (t >= o)
        return s / 5 * vel

    # --- hand-drum voices (tabla-like, synthesised)
    def na(self, vel=1.0, f=560):
        t = tt(0.5)
        s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 10)
             + 0.3 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 14))
        click = hp(self.rng.standard_normal(len(t)), 3000) * np.exp(-t * 250) * 0.4
        return (s * np.exp(-t * 7) + click) * vel * 0.6

    def ge(self, vel=1.0):
        t = tt(0.8)
        f = 78 + 50 * np.exp(-t * 14) + 12 * np.sin(np.pi * np.minimum(t / 0.3, 1))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * (1 - np.exp(-t * 300)) * vel

    def ti(self, vel=1.0):
        t = tt(0.12)
        return bp(self.rng.standard_normal(len(t)), 1800, 6000) * np.exp(-t * 70) * vel * 0.5


# ------------------------------------------------------------------ track canvas
class Track:
    def __init__(self, length, seed, tail=5.0):
        self.L = int(length * SR)
        self.mix = np.zeros((self.L + int(tail * SR), 2))
        self.i = Inst(seed)
        self.rng = self.i.rng
        self.level = -22  # RMS dBFS; works out at about -17 LUFS

    def add(self, sig, start, pan=0.0, gain=1.0):
        i = int(round(start * SR)) % self.L
        sig = np.asarray(sig)[: len(self.mix) - i] * gain
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        self.mix[i: i + len(sig), 0] += sig * l
        self.mix[i: i + len(sig), 1] += sig * r

    def reverb(self, wet=0.35, decay=2.2, tone=5500):
        n = int(decay * SR)
        t = np.arange(n) / SR
        env = np.exp(-t * 6.9 / decay)
        out = np.zeros_like(self.mix)
        for ch in (0, 1):
            ir = lp(self.rng.standard_normal(n), tone) * env
            ir[: int(0.012 * SR)] = 0
            ir /= np.sqrt(np.sum(ir ** 2))
            out[:, ch] = fftconvolve(self.mix[:, ch], ir)[: len(self.mix)]
        self.mix = self.mix + wet * out

    def render(self, path):
        level_db = self.level
        mix = self.mix[: self.L].copy()
        tail = self.mix[self.L:]
        k = min(len(tail), self.L)
        mix[:k] += tail[:k]  # wrap the tail so the loop is seamless
        rms = np.sqrt(np.mean(mix ** 2))
        mix *= 10 ** (level_db / 20) / rms
        mix = np.tanh(mix * 1.2) / np.tanh(1.2)
        peak = np.abs(mix).max()
        if peak > 0.9:
            mix *= 0.9 / peak
        wavfile.write(path, SR, (mix * 32767).astype(np.int16))


# ------------------------------------------------------------------ the tracks
def ivory_waltz():
    """Romantic piano waltz with soft strings. F major, 3/4."""
    bpm = 96
    beat = 60 / bpm
    bar = 3 * beat
    A = ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C']
    B = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'C', 'F']
    chords = {'F': ['F3', 'A3', 'C4'], 'Dm': ['D3', 'F3', 'A3'], 'Bb': ['Bb2', 'D3', 'F3'], 'C': ['C3', 'E3', 'G3'],
              'Am': ['A2', 'C3', 'E3']}
    form = A + A + B + A
    melA = 'A4:2 C5:1 D5:2 C5:1 Bb4:1 A4:1 G4:1 G4:3 A4:2 C5:1 E5:2 D5:1 D5:1 C5:1 Bb4:1 C5:3'
    melA2 = 'A4:2 C5:1 D5:2 F5:1 F5:1 E5:1 D5:1 E5:3 F5:2 A5:1 G5:2 F5:1 D5:1 E5:1 F5:1 G5:3'
    melB = 'F5:2 E5:1 D5:2 Bb4:1 C5:1 A4:1 C5:1 G4:3 F5:1 E5:1 D5:1 D5:2 F5:1 E5:1 D5:1 E5:1 F5:3'
    mel = phrase(melA) + phrase(melA2, 24) + phrase(melB, 48) + phrase(melA, 72)
    T = Track(len(form) * bar, 3)
    i = T.i
    for b, c in enumerate(form):
        notes = [m(n) for n in chords[c]]
        t0 = b * bar
        T.add(i.piano(hz(notes[0] - 12), bar * 1.2, 0.55), t0, -0.2)
        for k in (1, 2):
            for n in notes[1:]:
                T.add(i.piano(hz(n + 12), beat * 1.1, 0.22), t0 + k * beat, -0.1)
        if b >= 8:
            T.add(i.pad([hz(n + 12) for n in notes], bar + 0.6, 1600, 0.6, 0.5), t0, 0, 0.32)
    for (b, n, d) in mel:
        T.add(i.piano(hz(n), d * beat + 0.8, 0.62), b * beat, 0.15)
    for (b, n, d) in phrase(melB, 48):
        T.add(i.bell(hz(n + 12), 2.2, 0.05), b * beat, 0.5)
    T.reverb(0.4, 2.6)
    return T


def golden_hour():
    """Warm, slow piano arpeggios with strings. E-flat major, 4/4."""
    bpm = 72
    beat = 60 / bpm
    bar = 4 * beat
    prog = [('Eb', ['Eb3', 'G3', 'Bb3', 'Eb4']), ('Gm', ['G2', 'Bb2', 'D3', 'G3']), ('Ab', ['Ab2', 'C3', 'Eb3', 'Ab3']),
            ('Bb', ['Bb2', 'D3', 'F3', 'Bb3']), ('Cm', ['C3', 'Eb3', 'G3', 'C4']), ('Ab', ['Ab2', 'C3', 'Eb3', 'Ab3']),
            ('Eb', ['Eb3', 'G3', 'Bb3', 'Eb4']), ('Bb', ['Bb2', 'D3', 'F3', 'Bb3'])]
    form = prog * 2
    mel = ('G4:3 Bb4:1 Bb4:2 Ab4:1 G4:1 C5:4 Bb4:2 F4:2 Eb5:3 D5:1 C5:2 Bb4:2 G4:3 Ab4:1 Bb4:4 '
           'G4:3 Bb4:1 D5:2 Eb5:1 F5:1 Eb5:4 D5:2 Bb4:2 G5:3 F5:1 Eb5:2 C5:2 Eb5:2 D5:2 Eb5:4')
    T = Track(len(form) * bar, 5)
    i = T.i
    for b, (_, ch) in enumerate(form):
        t0 = b * bar
        notes = [m(n) for n in ch]
        T.add(i.bass(hz(notes[0] - 12), bar, 0.45), t0)
        pat = [0, 1, 2, 3, 2, 1, 2, 3]
        for k, idx in enumerate(pat):
            T.add(i.piano(hz(notes[idx] + 12), 1.4, 0.3 if k % 2 == 0 else 0.2), t0 + k * beat / 2, -0.3 if k % 2 else 0.3)
        T.add(i.pad([hz(n + 12) for n in notes[1:]], bar + 0.8, 1300, 1.2, 0.8), t0, 0, 0.3 if b < 8 else 0.4)
    for (b, n, d) in phrase(mel):
        T.add(i.piano(hz(n), d * beat + 0.6, 0.6), b * beat, 0)
        if b >= 32:
            T.add(i.pad([hz(n)], d * beat + 0.4, 2200, 0.3, 0.4), b * beat, 0.3, 0.35)
    T.reverb(0.42, 2.8)
    return T


def garden_courtyard():
    """No instruments: a courtyard fountain and birdsong."""
    length = 60
    T = Track(length, 9, tail=3.0)
    T.level = -29
    i, rng = T.i, T.rng
    n = len(T.mix)
    t = np.arange(n) / SR
    for ch, pan in ((0, -1), (1, 1)):
        noise = rng.standard_normal(n)
        water = bp(noise, 350, 2800) * 0.6 + bp(noise, 2800, 7000) * 0.15
        mod = 0.65 + 0.25 * np.sin(2 * np.pi * 0.13 * t + ch) + 0.1 * lp(rng.standard_normal(n), 3) * 30
        T.mix[:, ch] += water * mod.clip(0.2, 1.2) * 0.35
    # droplets: tiny rising blips
    for _ in range(420):
        s = rng.uniform(0, length)
        f0 = rng.uniform(900, 2600)
        d = tt(rng.uniform(0.02, 0.05))
        f = f0 * (1 + 1.6 * d / d[-1])
        drop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-d * 90)
        T.add(drop, s, rng.uniform(-0.8, 0.8), rng.uniform(0.04, 0.12))

    def chirp(f0, f1, dur, shape=1.0):
        d = tt(dur)
        x = (d / dur) ** shape
        f = f0 + (f1 - f0) * x
        env = np.sin(np.pi * d / dur) ** 1.5
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env

    # three "birds", each with its own little phrase, calling from different places
    birds = [
        (lambda: [chirp(3200, 4600, 0.07), chirp(4600, 3000, 0.09), chirp(3000, 4200, 0.06)], -0.6, 6.5),
        (lambda: [chirp(5200, 3800, 0.05, 0.5)] * 4 + [chirp(3800, 5600, 0.18)], 0.55, 9.0),
        (lambda: [chirp(2400, 2900, 0.22), chirp(2900, 2300, 0.28)], 0.1, 12.0),
    ]
    for make, pan, gap in birds:
        s = rng.uniform(0.5, gap)
        while s < length - 1:
            pos = s
            for c in make():
                T.add(c, pos, pan + rng.uniform(-0.15, 0.15), 0.1 * rng.uniform(0.6, 1))
                pos += len(c) / SR + rng.uniform(0.02, 0.07)
            s += gap * rng.uniform(0.6, 1.4)
    T.reverb(0.3, 1.6, 7000)
    return T


def snowfall():
    """Celesta bells, pizzicato bass and sleigh bells. G major, 4/4."""
    bpm = 104
    beat = 60 / bpm
    bar = 4 * beat
    prog = [['G3', 'B3', 'D4'], ['E3', 'G3', 'B3'], ['C3', 'E3', 'G3'], ['D3', 'F#3', 'A3'],
            ['G3', 'B3', 'D4'], ['B2', 'D3', 'F#3'], ['C3', 'E3', 'G3'], ['D3', 'F#3', 'A3'],
            ['E3', 'G3', 'B3'], ['C3', 'E3', 'G3'], ['A2', 'C3', 'E3'], ['D3', 'F#3', 'A3'],
            ['C3', 'E3', 'G3'], ['D3', 'F#3', 'A3'], ['B2', 'D3', 'G3'], ['G3', 'B3', 'D4']]
    mel = ('D5:1 B4:1 G4:2 A4:1 B4:1 D5:2 E5:1 D5:1 C5:1 B4:1 A4:4 '
           'D5:1 B4:1 G4:2 A4:1 B4:1 F#5:2 E5:1 G5:1 E5:1 C5:1 D5:4 '
           'G5:2 F#5:1 E5:1 E5:2 D5:1 C5:1 C5:2 B4:1 A4:1 F#5:4 '
           'E5:1 G5:1 E5:1 C5:1 D5:1 F#5:1 A5:2 G5:3 D5:1 G5:4')
    T = Track(len(prog) * bar * 2, 13)
    T.level = -23
    i = T.i
    for b, ch in enumerate(prog * 2):
        t0 = b * bar
        notes = [m(n) for n in ch]
        for k, n in enumerate([notes[0] - 12, notes[2] - 12, notes[0] - 12, notes[1] - 12]):
            T.add(i.pluck(hz(n), 0.9, 0.5, 0.3, 0.990), t0 + k * beat, -0.2)
        T.add(i.pad([hz(n + 12) for n in notes], bar + 0.6, 1200, 0.6, 0.6), t0, 0, 0.26)
        for k in range(8 if b >= 4 else 0):
            T.add(i.jingle(0.11 if k % 2 == 0 else 0.06), t0 + k * beat / 2, 0.45)
    for rep in range(2):
        for (b, n, d) in phrase(mel, rep * 64):
            T.add(i.musicbox(hz(n), 1.6, 0.3 if rep == 0 else 0.22), b * beat, -0.2)
            if rep == 1:
                T.add(i.bell(hz(n + 12), 2.4, 0.33, 3.5, 0.6), b * beat, 0.1)
    T.reverb(0.45, 2.6)
    return T


def sparkler():
    """Bright, upbeat party pop. A major, 4/4."""
    bpm = 112
    beat = 60 / bpm
    bar = 4 * beat
    prog = [['A2', 'C#4', 'E4', 'A4'], ['F#2', 'C#4', 'F#4', 'A4'], ['D2', 'D4', 'F#4', 'A4'], ['E2', 'B3', 'E4', 'G#4']]
    form = prog * 6
    mel = ('E5:1.5 C#5:0.5 E5:1 F#5:1 E5:2 C#5:1 B4:1 A4:1.5 B4:0.5 C#5:1 A4:1 B4:4 '
           'E5:1.5 C#5:0.5 E5:1 A5:1 G#5:2 F#5:1 E5:1 F#5:1.5 E5:0.5 C#5:1 B4:1 A4:4')
    T = Track(len(form) * bar, 21)
    i = T.i
    for b, ch in enumerate(form):
        t0 = b * bar
        notes = [m(n) for n in ch]
        drums = b >= 4
        for k in range(8):
            T.add(i.bass(hz(notes[0]), beat / 2 * 0.9, 0.5 if k % 2 == 0 else 0.35), t0 + k * beat / 2)
            if k % 2 == 1 or b >= 2:
                for n in notes[1:]:
                    T.add(i.pluck(hz(n), 0.4, 0.13, 0.9, 0.985), t0 + k * beat / 2, -0.35 if k % 2 else 0.35)
            if drums:
                T.add(i.shaker(vel=0.09 if k % 2 else 0.05), t0 + k * beat / 2, 0.5)
        if drums:
            for k in range(4):
                T.add(i.kick(0.55), t0 + k * beat)
            for k in (1, 3):
                T.add(i.clap(0.45), t0 + k * beat, -0.1)
        T.add(i.pad([hz(n) for n in notes[1:]], bar, 2400, 0.05, 0.3), t0, 0, 0.15)
    melody = phrase(mel, 32) + phrase(mel, 64)
    for (b, n, d) in melody:
        T.add(i.bell(hz(n), 1.5, 0.3, 2.0, 0.8), b * beat, 0.1)
        T.add(i.pluck(hz(n), d * beat + 0.2, 0.22, 0.8, 0.994), b * beat, -0.1)
    for k, n in enumerate(['A5', 'C#6', 'E6', 'A6']):
        T.add(i.bell(hz(m(n)), 2.0, 0.12), 15 * bar + 3 * beat + k * 0.08, -0.5 + k * 0.3)
    T.reverb(0.25, 1.8)
    return T


def diya_nights():
    """Drone, plucked strings and hand drums in a bright, Lydian colour. D, 16-beat cycle."""
    bpm = 92
    beat = 60 / bpm
    cyc = 16 * beat
    ncyc = 6
    T = Track(ncyc * cyc, 31)
    i = T.i
    sa = m('D3')
    # drone: four plucked notes, around and around
    k = 0
    tdr = 0.0
    while tdr < ncyc * cyc:
        n = [sa + 7, sa + 12, sa + 12, sa][k % 4]
        T.add(i.pluck(hz(n), 3.5, 0.28, 0.5, 0.999, 0.6), tdr, [-0.4, 0.2, 0.4, -0.2][k % 4])
        tdr += 2 * beat
        k += 1
    # hand drums: a 16-beat cycle
    bols = ['dha', 'dhin', 'dhin', 'dha', 'dha', 'dhin', 'dhin', 'dha', 'na', 'tin', 'tin', 'na', 'ta', 'dhin', 'dhin', 'dha']
    for c in range(ncyc):
        if c == 0:
            continue
        for b, bol in enumerate(bols):
            t0 = c * cyc + b * beat
            bass = bol.startswith('dh')
            T.add(i.na(0.55 if b % 4 == 0 else 0.4, 560 if 'in' not in bol else 640), t0, 0.15)
            if bass:
                T.add(i.ge(0.5), t0, -0.1)
            if b % 2 == 1:
                T.add(i.ti(0.35), t0 + beat / 2, 0.3)
    # melody: a gentle line in D Lydian, sitar-like plucks with a little buzz
    mel = ('A4:2 B4:1 C#5:1 D5:2 C#5:1 B4:1 A4:3 G#4:1 A4:4 '
           'F#4:1 G#4:1 A4:2 B4:1 A4:1 F#4:2 E4:2 F#4:1 E4:1 D4:4 '
           'D5:2 E5:1 F#5:1 E5:2 D5:1 C#5:1 B4:3 C#5:1 A4:4 '
           'B4:1 C#5:1 D5:2 C#5:1 B4:1 G#4:1 A4:1 F#4:2 E4:1 F#4:1 D4:4')
    for (b, n, d) in phrase(mel, 32):
        T.add(i.pluck(hz(n), d * beat + 1.2, 0.55, 0.85, 0.9985, 0.35), b * beat, 0.05)
        if d >= 2:
            T.add(i.pluck(hz(n), d * beat + 0.8, 0.18, 0.6, 0.998, 0.3), b * beat + beat, 0.3)
    T.reverb(0.35, 2.4)
    return T


def little_star():
    """Music-box lullaby. C major, 3/4."""
    bpm = 84
    beat = 60 / bpm
    bar = 3 * beat
    prog = ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'C', 'C']
    chords = {'C': ['C3', 'E3', 'G3'], 'Am': ['A2', 'C3', 'E3'], 'F': ['F2', 'A2', 'C3'], 'G': ['G2', 'B2', 'D3'], 'Em': ['E2', 'G2', 'B2']}
    mel = ('E5:2 G5:1 A5:2 G5:1 F5:1 E5:1 D5:1 D5:3 E5:2 G5:1 B5:2 A5:1 A5:1 G5:1 F5:1 G5:3 '
           'A5:2 C6:1 C6:2 A5:1 G5:1 E5:1 G5:1 D5:3 F5:1 E5:1 D5:1 D5:1 E5:1 F5:1 E5:3 C5:3')
    T = Track(len(prog) * bar * 2, 41)
    i = T.i
    for rep in range(2):
        off = rep * len(prog) * bar
        for b, c in enumerate(prog):
            notes = [m(n) for n in chords[c]]
            t0 = off + b * bar
            T.add(i.musicbox(hz(notes[0] + 12), 2.0, 0.4), t0, -0.3)
            T.add(i.musicbox(hz(notes[1] + 24), 1.4, 0.22), t0 + beat, 0.2)
            T.add(i.musicbox(hz(notes[2] + 24), 1.4, 0.22), t0 + 2 * beat, 0.3)
            if rep == 1:
                T.add(i.pad([hz(n + 12) for n in notes], bar + 0.5, 900, 0.8, 0.6), t0, 0, 0.18)
        for (b, n, d) in phrase(mel):
            T.add(i.musicbox(hz(n), 2.4, 0.55), off + b * beat, 0.1)
            if rep == 1:
                T.add(i.musicbox(hz(n - 12), 2.0, 0.2), off + b * beat + 0.012, -0.15)
    T.reverb(0.45, 2.4)
    return T


TRACKS = {
    'ivory-waltz': ivory_waltz,
    'golden-hour': golden_hour,
    'garden-courtyard': garden_courtyard,
    'snowfall': snowfall,
    'sparkler': sparkler,
    'diya-nights': diya_nights,
    'little-star': little_star,
}


def main():
    out = sys.argv[1]
    ids = sys.argv[2:] or list(TRACKS)
    os.makedirs(out, exist_ok=True)
    for tid in ids:
        T = TRACKS[tid]()
        with tempfile.TemporaryDirectory() as d:
            wav = os.path.join(d, 'x.wav')
            T.render(wav)
            mp3 = os.path.join(out, f'{tid}.mp3')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '96k',
                            '-metadata', f'title={tid.replace("-", " ").title()}', '-metadata', 'artist=The Satin Seal',
                            '-metadata', 'copyright=© The Satin Seal. Original composition.', mp3], check=True)
        print(tid, f'{T.L / SR:.1f}s', f'{os.path.getsize(mp3) // 1024} KB')


if __name__ == '__main__':
    main()

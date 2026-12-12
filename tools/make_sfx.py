#!/usr/bin/env python3
"""Builds src/sfx.json: short sound effects as base64 MP3.
Real recordings come from Tux Paint's data (GPL) and the freedesktop sound theme;
the rest (scissors, comb, hair dryer, brush, meow) are synthesized here."""
import base64, json, os, subprocess, sys, tempfile
import numpy as np
import scipy.io.wavfile as wf
from scipy import signal

SR = 22050
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src')
SND = os.environ.get('SND_ROOT', '/usr/share')   # where the tuxpaint / freedesktop sound packages are installed
TP = SND + '/tuxpaint/sounds'
rng = np.random.default_rng(7)


def load(path):
    """decode any audio file to mono float32 at SR"""
    out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


def trim(x, start=0.0, dur=None):
    a = int(start * SR); b = len(x) if dur is None else min(len(x), a + int(dur * SR))
    return x[a:b]


def fade(x, fin=0.004, fout=0.03):
    x = x.copy(); n1 = max(1, int(fin * SR)); n2 = max(1, int(fout * SR))
    x[:n1] *= np.linspace(0, 1, n1); x[-n2:] *= np.linspace(1, 0, n2)
    return x


def norm(x, peak=0.89, rms=None):
    x = x - np.mean(x)
    if rms:
        r = np.sqrt(np.mean(x ** 2)) + 1e-9; x = x * (rms / r)
    p = np.max(np.abs(x)) + 1e-9
    if p > peak or not rms: x = x * (peak / p)
    return x


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    sos = signal.butter(order, f, btype='low', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def hp(x, f, order=2):
    sos = signal.butter(order, f, btype='high', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def env(n, a, d):
    """attack / exponential decay envelope, times in seconds"""
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d); return e


def modes(n, freqs, decays, amps):
    t = np.arange(n) / SR; y = np.zeros(n)
    for f, d, a in zip(freqs, decays, amps): y += a * np.sin(2 * np.pi * f * t + rng.random() * 6.28) * np.exp(-t / d)
    return y


# ---------- synthesized foley ----------
def scissors():
    """blade slide 'shhk' then a metallic snip with a ringing pivot"""
    n = int(0.22 * SR); y = np.zeros(n)
    slide_n = int(0.07 * SR)
    slide = bp(rng.standard_normal(slide_n), 3500, 9000) * np.linspace(0.2, 1, slide_n) ** 2
    y[:slide_n] += 0.35 * slide
    k = slide_n
    click_n = n - k
    click = bp(rng.standard_normal(click_n), 2000, 10000) * env(click_n, 0.0005, 0.006)
    ring = modes(click_n, [3150, 4720, 6380, 8890, 2210], [0.03, 0.022, 0.016, 0.01, 0.04], [1, .7, .5, .35, .4])
    y[k:] += 1.0 * click + 0.22 * ring
    k2 = k + int(0.035 * SR)
    tick_n = n - k2
    y[k2:] += 0.18 * modes(tick_n, [5200, 7400], [0.012, 0.008], [1, .6]) * env(tick_n, 0.0004, 0.01)
    return fade(norm(y, 0.9), 0.001, 0.02)


def comb():
    """a quick run of plastic teeth ticks"""
    n = int(0.32 * SR); y = np.zeros(n)
    t = 0.01; k = 0
    while t < 0.27:
        i = int(t * SR); m = int(0.012 * SR)
        if i + m >= n: break
        tick = bp(rng.standard_normal(m), 1500, 5000) * env(m, 0.0003, 0.0018)
        tick += 0.5 * modes(m, [2300 + rng.random() * 500], [0.003], [1])
        y[i:i + m] += tick * (0.5 + 0.5 * np.sin(np.pi * t / 0.27))
        t += 0.019 + 0.007 * rng.random(); k += 1
    y += 0.025 * bp(rng.standard_normal(n), 1500, 5000) * np.sin(np.linspace(0, np.pi, n))
    return fade(norm(y, 0.8), 0.002, 0.03)


def dryer():
    """2 s seamless loop: fan noise + motor whine with a little wobble"""
    n = int(2.0 * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n + 4000)
    fan = lp(hp(noise, 180), 3200, 4)[4000:]
    fan += 0.35 * bp(noise, 900, 2400)[4000:]
    f0 = 196.0
    motor = sum(a * np.sin(2 * np.pi * f0 * h * t) for h, a in [(1, .5), (2, .35), (3, .22), (4, .12), (6, .07)])
    wob = 1 + 0.06 * np.sin(2 * np.pi * 3.0 * t)        # 3 Hz → whole cycles in 2 s, loops cleanly
    y = (fan / np.std(fan)) * 0.55 * wob + motor * 0.35
    # make the ends meet: crossfade the last 150 ms into the start
    m = int(0.15 * SR); w = np.linspace(0, 1, m)
    y[:m] = y[:m] * w + y[-m:] * (1 - w); y = y[:-m]
    return norm(y, 0.7)


def brush():
    """soft polish-brush swish"""
    n = int(0.18 * SR)
    y = bp(rng.standard_normal(n), 1600, 6000) * np.sin(np.linspace(0, np.pi, n)) ** 1.5
    return fade(norm(y, 0.55), 0.005, 0.03)


def meow():
    """a small kitten 'mew': gliding pitch through i→a→u formants"""
    dur = 0.55; n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    f0 = 620 + 420 * np.sin(np.pi * np.minimum(1, u * 1.25)) - 180 * u
    ph = 2 * np.pi * np.cumsum(f0) / SR
    src = sum(np.sin(h * ph) / h ** 1.1 * np.clip((9500 - h * f0) / 1500, 0, 1) for h in range(1, 18))
    src += 0.02 * rng.standard_normal(n)
    out = np.zeros(n)
    F = lambda a, b: a + (b - a) * u
    f1 = np.interp(u, [0, .35, .6, 1], [380, 900, 780, 430]); f2 = np.interp(u, [0, .35, .6, 1], [2500, 1550, 1250, 880])
    hop = 256
    for s in range(0, n, hop):
        e = min(n, s + hop); seg = src[max(0, s - 512):e]
        y = np.zeros_like(seg)
        for fc, g in [(f1[s], 1.0), (f2[s], 0.6), (3300, 0.25)]:
            b, a = signal.iirpeak(min(fc, SR / 2 - 100), 4, fs=SR); y += g * signal.lfilter(b, a, seg)
        out[s:e] = y[-(e - s):]
    amp = np.sin(0.5 * np.pi * np.minimum(1, u / 0.12)) ** .5 * np.exp(-np.maximum(0, u - 0.25) * 2.2)
    return fade(norm(out * amp, 0.8), 0.01, 0.06)


# ---------- the bank ----------
def bank():
    B = {}
    B['shutter'] = fade(norm(trim(load(SND + '/sounds/freedesktop/stereo/camera-shutter.oga'), 0.0, 0.42)), 0.002, 0.04)
    B['water'] = norm(trim(load(SND + '/tuxpaint/sounds/magic/rain.ogg'), 0.0, 1.0), 0.75)
    B['file'] = fade(norm(load(SND + '/tuxpaint/sounds/magic/chalk.wav'), 0.7), 0.003, 0.03)
    B['squeeze'] = fade(norm(trim(load(SND + '/tuxpaint/sounds/magic/toothpaste.ogg'), 0.15, 0.75), 0.8), 0.01, 0.08)
    B['cloth'] = fade(norm(load(SND + '/tuxpaint/sounds/magic/fold.ogg'), 0.8), 0.004, 0.05)
    B['popper'] = fade(norm(load(SND + '/tuxpaint/sounds/magic/confetti.ogg'), 0.85), 0.001, 0.02)
    B['giggle'] = fade(norm(load(SND + '/tuxpaint/sounds/giggle.wav'), 0.85), 0.005, 0.08)
    B['splash'] = fade(norm(load(SND + '/tuxpaint/sounds/magic/ripples.ogg'), 0.8), 0.003, 0.04)
    B['fizz'] = fade(norm(trim(load(SND + '/tuxpaint/sounds/magic/foam.ogg'), 0.0, 0.135), 0.7), 0.003, 0.03)
    B['sparkle'] = fade(norm(trim(load(SND + '/tuxpaint/sounds/magic/snowflake.ogg'), 0.0, 0.7), 0.6), 0.01, 0.2)
    B['magic'] = fade(norm(load(SND + '/tuxpaint/sounds/magic/realrainbow.ogg'), 0.6), 0.005, 0.3)
    B['harp'] = fade(norm(trim(load(SND + '/tuxpaint/sounds/harp.wav'), 0.0, 1.0), 0.6), 0.003, 0.25)
    B['snip'] = scissors()
    B['comb'] = comb()
    B['dryer'] = dryer()
    B['brush'] = brush()
    B['meow'] = meow()
    return B


def mp3(x):
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, 'a.wav'); m = os.path.join(d, 'a.mp3')
        wf.write(w, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-ac', '1', '-ar', str(SR), '-b:a', '48k', m], check=True)
        return open(m, 'rb').read()


if __name__ == '__main__':
    B = bank()
    out = {}
    os.makedirs(os.path.join(HERE, 'sfx_wav'), exist_ok=True)
    for k, x in B.items():
        wf.write(os.path.join(HERE, 'sfx_wav', k + '.wav'), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
        out[k] = base64.b64encode(mp3(x)).decode()
        print(f'{k:8s} {len(x) / SR:5.2f}s  {len(out[k]) // 1024} KB')
    json.dump(out, open(os.path.join(SRC, 'sfx.json'), 'w'))
    print('total', sum(len(v) for v in out.values()) // 1024, 'KB')

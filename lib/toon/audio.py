"""toon.audio: TTS (Docker tts-local) -> chỉnh cao độ/tốc độ theo từng giọng -> trộn nhạc nền + SFX theo spec."""
import json, os, subprocess, wave
import numpy as np
from .engine import T0, GAP, TAIL

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))

MUSIC = {
    'cheery': dict(beat=0.5, chords=[(261.6, [261.6, 329.6, 392.0]), (220.0, [220.0, 261.6, 329.6]), (174.6, [174.6, 220.0, 261.6]), (196.0, [196.0, 246.9, 293.7])]),
    'calm':   dict(beat=0.62, chords=[(196.0, [196.0, 246.9, 293.7]), (261.6, [261.6, 329.6, 392.0]), (220.0, [220.0, 261.6, 329.6]), (174.6, [174.6, 220.0, 261.6])]),
    'tense':  dict(beat=0.45, chords=[(220.0, [220.0, 261.6, 329.6]), (207.7, [207.7, 246.9, 311.1]), (174.6, [174.6, 207.7, 261.6]), (164.8, [164.8, 207.7, 246.9])]),
    'sad':    dict(beat=0.7, chords=[(220.0, [220.0, 261.6, 329.6]), (174.6, [174.6, 220.0, 261.6]), (130.8, [130.8, 164.8, 196.0]), (196.0, [196.0, 233.1, 293.7])]),
}


# ------------------------------------------------------------------ TTS
def write_lines(spec, proj):
    os.makedirs(os.path.join(proj, 'out'), exist_ok=True)
    open(os.path.join(proj, 'lines.txt'), 'w', encoding='utf-8').write('\n'.join(l['text'] for l in spec['lines']) + '\n')


def synth(spec, proj):
    write_lines(spec, proj)
    env = dict(os.environ, MSYS_NO_PATHCONV='1')
    subprocess.run(['docker', 'compose', 'run', '--rm', '-T', '-v', f'{HERE}:/toon', '-v', f'{os.path.abspath(proj)}:/proj', 'tts-local', 'python', '/toon/synth_lines.py', '/proj'], cwd=REPO, env=env, check=True)


def prep(spec, proj):
    out = os.path.join(proj, 'out'); durs = []; sp = spec['speed']
    for i, ln in enumerate(spec['lines']):
        v = spec['voices'].get(ln.get('voice', 'narrator'), {}); p = v.get('pitch', 1.0); s = v.get('speed', sp)
        af = f'asetrate={int(48000 * p)},aresample={SR},atempo={s / p:.4f},loudnorm=I=-16:TP=-1.5'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{out}/l{i:02d}.wav', '-af', af, '-ac', '1', '-ar', str(SR), f'{out}/p{i:02d}.wav'], check=True)
        w = wave.open(f'{out}/p{i:02d}.wav'); durs.append(w.getnframes() / w.getframerate())
    json.dump(durs, open(f'{out}/pdurs.json', 'w')); return durs


# ------------------------------------------------------------------ SFX
class Mixer:
    def __init__(self, total, tl):
        self.N = int(total * SR); self.mix = np.zeros(self.N, dtype=np.float32); self.tl = tl
    def add(self, x, at, g=1.0):
        x = np.asarray(x, dtype=np.float32); i = int(at * SR)
        if i < 0 or i >= self.N: return
        x = x[:max(0, self.N - i)]; self.mix[i:i + len(x)] += x * g
    @staticmethod
    def tt(d): return np.arange(int(d * SR)) / SR
    @staticmethod
    def env(x, a=0.005, r=None):
        n = len(x); e = np.minimum(1, np.arange(n) / (a * SR + 1)); r = r or n / SR
        return x * e * np.exp(-np.arange(n) / SR * (4.0 / r))
    def sweep(self, f0, f1, d, g=0.5):
        t = self.tt(d); f = f0 + (f1 - f0) * t / d; return self.env(np.sin(2 * np.pi * np.cumsum(f) / SR) * g, 0.003, d * 0.6)
    def noise(self, d, g=0.5): return self.env(np.random.default_rng(1).standard_normal(int(d * SR)).astype(np.float32) * g, 0.003, d * 0.4)
    def note(self, f, d, g=0.3):
        t = self.tt(d); w = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) + 0.15 * np.sin(6 * np.pi * f * t); return self.env(w * g, 0.003, d * 0.5)


def _sfx_typing(m, at, p):
    for i in range(p.get('n', 10)): m.add(m.noise(0.015, 0.4), at + i * p.get('every', 0.1))
def _sfx_send(m, at, p): m.add(m.sweep(500, 1500, 0.25, 0.4), at)
def _sfx_pop(m, at, p): m.add(m.sweep(400, 1100, 0.1, 0.35), at)
def _sfx_whoosh(m, at, p): m.add(m.noise(0.3, 0.25), at); m.add(m.sweep(300, 1800, 0.3, 0.2), at)
def _sfx_shock(m, at, p):
    m.add(m.sweep(150, 60, 0.4, 0.8), at); m.add(m.noise(0.12, 0.5), at); m.add(m.note(196, 0.5, 0.35), at + 0.3); m.add(m.note(185, 0.7, 0.35), at + 0.75)
def _sfx_error(m, at, p): m.add(m.sweep(300, 120, 0.3, 0.5), at)
def _sfx_ding(m, at, p): m.add(m.note(p.get('f', 1318), 0.5, 0.3), at)
def _sfx_count(m, at, p):
    for i in range(p.get('n', 14)): m.add(m.note(900 + 40 * i, 0.04, 0.15), at + i * p.get('every', 0.1))
def _sfx_tension(m, at, p):
    for i in range(p.get('n', 4)): m.add(m.sweep(180, 100, 0.12, 0.3), at + i * p.get('every', 0.25))
def _sfx_burst(m, at, p):
    for i in range(p.get('n', 22)): m.add(m.sweep(400 + 25 * i, 900 + 30 * i, 0.08, 0.25), at + i * p.get('every', 0.045))
def _sfx_sad(m, at, p):
    for i, f in enumerate([392, 349, 330, 262]): m.add(m.note(f, 0.35, 0.28), at + i * 0.28)
def _sfx_win(m, at, p):
    for i, f in enumerate([523, 659, 784, 1047]): m.add(m.note(f, 0.18, 0.25), at + i * 0.12)
def _sfx_boom(m, at, p): m.add(m.sweep(120, 40, 0.5, 0.9), at); m.add(m.noise(0.2, 0.6), at)
def _sfx_dun(m, at, p): m.add(m.note(196, 0.5, 0.4), at); m.add(m.note(147, 0.9, 0.4), at + 0.25)
def _sfx_melody(m, at, p):
    for i, f in enumerate(p['notes']): m.add(m.note(f, p.get('dur', 0.2), p.get('g', 0.25)), at + i * p.get('step', 0.2))
def _sfx_sweep(m, at, p): m.add(m.sweep(p['f0'], p['f1'], p.get('d', 0.3), p.get('g', 0.4)), at)
def _sfx_note(m, at, p): m.add(m.note(p['f'], p.get('d', 0.3), p.get('g', 0.3)), at)
def _sfx_noise(m, at, p): m.add(m.noise(p.get('d', 0.1), p.get('g', 0.4)), at)

SFX = {k[5:]: v for k, v in globals().items() if k.startswith('_sfx_')}


def music(m, spec, total):
    cfg = spec.get('music', {'mood': 'cheery'})
    if cfg.get('mood', 'cheery') == 'none': return
    pre = MUSIC[cfg.get('mood', 'cheery')]; chords = cfg.get('chords') or pre['chords']; beat = cfg.get('beat', pre['beat'])
    mus = np.zeros(m.N, dtype=np.float32); tm = 0.0; bar = 0
    while tm < total:
        root, tri = chords[bar % len(chords)]
        for b in range(4):
            at = tm + b * beat; bass = m.note(root / 2, 0.35, 0.30) if b % 2 == 0 else m.note(root / 2 * 1.5, 0.3, 0.2)
            i = int(at * SR); x = bass[:max(0, m.N - i)]; mus[i:i + len(x)] += x
            for k, f in enumerate(tri):
                pk = m.note(f * 2, 0.22, 0.10); i = int((at + beat / 2 + k * 0.012) * SR); x = pk[:max(0, m.N - i)]; mus[i:i + len(x)] += x
        tm += 4 * beat; bar += 1
    fade = np.minimum(1, np.minimum(np.arange(m.N) / (0.4 * SR), (m.N - np.arange(m.N)) / (0.8 * SR)))
    m.mix += mus * cfg.get('gain', 0.5) * fade


def mix(spec, proj, tl):
    out = os.path.join(proj, 'out'); m = Mixer(tl.TOTAL, tl)
    for i in range(len(tl.D)):
        w = wave.open(f'{out}/p{i:02d}.wav'); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        m.add(a, tl.ST[i], 0.95)
    music(m, spec, tl.TOTAL)
    for s in spec['sfx']:
        SFX[s['kind']](m, tl.tm(s['at']), s)
    pcm = (np.tanh(m.mix * 0.9) * 0.9 * 32767).astype(np.int16)
    w = wave.open(f'{out}/audio.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
    return tl.TOTAL

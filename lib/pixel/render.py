import json, os, subprocess
import numpy as np
from .core import Canvas, Ctx, val
from . import palette, scenes, actors, music, text


class Engine:
    def __init__(self, spec):
        m = spec.get("meta", {})
        self.spec, self.W, self.H = spec, *m.get("size", [240, 135])
        self.fps, self.scale = m.get("fps", 30), m.get("scale", 8)
        self.dur = float(spec["duration"])
        self.fade_in, self.fade_out = m.get("fade_in", .6), m.get("fade_out", 1.2)
        self.captions = spec.get("captions", [])
        sc = spec["scene"]
        self.scene = scenes.SCENES[sc["type"]](sc, self.W, self.H, m.get("seed", 7))

    def _camera(self, ctx, img):
        """Pixel-perfect zoom: integer steps only, so every pixel stays the same size. zoom/x/y are keyframes; `follow` = actor id."""
        cam = self.spec.get("camera")
        if not cam: return img
        t = ctx.t; z = max(1, int(round(val(cam.get("zoom", 1), t))))
        if z <= 1: return img
        fx, fy = val(cam.get("x"), t, self.W / 2), val(cam.get("y"), t, self.H / 2)
        if cam.get("follow"):
            for a in self.spec.get("actors", []):
                if a.get("id") == cam["follow"] and a["type"] in actors.POS:
                    fx, fy = actors.POS[a["type"]](ctx, a)
                    fx, fy = fx + val(cam.get("dx"), t), fy + val(cam.get("dy"), t)
        cw, ch = -(-self.W // z), -(-self.H // z)
        x0 = int(min(max(fx - cw / 2, 0), self.W - cw)); y0 = int(min(max(fy - ch / 2, 0), self.H - ch))
        return np.repeat(np.repeat(img[y0:y0 + ch, x0:x0 + cw], z, 0), z, 1)[:self.H, :self.W]

    def frame(self, t):
        pal, dark = palette.at(self.spec["timeline"], t)
        ctx = Ctx(Canvas(self.W, self.H), t, pal, dark)
        ctx.scene, ctx.scroll = self.scene, self.scene.scroll(t)
        live = [a for a in self.spec.get("actors", []) if a.get("from", -1e9) <= t < a.get("until", 1e9)]
        self.scene.back(ctx)
        for a in live:
            if actors.LAYERS[a["type"]] == "sky": actors.ACTORS[a["type"]](ctx, a)
        self.scene.water(ctx)
        for a in live:
            if actors.LAYERS[a["type"]] == "front": actors.ACTORS[a["type"]](ctx, a)
        if hasattr(self.scene, "overlay"): self.scene.overlay(ctx)
        f = min(1, t / self.fade_in) * min(1, (self.dur - t) / self.fade_out) if self.fade_in and self.fade_out else 1
        return self._camera(ctx, np.clip(ctx.cv.img * f, 0, 255).astype(np.uint8))

    def frame_full(self, t):
        """Full-resolution RGB frame (PIL Image) with captions; captions are drawn at final resolution, not on the pixel grid."""
        from PIL import Image
        im = Image.fromarray(self.frame(t)).resize((self.W * self.scale, self.H * self.scale), Image.NEAREST)
        for c in self.captions:
            if c["from"] <= t < c["to"]:
                text.caption(im, c["text"], c.get("pos", "bottom"), c.get("size", 44), c.get("color", "#ffffff"), c.get("box", True), c.get("weight", "Bold"))
        return im

    def render(self, out, start=0.0, end=None, log=print):
        end = self.dur if end is None else min(end, self.dur)
        os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
        wav = out.rsplit(".", 1)[0] + ".wav"
        has_audio = "music" in self.spec
        if has_audio: music.make_audio(self.spec["music"], self.dur, wav)
        S, SH = self.W * self.scale, self.H * self.scale
        full = bool(self.captions)  # captions need full-res frames; otherwise pipe the small grid and let ffmpeg upscale
        cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{S}x{SH}" if full else f"{self.W}x{self.H}",
               "-r", str(self.fps), "-i", "-"]
        if has_audio: cmd += ["-ss", str(start), "-i", wav]
        vf = "format=yuv420p" if full else f"scale={S}:{SH}:flags=neighbor,format=yuv420p"
        cmd += ["-vf", vf, "-c:v", "libx264", "-crf", "17", "-c:a", "aac", "-b:a", "192k", "-t", str(end - start), out]
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        n = int(round((end - start) * self.fps))
        for i in range(n):
            t = start + i / self.fps
            p.stdin.write((np.asarray(self.frame_full(t)) if full else self.frame(t)).tobytes())
            if i % 150 == 0: log(f"frame {i}/{n}")
        p.stdin.close(); p.wait()
        return out


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

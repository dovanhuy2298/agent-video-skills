"""Actors = things on the scene. Register with @actor("name", layer="front"|"sky"); fn(ctx, cfg). Any numeric param may be
a keyframe list (see core.val). Common cfg keys handled by the engine: "from", "until" (visibility window, seconds)."""
import math
from .core import hx, lerp, val, glow
from . import sprites

ACTORS = {}
LAYERS = {}


def actor(name, layer="front"):
    def deco(fn):
        ACTORS[name] = fn
        LAYERS[name] = layer
        return fn
    return deco


def _action(rider, t):
    for a in rider.get("actions", []):
        if a["from"] <= t < a["to"]:
            return a["do"]
    return "idle"


@actor("sailboat")
def sailboat(ctx, c):
    cv, t, P = ctx.cv, ctx.t, ctx.pal
    bx = int(val(c.get("x", 70), t)); hy = int(val(c.get("y", 96), t)) + round(math.sin(t * 1.4))
    lum = P["lum"]
    brown, cream, dark = hx("8a5a3a") * lum, hx("e8dcc0") * lum, hx("5a3a2a") * lum
    cv.rect(bx + 3, hy + 6, bx + 31, hy + 9, lerp(cv.img[hy + 7, 5], P["sea_bot"], .6))
    for r in range(6):
        col = dark if r == 0 else cream if r == 1 else brown * (.8 if r == 5 else 1)
        cv.rect(bx + r, hy + r, bx + 34 - 2 * r + (2 if r == 0 else 0), hy + r + 1, col)
    cv.px(bx + 35, hy - 1, dark); cv.px(bx + 36, hy - 2, dark)
    m = bx + 17
    cv.rect(m, hy - 34, m + 1, hy, dark)
    fl = int(t * 4) % 2
    cv.rect(m + 1, hy - 35, m + 5, hy - 34, hx("ee8a3a")); cv.rect(m + 1 + fl, hy - 34, m + 4 + fl, hy - 33, hx("ee8a3a"))
    top, bot = hy - 31, hy - 7
    for y in range(top, bot):
        f = (y - top) / (bot - top); w = int(15 * f * (1 + .05 * math.sin(t * 2))) + 1
        for x in range(m - w, m):
            cv.px(x, y, P["sail_sh"] if (x >= m - 3 or (y - top) % 9 == 8) else P["sail"])
    for y in range(hy - 30, hy - 4):
        w = int(13 * (y - (hy - 30)) / 26) + 1
        for x in range(m + 2, m + 2 + w):
            cv.px(x, y, P["sail"] if x < m + 2 + w - 2 else P["sail_sh"])
    cv.rect(m - 15, hy - 6, m, hy - 5, dark)
    rider = c.get("rider")
    if rider:
        rx, ry = bx + 6, hy - 9
        sprites.draw(ctx, rider["sprite"], rx, ry, _action(rider, t))
        if rider.get("glow") and ctx.dark > .05:
            an = sprites.anchor(rider["sprite"], "lantern") or [8, 7]
            glow(cv, rx + an[0], ry + an[1], 8, hx("ffcf70"), .45 * min(1, ctx.dark * 1.4))
    ph = int(t * 3.3) % 2
    cv.rect(bx - 3 + ph, hy + 6, bx + 3 + ph, hy + 7, P["hi"]); cv.rect(bx + 33, hy + 5 + ph, bx + 39, hy + 6 + ph, P["hi"])


@actor("sea_turtle")
def sea_turtle(ctx, c):
    cv, t, P = ctx.cv, ctx.t, ctx.pal
    rr = val(c.get("emerge", 1), t)
    if rr <= .02:
        return
    cx, wl, a = int(val(c.get("x", 176), t)), int(c.get("waterline", 86)), c.get("width", 24)
    b = c.get("height", 17) * rr
    sh = P["creature"]; sh_hi = lerp(sh, P["hi"], .35); sh_dk = sh * .75
    for yy in range(int(wl - b) - 1, wl):
        q = (wl - yy - .5) / max(b, .1)
        if q > 1:
            continue
        hw = a * math.sqrt(max(0, 1 - q * q))
        for x in range(int(cx - hw), int(cx + hw) + 1):
            col = sh; k = (x + (yy // 4 % 2) * 4) % 8
            if k == 0 and yy % 4 == 0: col = sh_hi
            elif k == 4 and yy % 4 == 0: col = sh_dk
            if q > .8: col = lerp(sh, P["hi"], .25)
            cv.px(x, yy, col)
    hxp, hyp = cx + a + 1 - (1 - rr) * 6, wl - 5 * rr
    for yy in range(int(hyp - 3), int(hyp + 3)):
        for x in range(int(hxp - 5), int(hxp + 6)):
            if ((x - hxp) / 5) ** 2 + ((yy + .5 - hyp) / 3) ** 2 <= 1 and yy < wl:
                cv.px(x, yy, P["creature_skin"])
    if not (t / 3.2 % 1 < .07):
        cv.px(int(hxp + 2), int(hyp - 1), hx("1a1a24"))
    for k in range(2):
        cv.rect(cx - a - 4 + k * 3 + int(t * 6) % 2, wl + k, cx + a + 7 - k * 3, wl + k + 1, lerp(cv.img[wl + k, 0], P["hi"], .8))


GULL = [[(0, 0), (4, 0), (1, 1), (3, 1), (2, 2)], [(0, 1), (1, 1), (2, 0), (3, 1), (4, 1)]]


@actor("gulls", layer="sky")
def gulls(ctx, c):
    cv, t, P = ctx.cv, ctx.t, ctx.pal
    for g, b in enumerate(c.get("birds", [])):
        gx = int(b["x0"] - (t - b.get("t0", 0)) * b["speed"]); gy = int(b["y0"] + 3 * math.sin(t * 1.6 + g))
        for (a, d) in GULL[int(t * 4 + g) % 2]:
            cv.px(gx + a, gy + d, P["sail"] * .95)


def _x(ctx, c, default=100):
    """x in screen px; with "world": true the actor is fixed in the world and moves with the scene's scroll."""
    return int(val(c.get("x", default), ctx.t)) - (int(ctx.scroll) if c.get("world") else 0)


def _ground(ctx, c):
    return int(val(c.get("y", ctx.scene.walk_y), ctx.t))


@actor("sprite")
def sprite_actor(ctx, c):
    """Any sprite JSON standing on the ground (y = feet line, defaults to the scene's walk_y)."""
    cv, t, P = ctx.cv, ctx.t, ctx.pal
    w, h = sprites.size(c["sprite"]); x = _x(ctx, c); feet = _ground(ctx, c); flip = c.get("flip", False)
    if c.get("shadow", True):
        for xx in range(x + 1, x + w - 1):
            if 0 <= xx < cv.W and 0 <= feet < cv.H: cv.img[feet, xx] *= .72
    sprites.draw(ctx, c["sprite"], x, feet - h, _action(c, t), flip)
    an = sprites.anchor(c["sprite"], "lantern")
    if c.get("glow") and an and P["lit"] > .05:
        glow(cv, x + (w - 1 - an[0] if flip else an[0]), feet - h + an[1], 9, hx("ffcf70"), .5 * min(1, float(P["lit"]) * 1.2))


@actor("lamppost")
def lamppost(ctx, c):
    cv, P = ctx.cv, ctx.pal
    x, base, h = _x(ctx, c), _ground(ctx, c), c.get("height", 36)
    I = float(P["lit"]); pole = P["bld_front"] * .7
    cv.rect(x, base - h, x + 1, base, pole); cv.rect(x, base - h, x + 6, base - h + 1, pole); cv.rect(x - 1, base - 2, x + 2, base, pole)
    head = lerp(pole * 1.3, P["lamp"], I)
    cv.rect(x + 4, base - h + 1, x + 8, base - h + 3, head)
    if I > .05:
        glow(cv, x + 6, base - h + 2, 13, P["lamp"], .55 * I)
        top = base - h + 3
        for y in range(top, base + 4):
            f = (y - top) / (base + 4 - top); hw = 2 + int((y - top) * .38)
            for xx in range(x + 6 - hw, x + 7 + hw):
                if (xx + y) % 2 == 0 and 0 <= xx < cv.W and 0 <= y < cv.H:
                    cv.img[y, xx] = lerp(cv.img[y, xx], P["lamp"], .16 * I * (1 - .4 * f))
        for yy in range(base + 1, base + 5):
            half = 12 - (yy - base) * 2
            for xx in range(x + 6 - half, x + 7 + half):
                if (xx + yy) % 2 == 0 and 0 <= xx < cv.W and 0 <= yy < cv.H:
                    cv.img[yy, xx] = lerp(cv.img[yy, xx], P["lamp"], .3 * I)


@actor("car")
def car(ctx, c):
    cv, t, P = ctx.cv, ctx.t, ctx.pal
    x, y, d = int(val(c.get("x", 0), t)), int(c.get("y", 126)), c.get("dir", 1)
    lum = float(P["lum"]); body = hx(c.get("color", "#c0392b")) * lum; dark = hx("14141c") * lum
    glass = lerp(P["sky"][2], P["window"], float(P["lit"]) * .7) * (.8 + .2 * lum)

    def R(x0, y0, x1, y1, col):
        if d > 0: cv.rect(x + x0, y + y0, x + x1, y + y1, col)
        else: cv.rect(x + 30 - x1, y + y0, x + 30 - x0, y + y1, col)
    R(0, -7, 30, -2, body); R(1, -3, 29, -2, body * .8); R(7, -11, 22, -7, body); R(9, -10, 14, -7, glass); R(15, -10, 20, -7, glass)
    spin = int(t * 12) % 2
    for wx in (4, 21):
        R(wx, -4, wx + 5, 0, dark); R(wx + 1 + spin, -3, wx + 2 + spin, -2, hx("9a9aa8") * lum)
    I = float(P["lit"]); hl = x + 30 if d > 0 else x
    R(28, -6, 30, -4, lerp(body, hx("fff2b0"), min(1, .4 + I)))
    if I > .1:
        for k in range(1, 22):
            for dy in range(-6, -6 + 2 + k // 3):
                xx = hl + k * d; yy = y + dy + k // 4
                if (xx + yy) % 2 == 0 and 0 <= xx < cv.W and 0 <= yy < cv.H:
                    cv.img[yy, xx] = lerp(cv.img[yy, xx], hx("fff2b0"), .2 * I * (1 - k / 22))


@actor("campfire")
def campfire(ctx, c):
    cv, t, P = ctx.cv, ctx.t, ctx.pal
    x, y = _x(ctx, c), _ground(ctx, c)
    s = .35 + .45 * float(P["lit"])
    glow(cv, x, y - 4, 16, hx("ffb04a"), .55 * s)
    for k, ph in enumerate((0, 1.7, 3.1, 4.6, 5.9)):
        hgt = 3 + int(3 + 2.5 * math.sin(t * 9 + ph * 2) + 1.5 * math.sin(t * 5.3 + ph))
        fx = x - 4 + k * 2
        cv.rect(fx, y - 3 - hgt, fx + 2, y - 2, hx("e8402a"))
        cv.rect(fx, y - 3 - hgt + 2, fx + 2, y - 2, hx("ff9a2a")); cv.rect(fx, y - 1 - hgt // 2 - 1, fx + 2, y - 2, hx("ffe27a"))
    cv.rect(x - 7, y - 2, x + 7, y, hx("5a3a2a") * float(P["lum"])); cv.rect(x - 6, y - 3, x + 6, y - 2, hx("3e2a1e"))
    for i in range(5):
        u = (t * .7 + i * .21) % 1
        cv.px(int(x + 4 * math.sin(i * 7 + t * 2) * u), int(y - 8 - u * 22), lerp(hx("ffb04a"), hx("ff6a2a"), u) * (1 - u * .4))


@actor("fireflies")
def fireflies(ctx, c):
    cv, t, P = ctx.cv, ctx.t, ctx.pal
    k = min(1.0, float(P["dark"]) * 1.4 + float(P["lit"]) * .15)
    if k < .05: return
    x0, x1, y0, y1 = c.get("x0", 0), c.get("x1", cv.W), c.get("y0", 70), c.get("y1", 118)
    for i in range(int(c.get("count", 16))):
        bx = x0 + ((i * 53.7) % (x1 - x0)); by = y0 + ((i * 29.3) % (y1 - y0))
        x = int(bx + 7 * math.sin(t * .5 + i)); y = int(by + 4 * math.sin(t * .7 + i * 1.9))
        b = max(0.0, math.sin(t * 1.3 + i * 2.1)) ** 2 * k
        if b > .05:
            cv.px(x, y, lerp(cv.img[y, x] if 0 <= x < cv.W and 0 <= y < cv.H else hx("000000"), hx("e8ff8a"), min(1, b * 1.2)))
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + dx < cv.W and 0 <= y + dy < cv.H and b > .4:
                    cv.px(x + dx, y + dy, lerp(cv.img[y + dy, x + dx], hx("e8ff8a"), b * .3))


# Focus points for the camera: id'd actor -> (x, y) in screen px at time t
POS = {}


def pos(name):
    def deco(fn):
        POS[name] = fn
        return fn
    return deco


@pos("sprite")
def _pos_sprite(ctx, c):
    w, h = sprites.size(c["sprite"]); return _x(ctx, c) + w / 2, _ground(ctx, c) - h / 2


@pos("sailboat")
def _pos_boat(ctx, c):
    return val(c.get("x", 70), ctx.t) + 17, val(c.get("y", 96), ctx.t) - 12


@pos("car")
def _pos_car(ctx, c):
    return val(c.get("x", 0), ctx.t) + 15, c.get("y", 126) - 6


@pos("sea_turtle")
def _pos_turtle(ctx, c):
    return val(c.get("x", 176), ctx.t), c.get("waterline", 86) - 8

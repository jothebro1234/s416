"""Generate Open Graph preview images (1200x630) for Discord/social sharing.

Usage:  python3 art/og.py
Reads department data from content/departments.ts (slug, code, name, accent).
Event previews use each event's poster (see content/events.ts `ogImage`).
"""
import re, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / "art" / "fonts"
OUT = ROOT / "public" / "og"
W, H = 1200, 630
BONE, RED, MUTED = (235, 234, 229), (237, 52, 59), (167, 170, 172)


def display(size, weight=800):
    f = ImageFont.truetype(str(FONTS / "BigShoulders.ttf"), size)
    try:
        f.set_variation_by_axes([weight, 72])
    except Exception:
        pass
    return f


def mono(size):
    return ImageFont.truetype(str(FONTS / "PlexMono.ttf"), size)


def cover(path, w=W, h=H, focus=(0.5, 0.5)):
    im = Image.open(path).convert("RGB")
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int((im.width - w) * focus[0]); y = int((im.height - h) * focus[1])
    return im.crop((x, y, x + w, y + h))


def gradient(img, stops, horizontal=True):
    """Darken with a linear gradient. stops: [(pos, alpha)]"""
    g = Image.new("L", (W, 1) if horizontal else (1, H))
    n = W if horizontal else H
    px = []
    for i in range(n):
        t = i / (n - 1)
        for (p0, a0), (p1, a1) in zip(stops, stops[1:]):
            if p0 <= t <= p1:
                px.append(int(255 * (a0 + (a1 - a0) * (t - p0) / max(1e-6, p1 - p0))))
                break
    g.putdata(px)
    g = g.resize((W, H))
    dark = Image.new("RGB", (W, H), (9, 10, 11))
    return Image.composite(dark, img, g)


def wordmark(draw_img, x, y, size, color=BONE):
    """SITE-416 cut along a horizontal seam, lower half offset."""
    f = display(size)
    layer = Image.new("RGBA", (int(size * 4.2), int(size * 1.1)), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((0, 0), "SITE", font=f, fill=color)
    wx = d.textlength("SITE", font=f)
    asc, _ = f.getmetrics()
    bar_w, bar_h = size * 0.26, size * 0.085
    bx = wx + size * 0.04
    by = asc * 0.56
    d.rectangle([bx, by, bx + bar_w, by + bar_h], fill=RED)
    d.text((bx + bar_w + size * 0.05, 0), "416", font=f, fill=color)
    bbox = layer.getbbox()
    layer = layer.crop(bbox)
    cut = int(layer.height * 0.544)
    top = layer.crop((0, 0, layer.width, cut - max(1, size // 90)))
    bot = layer.crop((0, cut, layer.width, layer.height))
    draw_img.paste(top, (x, y), top)
    draw_img.paste(bot, (x + int(size * 0.045), y + cut), bot)
    return layer.width, layer.height


def site_card():
    img = cover(ROOT / "public/images/env/hero-wide.jpg", focus=(0.85, 0.45))
    img = gradient(img, [(0, 0.92), (0.45, 0.55), (0.75, 0.0), (1, 0.0)])
    d = ImageDraw.Draw(img)
    d.text((72, 92), "SCP FOUNDATION  /  ROBLOX ROLEPLAY COMMUNITY", font=mono(17), fill=MUTED)
    d.rectangle([72, 82, 80, 90], fill=RED)
    ins = Image.open(ROOT / "public/brand/site-416-insignia.png").convert("RGBA"); ins.thumbnail((64, 64), Image.LANCZOS)
    img.paste(ins, (W - 72 - ins.width, 64), ins)
    w, h = wordmark(img, 70, 150, 230)
    d.rectangle([72, 150 + h + 38, 120, 150 + h + 41], fill=RED)
    d.text((136, 150 + h + 18), "PROFESSIONAL ROLEPLAY", font=display(44, 600), fill=BONE)
    img.save(OUT / "site.jpg", quality=86, optimize=True)


def dept_cards():
    src = (ROOT / "content/departments.ts").read_text()
    blocks = re.findall(r'slug: "([^"]+)",\s*code: "([^"]+)",\s*name: "([^"]+)".*?accentText: "(#[0-9a-fA-F]{6})".*?emblem: "([^"]+)".*?environment: "([^"]+)"', src, re.S)
    for slug, code, name, accent, emblem, env in blocks:
        img = cover(ROOT / "public" / env.lstrip("/"), focus=(0.5, 0.5))
        img = gradient(img, [(0, 0.94), (0.5, 0.7), (1, 0.25)])
        em = Image.open(ROOT / "public" / emblem.lstrip("/")).convert("RGBA")
        em.thumbnail((360, 360), Image.LANCZOS)
        ac = tuple(int(accent[i:i + 2], 16) for i in (1, 3, 5))
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gl = Image.new("RGBA", em.size, ac + (0,)); gl.putalpha(em.getchannel("A").point(lambda a: int(a * 0.55)))
        glow.paste(gl, (W - em.width - 110, (H - em.height) // 2), gl)
        glow = glow.filter(ImageFilter.GaussianBlur(28))
        img = Image.alpha_composite(img.convert("RGBA"), glow)
        img.paste(em, (W - em.width - 110, (H - em.height) // 2), em)
        img = img.convert("RGB")
        d = ImageDraw.Draw(img)
        ins = Image.open(ROOT / "public/brand/site-416-insignia.png").convert("RGBA"); ins.thumbnail((52, 52), Image.LANCZOS)
        img.paste(ins, (72, 58), ins)
        wordmark(img, 72 + 68, 64, 46)
        d.text((72, 370), code, font=mono(20), fill=ac)
        f = display(96)
        words, lines, line = name.upper().split(), [], ""
        for wd in words:
            t = (line + " " + wd).strip()
            if d.textlength(t, font=f) > 620 and line:
                lines.append(line); line = wd
            else:
                line = t
        lines.append(line)
        y = 400
        for ln in lines:
            d.text((70, y), ln, font=f, fill=BONE); y += 84
        img.save(OUT / f"dept-{slug}.jpg", quality=86, optimize=True)
        print("dept", slug)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    site_card()
    dept_cards()
    print("done")

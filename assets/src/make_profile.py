"""Draw the pictures used by the profile README and by showcase/EVIDENCE.md.

Lettering is Libre Franklin (SIL Open Font License, see letters-LICENSE.txt), kept as
outlines in letters.json, 1000 units per em. Every machine shows the same letters and
no font is fetched.
"""

import argparse
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

SRC = Path(__file__).resolve().parent
ASSETS = SRC.parent
LETTERS = json.loads((SRC / "letters.json").read_text(encoding="utf-8"))
SVG_NS = "http://www.w3.org/2000/svg"

# The colours of arcievals.com. Red is only for what failed or stopped.
SKY, INK, HOT, WHITE = "#BFE3FF", "#1B1DA8", "#E8360A", "#FFFFFF"
HOT_ON_DARK = "#FF5326"
DIM = "#6471DE"
W = 830

# ARCI, one real test: round 1 of the order-desk study. 24 tasks, each under 4 conditions,
# 1 = passed. Task i is of kind i % 3: refund an order, refund and add a note, check stock
# and add a note. The bigger model passed all 96.
# https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/results/order-desk-study.md
SMALLER = ("1011 1111 0000 1111 1111 0000 1011 1111 1000 1111 1111 0101 "
           "1111 1111 0010 1111 1111 1010 1111 1111 0001 1111 1111 0001").split()
BIGGER = ["1111"] * 24
assert "".join(SMALLER).count("1") == 70
assert [sum(row.count("0") for row in SMALLER[kind::3]) for kind in range(3)] == [2, 0, 24]

# OpenHands on SWE-bench Verified. How to rebuild these counts: showcase/EVIDENCE.md
BOTH, APRIL_ONLY, JUNE_ONLY, NEITHER, MISSING, EXTRA = 353, 18, 18, 63, 48, 37
SHARED = BOTH + APRIL_ONLY + JUNE_ONLY + NEITHER
APRIL, JUNE = BOTH + APRIL_ONLY, BOTH + JUNE_ONLY + EXTRA
assert (SHARED, SHARED + MISSING, APRIL, JUNE) == (452, 500, 371, 408)
assert BOTH + APRIL_ONLY == BOTH + JUNE_ONLY == 371


# ---------------------------------------------------------------- lettering and shapes

def n(value):
    return "0" if abs(value) < .05 else f"{value:.1f}".removesuffix(".0")


def width(text, size, weight=900, track=0):
    face = LETTERS[str(weight)]
    total = sum(face["glyphs"][c][0] for c in text)
    total += sum(face["kern"].get(a + b, 0) for a, b in zip(text, text[1:]))
    return (total + track * (len(text) - 1)) * size / 1000


def outline(shape, x, y, k):
    """Place one glyph. Relative moves keep the files small."""
    out, px, py, sx, sy = [], 0, 0, 0, 0
    for op, args in re.findall(r"([MLCZ])([^MLCZ]*)", shape):
        if op == "Z":
            out.append("z")
            px, py = sx, sy
            continue
        v = [round(float(a) * k + (y if i % 2 else x), 1) for i, a in enumerate(args.split())]
        if op == "M":
            out.append(f"M{n(v[0])} {n(v[1])}")
            sx, sy = v
        else:
            out.append(op.lower() + " ".join(n(a - (py if i % 2 else px)) for i, a in enumerate(v)))
        px, py = v[-2:]
    return "".join(out).replace(" -", "-")


def words(text, x, y, size, fill, weight=900, track=0, align="start", swap=None, room=None):
    """One line of lettering on baseline y. `room` is the width it must fit in."""
    wide = width(text, size, weight, track)
    if room is not None and wide > room:
        raise ValueError(f"{text!r} is {wide:.0f} wide, more than {room:.0f}")
    x -= {"start": 0, "middle": wide / 2, "end": wide}[align]
    face, k, out = LETTERS[str(weight)], size / 1000, []
    for i, char in enumerate(text):
        advance, shape = (swap or {}).get(char, face["glyphs"][char])
        out.append(outline(shape, x, y, k))
        x += (advance + track + face["kern"].get(text[i:i + 2], 0)) * k
    return f'<path fill="{fill}" d="{"".join(out)}"/>'


def rect(x, y, w, h, fill):
    return f'<path fill="{fill}" d="M{n(x)} {n(y)}h{n(w)}v{n(h)}h{n(-w)}z"/>'


def square(x, y, s):
    return f"M{n(x)} {n(y)}h{n(s)}v{n(s)}h{n(-s)}z"


def shape(points, x, y, s):
    return "M" + "L".join(f"{n(x + a * s)} {n(y + b * s)}" for a, b in points) + "z"


CROSS = ((.22, 0), (.5, .28), (.78, 0), (1, .22), (.72, .5), (1, .78),
         (.78, 1), (.5, .72), (.22, 1), (0, .78), (.28, .5), (0, .22))
OCTAGON = ((.2929, 0), (.7071, 0), (1, .2929), (1, .7071), (.7071, 1), (.2929, 1), (0, .7071), (0, .2929))


def bracket(x, y, w, fill):
    return f'<path fill="none" stroke="{fill}" stroke-width="5" d="M{n(x + 2.5)} {n(y)}v10h{n(w - 5)}v-10"/>'


def document(height, title, description, body):
    height = round(height)
    return (f'<svg xmlns="{SVG_NS}" viewBox="0 0 {W} {height}" width="{W}" height="{height}" role="img">\n'
            f"<title>{title}</title>\n<desc>{description}</desc>\n" + "\n".join(body) + "\n</svg>\n").encode()


# ---------------------------------------------------------------- the poster

# The stop sign on the j hops once. Without motion it simply sits there.
HOP = ("<style>@media (prefers-reduced-motion:no-preference){.stop{animation:hop .7s .9s}}"
       "@keyframes hop{0%,100%{transform:none}35%{transform:translateY(-22px)}"
       "70%{transform:translateY(5px)}85%{transform:translateY(-3px)}}</style>")


def poster(field, ink, hot):
    m, share = 30, .8
    face, track = LETTERS["900"], -18
    # Take the dot off the j. A stop sign goes there instead.
    advance, j = face["glyphs"]["j"]
    parts = re.findall(r"M[^M]*", j)
    dot = min(parts, key=lambda p: float(p[1:].split("L")[0].split("C")[0].split()[1]))
    stem = "".join(p for p in parts if p is not dot)
    nums = [float(v) for v in re.findall(r"-?[\d.]+", dot)]
    (left, right), (high, low) = (min(nums[0::2]), max(nums[0::2])), (min(nums[1::2]), max(nums[1::2]))

    size = (W - 2 * m) * share / width("Ajay", 1, track=track)
    k = size / 1000
    x0, base = m - 24 * k, m + 748 * k
    body = [HOP, "", words("Ajay", x0, base, size, ink, track=track, swap={"j": (advance, stem)})]
    jx = x0 + (face["glyphs"]["A"][0] + face["kern"].get("Aj", 0) + track) * k
    s = (low - high) * k * 1.22
    sx, sy = jx + (left + right) / 2 * k - s / 2, base + (high + low) / 2 * k - s / 2
    body.append(f'<path class="stop" fill="{hot}" d="{shape(OCTAGON, sx, sy, s)}"/>')

    rest, nx = "Surya Senthilrajan", sx + s + 20
    ns = (W - m - nx) / width(rest, 1, 700, -14)
    body.append(words(rest, nx, base - 742 * k + 742 * ns / 1000, ns, ink, 700, -14))

    rx = x0 + width("Ajay", size, track=track) + 18
    for i, line in enumerate(("Applied AI", "engineer,", "Bengaluru")):
        body.append(words(line, rx, base - (2 - i) * 32, 28, ink, 700, -6, room=W - m - rx))

    lines, y = ("I build AI agents, and the tools", "that tell you when they got worse."), base + 175 * k + 15
    ls = min((W - 2 * m) / width(t, 1, 900, -20) for t in lines)
    for i, line in enumerate(lines):
        y += ls * (.8 if not i else 1.04)
        body.append(words(line, m - 2, y, ls, ink, 900, -20))
    height = round(y + m + 4)
    body[1] = rect(0, 0, W, height, field)
    return document(height, "Ajay Surya Senthilrajan. Applied AI engineer, Bengaluru",
                    "I build AI agents, and the tools that tell you when they got worse. "
                    "The dot on the j is a red stop sign.", body)


# ---------------------------------------------------------------- ARCI: one real test

def checks(results, x, y, c, gap, ok, bad):
    """Each square is one check: a block per kind of job, a row per task, a column per condition."""
    passed, failed = "", ""
    for i, row in enumerate(results):
        for q, result in enumerate(row):
            cx, cy = x + (i % 3) * (4 * c + gap) + q * c, y + (i // 3) * c
            if result == "1":
                passed += square(cx + 1.2, cy + 1.2, c - 2.4)
            else:
                failed += shape(CROSS, cx + .8, cy + .8, c - 1.6)
    return f'<path fill="{ok}" d="{passed}"/>' + (f'<path fill="{bad}" d="{failed}"/>' if failed else "")


def arci(ok, bad):
    c, gap, between = 20, 10, 38
    block = 12 * c + 2 * gap
    top, body = 160, []
    for x, name, model, results in ((0, "Bigger model", "Gemma 4, 12B", BIGGER),
                                    (block + between, "Smaller model", "Qwen 3.5, 4B", SMALLER)):
        score = str("".join(results).count("1"))
        body += [words(name, x, 26, 32, ok, 900, -10), words(model, x, 60, 30, ok, 700),
                 words(score, x - 1, 145, 86, ok, 900, -30),
                 words("of 96", x + width(score, 86, 900, -30) + 8, 145, 32, ok, 700),
                 checks(results, x, top, c, gap, ok, bad)]
    s = W - 2 * (block + between)
    x, y = W - s, top + 8 * c - s
    body += [words("ARCI says", x + s / 2, 60, 32, ok, 900, -10, "middle"),
             f'<path fill="{HOT}" d="{shape(OCTAGON, x, y, s)}"/>',
             words("STOP", x + s / 2, y + s / 2 + 26, 72, WHITE, 900, -25, "middle")]
    x, y = block + between + 8 * c + 2 * gap, top + 8 * c + 7
    body.append(bracket(x, y, 4 * c, bad))
    y += 48
    body += [words("24 of the 26 failures", x, y, 32, ok, 700, room=W - x),
             words("were in one kind of job", x, y + 37, 32, ok, 700, room=W - x),
             f'<path fill="{ok}" d="{square(1, y - 21, 21)}"/>', words("passed", 31, y, 30, ok, 700),
             f'<path fill="{bad}" d="{shape(CROSS, 150, y - 22, 23)}"/>', words("failed", 182, y, 30, ok, 700)]
    return document(y + 48, "ARCI: one real test",
                    "Bigger model, Gemma 4 12B: 96 of 96 passed. Smaller model, Qwen 3.5 4B: 70 of 96 passed. "
                    "24 of the 26 failures were in one kind of job. ARCI says stop.", body)


# ---------------------------------------------------------------- work: a question that needs a memory

def memory(field, ink, quiet):
    """An illustration of the regulatory assistant. The squares stand for sites, and count nothing."""
    m, c = 30, 44
    body = [""]
    y = 76
    for line in ("“Which of those sites", "had earlier findings?”"):
        body.append(words(line, m - 2, y, 62, ink, 900, -22, room=W - 2 * m))
        y += 60
    y += 14
    top, col = y + 34, (W - 2 * m) / 3
    parts = (("Its last answer", "names some sites"), ("Its memory", "keeps which ones"), ("Its lookup", "reads their past"))
    for i, (name, what) in enumerate(parts):
        x = m + i * col
        body += [words(name, x, y, 30, ink, 900, -10, room=col - 14), words(what, x, top + 2, 26, ink, 700, room=col - 10)]
        sites = "".join(square(x + k * c, top + 24, c - 5) for k in range(4))
        body.append(f'<path fill="{ink}" d="{sites}"/>')
        if i == 2:
            past = "".join(square(x + k * c + 1.5, top + 24 + r * c + 1.5, c - 8) for k in range(4) for r in (1, 2))
            body.append(f'<path fill="none" stroke="{quiet}" stroke-width="3" d="{past}"/>')
        else:
            line, tip = x + 4 * c + 6, x + col - 16
            mid = top + 24 + (c - 5) / 2
            body.append(f'<path fill="none" stroke="{ink}" stroke-width="5" d="M{n(line)} {n(mid)}H{n(tip)}m-11 -11l11 11l-11 11"/>')
    height = round(top + 24 + 3 * c + m - 5)
    body[0] = rect(0, 0, W, height, field)
    return document(height, "A question that needs a memory",
                    "Someone asks: which of those sites had earlier findings? The assistant's last answer names some "
                    "sites, its memory keeps which ones, and its lookup reads their past. The squares are an illustration.", body)


# ---------------------------------------------------------------- OpenHands: where 37 came from

def openhands():
    m, rows, gap, left = 30, 8, 26, 132
    wide = -(-SHARED // rows)
    pitch = (W - 2 * m - left - gap) / (wide + MISSING // rows)
    s = pitch - 1.9
    x0 = m + left
    x1 = x0 + wide * pitch + gap

    def cells(x, y, first, last, size=s, nudge=0):
        return "".join(square(x + (i // rows) * pitch + nudge, y + (i % rows) * pitch + nudge, size)
                       for i in range(first, last))

    deep = rows * pitch
    top = 84
    body = [""]
    body += [words("452 submitted in both", x0, 58, 32, SKY, 700), words("48 only in June", W - m, 58, 32, SKY, 700, align="end")]
    for i, (month, total, extra) in enumerate((("April", APRIL, 0), ("June", JUNE, EXTRA))):
        y = top + i * (deep + 30)
        body += [words(month, m, y + 22, 30, WHITE if i else SKY, 700), words(str(total), m - 2, y + deep - 2, 54, WHITE if i else SKY, 900, -25),
                 f'<path fill="{SKY}" d="{cells(x0, y, 0, 371)}"/>',
                 f'<path fill="{DIM}" d="{cells(x0, y, 371, SHARED)}"/>']
        if extra:
            body += [f'<path fill="{WHITE}" d="{cells(x1, y, 0, extra)}"/>', f'<path fill="{DIM}" d="{cells(x1, y, extra, MISSING)}"/>']
        else:
            body.append(f'<path fill="none" stroke="{DIM}" stroke-width="1.5" d="{cells(x1, y, 0, MISSING, s - 1.5, .75)}"/>')
    y = top + 2 * deep + 30 + 7
    body.append(bracket(x1, y, -(-EXTRA // rows) * pitch - 1.9, WHITE))
    y += 50
    body += [words("371 resolved in each", x0, y, 32, SKY, 700),
             words("all 37 extra", W - m, y, 36, WHITE, 900, -12, "end")]
    height = round(y + m + 4)
    body[0] = rect(0, 0, W, height, INK)
    return document(height, "Where 37 more resolved issues came from",
                    f"Each square is one issue. OpenHands resolved {APRIL} of 500 in April and {JUNE} in June. On the {SHARED} "
                    f"issues submitted in both runs, each run resolved 371. The other {MISSING} had no April submission, "
                    f"and June resolved {EXTRA} of them.", body)


# ---------------------------------------------------------------- files

def generate():
    return {"poster-light.svg": poster(SKY, INK, HOT), "poster-dark.svg": poster(INK, SKY, HOT_ON_DARK),
            "arci-light.svg": arci(INK, HOT), "arci-dark.svg": arci(SKY, HOT_ON_DARK),
            "memory-light.svg": memory(SKY, INK, INK), "memory-dark.svg": memory(INK, SKY, SKY),
            "openhands.svg": openhands()}


def validate(data):
    root = ET.fromstring(data)
    if root.tag != f"{{{SVG_NS}}}svg":
        raise ValueError("expected an SVG root")
    for forbidden in (b"<script", b"<image", b"foreignObject", b"url(", b"@import", b"href"):
        if forbidden in data:
            raise ValueError(f"forbidden markup {forbidden.decode()}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--write", action="store_true", help="regenerate every SVG")
    mode.add_argument("--check", action="store_true", help="compare the SVGs on disk with this script")
    args = parser.parse_args()
    images = generate()
    failed = False
    for name, data in images.items():
        validate(data)
        path = ASSETS / name
        if args.write:
            path.write_bytes(data)
        elif not path.is_file() or path.read_bytes() != data:
            print(f"{name}: differs from generated SVG", file=sys.stderr)
            failed = True
    for path in sorted(ASSETS.glob("*.svg")):
        if path.name not in images:
            print(f"{path.name}: not made by this script", file=sys.stderr)
            failed = True
    if failed:
        return 1
    print(f"{'Wrote' if args.write else 'Checked'} {len(images)} profile SVGs.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

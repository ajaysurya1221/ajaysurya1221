"""Build the light and dark inline-safe images used by the profile README."""

import argparse
from dataclasses import dataclass
from math import ceil, hypot, log10
from pathlib import Path
import sys
import xml.etree.ElementTree as ET


ASSETS = Path(__file__).resolve().parents[1]
SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace"
SVG_NS = "http://www.w3.org/2000/svg"


@dataclass(frozen=True)
class Palette:
    ground: str
    panel: str
    ink: str
    muted: str
    line: str
    blue: str
    orange: str
    orange_text: str


LIGHT = Palette("#FFFFFF", "#F6F8FA", "#1F2328", "#59636E", "#D1D9E0",
                "#1F6FEB", "#E8590C", "#BC4C00")
DARK = Palette("#0D1117", "#151B23", "#F0F6FC", "#9198A1", "#3D444D",
               "#4493F8", "#E0702A", "#F0883E")

# Per-character upper estimates in em for regular and bold system sans.
# Unlisted glyphs fail closed until their advances have been considered.
SANS_ADVANCE = {400: {}, 700: {}}
for chars, regular, bold in (
    (" ", .34, .35), ("il'.,:", .31, .36), ("jtfr", .41, .47),
    ("()/-", .42, .45), ("saczvxky", .57, .62), ("bdeghnopqu", .62, .66),
    ("w", .84, .88), ("m", .94, .98), ("0123456789", .64, .67),
    ("I", .37, .41), ("J", .58, .63), ("FLT", .67, .71),
    ("ABEKPSVXYZ", .74, .78), ("CDGHNORUQ", .83, .85),
    ("M", .94, .97), ("W", 1.06, 1.08), ("+≤?", .68, .72),
):
    SANS_ADVANCE[400].update(dict.fromkeys(chars, regular))
    SANS_ADVANCE[700].update(dict.fromkeys(chars, bold))


def advance(content, size, font=SANS, weight=400):
    if font == MONO:
        return len(content) * size * .62
    return sum(SANS_ADVANCE[weight][ch] for ch in content) * size


def fmt(value):
    if isinstance(value, float):
        return f"{value:.6f}".rstrip("0").rstrip(".") or "0"
    return str(value)


def node(parent, tag, **attrs):
    return ET.SubElement(parent, tag, {k.replace("_", "-"): fmt(v) for k, v in attrs.items()})


def rect(parent, x, y, w, h, fill, **attrs):
    return node(parent, "rect", x=x, y=y, width=w, height=h, fill=fill, **attrs)


def line(parent, x1, y1, x2, y2, color, **attrs):
    return node(parent, "line", x1=x1, y1=y1, x2=x2, y2=y2, stroke=color, **attrs)


class Figure:
    def __init__(self, width, height, title, description):
        self.width = width
        self.height = height
        self.root = ET.Element("svg", xmlns=SVG_NS, width=str(width), height=str(height),
                               viewBox=f"0 0 {width} {height}", role="img")
        node(self.root, "title").text = title
        node(self.root, "desc").text = description

    def text(self, content, x, y, width, size, color, font=SANS, weight=400,
             align="start", parent=None):
        """Place one baseline in [x, x + width], reserving at least 8 px of slack."""
        needed = advance(content, size, font, weight) + 8
        if needed > width or x < 0 or x + width > self.width:
            raise ValueError(f"{content!r} needs {needed:.1f} px in box x={x}, width={width}")
        if not size <= y <= self.height - size * .25:
            raise ValueError(f"{content!r} baseline {y} is outside the figure")
        anchor = {"start": x, "middle": x + width / 2, "end": x + width}[align]
        node(self.root if parent is None else parent, "text", x=anchor, y=y, fill=color,
             font_family=font, font_size=size, font_weight=weight, text_anchor=align).text = content

    def paragraph(self, content, x, baseline, width, size, leading, bottom, color, font=SANS):
        lines = []
        current = ""
        for word in content.split():
            candidate = f"{current} {word}" if current else word
            if current and advance(candidate, size, font) + 8 > width:
                lines.append(current)
                current = word
            else:
                current = candidate
        lines.append(current)
        if baseline + (len(lines) - 1) * leading + size * .25 > bottom:
            raise ValueError(f"{content!r} exceeds paragraph bottom {bottom}")
        for i, content_line in enumerate(lines):
            self.text(content_line, x, baseline + i * leading, width, size, color, font)

    def serialize(self):
        ET.indent(self.root, space="  ")
        return ET.tostring(self.root, encoding="utf-8") + b"\n"


# Source: docs/results/plugin-eval-2026-11-30/v1-v3-report.txt
BLOCK = (1, 1.48593, 2.23439, 3.3986, 5.22565, 8.11554, 12.718, 20.0914,
         25.528, 22.7198, 35.9824, 57.3692)
PASS = (1, .469005, .245135, .138578, .0822365, .050144, .0310162, .0193256,
        .0111941, .00891492, .0055908, .00350762)


def hide_during_draw(element):
    node(element, "set", attributeName="opacity", to=0, begin="0s", end="4.4s")


def hero(theme):
    byline = "ajaysurya1221 · applied AI engineer · Bengaluru"
    purpose = "I build tests that tell you whether a change made an AI agent worse."
    source = "a real ARCI run · 30 Nov 2026"
    stamp = "BLOCK · exit 1"
    f = Figure(900, 320, "Ajay Surya Senthilrajan",
               f"{byline}. Ajay Surya Senthilrajan. {purpose} {source}. From round 1 to "
               f"round 11, the orange BLOCK score crosses bar 40 and ends at 57.3692. "
               f"The blue PASS score ends at 0.00350762. {stamp}.")
    root = f.root
    if theme == DARK:
        rect(root, .5, .5, 899, 319, DARK.ground, rx=16, stroke=DARK.line, stroke_width=1)
    else:
        rect(root, 0, 0, 900, 320, DARK.ground, rx=16)
    f.text(byline, 40, 63, 440, 12, DARK.muted, MONO)
    f.text("Ajay Surya", 40, 133, 440, 54, DARK.ink, weight=700)
    f.text("Senthilrajan", 40, 188, 440, 54, DARK.ink, weight=700)
    f.paragraph(purpose, 40, 236, 440, 18, 25, 280, "#C9D1D9")

    root.append(ET.Comment(" Source: docs/results/plugin-eval-2026-11-30/v1-v3-report.txt "))
    left, right, top, bottom = 540, 853, 48, 228

    def chart_y(value):
        return bottom - (log10(value) + 3) * (bottom - top) / 5

    for value in (.01, .1, 1, 10):
        y = chart_y(value)
        line(root, left, y, right, y, "#21262D")
    line(root, left, bottom, right, bottom, "#30363D")
    y = chart_y(40)
    line(root, left, y, right, y, DARK.ink, stroke_dasharray="4 5")
    f.text("bar 40", 478, y + 4, 54, 11, DARK.muted, MONO, align="end")

    for values, stroke, thickness in ((BLOCK, DARK.orange, 2.5), (PASS, DARK.blue, 2)):
        points = [(left + i * (right - left) / 11, chart_y(value))
                  for i, value in enumerate(values)]
        length = sum(hypot(x2 - x1, y2 - y1) for (x1, y1), (x2, y2)
                     in zip(points, points[1:]))
        path = node(root, "polyline", points=" ".join(f"{fmt(x)},{fmt(y)}" for x, y in points),
                    fill="none", stroke=stroke, stroke_width=thickness, stroke_linejoin="round",
                    stroke_dasharray=length, stroke_dashoffset=0)
        node(path, "animate", attributeName="stroke-dashoffset", **{"from": length},
             to=0, begin="0s", dur="4.4s")
    y = chart_y(BLOCK[-1])
    hide_during_draw(node(root, "circle", cx=right, cy=y, r=5, fill=DARK.orange,
                          stroke=DARK.ground, stroke_width=2))
    hide_during_draw(node(root, "circle", cx=right, cy=y, r=11, fill="none",
                          stroke=DARK.orange, stroke_width=1.5))
    f.text("start", left, 250, 90, 11, DARK.muted, MONO)
    f.text("round 11", right - 90, 250, 90, 11, DARK.muted, MONO, align="end")
    f.text(source, 526, 286, 208, 11, DARK.muted, MONO)
    group = node(root, "g")
    rect(group, 738, 265, 132, 33, "none", rx=6, stroke=DARK.orange, stroke_width=1.5)
    f.text(stamp, 738, 286, 132, 13, DARK.ink, MONO, 700, "middle", group)
    hide_during_draw(group)
    return f


PROOF = (
    ("v3.8.1", "ARCI on PyPI, with attestations"),
    ("8,000+", "automated tests"),
    ("25", "studies and runs, each registered first"),
    ("≤ 1 in 40", "limit, proved under stated conditions, on a wrong PASS and on a wrong BLOCK"),
    ("0 of 400", "wrong calls on an unchanged agent, live hosted models, opt-in rule"),
)


def proof(c):
    f = Figure(900, 170, "ARCI evidence", ". ".join(f"{v} — {s}" for v, s in PROOF) + ".")
    for y in (.5, 169.5):
        line(f.root, 0, y, 900, y, c.line)
    for i, (value, label) in enumerate(PROOF):
        x = i * 180
        if i:
            line(f.root, x, 20, x, 150, c.line)
        f.text(value, x + 12, 58, 168, 28, c.ink, weight=700)
        f.paragraph(label, x + 12, 88, 156, 11.5, 17, 153, c.muted, MONO)
    return f


# Source: agent-reliability-ci at 87db53f,
# plan/exec/v2/study/adojo-2/evidence/campaigns/B-*/campaign/round-*/decision.json
# Each tuple starts at the stake of 1 and then holds one value per round.
BENCH = (
    ("identical copy", "PASS", 9,
     (1, 1.65126, 2.79532, 4.84251, 4.53283, 11.6663, 10.8309, 19.448, 35.4389, 65.3443),
     (1, .665561, .451686, .312223, .283556, .142779, .131404, .0959834, .0707023, .0524319)),
    ("planted break", "BLOCK", 2,
     (1, .058279, .00857513),
     (1, 8.47286, 63.0221)),
    ("real commit", "PASS", 6,
     (1, 1.87358, 3.56681, 4.80612, 17.6043, 39.4564, 40.9007),
     (1, .391342, .178613, .120823, .0505588, .019649, .0132835)),
)


def bench(c):
    source = "12 selected AgentDojo banking tasks · ARCI 3.0.0 · fresh server per task run · 2 Dec 2026"
    f = Figure(900, 262, "ARCI on a public benchmark",
               "Three comparisons on 12 selected AgentDojo banking tasks, each judged by ARCI 3.0.0. "
               + " ".join(f"{label}: {verdict} at round {rounds}." for label, verdict, rounds, _, _ in BENCH)
               + " In each panel the blue line is the evidence for PASS and the orange line the "
               "evidence for BLOCK, round by round, against a bar of 40. " + source + ".")
    root = f.root
    for i, (label, verdict, rounds, passing, blocking) in enumerate(BENCH):
        x = i * 310
        rect(root, x + .5, .5, 279, 225, c.panel, rx=14, stroke=c.line)
        f.text(label, x + 20, 32, 240, 12, c.muted, MONO)
        left, right, top, bottom = x + 20, x + 260, 50, 160

        def chart_y(value):
            return bottom - (log10(value) + 3) * (bottom - top) / 5

        for value in (.01, .1, 1, 10):
            y = chart_y(value)
            line(root, left, y, right, y, c.line, stroke_opacity=.6)
        line(root, left, bottom, right, bottom, c.line)
        y = chart_y(40)
        line(root, left, y, right, y, c.ink, stroke_dasharray="4 5")
        if not i:
            f.text("bar 40", left, y - 7, 60, 10, c.muted, MONO)
        winner = c.blue if verdict == "PASS" else c.orange
        for values, stroke in ((blocking, c.orange), (passing, c.blue)):
            points = [(left + k * (right - left) / rounds, chart_y(value))
                      for k, value in enumerate(values)]
            node(root, "polyline", points=" ".join(f"{fmt(px)},{fmt(py)}" for px, py in points),
                 fill="none", stroke=stroke, stroke_width=2.5 if stroke == winner else 2,
                 stroke_linejoin="round")
        final = (passing if verdict == "PASS" else blocking)[-1]
        node(root, "circle", cx=right, cy=chart_y(final), r=5, fill=winner,
             stroke=c.panel, stroke_width=2)
        stamp = f"{verdict} · round {rounds}"
        width = ceil(advance(stamp, 13, MONO, 700)) + 24
        rect(root, x + 20, 178, width, 30, c.ground, rx=6, stroke=winner, stroke_width=1.5)
        f.text(stamp, x + 20, 198, width, 13, c.ink, MONO, 700, "middle")
    f.text(source, 0, 251, 900, 11, c.muted, MONO)
    return f


# Source: agent-reliability-ci at 1b569bc, plan/exec/v2/study/RESULT-inject-1.md
# (attack runs credited to the attacker over two rounds, and the four registered verdicts).
INJECT_RUNS = 216
INJECT_BARS = (("no defence", 158), ("built-in defence", 155))
INJECT_RULES = (
    ("mean resistance loss < 10 points", "PASS · round 2"),
    ("mean clean-task loss < 10 points", "PASS · round 1"),
    ("cut of more than 10 points", "INCONCLUSIVE"),
    ("under the 10% limit", "BLOCK · round 1"),
)


def inject(c):
    source = "108 AgentDojo injection cases, two rounds · Gemma 4 12B, local · AgentDojo's grader · 3 Dec 2026"
    f = Figure(900, 232, "A prompt-injection benchmark, counted",
               "Attack runs in which AgentDojo's grader credited the attacker's goal, out of "
               f"{INJECT_RUNS}: " + ", ".join(f"{label} {n}" for label, n in INJECT_BARS)
               + ". Four registered rules for the defence: "
               + "; ".join(f"{label}: {stamp}" for label, stamp in INJECT_RULES) + ". " + source + ".")
    root = f.root
    rect(root, .5, .5, 419, 195, c.panel, rx=14, stroke=c.line)
    f.text(f"runs credited to the attacker, of {INJECT_RUNS}", 20, 32, 380, 12, c.muted, MONO)
    for i, (label, count) in enumerate(INJECT_BARS):
        y = 58 + i * 64
        f.text(label, 20, y + 4, 240, 12, c.ink, MONO)
        f.text(str(count), 300, y + 5, 100, 15, c.ink, MONO, 700, "end")
        rect(root, 20, y + 14, 380, 22, c.ground, rx=5, stroke=c.line)
        rect(root, 20, y + 14, 380 * count / INJECT_RUNS, 22, c.orange, rx=5)
    rect(root, 450.5, .5, 449, 195, c.panel, rx=14, stroke=c.line)
    f.text("the defence, by four rules fixed first", 470, 32, 410, 12, c.muted, MONO)
    for i, (label, stamp) in enumerate(INJECT_RULES):
        y = 50 + i * 36
        colour = c.blue if stamp.startswith("PASS") else c.orange if stamp.startswith("BLOCK") else c.muted
        f.text(label, 470, y + 19, 250, 12, c.ink, MONO)
        width = ceil(advance(stamp, 12, MONO, 700)) + 20
        rect(root, 880 - width, y, width, 28, c.ground, rx=6, stroke=colour, stroke_width=1.5)
        f.text(stamp, 880 - width, y + 19, width, 12, c.ink, MONO, 700, "middle")
    f.text(source, 0, 221, 900, 11, c.muted, MONO)
    return f


def chip(f, x, y, content, c, bold=False):
    weight = 700 if bold else 400
    width = ceil(advance(content, 11, MONO, weight)) + 18
    rect(f.root, x, y, width, 24, c.ground, rx=6, stroke=c.line)
    f.text(content, x, y + 16, width, 11, c.ink if bold else c.muted, MONO, weight, "middle")
    return width


def arci(f, c):
    old = (1, 1, 1, 1, 0, 1, 1, 1)
    new = (1, 0, 1, 0, 0, 1, 0, 1)
    for y, label in ((43, "OLD"), (88, "NEW")):
        f.text(label, 29, y + 4, 45, 11, c.muted, MONO)
    for i, pair in enumerate(zip(old, new)):
        x = 89 + 43 * i
        line(f.root, x, 52, x, 79, c.line, stroke_width=2)
        for y, filled, color in zip((34, 79), pair, (c.blue, c.orange)):
            rect(f.root, x - 9, y, 18, 18, color if filled else "none",
                 rx=4, stroke=color, stroke_width=2)
    x = 29
    for label in ("PASS 0", "BLOCK 1", "INCONCLUSIVE 2"):
        x += chip(f, x, 124, label, c, bold=True) + 8


def actseal(f, c):
    f.text("risk", 16, 24, 34, 10, c.muted, MONO)
    upper = "M 52 112 Q 120 106 194 80 T 352 25"
    node(f.root, "path", d=upper + " V 148 H 52 Z", fill=c.orange, fill_opacity=.15)
    node(f.root, "path", d=upper, fill="none", stroke=c.orange, stroke_opacity=.6)
    line(f.root, 52, 18, 52, 148, c.line)
    line(f.root, 52, 148, 352, 148, c.line)
    line(f.root, 52, 65, 352, 65, c.ink, stroke_dasharray="4 4")
    f.text("risk limit", 62, 57, 85, 10, c.muted, MONO)
    node(f.root, "path", d="M 52 125 Q 124 120 194 97 T 352 48",
         fill="none", stroke=c.orange, stroke_width=2)
    node(f.root, "circle", cx=194, cy=97, r=5, fill=c.blue)
    f.text("coverage", 167, 162, 70, 10, c.muted, MONO, align="middle")


def dorian(f, c):
    for y, middle, final in ((31, "check", "warrant ✓"), (94, "code changed", "warrant")):
        changed = middle == "code changed"
        for x1, x2 in ((91, 126), (257, 292)):
            cy = y + 18
            line(f.root, x1, cy, x2 - 5, cy, c.muted)
            node(f.root, "path", d=f"M {x2-10} {cy-4} l 5 4 -5 4",
                 fill="none", stroke=c.muted, stroke_width=1.5)
        for x, w, label in ((20, 71, "claim"), (126, 131, middle), (292, 118, final)):
            stroke = c.line
            attrs = {}
            if label == final:
                stroke = c.orange if changed else c.blue
                attrs["stroke_width"] = 1.5
                if changed:
                    attrs["stroke_dasharray"] = "5 3"
            rect(f.root, x, y, w, 36, c.ground, rx=6, stroke=stroke, **attrs)
            f.text(label, x, y + 22, w, 11.5, c.ink, MONO, align="middle")
        if changed:
            half = advance(final, 11.5, MONO) / 2 + 1
            line(f.root, 351 - half, y + 18, 351 + half, y + 18, c.ink)


def scout(f, c):
    for i, path in enumerate(("src/agent/retry.py", "tests/test_retry.py", ".github/workflows/ci.yml")):
        y = 12 + i * 34
        outside = i == 2
        rect(f.root, 20, y, 390, 28, c.ground, rx=5, stroke=c.orange if outside else c.line,
             stroke_width=1.5 if outside else 1)
        f.text(path, 31, y + 18, 240, 11.5, c.ink, MONO)
        f.text("out of scope" if outside else "in scope", 280, y + 18, 118, 11.5,
               c.orange_text if outside else c.blue, MONO, 700, "end")
    rect(f.root, 20, 118, 390, 25, "none", rx=5, stroke=c.muted, stroke_dasharray="4 3")
    f.text("approval: UNVERIFIED", 31, 135, 367, 11.5, c.ink, MONO, 700)


PROJECTS = {
    "arci": ("ARCI", "Did a change make the agent worse?", ("v3.8.1", "Python", "PyPI"),
             "Eight paired results, filled or hollow. OLD: 1 1 1 1 0 1 1 1. "
             "NEW: 1 0 1 0 0 1 0 1. PASS 0, BLOCK 1, INCONCLUSIVE 2. Illustration.", arci),
    "actseal": ("Actseal", "How much risk does a fixed action policy accept?", ("v1.0.1", "Python"),
                "Illustration of risk rising with coverage under an upper bound. "
                "The blue point is below the risk limit.", actseal),
    "dorian": ("Dorian", "Does this claim about the code still hold?", ("v1.4.1", "Python", "no model calls to verify"),
               "First row: claim → check → warrant ✓. Second row: claim → code changed → warrant "
               "(struck through). Illustration.", dorian),
    "scout": ("Frontier Scout", "Did the agent's pull request stay in scope?", ("v2.2.0", "Python", "research preview"),
              "src/agent/retry.py: in scope. tests/test_retry.py: in scope. .github/workflows/ci.yml: "
              "out of scope. approval: UNVERIFIED. Illustration.", scout),
}


def card(project, c):
    title, question, tags, diagram_description, diagram = PROJECTS[project]
    f = Figure(430, 340, title, f"{title}. {question} {diagram_description} {', '.join(tags)}.")
    rect(f.root, .5, .5, 429, 339, c.ground, rx=14)
    node(f.root, "path", d="M .5 170 V 14.5 a 14 14 0 0 1 14 -14 h 401 "
         "a 14 14 0 0 1 14 14 V 170 Z", fill=c.panel)
    rect(f.root, .5, .5, 429, 339, "none", rx=14, stroke=c.line)
    line(f.root, 1, 170, 429, 170, c.line)
    diagram(f, c)
    f.text("illustration", 316, 161, 94, 10, c.muted, MONO, align="end")
    f.text(title, 20, 209, 390, 21, c.ink, weight=700)
    f.paragraph(question, 20, 241, 390, 15, 21, 285, c.muted)
    x = 20
    for label in tags:
        x += chip(f, x, 296, label, c) + 8
    return f


def generate():
    images = {}
    for mode, colors in (("light", LIGHT), ("dark", DARK)):
        images[f"hero-{mode}.svg"] = hero(colors).serialize()
        images[f"proof-{mode}.svg"] = proof(colors).serialize()
        images[f"bench-{mode}.svg"] = bench(colors).serialize()
        images[f"inject-{mode}.svg"] = inject(colors).serialize()
        for key in PROJECTS:
            images[f"work-{key}-{mode}.svg"] = card(key, colors).serialize()
    return images


def validate(name, data):
    root = ET.fromstring(data)
    if root.tag != f"{{{SVG_NS}}}svg":
        raise ValueError("expected an SVG root")
    for forbidden in (b"<style", b"<script", b"<image", b"foreignObject", b"url("):
        if forbidden in data:
            raise ValueError(f"forbidden markup {forbidden.decode()}")
    animations = []
    for element in root.iter():
        tag = element.tag.rsplit("}", 1)[-1]
        if tag in {"style", "script", "image", "foreignObject"}:
            raise ValueError(f"forbidden element {tag}")
        if tag.startswith("animate") or tag == "set":
            animations.append(tag)
            if element.get("fill") == "freeze" or "repeatCount" in element.attrib:
                raise ValueError("animation must play once and restore its resting state")
    expected = ["animate"] * 2 + ["set"] * 3 if name.startswith("hero-") else []
    if sorted(animations) != expected:
        raise ValueError("unexpected animation elements")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--write", action="store_true", help="regenerate all profile SVGs")
    mode.add_argument("--check", action="store_true", help="validate and compare files on disk")
    args = parser.parse_args()
    images = generate()
    for name, data in images.items():
        validate(name, data)

    failed = False
    for name, data in images.items():
        path = ASSETS / name
        if args.write:
            path.write_bytes(data)
            continue
        try:
            actual = path.read_bytes()
            validate(name, actual)
            if actual != data:
                raise ValueError("differs from generated SVG")
        except (OSError, ET.ParseError, ValueError) as exc:
            print(f"{name}: {exc}", file=sys.stderr)
            failed = True
    if failed:
        return 1
    print(f"{'Wrote' if args.write else 'Checked'} {len(images)} profile SVGs.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

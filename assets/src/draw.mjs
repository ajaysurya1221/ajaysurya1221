// Draws the pictures of the profile README and of showcase/EVIDENCE.md.
//   node assets/src/draw.mjs --write    rewrite assets/*.svg
//   node assets/src/draw.mjs --check    fail if a file differs
import assert from "node:assert/strict";
import {readFileSync, writeFileSync} from "node:fs";
import {scene, svg, text, themes, type} from "./kit.mjs";

// ARCI, two real tests of a smaller model. Per check: "-" passed only with the bigger model, "0" the same.
// https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/results/order-desk-study.md
const FIRST = "0-000000----00000000----0-0000000---00000000-0-000000000--0-000000000-0-00000000---000000000---0";
const FOLLOW_UP = [
  "000000000-00000000000-0000000000-000000000000-00000000000-00000000000-0000000000---000000000--00",
  "000000000--0000000000-00000000000-00000000000-00000000000-00000000000-00000000000-00000000000--0",
  "000000000-00000000000-00000000000000000000000-0000000000---0000000000-00000000000-00000000000--0",
  "00000000---00000000000-00000000000000-0000000-00000000000-0000000000---0000000000-00000000000-0-",
  "000000000000000000000-00000000000000000000000--0000000000000000000000-00000000000---000000000-00"
].join("");
const lost = checks => [...checks].filter(c => c === "-").length;
assert.deepEqual([FIRST.length, lost(FIRST), FOLLOW_UP.length, lost(FOLLOW_UP)], [96, 26, 480, 52]);

// OpenHands on SWE-bench Verified. How to rebuild these counts: showcase/EVIDENCE.md
const BOTH = 353, APRIL_ONLY = 18, JUNE_ONLY = 18, NEITHER = 63, MISSING = 48, EXTRA = 37;
assert.deepEqual([BOTH + APRIL_ONLY + JUNE_ONLY + NEITHER, BOTH + APRIL_ONLY, BOTH + JUNE_ONLY, BOTH + JUNE_ONLY + EXTRA], [452, 371, 371, 408]);

// The evidence after each check on a log scale: 1 is enough for ship, -1 for stop. The limit is 10 points.
function trail(checks) {
  const u = .1, stakes = [.25, .5], up = [0, 0], down = [0, 0], share = l => Math.log((Math.exp(l[0]) + Math.exp(l[1])) / 2) / Math.log(40);
  return [0, ...[...checks].map(c => {
    const d = c === "-" ? -1 : 0;
    stakes.forEach((q, i) => { up[i] += Math.log(1 + q / (1 - u) * (d + u)); down[i] += Math.log(1 - q / (1 + u) * (d + u)); });
    return share(up) > 0 ? share(up) : share(down) > 0 ? -share(down) : 0;
  })];
}
const line = checks => ({line:trail(checks).map((e, i) => [i / 480, e]), misses:[...checks].flatMap((c, i) => c === "-" ? [i + 1] : [])});
const css = (picture, at) => picture.css + `.say{animation:say .5s ease-out ${at}s both}@keyframes say{from{opacity:.68}to{opacity:1}}`;

// Type on a desk, where 1200 units are about 850 px: one size for figures, one for labels and one for small words.
// GitHub sets its own headings at 21 px and its text at 14 px, so 26 units, about 18 px, stay below a heading.
const figure = (words, x, y, fill) => text(words, x, y, 52, {fill, track:-.035});
const label = (words, x, y, fill, more) => text(words, x, y, 26, {fill, weight:650, track:-.012, ...more});
const small = (words, x, y, fill, more) => text(words, x, y, 24, {fill, track:-.006, ...more});

// A real test drawn as a line: the follow-up, 480 checks, still undecided at the end.
function poster(t, moving = true) {
  const picture = scene({x:12, y:236, R:1152, B:6, id:"p", box:[0, 500], answer:"unclear", thick:6.5, dot:4.8, ...line(FOLLOW_UP)}, t, {wait:.3, grow:3.2});
  const name = "Ajay Surya Senthilrajan", role = "Applied AI engineer, Bengaluru", does = ["I build AI agents, and the tools", "that tell you when they got worse."];
  const desk = text(name, 1, 58, 33, {fill:t.ink, weight:650, track:-.015}) + small(role, 2, 94, t.soft) + does.map((words, i) => text(words, 1, 378 + i * 52, 41, {fill:t.ink, track:-.022})).join("");
  const phone = text(name, 0, 78, 84, {fill:t.ink, track:-.04}) + text(role, 4, 130, 43, {fill:t.soft, track:-.02}) + does.map((words, i) => text(words, 2, 390 + i * 68, 60, {fill:t.ink})).join("");
  const body = (moving ? "" : `<path fill="${t.page}" d="M0 0h1200v500H0z"/>`) + picture.body + type(desk, phone);
  return svg(1200, 500, name + ". " + role + ". " + does.join(" "), {defs:picture.defs, css:moving ? picture.css : "", body});
}

// The poster at rest on its own background, for readers who turned motion off. animate.mjs draws the moving one.
// GitHub rewrites every source with "prefers-color-scheme: dark" when a reader fixed a theme, and drops the rest of
// its query. The README therefore writes "prefers-color-scheme:dark", without the space, beside reduced motion.
const still = t => poster(t, false);

// One real result of ARCI.
function arci(t) {
  const picture = scene({x:470, y:232, R:715, id:"f", box:[0, 500], answer:"stop", thick:6.5, dot:4.8, ...line(FIRST)}, t, {wait:.5, grow:2.6});
  const word = (words, share, angle, size, on, anchor = "middle") => {
    const [x, y] = picture.place(share, angle);
    return text(words, x, y + size * .35, size, {fill:t.ink, anchor, track:-.02, weight:on ? 650 : 500, extra:on ? ' class="say"' : ' opacity=".68"'});
  };
  const desk = (y, name, model, passed, fill) => label(name, 2, y, t.ink) + small(model, 2, y + 32, t.soft) + figure(passed, 0, y + 92, fill) + small("of 96", 72, y + 92, t.soft);
  const phone = (y, name, model, passed, fill) => text(name, 2, y, 40, {fill:t.ink, weight:650}) + text(model, 2, y + 46, 42, {fill:t.soft, track:-.025}) +
    text(passed, -2, y + 144, 104, {fill, track:-.05}) + text("of 96", 136, y + 144, 42, {fill:t.soft});
  const both = (side, a, b) => side(a, "Bigger model", "Gemma 4, 12B", "96", t.ink) + side(b, "Smaller model", "Qwen 3.5, 4B", "70", t.stop);
  const body = picture.body + type(both(desk, 112, 296) + word("Ship", .82, 21, 26) + word("Can’t tell yet", .975, 0, 26, false, "end") + word("Stop", .82, -22.5, 32, true),
    both(phone, 48, 294) + word("Ship", .82, 21, 46) + word("Can’t tell yet", .985, 0, 46, false, "end") + word("Stop", .82, -22.5, 58, true));
  return svg(1200, 500, "One real test. The bigger model passed 96 of 96 checks, the smaller one 70 of 96. ARCI says stop.", {...picture, css:css(picture, 3.05), body});
}

// What the regulatory assistant had to remember. The dots are an illustration.
function memory(t) {
  const dots = (x, y, rows, full, r, dx, dy) => Array.from({length:4 * rows}, (_, i) => {
    const cx = x + r + 2 + i % 4 * dx, cy = y + Math.floor(i / 4) * dy;
    return i < full ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${t.ink}"/>` : `<circle cx="${cx}" cy="${cy}" r="${r - 1.5}" fill="none" stroke="${t.ink}" stroke-opacity=".5" stroke-width="${r > 14 ? 3 : 2.4}"/>`;
  }).join("");
  const link = (x, y, length, r) => `<path d="M${x} ${y}h${length}" stroke="${t.ink}" stroke-width="${r * .62}" stroke-linecap="round"/><circle cx="${x + length + r * .5}" cy="${y}" r="${r}" fill="${t.ship}"/>`;
  const steps = [["Its last answer", "names some sites"], ["Its memory", "keeps which ones"], ["Its lookup", "reads their past"]];
  const desk = text("“Which of those sites had earlier findings?”", 0, 72, 34, {fill:t.ink, track:-.016}) + steps.map(([name, does], i) => label(name, 2 + i * 510, 180, t.ink) + small(does, 2 + i * 510, 213, t.soft) +
    dots(i * 510, 284, i < 2 ? 1 : 3, 4, 12, 40, 40) + (i < 2 ? link(i * 510 + 184, 284, 288, 6) : "")).join("");
  const phone = text("“Which of those sites", 0, 56, 66, {fill:t.ink, track:-.04}) + text("had earlier findings?”", 23, 128, 66, {fill:t.ink, track:-.04}) +
    steps.map(([name, does], i) => text(name, 2 + i * 408, 218, 45, {fill:t.ink, weight:650, track:-.03}) + text(does, 2 + i * 408, 266, 44, {fill:t.soft, track:-.03}) +
      dots(i * 408, 316, i < 2 ? 1 : 3, 4, 16, 56, 44) + (i < 2 ? link(i * 408 + 232, 316, 124, 8) : "")).join("");
  return svg(1200, 430, "A question to a regulatory assistant, and what it has to remember to answer it", {body:type(desk, phone)});
}

// 500 issues in two public runs, one dot each.
function openhands(t) {
  const cell = 15.6, left = 195, gap = 28, edge = left + 62 * cell + gap + 5.5, spot = (i, x, y) => [x + Math.floor(i / 8) * cell, y + i % 8 * cell];
  const group = (total, resolved, x, y, fill, missing) => Array.from({length:total}, (_, i) => {
    const [cx, cy] = spot(i, x, y).map(v => v.toFixed(1));
    return missing ? `<circle cx="${cx}" cy="${cy}" r="4.6" fill="none" stroke="${t.ink}" stroke-opacity=".38" stroke-width="1.6"/>` : `<circle cx="${cx}" cy="${cy}" r="5.5"${i < resolved ? ` fill="${fill}"` : ' opacity=".34"'}/>`;
  }).join("");
  const right = left + 57 * cell + gap;
  const row = (y, extra) => `<g fill="${t.ink}">${group(452, 371, left, y, t.ink)}${group(MISSING, extra, right, y, t.ship, !extra)}</g>`;
  const months = (each, a, b) => each(a, "April", "371") + each(b, "June", "408");
  const desk = months((y, month, total) => small(month, 2, y + 22, t.soft) + figure(total, 0, y + 76, t.ink), 100, 276) +
    small("452 submitted in both", left - 5, 58, t.ink) + small("48 only in June", edge, 58, t.ink, {anchor:"end"}) +
    small("371 in each, 353 of them the same", left - 5, 420, t.soft) + label("all 37 extra", edge, 420, t.ship, {anchor:"end"});
  const phone = months((y, month, total) => text(month, -2, y + 26, 40, {fill:t.soft}) + text(total, -6, y + 112, 98, {fill:t.ink, track:-.05}), 86, 262) +
    text("452 submitted in both", left - 6, 44, 40, {fill:t.ink}) + text("48 only in June", edge, 44, 40, {fill:t.ink, anchor:"end"}) +
    text("371 in each, 353 of them the same", left - 6, 444, 40, {fill:t.soft}) + text("all 37 extra", edge, 444, 44, {fill:t.ship, weight:650, anchor:"end"});
  const body = row(86, 0) + row(262, EXTRA) + type(desk, phone);
  return svg(1200, 462, "OpenHands resolved 371 issues in April and 408 in June. All 37 extra came from the 48 issues April never submitted.", {body});
}

const pictures = Object.entries({poster, still, arci, memory, openhands}).flatMap(([name, draw]) => Object.entries(themes).map(([mode, t]) => [`${name}-${mode}.svg`, draw(t)]));
assert(["--write", "--check"].includes(process.argv[2]), "Usage: node assets/src/draw.mjs --write|--check");
for (const [name, picture] of pictures) {
  const file = new URL("../" + name, import.meta.url);
  if (process.argv[2] === "--write") writeFileSync(file, picture);
  else assert.equal(readFileSync(file, "utf8").replaceAll("\r\n", "\n"), picture, name + " is out of date: node assets/src/draw.mjs --write");
}
console.log(pictures.length, "pictures", process.argv[2] === "--write" ? "written" : "match", "·", pictures.map(([name, p]) => name + " " + Math.round(p.length / 1024) + " KB").join(", "));

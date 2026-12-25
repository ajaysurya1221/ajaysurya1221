// Draws the pictures of the profile README and of showcase/EVIDENCE.md.
//   node assets/src/draw.mjs --write    rewrite assets/*.svg
//   node assets/src/draw.mjs --check    fail if a file differs
import assert from "node:assert/strict";
import {readFileSync, writeFileSync} from "node:fs";
import {scene, svg, text, themes} from "./kit.mjs";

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

// The name, underlined by a real test: the follow-up, 480 checks, still undecided at the end.
function poster(t) {
  const picture = scene({x:34, y:274, R:1130, B:6, id:"p", box:[0, 540], answer:"unclear", thick:6.5, dot:4.8, ...line(FOLLOW_UP)}, t, {wait:.3, grow:3.2});
  const body = picture.body + text("Applied AI engineer, Bengaluru", 28, 52, 38, {fill:t.soft}) +
    text("Ajay Surya Senthilrajan", 22, 178, 107, {fill:t.ink, track:-.045}) +
    text("I build AI agents, and the tools", 26, 434, 64, {fill:t.ink, track:-.04}) + text("that tell you when they got worse.", 26, 510, 64, {fill:t.ink, track:-.04});
  return svg(1200, 540, "Ajay Surya Senthilrajan. Applied AI engineer, Bengaluru. I build AI agents, and the tools that tell you when they got worse.", {...picture, body});
}

// The poster at rest on its own background, for readers who turned motion off. animate.mjs draws the moving one.
// GitHub rewrites every source with "prefers-color-scheme: dark" when a reader fixed a theme, and drops the rest of
// its query. The README therefore writes "prefers-color-scheme:dark", without the space, beside reduced motion.
const still = t => poster(t).replace(/<style>.*?<\/style>/, "").replace("</defs>", `</defs><path fill="${t.page}" d="M0 0h1200v540H0z"/>`);

// One real result of ARCI.
function arci(t) {
  const picture = scene({x:470, y:232, R:715, id:"f", box:[0, 500], answer:"stop", thick:6.5, dot:4.8, ...line(FIRST)}, t, {wait:.5, grow:2.6});
  const word = (words, share, angle, size, on, anchor = "middle") => {
    const [x, y] = picture.place(share, angle);
    return text(words, x, y + size * .35, size, {fill:t.ink, anchor, weight:on ? 650 : 500, extra:on ? ' class="say"' : ' opacity=".68"'});
  };
  const side = (y, name, model, passed, fill) => text(name, 26, y, 40, {fill:t.ink, weight:650}) + text(model, 26, y + 44, 36, {fill:t.soft}) +
    text(passed, 22, y + 144, 104, {fill, track:-.05}) + text("of 96", 160, y + 144, 42, {fill:t.soft});
  const body = picture.body + side(48, "Bigger model", "Gemma 4, 12B", "96", t.ink) + side(294, "Smaller model", "Qwen 3.5, 4B", "70", t.stop) +
    word("Ship", .82, 21, 52) + word("Can’t tell yet", .985, 0, 42, false, "end") + word("Stop", .82, -22.5, 62, true);
  return svg(1200, 500, "One real test. The bigger model passed 96 of 96 checks, the smaller one 70 of 96. ARCI says stop.", {...picture, css:css(picture, 3.05), body});
}

// What the regulatory assistant had to remember. The dots are an illustration.
function memory(t) {
  const dots = (x, y, rows, full) => Array.from({length:4 * rows}, (_, i) => {
    const cx = x + 20 + i % 4 * 58, cy = y + Math.floor(i / 4) * 54;
    return i < full ? `<circle cx="${cx}" cy="${cy}" r="18" fill="${t.ink}"/>` : `<circle cx="${cx}" cy="${cy}" r="16.5" fill="none" stroke="${t.ink}" stroke-opacity=".5" stroke-width="3"/>`;
  }).join("");
  const step = (x, name, does) => text(name, x, 296, 44, {fill:t.ink, weight:650}) + text(does, x, 344, 40, {fill:t.soft});
  const link = x => `<path d="M${x} 408h118" stroke="${t.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="${x + 122}" cy="408" r="8" fill="${t.ship}"/>`;
  const body = text("“Which of those sites", 20, 84, 84, {fill:t.ink, track:-.045}) + text("had earlier findings?”", 34, 176, 84, {fill:t.ink, track:-.045}) +
    step(26, "Its last answer", "names some sites") + step(426, "Its memory", "keeps which ones") + step(826, "Its lookup", "reads their past") +
    dots(26, 408, 1, 4) + link(262) + dots(426, 408, 1, 4) + link(662) + dots(826, 408, 3, 4);
  return svg(1200, 546, "A question to a regulatory assistant, and what it has to remember to answer it", {body});
}

// 500 issues in two public runs, one dot each.
function openhands(t) {
  const cell = 14.9, left = 214, gap = 28, spot = (i, x, y) => [x + Math.floor(i / 8) * cell, y + i % 8 * cell];
  const group = (total, resolved, x, y, fill, missing) => Array.from({length:total}, (_, i) => {
    const [cx, cy] = spot(i, x, y).map(v => v.toFixed(1));
    return missing ? `<circle cx="${cx}" cy="${cy}" r="4.6" fill="none" stroke="${t.ink}" stroke-opacity=".38" stroke-width="1.6"/>` : `<circle cx="${cx}" cy="${cy}" r="5.5"${i < resolved ? ` fill="${fill}"` : ' opacity=".2"'}/>`;
  }).join("");
  const right = left + 57 * cell + gap;
  const row = (y, month, total, extra) => text(month, 22, y + 26, 40, {fill:t.soft}) + text(String(total), 18, y + 112, 98, {fill:t.ink, track:-.05}) +
    `<g fill="${t.ink}">${group(452, 371, left, y, t.ink)}${group(MISSING, extra, right, y, t.ship, !extra)}</g>`;
  const body = text("452 submitted in both", left - 6, 44, 40, {fill:t.ink}) + text("48 only in June", 1171, 44, 40, {fill:t.ink, anchor:"end"}) +
    row(86, "April", 371, 0) + row(262, "June", 408, EXTRA) +
    text("371 in each, 353 of them the same", left - 6, 440, 40, {fill:t.soft}) + text("all 37 extra", 1171, 440, 44, {fill:t.ship, weight:650, anchor:"end"});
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

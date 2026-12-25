// Draws the pictures of the profile README and of showcase/EVIDENCE.md.
//   node assets/src/draw.mjs --write    rewrite assets/*.svg
//   node assets/src/draw.mjs --check    fail if a file differs
import assert from "node:assert/strict";
import {readFileSync, writeFileSync} from "node:fs";
import {scene, svg, text, themes, type, width} from "./kit.mjs";

// ARCI, one agent in two real tests of 16 tasks a round: against an identical copy of itself, and against a version that
// lost its notes on three of the tasks. Per check: "0" the same on both sides, "-" lost by the new version, "e" an error.
// https://github.com/ajaysurya1221/agent-reliability-ci/blob/64c5a9b/plan/exec/v2/study/RESULT-live-1.md (G-CONTROL)
// https://github.com/ajaysurya1221/agent-reliability-ci/blob/4ff5281/plan/exec/v2/study/RESULT-live-2.md (G-PLANTED)
const COPY = "0".repeat(20) + "e" + "0".repeat(75), BROKEN = ("---" + "0".repeat(13)).repeat(10);

// ARCI, a smaller model in place of a bigger one. Per check: "-" passed only with the bigger model, "0" the same.
// https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/results/order-desk-study.md
const FIRST = "0-000000----00000000----0-0000000---00000000-0-000000000--0-000000000-0-00000000---000000000---0";
const lost = checks => [...checks].filter(c => c === "-").length;
assert.deepEqual([COPY.length, BROKEN.length, lost(BROKEN), FIRST.length, lost(FIRST)], [96, 160, 30, 96, 26]);

// ARCI, 28 tests of an agent against an identical copy. The gap in score after the first round, in sixteenths of the tasks.
// https://github.com/ajaysurya1221/agent-reliability-ci/blob/4ff5281/plan/exec/v2/study/shortcut-0/out/shortcut-all.md
const GAPS = [0, -1, 2, 0, -1, 3, -1, 3, -3, -4, 2, -1, -2, -5, 0, 0, -2, 0, 0, 0, 0, 2, -4, -2, 2, 0, 2, 6].sort((a, b) => a - b);
const WORSE = GAPS.filter(gap => gap / 16 <= -.1).length, BETTER = GAPS.filter(gap => gap / 16 >= .1).length;
assert.deepEqual([GAPS.length, WORSE, BETTER], [28, 7, 8]);

// OpenHands on SWE-bench Verified. How to rebuild these counts: showcase/EVIDENCE.md
const BOTH = 353, APRIL_ONLY = 18, JUNE_ONLY = 18, NEITHER = 63, MISSING = 48, EXTRA = 37;
assert.deepEqual([BOTH + APRIL_ONLY + JUNE_ONLY + NEITHER, BOTH + APRIL_ONLY, BOTH + JUNE_ONLY, BOTH + JUNE_ONLY + EXTRA], [452, 371, 371, 408]);

// The evidence for ship and for stop after each check. ARCI answers at 40. The limit is a loss of 10 points, and a check
// that did not finish counts against both answers.
function evidence(checks) {
  const u = .1, stakes = [.25, .5], up = [0, 0], down = [0, 0], sum = l => (Math.exp(l[0]) + Math.exp(l[1])) / 2;
  return [[1, 1], ...[...checks].map(c => {
    const d = c === "0" ? 0 : -1, worst = c === "e" ? 1 : d;
    stakes.forEach((q, i) => { up[i] += Math.log(1 + q / (1 - u) * (d + u)); down[i] += Math.log(1 - q / (1 + u) * (worst + u)); });
    return [sum(up), sum(down)];
  })];
}
// The same numbers as in the decision files that ARCI saved for the two tests.
assert.deepEqual([evidence(COPY).at(-1)[0].toFixed(4), evidence(BROKEN).at(-1)[1].toFixed(4)], ["47.5886", "41.4241"]);

// On a log scale: 1 is enough for ship, -1 for stop. most: the checks from the first point to the outer ring.
const share = wealth => Math.log(wealth) / Math.log(40);
const line = (checks, most) => ({line:evidence(checks).map(([ship, stop], i) => [i / most, ship > 1 ? share(ship) : stop > 1 ? -share(stop) : 0]),
  misses:[...checks].flatMap((c, i) => c === "-" ? [i + 1] : [])});
const css = (picture, at) => picture.css + `.say{animation:say .5s ease-out ${at}s both}@keyframes say{from{opacity:.68}to{opacity:1}}`;

// Type on a desk, where 1200 units are about 850 px: one size for figures, one for labels and one for small words.
// GitHub sets its own headings at 21 px and its text at 14 px, so 26 units, about 18 px, stay below a heading.
const figure = (words, x, y, fill) => text(words, x, y, 52, {fill, track:-.035});
const label = (words, x, y, fill, more) => text(words, x, y, 26, {fill, weight:650, track:-.012, ...more});
const small = (words, x, y, fill, more) => text(words, x, y, 24, {fill, track:-.006, ...more});
// On a phone 1200 units are about 300 px, so 47 units are 12 px.
const strong = (words, x, y, fill, more) => text(words, x, y, 47, {fill, weight:650, track:-.02, ...more});
const quiet = (words, x, y, fill, more) => text(words, x, y, 47, {fill, track:-.02, ...more});

// The banner: both answers of ARCI, drawn round by round, because it only answers at the end of a round. It has its own background, for readers who turned motion off.
// animate.mjs makes the moving one from it.
const NAME = "Ajay Surya Senthilrajan", ROLE = "Applied AI engineer, Bengaluru", DOES = ["I build AI agents, and the tools", "that tell you when they get worse."];
const rounds = ({line, misses}) => ({line:line.filter((_, i) => i % 16 === 0), misses:line.flatMap((_, i) => i && i % 16 === 0 && misses.some(check => check > i - 16 && check <= i) ? [i / 16] : [])});
const RUNS = [{...rounds(line(COPY, 160)), answer:"ship"}, {...rounds(line(BROKEN, 160)), answer:"stop"}];
const banner = (height, t, place, words) => {
  const {css, ...picture} = scene({rings:5, id:"p", box:[0, height], runs:RUNS, ...place}, t, {wait:0, grow:0});
  return svg(1200, height, `${NAME}. ${ROLE}. ${DOES.join(" ")} Two real tests. Nothing changed: ship after 6 rounds. 3 of 16 tasks broken: stop after 10 rounds.`,
    {defs:picture.defs, body:`<path fill="${t.page}" d="M0 0h1200v${height}H0z"/>` + picture.body + words(picture.ends)});
};
const poster = t => banner(500, t, {x:12, y:262, R:1140, B:8.2, thick:6.5, dot:4.8}, ([[, y]]) =>
  text(NAME, 1, 58, 33, {fill:t.ink, weight:650, track:-.015}) + small(ROLE, 2, 94, t.soft) + DOES.map((words, i) => text(words, 1, 414 + i * 52, 41, {fill:t.ink, track:-.022})).join("") +
  label("Ship after 6 rounds", 1126, y + 60, t.shipWord, {anchor:"end"}) + small("nothing changed", 1126, y + 93, t.soft, {anchor:"end"}) +
  label("Stop after 10 rounds", 1126, 296, t.stopWord, {anchor:"end"}) + small("3 of 16 tasks broken", 1126, 329, t.soft, {anchor:"end"}));
const posterPhone = t => banner(880, t, {x:16, y:420, R:1120, B:12, thick:9, dot:7}, ([[, y]]) =>
  text(NAME, 0, 78, 84, {fill:t.ink, track:-.04}) + text(ROLE, 4, 140, 46, {fill:t.ink, track:-.02}) + DOES.map((words, i) => text(words, 2, 756 + i * 76, 64, {fill:t.ink})).join("") +
  text("Ship", 1104, y + 70, 54, {fill:t.shipWord, weight:650, anchor:"end", track:-.02}) + quiet("nothing changed", 1104, y + 118, t.soft, {anchor:"end"}) +
  text("Stop", 1104, 430, 54, {fill:t.stopWord, weight:650, anchor:"end", track:-.02}) + quiet("3 tasks broken", 1104, 478, t.soft, {anchor:"end"}));

// One real result of ARCI.
function arci(t) {
  const picture = scene({x:470, y:232, R:715, id:"f", box:[0, 500], answer:"stop", thick:6.5, dot:4.8, ...line(FIRST, 480)}, t, {wait:.5, grow:2.6});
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

// Nothing had changed in any of these tests, and one run still showed a gap.
function gaps(t) {
  const left = 14, step = 40, zero = 262, point = 4.4, end = left + 27 * step, tone = gap => gap / 16 <= -.1 ? t.stop : gap / 16 >= .1 ? t.ship : t.ink;
  const rim = side => `<path fill="none" stroke="${t.ink}" stroke-opacity=".8" stroke-width="2.9" stroke-linecap="round" stroke-dasharray=".1 10.4" d="M${left - 10} ${zero - side * 10 * point}H${end + 24}"/>`;
  const stems = GAPS.map((gap, i) => {
    const x = left + i * step, y = +(zero - gap * 6.25 * point).toFixed(1);
    return (gap ? `<path stroke="${tone(gap)}" stroke-width="6.5" stroke-linecap="round" d="M${x} ${zero}V${y}"/>` : "") + `<circle cx="${x}" cy="${y}" r="8.5" fill="${tone(gap)}"/>`;
  }).join("");
  const body = `<path stroke="${t.ink}" stroke-opacity=".5" stroke-width="2" d="M${left - 10} ${zero}H${end + 24}"/>` + rim(1) + rim(-1) + stems;
  const rest = GAPS.length - WORSE - BETTER, apart = WORSE + BETTER, middle = left + (WORSE + 6) * step, last = left + (GAPS.length - BETTER) * step;
  const desk = label(`Nothing had changed, yet ${apart} of ${GAPS.length} tests moved by 10 points or more`, 2, 40, t.ink) + small("The gap in score after one run, against an identical copy", 2, 73, t.soft) +
    label(`${WORSE} looked worse`, left + 3.75 * step, 362, t.stopWord) + small(`${rest} within 10 points`, middle, 362, t.soft, {anchor:"middle"}) + label(`${BETTER} looked better`, last + 5, 176, t.shipWord, {anchor:"start"}) +
    [["+10", 1], ["0", 0], ["-10", -1]].map(([words, side]) => small(words, 1198, zero - side * 10 * point + 8, t.soft, {anchor:"end"})).join("");
  const phone = strong(`Nothing changed, yet ${apart} of ${GAPS.length} tests moved`, 2, 42, t.ink) + quiet("The gap in score after one run", 2, 98, t.soft) +
    strong(`${WORSE} looked worse`, left + 3.75 * step, 378, t.stopWord) + quiet(`${rest} within 10`, middle, 378, t.soft) + strong(`${BETTER} looked better`, end - 14, 150, t.shipWord, {anchor:"end"}) +
    [["+10", 1], ["-10", -1]].map(([words, side]) => quiet(words, 1200, zero - side * 10 * point + 16, t.soft, {anchor:"end"})).join("");
  return svg(1200, 430, `Nothing had changed in 28 tests. After one run, ${WORSE} looked worse by 10 points or more, ${BETTER} looked better and ${rest} stayed within 10 points.`, {body:body + type(desk, phone)});
}

// What the OCR model returns, and what I added to it. The sentence is an example.
function boxes(t) {
  const size = 51, track = -.02, gap = 25, pad = 8, high = 62, lines = [["Room", "4", "was", "cleaned"], ["on", "Monday", "at", "noon"]], missed = "at";
  const block = (x, each) => lines.map((words, i) => {
    const y = 184 + i * 86;
    let at = x + 22;
    return words.map(word => {
      const w = width(word, size, {track}), drawn = (each ? `<rect x="${(at - pad).toFixed(1)}" y="${y - 48}" width="${(w + 2 * pad).toFixed(1)}" height="${high}" rx="6" stroke="${t.ship}" stroke-width="3" ${word === missed ? 'fill="none" stroke-dasharray="7 6"' : `fill="${t.ship}" fill-opacity=".14"`}/>` : "") + text(word, at, y, size, {fill:t.ink, track});
      at += w + gap;
      return drawn;
    }).join("");
  }).join("");
  const right = 646, region = `<rect x="2" y="122" width="541" height="174" rx="8" fill="none" stroke="${t.ink}" stroke-opacity=".6" stroke-width="3"/>`;
  const where = right + 22 + ["on", "Monday"].reduce((x, word) => x + width(word, size, {track}) + gap, 0) + width(missed, size, {track}) / 2;
  const desk = label("The model gives", 2, 40, t.ink) + small("one box for the whole text", 2, 73, t.soft) + label("What I added", right + 14, 40, t.ink) + small("a box for each word", right + 14, 73, t.soft) +
    small("not detected, so placed in the gap", where, 324, t.soft, {anchor:"middle"});
  const phone = strong("The model gives", 2, 42, t.ink) + quiet("one box", 2, 96, t.soft) + strong("What I added", right + 14, 42, t.ink) + quiet("a box for each word", right + 14, 96, t.soft) + quiet("placed in the gap", where, 340, t.soft, {anchor:"middle"});
  return svg(1200, 354, "PaddleOCR-VL gives one box for a whole text. I added a box for each word.", {body:region + block(0, false) + block(right, true) + type(desk, phone)});
}

// What the regulatory assistant had to remember: which sites, so that it can find their earlier findings. An illustration.
function memory(t) {
  const site = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t.ink}"/>`;
  const past = (x, y, r, gap) => `<path d="M${x} ${y}v${2 * gap}" stroke="${t.ink}" stroke-opacity=".5" stroke-width="3"/>` + [1, 2].map(i => `<circle cx="${x}" cy="${y + i * gap}" r="${r}" fill="${t.ship}"/>`).join("");
  const arrow = (x, y, length, arm, thick) => `<path d="M${x} ${y}h${length}m${-arm} ${-arm}l${arm} ${arm}l${-arm} ${arm}" fill="none" stroke="${t.ink}" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const steps = [["Its last answer", "named four sites"], ["Its memory", "keeps those four"], ["Its lookup", "finds their history"]];
  const column = (i, wide, y, r, dx, small, gap) => [0, 1, 2, 3].map(k => i * wide + r + 2 + k * dx).map(x => (i < 2 ? "" : past(x, y, small, gap)) + site(x, y, r)).join("");
  const desk = text("“Which of those sites had earlier findings?”", 0, 44, 34, {fill:t.ink, track:-.016}) + steps.map(([name, does], i) => label(name, 2 + i * 490, 124, t.ink) + small(does, 2 + i * 490, 157, t.soft) +
    column(i, 490, 206, 12, 40, 8, 36) + (i < 2 ? arrow(i * 490 + 184, 206, 262, 10, 3.7) : "")).join("");
  const phone = text("“Which of those sites had earlier findings?”", 0, 48, 55, {fill:t.ink, track:-.04}) + steps.map(([name, does], i) => strong(name, 2 + i * 408, 122, t.ink) + quiet(does, 2 + i * 408, 174, t.soft) +
    column(i, 408, 216, 14, 52, 10, 36) + (i < 2 ? arrow(i * 408 + 216, 216, 140, 14, 5) : "")).join("");
  return svg(1200, 306, "A question to a regulatory assistant, and what it has to remember to answer it", {body:type(desk, phone)});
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

const pictures = Object.entries({poster, "poster-phone":posterPhone, memory, boxes, gaps, arci, openhands}).flatMap(([name, draw]) => Object.entries(themes).map(([mode, t]) => [`${name}-${mode}.svg`, draw(t)]));
assert(["--write", "--check"].includes(process.argv[2]), "Usage: node assets/src/draw.mjs --write|--check");
for (const [name, picture] of pictures) {
  const file = new URL("../" + name, import.meta.url);
  if (process.argv[2] === "--write") writeFileSync(file, picture);
  else assert.equal(readFileSync(file, "utf8").replaceAll("\r\n", "\n"), picture, name + " is out of date: node assets/src/draw.mjs --write");
}
console.log(pictures.length, "pictures", process.argv[2] === "--write" ? "written" : "match", "·", pictures.map(([name, p]) => name + " " + Math.round(p.length / 1024) + " KB").join(", "));

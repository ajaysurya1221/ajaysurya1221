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

// Type on a desk, where 1200 units are about 830 px: one size for figures, one for labels and one for small words.
const figure = (words, x, y, fill) => text(words, x, y, 52, {fill, track:-.035});
const label = (words, x, y, fill, more) => text(words, x, y, 26, {fill, weight:650, track:-.012, ...more});
const small = (words, x, y, fill, more) => text(words, x, y, 24, {fill, track:-.006, ...more});

// The banner: both answers of ARCI, drawn round by round, because it only answers at the end of a round. A ring is two
// rounds, and it has colour only where a test was decided. Red dots are lost checks. GitHub shows the name beside it.
// It has its own background, for readers who turned motion off. animate.mjs makes the moving one from it.
const DOES = ["I build AI agents, and the tools", "that tell you when they get worse."];
const rounds = ({line, misses}) => ({line:line.filter((_, i) => i % 16 === 0), misses:line.flatMap((_, i) => i && i % 16 === 0 && misses.some(check => check > i - 16 && check <= i) ? [i / 16] : [])});
const RUNS = [{...rounds(line(COPY, 160)), answer:"ship"}, {...rounds(line(BROKEN, 160)), answer:"stop"}];
const banner = (height, t, place, words) => {
  const {css, ...picture} = scene({rings:5, id:"p", box:[0, height], runs:RUNS, fall:9, floor:0, ...place}, t, {wait:0, grow:0});
  return svg(1200, height, `${DOES.join(" ")} Two real tests. Nothing changed: ship after 6 rounds. 3 of 16 tasks broken: stop after 10 rounds.`,
    {defs:picture.defs, body:`<path fill="${t.page}" d="M0 0h1200v${height}H0z"/>` + picture.body + words(picture.ends)});
};
const poster = t => banner(260, t, {x:636, y:130, R:376, B:11.5, thick:4.6, dot:3.8}, ends =>
  DOES.map((words, i) => text(words, 1, 118 + i * 50, 40, {fill:t.ink, track:-.024})).join("") +
  [["Ship", "nothing changed", t.shipWord, 17], ["Stop", "3 tasks broken", t.stopWord, -1]].map(([says, why, tone, down], i) =>
    label(says, ends[i][0] + 26, ends[i][1] + down, tone) + small(why, ends[i][0] + 26, ends[i][1] + down + 29, t.soft)).join(""));
const posterPhone = t => banner(700, t, {x:14, y:446, R:800, B:12, thick:8, dot:6.5, box:[190, 700]}, ends =>
  DOES.map((words, i) => text(words, 2, 62 + i * 78, 66, {fill:t.ink, track:-.03})).join("") +
  [["Ship", "nothing changed", t.shipWord, 30], ["Stop", "3 tasks broken", t.stopWord, 6]].map(([says, why, tone, down], i) =>
    text(says, ends[i][0] + 48, ends[i][1] + down, 50, {fill:tone, weight:650, track:-.02}) + text(why, ends[i][0] + 48, ends[i][1] + down + 50, 44, {fill:t.soft, track:-.02})).join(""));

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

// The three pictures below are small and stand in a column of text, so their type is as big as that text. Two units are one pixel.
const TEXT = 31, TRACK = -.008;
const cell = (x, y, wide, t, guess) => `<rect x="${x.toFixed(1)}" y="${y}" width="${wide.toFixed(1)}" height="48" rx="7" stroke="${t.ship}" stroke-width="2.4" ${guess ? 'fill="none" stroke-dasharray="6 5.2"' : `fill="${t.ship}" fill-opacity=".12"`}/>`;

// Nothing had changed in any of these tests, and one run still showed a gap.
function gaps(t) {
  const left = 16, step = 32, zero = 132, point = 3.1, end = left + 27 * step, tone = gap => gap / 16 <= -.1 ? t.stop : gap / 16 >= .1 ? t.ship : t.ink;
  const rim = side => `<path fill="none" stroke="${t.ink}" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 9" d="M4 ${zero - side * 10 * point}H${end + 14}"/>`;
  const level = `<path stroke="${t.ink}" stroke-opacity=".4" stroke-width="1.6" d="M4 ${zero}H${end + 14}"/>`;
  const stems = GAPS.map((gap, i) => {
    const x = left + i * step, y = +(zero - gap * 6.25 * point).toFixed(1);
    return (gap ? `<path stroke="${tone(gap)}" stroke-width="4.6" stroke-linecap="round" d="M${x} ${zero}V${y}"/>` : "") + `<circle cx="${x}" cy="${y}" r="7" fill="${tone(gap)}"/>`;
  }).join("");
  const rest = GAPS.length - WORSE - BETTER, middle = left + (WORSE + 5.8) * step, worse = left + 3.6 * step, better = left + 24.5 * step;
  const words = (size, low, wide) => text(`${WORSE} looked worse`, worse, low, size, {fill:t.stopWord, weight:650, track:-.01}) + text(wide ? `${rest} within 10 points` : `${rest} within 10`, middle + (wide ? 20 : 60), low, size, {fill:t.soft, track:-.006}) +
    text(`${BETTER} looked better`, better, wide ? 76 : 70, size, {fill:t.shipWord, weight:650, track:-.01, anchor:"end"}) + [["+10", 1], ["-10", -1], ...wide ? [["0", 0]] : []].map(([label, side]) => text(label, 960, zero - side * 10 * point + size * .35, size, {fill:t.soft, track:-.006, anchor:"end"})).join("");
  return svg(960, 244, `Nothing had changed in 28 tests. After one run, ${WORSE} looked worse by 10 points or more, ${BETTER} looked better and ${rest} stayed within 10 points.`, {body:rim(1) + rim(-1) + level + stems + type(words(28, 210, true), words(38, 218, false)), phone:400});
}

// The box that the OCR model returns, and in it the ones that I added. The sentence is an example.
function boxes(t) {
  const missed = "at";
  let x = 18, body = "";
  for (const word of ["Room", "4", "was", "cleaned", "on", "Monday", missed, "noon"]) {
    const wide = width(word, TEXT, {track:TRACK}) + 16;
    body += cell(x, 16, wide, t, word === missed) + text(word, x + 8, 50, TEXT, {fill:t.ink, track:TRACK});
    x += wide + 10;
  }
  const all = Math.ceil(x + 8);
  return svg(all, 80, "PaddleOCR-VL gives one box for a whole text. I added a box for each word.", {body:`<rect x="2" y="2" width="${all - 4}" height="76" rx="12" fill="none" stroke="${t.ink}" stroke-opacity=".45" stroke-width="2.4"/>` + body});
}

// What the regulatory assistant has to remember: which sites the question means. An illustration.
function memory(t) {
  const say = (words, x) => [text(words, x, 40, TEXT, {fill:t.ink, track:TRACK}), x + width(words, TEXT, {track:TRACK})];
  const [before, a] = say("“Which of", 2), [sites, b] = say("those sites", a + 22), wide = b + 98 - (a + 10), [after, end] = say("had earlier findings?”", a + 10 + wide + 12);
  return svg(Math.ceil(end + 4), 60, "A question to a regulatory assistant. Its memory still holds the four sites that the question means.",
    {body:cell(a + 10, 6, wide, t) + before + sites + after + [0, 1, 2, 3].map(i => `<circle cx="${(b + 25 + i * 20).toFixed(1)}" cy="30" r="6.8" fill="${t.ship}"/>`).join("")});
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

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

// ARCI, Random Launch Order. 40 recorded rounds of two launches, one after the other: how many of the 15 real tasks passed in
// the first launch of a round (easy conditions) and in the second one (hard conditions). Both were the same version.
// The rows T07/... in https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/bench/random_order/live/result/launches.csv
const GOOD = Array(40).fill(14), BAD = [10, 7, 9, 9, 8, 9, 10, 9, 9, 7, 7, 9, 7, 6, 8, 8, 8, 8, 10, 10, 8, 9, 8, 8, 8, 9, 8, 9, 10, 9, 9, 9, 8, 8, 8, 7, 9, 8, 9, 6];
// Which version gets the first launch of a round, O for old and N for new. The second line is the first draw of a fixed seed.
// Nobody picked it, and it is not an even one. In Python: r = random.Random(1); [r.random() < .5 for _ in range(40)], True is O.
const OLD_FIRST = "O".repeat(40), DRAWN = "ONNOOONNOONONOONONNOONNOOOOOOOOOOOOONNNO";
// The answers of ARCI 3.16.0 to these rounds, with a limit of 10 points: of its default rule to the first order, and of --rule random-order
// to the second one. The default rule has no answer to the second order after 40 rounds. The words below the picture say so.
const ORDERS = [{order:OLD_FIRST, answer:"stop", round:4}, {order:DRAWN, answer:"ship", round:35}];
const passed = (order, side) => [...order].reduce((sum, first, i) => sum + (first === side ? GOOD : BAD)[i], 0);
assert.deepEqual([OLD_FIRST, DRAWN].map(order => [order.length, passed(order, "O"), passed(order, "N")]), [[40, 560, 335], [40, 482, 413]]);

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

// The next three pictures stand in a column of text, so their type is as big as that text. Each one is drawn twice: 1200 units wide
// for a desk, where they are about 830 px, and 716 units wide for a phone, where two units are one pixel. On a phone the README
// picks them by the theme of the phone and not by that of GitHub, so there they bring their own background.
const DESK = {wide:1200, type:23}, PHONE = {wide:716, type:29};
const TEXT = 31, TRACK = -.008;
const strong = {weight:650, track:-.01}, plain = {track:-.006};
const cell = (x, y, wide, t, guess, high = 48) => `<rect x="${x.toFixed(1)}" y="${y}" width="${wide.toFixed(1)}" height="${high}" rx="7" stroke="${t.ship}" stroke-width="2.4" ${guess ? 'fill="none" stroke-dasharray="6 5.2"' : `fill="${t.ship}" fill-opacity=".12"`}/>`;
const dotted = (from, to, y, t) => `<path fill="none" stroke="${t.ink}" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 9" d="M${from} ${y}H${to}"/>`;

// Nothing had changed in any of these tests, and one run still showed a gap. The letters have no minus sign, so –10 has a dash.
function gaps(t, {wide, type}) {
  const desk = wide > 1000, point = desk ? 2.9 : 3.3, zero = desk ? 120 : 136, left = 12, end = wide - (desk ? 124 : 72), step = (end - 12 - left) / 27;
  const tone = gap => gap / 16 <= -.1 ? t.stop : gap / 16 >= .1 ? t.ship : t.ink, at = i => +(left + i * step).toFixed(1);
  const stems = GAPS.map((gap, i) => {
    const y = +(zero - gap * 6.25 * point).toFixed(1);
    return (gap ? `<path stroke="${tone(gap)}" stroke-width="5" stroke-linecap="round" d="M${at(i)} ${zero}V${y}"/>` : "") + `<circle cx="${at(i)}" cy="${y}" r="7.5" fill="${tone(gap)}"/>`;
  }).join("");
  const rest = GAPS.length - WORSE - BETTER, high = desk ? 222 : 250;
  const lines = dotted(4, end, zero - 10 * point, t) + dotted(4, end, zero + 10 * point, t) + `<path stroke="${t.ink}" stroke-opacity=".5" stroke-width="1.6" d="M4 ${zero}H${end}"/>` +
    [[desk ? "+10 points" : "+10", 1], ["0", 0], ["–10", -1]].map(([label, side]) => text(label, wide - 2, zero - side * 10 * point + type * .35, type, {fill:t.soft, ...plain, anchor:"end"})).join("");
  // The words stand over or under their own dots, on the side where there is room.
  const words = desk ? text(`${WORSE} copies looked worse`, at(0) - 10, zero - 46, type, {fill:t.stopWord, ...strong}) + text(`${rest} within 10 points`, at(WORSE), zero + 62, type, {fill:t.soft, ...plain}) +
      text(`${BETTER} copies looked better`, at(27) + 8, zero + 62, type, {fill:t.shipWord, ...strong, anchor:"end"})
    : text(`${WORSE} looked worse`, at(0) - 8, zero - 56, type, {fill:t.stopWord, ...strong}) + text(`${rest} within 10 points`, at(WORSE) - 6, zero + 74, type, {fill:t.soft, ...plain}) +
      text(`${BETTER} looked better`, at(27) + 8, zero + 74, type, {fill:t.shipWord, ...strong, anchor:"end"});
  return svg(wide, high, `Nothing had changed in 28 tests. After one run, ${WORSE} copies looked worse by 10 points or more, ${BETTER} looked better and ${rest} stayed within 10 points.`, {body:lines + stems + words});
}

// The same 40 recorded rounds twice, as a comb: the bars of the old version above, those of the new one below. A bar is one
// launch, and its length is the number of tasks that passed. The line in the middle runs until ARCI has an answer, as in the banner.
function order(t, {wide, type}) {
  const desk = wide > 1000, left = desk ? 158 : 4, right = desk ? wide - 124 : wide - 4, pitch = (right - left) / 40, bar = pitch * .56;
  const task = desk ? 5.6 : 7, gap = desk ? 17 : 20, side = 15 * task + gap, start = left + (desk ? 0 : 8), big = type + 3;
  const comb = ({order:first, answer, round}, zero, title, says, why) => {
    const tone = answer === "ship" ? t.ship : t.stop, word = answer === "ship" ? t.shipWord : t.stopWord, stop = +(left + round * pitch).toFixed(1);
    const bars = launch => [...first].map((who, i) => {
      const up = (who === "O") === (launch === GOOD), long = launch[i] * task;
      return `M${(left + (i + .5) * pitch).toFixed(1)} ${+(up ? zero - gap : zero + gap).toFixed(1)}v${+(up ? -long : long).toFixed(1)}`;
    }).join("");
    const rows = [["O", "Old version", -1], ["N", "New version", 1]].map(([who, name, down]) => {
      const share = Math.round(passed(first, who) / 6) + "%", y = zero + (desk ? down * (gap + 7 * task) : down < 0 ? -side - 18 : side + 34);
      return desk ? text(name, 2, y + 8, type, {fill:t.ink, ...plain}) + text(share, wide - 2, y + 6, 38, {fill:t.ink, track:-.03, anchor:"end"}) + text("passed", wide - 2, y + 32, type, {fill:t.soft, ...plain, anchor:"end"})
        : text(name, left, y, type, {fill:t.soft, ...plain}) + text(share + " passed", right, y, type, {fill:t.ink, ...plain, anchor:"end"});
    }).join("");
    const head = zero - side - (desk ? 32 : 118);
    const words = desk ? text(title, 2, head, big, {fill:t.ink, ...strong}) + text(says, wide - 2 - width(why, big, plain) - 10, head, big, {fill:word, ...strong, anchor:"end"}) + text(why, wide - 2, head, big, {fill:t.soft, ...plain, anchor:"end"})
      : text(title, left, head, big, {fill:t.ink, ...strong}) + text(says, left, head + 44, big, {fill:word, ...strong}) + text(why, left + width(says, big, strong) + 10, head + 44, big, {fill:t.soft, ...plain});
    return words + rows + `<g fill="none" stroke="${t.ink}" stroke-width="${bar.toFixed(1)}"><path d="${bars(GOOD)}"/><path stroke-opacity=".5" d="${bars(BAD)}"/></g>` +
      dotted(stop, right, zero, t) + `<path stroke="${t.ink}" stroke-width="5.5" stroke-linecap="round" d="M${start} ${zero}H${stop}"/><circle cx="${start}" cy="${zero}" r="8" fill="${t.ink}"/>` +
      `<circle cx="${stop}" cy="${zero}" r="24" fill="${tone}" opacity=".2"/><circle cx="${stop}" cy="${zero}" r="13" fill="${tone}" stroke="${t.page}" stroke-width="4.4"/>`;
  };
  const top = side + (desk ? 56 : 146), next = 2 * side + (desk ? 98 : 232), high = Math.ceil(top + next + side + (desk ? 56 : 184)), [fixed, drawn] = ORDERS;
  const key = (desk ? ["The new version is an identical copy. Each bar is one run of 15 tasks: longer means more passed. Grey: a bad moment."]
    : ["The new version is an identical copy. Each bar is", "one run of 15 tasks: longer means more passed.", "Grey: a bad moment."]).map((words, i, all) => text(words, desk ? 2 : left, high - 8 - (all.length - 1 - i) * 38, type, {fill:t.soft, ...plain})).join("");
  return svg(wide, high, "The same 40 recorded rounds twice. If the old version always went first, it would pass 93% and its identical copy 56%, and ARCI’s default rule would say stop after 4 rounds, which is wrong. If chance decides, the old version goes first in 26 of the 40 rounds. It is 80% and 69%, and Random Launch Order says ship after 35 rounds, which is right.",
    {body:comb(fixed, top, desk ? "ARCI’s default rule, if the old version always went first" : "ARCI’s default rule, old version always first", "Stop after 4 rounds,", "wrong") + comb(drawn, top + next, desk ? "Random Launch Order, if chance decides who goes first" : "Random Launch Order, chance decides", "Ship after 35 rounds,", "right") + key});
}

// The box that the OCR model returns, and in it the ones that I added. The sentence is an example.
function boxes(t, {wide, type}) {
  const missed = "at", desk = wide > 1000, size = desk ? 23.4 : 29.6, pad = size * .26, gap = size * .32, high = size * 1.55, frame = size * 2.5;
  const line = (x0, y, mine) => {
    let x = x0 + size * .55, body = "";
    for (const word of ["Room", "4", "was", "cleaned", "on", "Monday", missed, "noon"]) {
      const long = width(word, size, {track:TRACK}) + 2 * pad;
      body += (mine ? cell(x, +(y + (frame - high) / 2).toFixed(1), long, t, word === missed, +high.toFixed(1)) : "") + text(word, x + pad, y + frame / 2 + size * .35, size, {fill:t.ink, track:TRACK});
      x += long + gap;
    }
    const all = x - gap + size * .55 - x0;
    return `<rect x="${x0}" y="${y}" width="${all.toFixed(1)}" height="${frame.toFixed(1)}" rx="10" fill="none" stroke="${t.ink}" stroke-opacity=".55" stroke-width="2.4"/>` + body;
  };
  const label = (words, x, y, fill, more) => text(words, x, y, type, {fill, ...plain, ...more}), x = desk ? 638 : 2, y = desk ? 42 : 186;
  return svg(wide, desk ? 104 : 264, "PaddleOCR-VL gives one box for a whole text. I added a box for each word.",
    {body:label("The model gives one box for the line", 2, desk ? 24 : 26, t.soft) + line(2, 42, false) + label("I added a box for each word", x, y - 18, t.shipWord, strong) + line(x, y, true)});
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

const paper = (picture, t) => picture.replace(/(viewBox="0 0 (\d+) (\d+)".*?<\/title>.*?<\/style>)/, `$1<path fill="${t.page}" d="M0 0h$2v$3H0z"/>`);
const both = draw => [t => draw(t, DESK), t => paper(draw(t, PHONE), t)];
const [gapsDesk, gapsPhone] = both(gaps), [orderDesk, orderPhone] = both(order), [boxesDesk, boxesPhone] = both(boxes);
const pictures = Object.entries({poster, "poster-phone":posterPhone, gaps:gapsDesk, "gaps-phone":gapsPhone, order:orderDesk, "order-phone":orderPhone,
  boxes:boxesDesk, "boxes-phone":boxesPhone, memory, arci, openhands}).flatMap(([name, draw]) => Object.entries(themes).map(([mode, t]) => [`${name}-${mode}.svg`, draw(t)]));
assert(["--write", "--check"].includes(process.argv[2]), "Usage: node assets/src/draw.mjs --write|--check");
for (const [name, picture] of pictures) {
  const file = new URL("../" + name, import.meta.url);
  if (process.argv[2] === "--write") writeFileSync(file, picture);
  else assert.equal(readFileSync(file, "utf8").replaceAll("\r\n", "\n"), picture, name + " is out of date: node assets/src/draw.mjs --write");
}
console.log(pictures.length, "pictures", process.argv[2] === "--write" ? "written" : "match", "·", pictures.map(([name, p]) => name + " " + Math.round(p.length / 1024) + " KB").join(", "));

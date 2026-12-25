// Turns the finished posters, assets/poster-*.svg and assets/poster-phone-*.svg, into GIFs with the same names.
//   node assets/src/animate.mjs        needs Chrome; set CHROME to its path if it is not found
// Nothing is redrawn: each frame is the poster with its lines, lost checks, end markers and colour moved in time.
// The first frame is the finished picture. Then both tests run once more, round by round, and the picture rests.
import {spawn} from "node:child_process";
import {existsSync, mkdtempSync, readFileSync, writeFileSync} from "node:fs";
import {createServer} from "node:http";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {themes} from "./kit.mjs";

const chrome = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(path => path && existsSync(path));
if (!chrome) throw Error("Set CHROME to the path of Chrome");

// Runs in the page, where the browser draws the frames.
async function animate({source, page, exact, phone, W, H}) {
  const STEP = 3, FADE = .6, RUN = 4.8, LAND = .7, REST = [260, 460];      // STEP and REST in 1/100 s, the others in seconds
  const DIM = .3, LEVELS = 3;                                              // colour before an answer, and the steps in which it comes
  const doc = new DOMParser().parseFromString(source, "image/svg+xml"), find = q => doc.querySelector(q);
  doc.querySelectorAll("style").forEach(style => style.remove());          // the still picture, without its own animation
  const colour = [...doc.querySelectorAll(".pwon")];                       // green, then red, in the order of the tests
  const tests = ["p", "p1"].map((id, k) => {
    const line = find(`.${id}line`), dots = [...doc.querySelectorAll(`.${id}dots circle`)], end = find(`.${id}end`);
    const points = line.getAttribute("d").slice(1).split("L").map(p => p.split(" ").map(Number));      // the start, then one point per round
    const steps = points.map((p, i) => i ? Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0), total = steps.reduce((a, b) => a + b);
    let sum = 0;
    const share = steps.map(s => (sum += s) / total);
    const arrives = dots.map(dot => points.findIndex(p => Math.abs(p[0] - dot.getAttribute("cx")) < .06 && Math.abs(p[1] - dot.getAttribute("cy")) < .06));
    if (arrives.includes(-1)) throw Error("A lost check is not on the line");
    const ghost = line.cloneNode();
    line.before(ghost);
    const between = (list, check) => { const i = Math.min(Math.floor(check), list.length - 2); return [list[i], list[i + 1], check - i]; };
    return {line, dots, end, ghost, arrives, checks:points.length - 1, last:points.at(-1), light:colour[k],
      at:check => { const [a, b, f] = between(points, check); return a.map((v, i) => v + (b[i] - v) * f); },
      drawn:check => { const [a, b, f] = between(share, check); return a + (b - a) * f; }};
  });
  const most = Math.max(...tests.map(test => test.checks));

  // faint: how far the old run has faded. check: how many checks of the new run are in. lands: how far each marker has opened.
  const draw = ({faint, check, lands}) => tests.forEach(({line, dots, end, ghost, arrives, checks, last, light, at, drawn}, k) => {
    const old = 1 - .8 * faint, running = check !== null, now = Math.min(check ?? 0, checks), land = lands[k];
    ghost.setAttribute("opacity", old);
    line.setAttribute("stroke-dasharray", "1 2");
    line.setAttribute("stroke-dashoffset", running ? 1 - drawn(now) : 1);
    line.setAttribute("opacity", running && now > 0 ? 1 : 0);
    dots.forEach((dot, i) => dot.setAttribute("opacity", running && now >= arrives[i] ? 1 : old));
    const [x, y] = running ? at(now) : last, size = running ? .5 + .5 * land : 1 - .5 * faint;
    end.setAttribute("transform", `translate(${x} ${y}) scale(${size}) translate(${-last[0]} ${-last[1]})`);
    end.setAttribute("opacity", running ? Math.min(1, now / 2) : 1 - faint);
    light.setAttribute("opacity", DIM + (1 - DIM) * Math.round((running ? land : 1 - faint) * LEVELS) / LEVELS);
  });
  const smooth = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3, ease = t => .45 * t + .55 * smooth(t);
  const count = seconds => Math.round(seconds * 100 / STEP), moments = [{faint:0, check:null, lands:[1, 1], wait:REST[0]}];
  for (let i = 1, n = count(FADE); i <= n; i++) moments.push({faint:smooth(i / n), check:null, lands:[0, 0]});
  const since = tests.map(() => 0), land = count(LAND);
  for (let i = 1, n = count(RUN); i <= n + land; i++) {
    const check = most * ease(Math.min(1, i / n));
    const lands = tests.map((test, k) => check >= test.checks - 1e-6 ? out(Math.min(1, since[k]++ / land)) : 0);
    moments.push({faint:i > n ? 1 - (i - n) / land : 1, check, lands:i === n + land ? [1, 1] : lands});
  }
  moments.at(-1).wait = REST[1];

  const canvas = Object.assign(document.createElement("canvas"), {width:W, height:H}), pen = canvas.getContext("2d", {willReadFrequently:true});
  const pixels = async moment => {
    draw(moment);
    const picture = new Image();
    picture.src = "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(doc));
    await picture.decode();
    pen.fillStyle = page;
    pen.fillRect(0, 0, W, H);
    pen.drawImage(picture, 0, 0, W, H);
    return pen.getImageData(0, 0, W, H).data;
  };

  // One palette for all frames, from the finished picture and three moments of the run.
  const seen = new Map(), key = (d, i) => d[i] << 16 | d[i + 1] << 8 | d[i + 2];
  for (const i of [0, count(FADE) >> 1, count(FADE) + count(RUN) * .4 | 0, count(FADE) + count(RUN) * .8 | 0]) {
    const d = await pixels(moments[i]);
    for (let j = 0; j < d.length; j += 4) seen.set(key(d, j), (seen.get(key(d, j)) ?? 0) + 1);
  }
  const colours = [...seen].map(([c, n]) => [c >> 16, c >> 8 & 255, c & 255, n ** .8]);
  let boxes = [colours];
  while (boxes.length < 250) {                                             // median cut
    let best = null;
    for (const box of boxes) for (const a of [0, 1, 2]) {
      let low = 255, high = 0, weight = 0;
      for (const c of box) { low = Math.min(low, c[a]); high = Math.max(high, c[a]); weight += c[3]; }
      const score = (high - low) ** 2 * Math.sqrt(weight);
      if (high > low && (!best || score > best.score)) best = {box, a, score, weight};
    }
    if (!best) break;
    best.box.sort((p, q) => p[best.a] - q[best.a]);
    let half = 0, cut = 0;
    while (cut < best.box.length - 1 && (half += best.box[cut][3]) < best.weight / 2) cut++;
    cut = Math.max(1, cut);
    boxes = boxes.flatMap(box => box === best.box ? [box.slice(0, cut), box.slice(cut)] : [box]);
  }
  const mean = group => { const w = group.reduce((s, c) => s + c[3], 0); return [0, 1, 2].map(a => group.reduce((s, c) => s + c[a] * c[3], 0) / w); };
  const nearest = (list, r, g, b) => {
    let best = 0, least = Infinity;
    for (let i = 0; i < list.length; i++) { const d = (list[i][0] - r) ** 2 + (list[i][1] - g) ** 2 + (list[i][2] - b) ** 2; if (d < least) { least = d; best = i; } }
    return best;
  };
  let palette = boxes.map(mean);
  for (let round = 0; round < 8; round++) {                                // k-means
    const groups = palette.map(() => []);
    for (const c of colours) groups[nearest(palette, c[0], c[1], c[2])].push(c);
    palette = palette.map((p, i) => groups[i].length ? mean(groups[i]) : p);
  }
  const [paper, ...inks] = [page, ...exact].map(c => c.match(/\w\w/g).map(v => parseInt(v, 16)));
  palette = [paper, ...inks, ...palette.map(p => p.map(Math.round))].slice(0, 255);
  const NONE = 255;                                                        // transparent

  // A fixed 8 by 8 pattern between the two nearest colours, so that a pixel that does not change keeps its colour.
  const bayer = (x, y) => { let v = 0; for (let b = 0; b < 3; b++) v = v << 2 | ((x >> b & 1) ^ (y >> b & 1)) << 1 | (y >> b & 1); return (v + .5) / 64; };
  const pattern = Array.from({length:64}, (_, i) => bayer(i & 7, i >> 3)), pairs = new Map();
  const pair = c => {
    if (pairs.has(c)) return pairs.get(c);
    const rgb = [c >> 16, c >> 8 & 255, c & 255], one = nearest(palette, ...rgb);
    let two = one, mix = 0, least = palette[one].reduce((s, v, a) => s + (v - rgb[a]) ** 2, 0);
    if (least) palette.forEach((p, i) => {
      const along = p.map((v, a) => v - palette[one][a]), size = along.reduce((s, v) => s + v * v, 0);
      if (!size || size > 300) return;
      const k = Math.min(.5, Math.max(0, along.reduce((s, v, a) => s + v * (rgb[a] - palette[one][a]), 0) / size));
      const miss = rgb.reduce((s, v, a) => s + (v - palette[one][a] - k * along[a]) ** 2, 0) + size * .015;     // close pairs look smooth
      if (miss < least - 1e-6) { least = miss; two = i; mix = k; }
    });
    const result = [one, two, mix];
    pairs.set(c, result);
    return result;
  };
  const index = d => {
    const result = new Uint8Array(W * H);
    for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      const [one, two, mix] = pair(key(d, i * 4));
      result[i] = pattern[(y & 7) << 3 | x & 7] < mix ? two : one;
    }
    return result;
  };

  const bytes = [], word = v => bytes.push(v & 255, v >> 8);
  const lzw = data => {
    let size = 9, next = 258, held = 0, bits = 0, block = [], codes = new Map();
    const put = code => { held |= code << bits; bits += size; while (bits >= 8) { block.push(held & 255); held >>>= 8; bits -= 8; if (block.length === 255) { bytes.push(255, ...block); block = []; } } };
    bytes.push(8);
    put(256);
    let run = data[0];
    for (let i = 1; i < data.length; i++) {
      const k = run << 8 | data[i], known = codes.get(k);
      if (known !== undefined) { run = known; continue; }
      put(run);
      if (next < 4096) { codes.set(k, next++); if (next - 1 === 1 << size && size < 12) size++; }
      else { put(256); codes = new Map(); next = 258; size = 9; }
      run = data[i];
    }
    put(run); put(257);
    if (bits) block.push(held & 255);
    if (block.length) bytes.push(block.length, ...block);
    bytes.push(0);
  };
  bytes.push(...new TextEncoder().encode("GIF89a")); word(W); word(H); bytes.push(0xf7, 0, 0);
  for (let i = 0; i < 256; i++) bytes.push(...(palette[i] ?? paper));
  bytes.push(0x21, 0xff, 11, ...new TextEncoder().encode("NETSCAPE2.0"), 3, 1, 0, 0, 0);
  const frame = (data, x, y, w, h, wait) => { bytes.push(0x21, 0xf9, 4, 0b101); word(wait); bytes.push(NONE, 0, 0x2c); word(x); word(y); word(w); word(h); bytes.push(0); lzw(data); };

  let before = index(await pixels(moments[0])), waiting = null;
  const finished = before;
  // The page shows through where nothing is drawn. On a phone the README picks the picture by the theme of the phone
  // and not by that of GitHub, so there it brings its own background.
  frame(phone ? before : before.map(v => v || NONE), 0, 0, W, H, REST[0]);
  for (const moment of moments.slice(1)) {
    const now = moment === moments.at(-1) ? finished : index(await pixels(moment));
    let left = W, right = -1, top = H, bottom = -1;
    for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (now[i] !== before[i]) {
      left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = y;
    }
    if (right < 0) { left = right = top = bottom = 0; }
    const w = right - left + 1, h = bottom - top + 1, data = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y + top) * W + x + left; data[y * w + x] = now[i] === before[i] ? NONE : now[i]; }
    frame(data, left, top, w, h, moment.wait ?? STEP);
    before = now;
  }
  bytes.push(0x3b);
  return {gif:new Uint8Array(bytes), frames:moments.length, colours:seen.size};
}

const jobs = Object.entries(themes).flatMap(([mode, t]) => [{W:1440, H:600}, {W:780, H:572, phone:true}].map(size => ({...size, name:(size.phone ? "phone-" : "") + mode,
  source:readFileSync(new URL(`../poster-${size.phone ? "phone-" : ""}${mode}.svg`, import.meta.url), "utf8"), page:t.page, exact:[t.ink, t.soft, t.stop, t.ship, t.stopWord, t.shipWord]})));
let open = jobs.length, browser;
const server = createServer((request, response) => {
  if (request.method === "GET") {
    const job = jobs.find(job => request.url === "/" + job.name);
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    return response.end(job ? `<!doctype html><script>const job=${JSON.stringify(job).replaceAll("<", "\\u003c")};(${animate})(job)` +
      `.then(r => fetch(job.name + "?" + r.frames + " frames, " + r.colours + " colours", {method:"POST", body:r.gif}), e => fetch("failed", {method:"POST", body:String(e.stack)}))</script>`
      : jobs.map(job => `<iframe src="http://${job.name}.localhost:${server.address().port}/${job.name}"></iframe>`).join(""));      // one host each, so that all are drawn at once
  }
  const parts = [];
  request.on("data", part => parts.push(part)).on("end", () => {
    response.end();
    const body = Buffer.concat(parts), [path, note] = decodeURIComponent(request.url.slice(1)).split("?");
    if (path === "failed") { console.error(body.toString()); process.exitCode = 1; open = 0; }
    else { writeFileSync(new URL(`../poster-${path}.gif`, import.meta.url), body); console.log(`poster-${path}.gif ${Math.round(body.length / 1024)} KB, ${note}`); open--; }
    if (!open) { browser.kill(); server.close(); server.closeAllConnections(); }
  });
}).listen(0, "127.0.0.1", () => {
  browser = spawn(chrome, ["--headless=new", "--no-first-run", "--user-data-dir=" + mkdtempSync(join(tmpdir(), "banner-")), `http://127.0.0.1:${server.address().port}/`], {stdio:"ignore"});
});

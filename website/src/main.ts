import "./base.css";
import "./site.css";
import { loadData, type StudyData } from "./data";
import { downloadJson } from "./export";
import { Playback, reducedMotion } from "./playback";
import { readPrefs, writePrefs } from "./prefs";

type Method = "mmd_d" | "mmd_o";
interface Trial { seed: number; released: number[]; table6: number[] }
interface Summary { n_pairs: number; mean_diff: number; ci95: [number, number]; p_signflip: number; discordant_test_pairs: number; mean_a: number; mean_b: number; verdict: string }
interface ReproTrial { seed: number; hits: number[] }
type Setting = "repro" | "ext";
interface Study extends StudyData { analysis: Record<Method, Summary>; trials: Record<Method, Trial[]>; reproduction: Record<Method, ReproTrial[]> }

const PREFS_KEY = "blobd-inspector";
const METHOD_LABEL: Record<Method, string> = { mmd_d: "MMD-D", mmd_o: "MMD-O (my variant)" };
const METHOD_CLAIMS: Record<Method, string[]> = { mmd_d: ["C1", "C3", "C5"], mmd_o: ["C6", "C5"] };
const SETTING_LABEL: Record<Setting, string> = { repro: "Reproduction, n_b = 40, released sampler, development seeds", ext: "Extension, n_b = 20, released sampler setting against Table 6 setting" };
const SVG = "http://www.w3.org/2000/svg";

const status = document.querySelector<HTMLElement>("#status")!;
const errorBox = document.querySelector<HTMLElement>("#error")!;
const app = document.querySelector<HTMLElement>("#app")!;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

function claimText(data: Study, id: string): string {
  const c = data.claims.find((x) => x.id === id);
  if (!c) throw new Error(`claim ${id} missing`);
  return c.text;
}
function claimValue(data: Study, id: string, i: number): string {
  const c = data.claims.find((x) => x.id === id);
  if (!c || c.display_values[i] === undefined) throw new Error(`claim ${id} value ${i} missing`);
  return c.display_values[i];
}
const cite = (data: Study, id: string) => `<p class="claim">${esc(claimText(data, id))} <span class="cid">${id}</span></p>`;

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, text?: string): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

// Ellipse at 2 standard deviations for a 2 by 2 covariance; angle in degrees, counterclockwise with y up.
function ellipse(a: number, b: number, c: number) {
  const mid = (a + c) / 2, half = Math.sqrt(((a - c) / 2) ** 2 + b * b);
  const angle = (0.5 * Math.atan2(2 * b, a - c) * 180) / Math.PI;
  return { rx: 2 * Math.sqrt(mid + half), ry: 2 * Math.sqrt(Math.max(mid - half, 0)), angle };
}

function covariancePlate(data: Study): SVGSVGElement {
  const v = (i: number) => Number(claimValue(data, "C5", i));
  const code = ellipse(v(0), v(1), v(2));
  const table = ellipse(v(3), v(4), v(3));
  const svg = el("svg", { viewBox: "0 0 360 300", role: "img", class: "plate",
    "aria-label": "Corner blob covariance at 2 standard deviations in the two settings: the Table 6 ellipse lies along the diagonal, the released sampler ellipse leans less steeply. Both have the same axis lengths." });
  const s = 230; // pixels per unit of x
  const cx = 150, cy = 160;
  svg.append(el("line", { x1: cx - 125, y1: cy, x2: cx + 125, y2: cy, class: "axis" }), el("line", { x1: cx, y1: cy - 125, x2: cx, y2: cy + 125, class: "axis" }));
  const draw = (e: ReturnType<typeof ellipse>, cls: string) => el("ellipse", { cx, cy, rx: e.rx * s, ry: e.ry * s, transform: `rotate(${-e.angle} ${cx} ${cy})`, class: cls });
  svg.append(draw(table, "ell-table"), draw(code, "ell-code"));
  // Locator: the 3 by 3 grid of blob centres, the drawn blob marked.
  const g = el("g", { class: "locator", transform: "translate(292 34)" });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.append(el("circle", { cx: i * 20, cy: j * 20, r: i === 0 && j === 2 ? 6 : 3, class: i === 0 && j === 2 ? "loc-on" : "loc" }));
  svg.append(g, el("text", { x: 282, y: 104, class: "plate-note" }, "blob centres"));
  svg.append(el("text", { x: 18, y: 286, class: "lbl-table" }, "Table 6 setting"), el("text", { x: 200, y: 286, class: "lbl-code" }, "released sampler"));
  return svg;
}

function diffChart(data: Study, seed: number): SVGSVGElement {
  const trials = data.trials.mmd_d;
  const diffs = trials.map((t) => (sum(t.released) - sum(t.table6)) / t.released.length);
  const a = data.analysis.mmd_d;
  const lo = Math.min(-0.3, Math.floor(Math.min(...diffs) * 10) / 10), hi = Math.max(0.3, Math.ceil(Math.max(...diffs) * 10) / 10);
  const W = 640, H = 240, L = 24, R = 24, Y = 120;
  const x = (d: number) => L + ((d - lo) / (hi - lo)) * (W - L - R);
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img",
    "aria-label": `MMD-D power difference per trial, released minus Table 6, for ${trials.length} trials. Mean ${claimValue(data, "C1", 2)}, 95 percent interval ${claimValue(data, "C1", 4)} to ${claimValue(data, "C1", 5)}. Target ${claimValue(data, "C4", 0)}, tie margin ${claimValue(data, "C4", 1)}.` });
  svg.append(el("rect", { x: x(a.ci95[0]), y: Y - 34, width: x(a.ci95[1]) - x(a.ci95[0]), height: 68, class: "ci" }));
  for (let t = Math.ceil(lo * 10); t <= Math.floor(hi * 10); t++) {
    const d = t / 10;
    svg.append(el("line", { x1: x(d), y1: Y + 44, x2: x(d), y2: Y + 50, class: "tick" }), el("text", { x: x(d), y: Y + 66, class: "tick-l", "text-anchor": "middle" }, d === 0 ? "0" : d.toFixed(1)));
  }
  svg.append(el("line", { x1: L, y1: Y + 44, x2: W - R, y2: Y + 44, class: "axis" }));
  const ref = (d: number, label: string, anchor: string, dx: number) => {
    svg.append(el("line", { x1: x(d), y1: Y - 70, x2: x(d), y2: Y + 44, class: "ref" }), el("text", { x: x(d) + dx, y: Y - 60, class: "ref-l", "text-anchor": anchor }, label));
  };
  ref(-0.05, `tie margin ${claimValue(data, "C4", 1)}`, "end", -6);
  ref(0.1, `target ${claimValue(data, "C4", 0)}`, "start", 6);
  // Dots: stack equal differences upward so every trial stays visible.
  const seen = new Map<number, number>();
  trials.forEach((t, i) => {
    const key = Math.round(diffs[i] * 1000);
    const k = seen.get(key) ?? 0; seen.set(key, k + 1);
    const cy = Y + 30 - k * 9;
    svg.append(el("circle", { cx: x(diffs[i]), cy, r: 4, class: t.seed === seed ? "dot dot-on" : "dot" }));
    if (t.seed === seed) svg.append(el("circle", { cx: x(diffs[i]), cy, r: 9, class: "ring" }));
  });
  svg.append(el("line", { x1: x(a.mean_diff), y1: Y - 34, x2: x(a.mean_diff), y2: Y + 34, class: "mean" }));
  svg.append(el("text", { x: x(a.mean_diff), y: Y + 86, class: "mean-l", "text-anchor": "middle" }, `mean ${claimValue(data, "C1", 2)}`));
  svg.append(el("text", { x: L, y: H - 6, class: "tick-l", "text-anchor": "start" }, "power difference, released minus Table 6"));
  return svg;
}

interface StripRow { hits: number[]; label: string; cls: string }

function hitStrip(rows: StripRow[], label: string, extraClass = ""): SVGSVGElement {
  const n = rows[0].hits.length, cell = 12, L = 70;
  const svg = el("svg", { viewBox: `0 0 ${L + n * cell + 8} ${rows.length * 30 + 10}`, class: `strip ${extraClass}`.trim(), role: "img", "aria-label": label });
  rows.forEach((row, r) => {
    const y = 10 + r * 30;
    svg.append(el("text", { x: 0, y: y + 9, class: "strip-l" }, row.label));
    row.hits.forEach((h, i) => {
      const x = L + i * cell;
      svg.append(el("rect", { x: x + 2, y, width: 8, height: 12, rx: 1, class: h ? `hit ${row.cls}` : "miss" }));
      if (rows.length === 2 && rows[0].hits[i] !== rows[1].hits[i]) svg.append(el("rect", { x: x + 0.5, y: y - 1.5, width: 11, height: 15, rx: 2, class: "disc" }));
    });
  });
  return svg;
}

function reproStrip(trial: ReproTrial, method: Method, extraClass = ""): SVGSVGElement {
  const n = trial.hits.length;
  return hitStrip([{ hits: trial.hits, label: "released", cls: "hit-code" }],
    `${METHOD_LABEL[method]} at n_b = 40, trial seed ${trial.seed}: rejected on ${sum(trial.hits)} of ${n} test sets.`, extraClass);
}

function extStrip(trial: Trial): SVGSVGElement {
  const n = trial.released.length;
  return hitStrip([{ hits: trial.released, label: "released", cls: "hit-code" }, { hits: trial.table6, label: "Table 6", cls: "hit-table" }],
    `Released sampler setting rejected ${sum(trial.released)} of ${n} test pairs, Table 6 setting rejected ${sum(trial.table6)} of ${n}; ringed pairs are where the two settings disagree.`);
}

function render(data: Study): void {
  const prefs = readPrefs<{ setting: Setting; method: Method }>(PREFS_KEY, { setting: "repro", method: "mmd_d" });
  let setting: Setting = prefs.setting === "ext" ? "ext" : "repro";
  let method: Method = prefs.method === "mmd_o" ? "mmd_o" : "mmd_d";
  const seeds = () => (setting === "repro" ? data.reproduction[method] : data.trials[method]).map((t) => t.seed);

  // Saved example: the MMD-D reproduction trial with the fewest rejections, so a missed test set is visible.
  const reproD = data.reproduction.mmd_d;
  const example = reproD.reduce((a, b) => (sum(b.hits) < sum(a.hits) ? b : a));
  const exampleIdx = reproD.indexOf(example);
  let seedIdx = setting === "repro" && method === "mmd_d" ? exampleIdx : 0;

  app.innerHTML = `
  <header class="hero stack-grid">
    <div class="hero-text">
      <p class="kicker">Reproduction and one paired experiment on the Blob-D benchmark</p>
      <h1>Can a learned deep kernel make a <span class="nw">two-sample</span> test more powerful?</h1>
      <p class="lede">Liu, Xu, Lu, Zhang, Gretton and Sutherland train a deep network inside the kernel of an MMD two-sample test, choosing it to make the test detect a difference between two distributions as often as possible. On Blob-D, their hardest synthetic benchmark, they report that the learned kernel (MMD-D) detects the difference almost every time. I reran that experiment on a CPU with the released code's training loop and sampler.</p>
      <div class="finding">
        <h2 class="h-small">Reproduction at n_b&nbsp;=&nbsp;40, <span class="nw">MMD-D</span>, released sampler, development seeds</h2>
        ${cite(data, "C7")}
      </div>
      <p><a class="action" href="#inspector" id="open-example">Open this trial in the inspector</a></p>
    </div>
    <figure class="hero-plate">
      <figcaption>
        <h2 class="h-small">Saved example: reproduction trial, <span class="nw">MMD-D</span>, n_b&nbsp;=&nbsp;40, seed ${example.seed}</h2>
      </figcaption>
      <div class="scroll-region" role="region" aria-label="Test sets for the saved reproduction trial" tabindex="0"><div class="hero-strip-host"></div></div>
      <p class="note">Each mark is one of the ${example.hits.length} test sets in this trial, filled where the test rejected the null: ${sum(example.hits)} of ${example.hits.length}. <span class="cid">C7</span></p>
    </figure>
  </header>

  <section aria-labelledby="paper-h">
    <h2 id="paper-h">The paper: learning a kernel for a two-sample test</h2>
    <div class="prose">
      <p>A two-sample test asks whether two sets of samples come from the same distribution. The maximum mean discrepancy (MMD) compares the two sets through a kernel, and how well it detects a difference depends on that kernel. Liu, Xu, Lu, Zhang, Gretton and Sutherland (ICML) train a deep network inside the kernel on one split of the data so that an estimate of test power is as high as possible, then run a permutation test on fresh data with the trained kernel.</p>
      <p>Blob-D is their hardest synthetic case: two mixtures of nine Gaussian blobs on a 3 by 3 grid, where the second distribution differs from the first only in how each blob is tilted. A test needs a kernel that notices local shape, which is what the learned kernel is built for.</p>
    </div>
  </section>

  <section aria-labelledby="repro-h">
    <h2 id="repro-h">What I reproduced: MMD-D at n_b&nbsp;=&nbsp;40, development seeds</h2>
    <div class="prose">
      <p>I rewrote the released training and test loop for a CPU and kept the released sampler bit for bit. The paper's Table 4 power for MMD-D on Blob-D at this sample size was the bar.</p>
      ${cite(data, "C7")}
      ${cite(data, "C9")}
      <h3>Type-I check under the null, development seeds</h3>
      ${cite(data, "C8")}
    </div>
  </section>

  <section aria-labelledby="ext-h">
    <h2 id="ext-h">My extension at n_b&nbsp;=&nbsp;20: the Table 6 setting against the released sampler setting</h2>
    <div class="prose">
      <p>The paper's Table 6 lists a covariance Sigma for each blob of the second distribution. The released sampler draws z and forms z @ L, with L the lower Cholesky factor of Sigma, so its blobs have covariance L^T L. The two settings give each blob the same axis lengths and a different tilt. I asked whether MMD-D power is the same in both settings.</p>
      <p>At n_b = 40 both settings sat at the ceiling, so the sealed experiment ran at n_b = 20, where power is near one half and a difference can show. Each trial trains one kernel per setting on the same seed and tests it on 50 fresh test pairs.</p>
    </div>
    <h3>The corner blob in the two settings</h3>
    <figure class="hero-plate plate-fig">
      <div class="scroll-region plate-region" role="region" aria-label="Corner blob covariance plate" tabindex="0"><div class="plate-host"></div></div>
      <figcaption>
        <dl class="pair-list mats">
          <dt>Table 6 setting</dt><dd><code>[[${esc(claimValue(data, "C5", 3))}, ${esc(claimValue(data, "C5", 4))}], [${esc(claimValue(data, "C5", 4))}, ${esc(claimValue(data, "C5", 3))}]]</code></dd>
          <dt>Released sampler setting</dt><dd><code>[[${esc(claimValue(data, "C5", 0))}, ${esc(claimValue(data, "C5", 1))}], [${esc(claimValue(data, "C5", 1))}, ${esc(claimValue(data, "C5", 2))}]]</code></dd>
        </dl>
        <p class="note">Ellipses at 2 standard deviations, drawn from these two matrices. <span class="cid">C5</span></p>
      </figcaption>
    </figure>
    <h3>MMD-D at n_b&nbsp;=&nbsp;20, released sampler setting minus Table 6 setting</h3>
    <div class="prose">
      ${cite(data, "C1")}
      <p class="verdict">Verdict under the sealed rule: inconclusive. No difference of the ${esc(claimValue(data, "C4", 0))} size tested for, but one of up to about ${esc(claimValue(data, "C15", 6))} either way is not ruled out.</p>
      ${cite(data, "C2")}
      ${cite(data, "C3")}
      ${cite(data, "C4")}
      ${cite(data, "C10")}
    </div>
    <figure class="chart-fig">
      <figcaption id="chart-cap">MMD-D power difference for each of the 35 paired trials at n_b = 20, released sampler setting minus Table 6 setting. The shaded band is the 95 percent interval; the ringed dot is the extension trial open in the inspector.</figcaption>
      <div class="scroll-region" role="region" aria-labelledby="chart-cap" tabindex="0"><div class="chart-host"></div></div>
    </figure>
    <h3>Control at n_b&nbsp;=&nbsp;20: <span class="nw">MMD-O</span>, my variant, same seeds</h3>
    <div class="prose">
      ${cite(data, "C6")}
      ${cite(data, "C13")}
    </div>
  </section>

  <section id="inspector" aria-labelledby="insp-h" class="inspector">
    <h2 id="insp-h">Trial inspector</h2>
    <p class="prose">Pick a setting, a method and a trial. Each mark is one test set: filled where the test rejected the null. In the extension, the two rows are the two settings on the same seed, and ringed marks are where they disagree. Counts come from the raw trial records.</p>
    <div class="controls">
      <div class="seg" role="group" aria-label="Setting">
        <button type="button" data-setting="repro">Reproduction, n_b = 40</button>
        <button type="button" data-setting="ext">Extension, n_b = 20</button>
      </div>
      <div class="seg" role="group" aria-label="Method">
        <button type="button" data-method="mmd_d">MMD-D</button>
        <button type="button" data-method="mmd_o">MMD-O</button>
      </div>
      <label class="field">Trial seed <select id="seed"></select></label>
      <button type="button" id="play">Step through trials</button>
      <p class="playstate">Playback: <span id="playstate">stopped</span></p>
    </div>
    <p id="motion-note" class="note" hidden>Reduced motion is on, so step through is off; pick trials from the list.</p>
    <h3 id="insp-setting" class="h-small"></h3>
    <div class="scroll-region" role="region" aria-label="Test sets for the selected trial" tabindex="0"><div class="strip-host"></div></div>
    <div id="inspect-summary" class="summary" aria-live="polite"></div>
    <p><button type="button" id="export" class="action">Export this trial record</button></p>
    <p class="note">The file carries the package version, the data sha256 and the claim ids. Check it with <code>python3 website/tools/check_export.py &lt;file&gt;</code> from the package folder.</p>
  </section>

  <section aria-labelledby="more-h" class="disclosures">
    <h2 id="more-h">Methods, evidence and sources</h2>
    <details id="methods"><summary>Methods and limits</summary>
      <div class="prose">
        <p>MMD-D follows the released code: a deep kernel trained on J, the ratio of the MMD estimate to its standard deviation, then a permutation test at level 0.05 on held-out test pairs. MMD-O here is my own variant, a Gaussian kernel on the inputs with one bandwidth trained on J, not the authors' baseline code. The released permutation p-value omits the +1 correction, and I kept it that way. The analysis rule, the target and the tie margin were sealed before the run.</p>
        <p>Limits: one sample size per part, one dataset, a CPU reimplementation in float32 on one machine.</p>
      </div>
    </details>
    <details><summary>Evidence: validation and rerun</summary>
      <div class="prose">${cite(data, "C11")}${cite(data, "C12")}</div>
    </details>
    <details><summary>Not run</summary>
      <div class="prose">${cite(data, "C14")}</div>
    </details>
    <details><summary>Sources and licenses</summary>
      <div class="prose">
        <p>Paper: Feng Liu, Wenkai Xu, Jie Lu, Guangquan Zhang, Arthur Gretton, Danica J. Sutherland, <a href="https://arxiv.org/abs/2002.09116">Learning Deep Kernels for Non-Parametric Two-Sample Tests</a>, ICML. Code: <a href="https://github.com/fengliu90/DK-for-TST">DK-for-TST</a>, MIT License. Data: Blob-S and Blob-D, synthetic, generated by that code.</p>
        <p>Design review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</p>
      </div>
    </details>
  </section>`;

  app.querySelector(".hero-strip-host")!.append(reproStrip(example, "mmd_d", "hero-strip"));
  app.querySelector(".plate-host")!.append(covariancePlate(data));
  const chartHost = app.querySelector<HTMLElement>(".chart-host")!;
  const stripHost = app.querySelector<HTMLElement>(".strip-host")!;
  const summary = app.querySelector<HTMLElement>("#inspect-summary")!;
  const settingHead = app.querySelector<HTMLElement>("#insp-setting")!;
  const select = app.querySelector<HTMLSelectElement>("#seed")!;
  const playBtn = app.querySelector<HTMLButtonElement>("#play")!;
  const playState = app.querySelector<HTMLElement>("#playstate")!;

  const fillSeeds = () => { select.innerHTML = seeds().map((s, i) => `<option value="${s}"${i === seedIdx ? " selected" : ""}>${s}</option>`).join(""); };

  function update(): void {
    app.querySelectorAll<HTMLButtonElement>("[data-method]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.method === method)));
    app.querySelectorAll<HTMLButtonElement>("[data-setting]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setting === setting)));
    settingHead.textContent = `${SETTING_LABEL[setting]}, ${METHOD_LABEL[method]}`;
    const extIdx = setting === "ext" && method === "mmd_d" ? seedIdx : -1;
    chartHost.replaceChildren(diffChart(data, extIdx >= 0 ? data.trials.mmd_d[extIdx].seed : -1));
    if (setting === "repro") {
      const trials = data.reproduction[method], trial = trials[seedIdx];
      select.value = String(trial.seed);
      stripHost.replaceChildren(reproStrip(trial, method));
      const n = trial.hits.length, r = sum(trial.hits);
      const allHits = sum(trials.map((t) => sum(t.hits))), allN = sum(trials.map((t) => t.hits.length));
      summary.innerHTML = `<p><strong>Reproduction, ${METHOD_LABEL[method]}, trial seed ${trial.seed}.</strong></p>
        <dl class="pair-list"><dt>This trial</dt><dd>${r} of ${n} test sets rejected</dd><dt>All ${trials.length} development trials</dt><dd>${allHits} of ${allN} test sets rejected</dd>${method === "mmd_d" ? `<dt>Table ${esc(claimValue(data, "C7", 4))} reports</dt><dd>${esc(claimValue(data, "C7", 3))}</dd>` : ""}</dl>`;
      return;
    }
    const trial = data.trials[method][seedIdx];
    select.value = String(trial.seed);
    stripHost.replaceChildren(extStrip(trial));
    const n = trial.released.length, r = sum(trial.released), t = sum(trial.table6);
    const disc = trial.released.filter((h, i) => h !== trial.table6[i]).length;
    const lead = r === t ? "Both settings rejected equally often" : r > t ? "The released sampler setting rejected more often" : "The Table 6 setting rejected more often";
    summary.innerHTML = `<p><strong>Extension, ${METHOD_LABEL[method]}, trial seed ${trial.seed}.</strong> ${lead}.</p>
      <dl class="pair-list"><dt>Released sampler setting</dt><dd>${r} of ${n} test pairs rejected</dd><dt>Table 6 setting</dt><dd>${t} of ${n} test pairs rejected</dd><dt>Disagreements</dt><dd>${disc} of ${n} test pairs</dd></dl>`;
  }

  let playback: Playback | undefined;
  const makePlayback = () => {
    playback?.pause();
    playback = new Playback(seeds().length, 700, (i) => { seedIdx = i; update(); }, (s) => {
      playState.textContent = s;
      playBtn.textContent = s === "playing" ? "Pause" : "Step through trials";
    });
  };
  const reset = () => { writePrefs(PREFS_KEY, { setting, method }); seedIdx = 0; makePlayback(); fillSeeds(); update(); };

  app.querySelectorAll<HTMLButtonElement>("[data-method]").forEach((b) => b.addEventListener("click", () => { method = b.dataset.method as Method; reset(); }));
  app.querySelectorAll<HTMLButtonElement>("[data-setting]").forEach((b) => b.addEventListener("click", () => { setting = b.dataset.setting as Setting; reset(); }));
  select.addEventListener("change", () => { seedIdx = Math.max(0, seeds().indexOf(Number(select.value))); update(); });
  app.querySelector("#open-example")!.addEventListener("click", () => {
    setting = "repro"; method = "mmd_d"; writePrefs(PREFS_KEY, { setting, method });
    makePlayback(); seedIdx = exampleIdx; fillSeeds(); update();
  });

  makePlayback();
  playBtn.addEventListener("click", () => {
    if (playState.textContent === "playing") playback!.pause();
    else { if (seedIdx >= seeds().length - 1) playback!.jump(0); playback!.play(); }
  });
  const applyMotion = () => { playBtn.hidden = reducedMotion.matches; app.querySelector<HTMLElement>("#motion-note")!.hidden = !reducedMotion.matches; if (reducedMotion.matches) playback?.pause(); };
  reducedMotion.addEventListener("change", applyMotion);
  applyMotion();

  app.querySelector("#export")!.addEventListener("click", () => {
    if (setting === "repro") {
      const trial = data.reproduction[method][seedIdx];
      downloadJson(`blobd-reproduction-${method}-${trial.seed}.json`, {
        setting: "reproduction", method, seed: trial.seed, n_b: 40, test_sets: trial.hits.length,
        released: { hits: trial.hits, rejections: sum(trial.hits) },
      }, data, ["C7"]);
      return;
    }
    const trial = data.trials[method][seedIdx];
    downloadJson(`blobd-extension-${method}-${trial.seed}.json`, {
      setting: "extension", method, seed: trial.seed, n_b: 20, test_pairs: trial.released.length,
      released: { hits: trial.released, rejections: sum(trial.released) },
      table6: { hits: trial.table6, rejections: sum(trial.table6) },
      discordant_indices: trial.released.flatMap((h, i) => (h !== trial.table6[i] ? [i] : [])),
    }, data, METHOD_CLAIMS[method]);
  });

  fillSeeds();
  update();
}

const retry = document.querySelector<HTMLButtonElement>("#retry")!;

async function start(retrying = false): Promise<void> {
  if (retrying) retry.setAttribute("aria-disabled", "true");
  status.hidden = false;
  status.setAttribute("aria-busy", "true");
  status.textContent = "Loading saved results";
  if (!retrying) errorBox.hidden = true;
  try {
    const data = (await loadData()) as Study;
    if (!data.trials?.mmd_d?.length || !data.analysis?.mmd_d || !data.reproduction?.mmd_d?.length) throw new Error("unexpected data shape");
    render(data);
    app.hidden = false;
    app.setAttribute("data-ready", "");
    status.setAttribute("aria-busy", "false");
    status.textContent = "Saved results loaded";
    status.hidden = true;
    // A keyboard retry should resume at the study, unless the reader moved focus.
    const focusResults = document.activeElement === retry;
    errorBox.hidden = true;
    if (focusResults) {
      const heading = [...document.querySelectorAll<HTMLElement>("h1")].find((item) => item.getClientRects().length > 0)!;
      heading.tabIndex = -1;
      heading.focus();
    }
  } catch {
    status.setAttribute("aria-busy", "false");
    status.textContent = "";
    errorBox.hidden = false;
  } finally {
    retry.removeAttribute("aria-disabled");
  }
}

retry.addEventListener("click", () => {
  if (retry.getAttribute("aria-disabled") !== "true") void start(true);
});
void start();

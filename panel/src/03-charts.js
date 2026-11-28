/* ------------------------------------------------------------------ *
 *  Small SVG charts: line (index based) and grouped / stacked bars.
 *  One hue per chart on the series that matters, greys for the rest,
 *  4-5 quiet gridlines, round ticks above the maximum, straight 2px
 *  lines, the forecast dashed, end values labelled. Each chart registers
 *  a hover model, the panel draws one tooltip.
 * ------------------------------------------------------------------ */
const CHARTS = new Map();
let chartSeq = 0;

function niceTicks(max, count) {
  if (!(max > 0)) max = 1;
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || 10 * mag;
  let top = Math.ceil(max / step) * step;
  if (top <= max) top += step;
  const out = [];
  for (let v = 0; v <= top + step / 2; v += step) out.push(+v.toFixed(10));
  return out;
}

function yAxis(max, h, pad, w, fmtTick) {
  const ticks = niceTicks(max, h < 200 ? 3 : 4);
  const top = ticks[ticks.length - 1];
  const plotH = h - pad.t - pad.b;
  const y = (v) => pad.t + plotH - (v / top) * plotH;
  const grid = ticks
    .map((v, i) => `<line class="${i === 0 ? "base" : "grid"}" x1="${pad.l}" x2="${w - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${pad.l - 10}" y="${y(v) + 4}" text-anchor="end">${esc(fmtTick(v))}</text>`)
    .join("");
  return { y, top, grid };
}

/** Rough text width for label layout (the face is a grotesk at 12px). */
const textW = (s, size = 12) => String(s).length * size * 0.56;

/**
 * Line chart over an index axis.
 * series: [{name, color, values: (number|null)[], dashFrom?, width?, area?, step?, endLabel?: string, endSub?: string}]
 * markers: [{i, label}] vertical dashed lines with a label on top.
 */
function lineChart({ w, h, n, series, xLabels, fmtTick, tip, markers = [] }) {
  const id = `c${++chartSeq}`;
  if (w < 520) series = series.map((s) => ({ ...s, endLabel: undefined, endSub: undefined }));
  const withEnd = series.some((s) => s.endLabel);
  const endW = withEnd ? Math.min(150, Math.max(...series.filter((s) => s.endLabel).map((s) => Math.max(textW(s.endLabel), textW(s.endSub || "")))) + 18) : 0;
  const pad = { l: 56, r: 12 + endW, t: markers.some((m) => m.label) ? 28 : 12, b: 28 };
  const max = Math.max(1e-9, ...series.flatMap((s) => s.values.filter((v) => v != null)));
  const { y, grid } = yAxis(max, h, pad, w, fmtTick);
  const plotW = w - pad.l - pad.r;
  const x = (i) => pad.l + (n <= 1 ? 0 : (i / (n - 1)) * plotW);
  const path = (vals, from, to, step) => {
    let d = "", pen = false;
    for (let i = from; i <= to && i < vals.length; i++) {
      const v = vals[i];
      if (v == null) { pen = false; continue; }
      if (!pen) { d += `M${x(i).toFixed(1)},${y(v).toFixed(1)}`; pen = true; }
      else if (step) d += `H${x(i).toFixed(1)}V${y(v).toFixed(1)}`;
      else d += `L${x(i).toFixed(1)},${y(v).toFixed(1)}`;
    }
    return d;
  };
  let marks = "";
  const ends = [];
  for (const s of series) {
    const last = s.values.length - 1;
    const cut = s.dashFrom != null ? Math.min(s.dashFrom, last) : last;
    const cls = `ln${s.thin ? " thin" : ""}${s.dashed ? " dash" : ""}`;
    if (s.area) {
      const top = path(s.values, 0, cut, s.step);
      if (top) marks += `<path class="area" d="${top}V${y(0)}H${x(0)}Z" style="fill:${s.color}"/>`;
    }
    marks += `<path class="${cls}" d="${path(s.values, 0, cut, s.step)}" style="stroke:${s.color}"/>`;
    if (s.dashFrom != null && s.dashFrom < last) marks += `<path class="${cls} dash" d="${path(s.values, cut, last, s.step)}" style="stroke:${s.color}"/>`;
    if (s.dot && s.values[cut] != null) marks += `<circle class="dot" cx="${x(cut)}" cy="${y(s.values[cut])}" r="5" style="fill:${s.color}"/>`;
    if (s.endLabel) {
      let li = last;
      while (li > 0 && s.values[li] == null) li--;
      if (s.values[li] != null) ends.push({ y: y(s.values[li]), x: x(li), label: s.endLabel, sub: s.endSub, color: s.color });
    }
  }
  // End labels sit right of the plot, nudged apart so they never overlap.
  ends.sort((a, b) => a.y - b.y);
  const gapY = 30;
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < gapY) ends[i].y = ends[i - 1].y + gapY;
  const over = ends.length ? ends[ends.length - 1].y - (h - pad.b) : 0;
  if (over > 0) ends.forEach((e) => { e.y -= over; });
  const endHtml = ends.map((e) => `<line x1="${w - pad.r + 4}" x2="${w - pad.r + 12}" y1="${e.y}" y2="${e.y}" style="stroke:${e.color};stroke-width:2"/>
    <text class="endlbl" x="${w - pad.r + 16}" y="${e.y + (e.sub ? -1 : 4)}">${esc(e.label)}</text>${e.sub ? `<text class="endlbl sub" x="${w - pad.r + 16}" y="${e.y + 14}">${esc(e.sub)}</text>` : ""}`).join("");
  const mk = markers.map((m) => {
    const mx = x(m.i);
    const anchor = mx > w - pad.r - 60 ? "end" : mx < pad.l + 60 ? "start" : "middle";
    return `<line class="marker" x1="${mx}" x2="${mx}" y1="${pad.t - (m.label ? 6 : 0)}" y2="${h - pad.b}"/>${m.label ? `<text class="ann" x="${mx}" y="${pad.t - 12}" text-anchor="${anchor}">${esc(m.label)}</text>` : ""}`;
  }).join("");
  const xl = (xLabels || []).map((l) => `<text class="tick" x="${x(l.i)}" y="${h - 8}" text-anchor="${l.anchor || "middle"}">${esc(l.label)}</text>`).join("");
  CHARTS.set(id, {
    kind: "line", n, pad, w, h, tip,
    at: (px) => clamp(Math.round(((px - pad.l) / plotW) * (n - 1)), 0, n - 1),
    xOf: x,
    dots: (i) => series.filter((s) => !s.thin && s.values[i] != null).map((s) => ({ x: x(i), y: y(s.values[i]), color: s.color })),
  });
  return `<svg class="chart" data-chart="${id}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
    ${grid}${mk}${marks}${endHtml}${xl}
    <line class="cross" x1="0" x2="0" y1="${pad.t}" y2="${h - pad.b}" visibility="hidden"/>
    <g class="hoverdots"></g>
    <rect class="hit" x="${pad.l}" y="0" width="${plotW}" height="${h}" fill="transparent"/>
  </svg>`;
}

/**
 * Bar chart. groups: [{label, stacks: [{segments: [{v, color, est?}]}]}]
 * Stacks of one group sit side by side, segments stack from the baseline.
 */
function barChart({ w, h, groups, fmtTick, tip, maxBar = 24, labelEvery = 1 }) {
  const id = `c${++chartSeq}`;
  const pad = { l: 56, r: 8, t: 12, b: 28 };
  const totals = groups.flatMap((g) => g.stacks.map((s) => s.segments.reduce((a, b) => a + Math.max(0, b.v || 0), 0)));
  const { y, grid } = yAxis(Math.max(1e-9, ...totals), h, pad, w, fmtTick);
  const plotW = w - pad.l - pad.r;
  const band = plotW / Math.max(1, groups.length);
  const stacksN = Math.max(1, ...groups.map((g) => g.stacks.length));
  const gap = 2;
  const barW = Math.max(2, Math.min(maxBar, (band * 0.74 - gap * (stacksN - 1)) / stacksN));
  const groupW = barW * stacksN + gap * (stacksN - 1);
  let marks = "";
  groups.forEach((g, gi) => {
    const gx = pad.l + gi * band + (band - groupW) / 2;
    g.stacks.forEach((s, si) => {
      const bx = gx + si * (barW + gap);
      let base = 0;
      const segs = s.segments.filter((seg) => seg.v > 0);
      segs.forEach((seg, k) => {
        const y0 = y(base), y1 = y(base + seg.v);
        const isTop = k === segs.length - 1;
        const hgt = Math.max(0, y0 - y1 - (isTop ? 0 : gap));
        if (hgt <= 0.2) { base += seg.v; return; }
        const r = isTop ? Math.min(4, barW / 2, hgt) : 0;
        const top = y0 - hgt;
        const d = r
          ? `M${bx},${y0}V${top + r}Q${bx},${top} ${bx + r},${top}H${bx + barW - r}Q${bx + barW},${top} ${bx + barW},${top + r}V${y0}Z`
          : `M${bx},${y0}V${top}H${bx + barW}V${y0}Z`;
        marks += `<path class="bar${seg.est ? " est" : ""}" d="${d}" style="fill:${seg.color}"/>`;
        base += seg.v;
      });
    });
  });
  const xl = groups
    .map((g, gi) => (gi % labelEvery === 0) && g.label
      ? `<text class="tick" x="${pad.l + gi * band + band / 2}" y="${h - 8}" text-anchor="middle">${esc(g.label)}</text>` : "")
    .join("");
  CHARTS.set(id, {
    kind: "bar", n: groups.length, pad, w, h, tip,
    at: (px) => clamp(Math.floor((px - pad.l) / band), 0, groups.length - 1),
    band: (i) => ({ x: pad.l + i * band, w: band }),
  });
  return `<svg class="chart" data-chart="${id}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
    ${grid}<rect class="bandhl" x="0" y="${pad.t}" width="0" height="${h - pad.t - pad.b}" visibility="hidden"/>${marks}${xl}
    <rect class="hit" x="${pad.l}" y="0" width="${plotW}" height="${h}" fill="transparent"/>
  </svg>`;
}

/** Wire hover for every chart inside root; tooltip is a single element. */
function bindCharts(root, tooltip) {
  root.querySelectorAll("svg.chart").forEach((svg) => {
    const model = CHARTS.get(svg.dataset.chart);
    if (!model) return;
    const hit = svg.querySelector(".hit");
    const move = (e) => {
      const r = svg.getBoundingClientRect();
      const px = (e.clientX - r.left) * (model.w / r.width);
      const i = model.at(px);
      if (model.kind === "line") {
        const cx = model.xOf(i);
        const cross = svg.querySelector(".cross");
        cross.setAttribute("x1", cx); cross.setAttribute("x2", cx); cross.setAttribute("visibility", "visible");
        svg.querySelector(".hoverdots").innerHTML = model.dots(i).map((d) => `<circle class="dot" cx="${d.x}" cy="${d.y}" r="5" style="fill:${d.color}"/>`).join("");
      } else {
        const b = model.band(i);
        const hl = svg.querySelector(".bandhl");
        hl.setAttribute("x", b.x); hl.setAttribute("width", b.w); hl.setAttribute("visibility", "visible");
      }
      const html = model.tip(i);
      if (!html) { tooltip.hidden = true; return; }
      tooltip.innerHTML = html;
      tooltip.hidden = false;
      const tw = tooltip.offsetWidth, th = tooltip.offsetHeight;
      let left = e.clientX + 16;
      if (left + tw > window.innerWidth - 8) left = e.clientX - tw - 16;
      let top = e.clientY - th - 14;
      if (top < 8) top = e.clientY + 18;
      tooltip.style.transform = `translate(${Math.max(8, left)}px, ${top}px)`;
    };
    const leave = () => {
      tooltip.hidden = true;
      svg.querySelector(".cross")?.setAttribute("visibility", "hidden");
      svg.querySelector(".bandhl")?.setAttribute("visibility", "hidden");
      const hd = svg.querySelector(".hoverdots");
      if (hd) hd.innerHTML = "";
    };
    hit.addEventListener("pointermove", move);
    hit.addEventListener("pointerdown", move);
    hit.addEventListener("pointerleave", leave);
  });
}

/** Tooltip body: title + rows of [color, label, value, cls]. */
function tipHtml(title, rows, foot) {
  return `<div class="tt-title">${esc(title)}</div>${rows
    .filter(Boolean)
    .map(([c, l, v, cls]) => `<div class="tt-row ${cls || ""}">${c ? `<span class="key" style="background:${c}"></span>` : `<span class="key none"></span>`}<span class="tt-l">${esc(l)}</span><span class="tt-v">${esc(v)}</span></div>`)
    .join("")}${foot ? `<div class="tt-foot">${esc(foot)}</div>` : ""}`;
}

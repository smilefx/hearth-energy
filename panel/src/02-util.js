/* ------------------------------------------------------------------ *
 *  Helpers: icons, formatting, parsing, dates
 * ------------------------------------------------------------------ */
const ico = (name, size = 18, cls = "") =>
  `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HEARTH_ICONS[name] || HEARTH_ICONS.square}</svg>`;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const KINDS = ["electricity", "gas", "water", "heat", "oil", "other"];
const KIND_ICON = { electricity: "zap", gas: "flame", water: "droplet", heat: "heater", oil: "droplets", other: "circle-gauge" };
const KIND_UNITS = { electricity: ["kWh"], gas: ["m³", "kWh"], water: ["m³", "L"], heat: ["kWh", "MWh"], oil: ["L"], other: ["kWh", "m³", "L"] };

/** ISO date helpers working in local time. */
const pad = (n) => String(n).padStart(2, "0");
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const isoMinute = (d) => `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const parseIso = (s) => {
  if (!s) return null;
  const [d, t] = String(s).split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [hh, mm] = (t || "12:00").split(":").map(Number);
  return new Date(y, m - 1, day, hh || 0, mm || 0);
};
const daysBetween = (a, b) => Math.round((parseIso(isoDate(b)) - parseIso(isoDate(a))) / 86400000);

/** Number parsing that accepts "1.234,5", "1234,5", "1234.5". */
function parseNum(text) {
  if (text == null) return NaN;
  let s = String(text).trim().replace(/\s|'/g, "");
  if (!s) return NaN;
  const lastComma = s.lastIndexOf(","), lastDot = s.lastIndexOf(".");
  if (lastComma >= 0 && lastDot >= 0) {
    const dec = lastComma > lastDot ? "," : ".";
    s = s.split(dec === "," ? "." : ",").join("");
    s = s.replace(dec, ".");
  } else if (lastComma >= 0) {
    s = (s.match(/,/g).length > 1 ? s.split(",").join("") : s.replace(",", "."));
  } else if ((s.match(/\./g) || []).length > 1) {
    s = s.split(".").join("");
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

class Fmt {
  constructor(lang, currency) {
    this.lang = lang || "en";
    this.currency = currency || "EUR";
    this._n = {};
  }
  num(v, digits = 0, opts = {}) {
    if (v == null || Number.isNaN(v)) return "-";
    const key = digits + JSON.stringify(opts);
    this._n[key] ||= new Intl.NumberFormat(this.lang, { minimumFractionDigits: digits, maximumFractionDigits: digits, ...opts });
    return this._n[key].format(v);
  }
  auto(v) {
    if (v == null) return "-";
    const a = Math.abs(v);
    return this.num(v, a >= 100 ? 0 : a >= 10 ? 1 : 2);
  }
  money(v, digits = 0) {
    if (v == null || Number.isNaN(v)) return "-";
    return new Intl.NumberFormat(this.lang, { style: "currency", currency: this.currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
  }
  signedMoney(v) {
    if (v == null) return "-";
    return (v > 0 ? "+" : v < 0 ? "-" : "") + this.money(Math.abs(v));
  }
  pct(v, signed = true) {
    if (v == null) return "-";
    const s = new Intl.NumberFormat(this.lang, { style: "percent", maximumFractionDigits: 0, signDisplay: signed ? "exceptZero" : "auto" }).format(v);
    return s;
  }
  date(iso, opts = { day: "2-digit", month: "2-digit", year: "numeric" }) {
    const d = parseIso(iso);
    return d ? new Intl.DateTimeFormat(this.lang, opts).format(d) : "-";
  }
  time(iso) {
    const d = parseIso(iso);
    return d ? new Intl.DateTimeFormat(this.lang, { hour: "2-digit", minute: "2-digit" }).format(d) : "";
  }
  monthYear(iso) {
    return this.date(iso, { month: "short", year: "numeric" });
  }
  /** Money as HTML with the cents and the currency set smaller and grey. */
  moneyHtml(v, { signed = false, digits = 2 } = {}) {
    if (v == null || Number.isNaN(v)) return `<span class="muted">-</span>`;
    const nf = new Intl.NumberFormat(this.lang, { style: "currency", currency: this.currency, minimumFractionDigits: digits, maximumFractionDigits: digits });
    const sign = signed ? (v > 0.004 ? "+" : v < -0.004 ? "-" : "") : v < 0 ? "-" : "";
    let main = "", small = "";
    let afterInt = false;
    for (const p of nf.formatToParts(Math.abs(v))) {
      if (p.type === "integer" || p.type === "group") { main += p.value; afterInt = true; }
      else if (p.type === "currency" && !afterInt) main += p.value;
      else if (afterInt) small += p.value;
      else main += p.value;
    }
    return `${sign}${esc(main.trim())}<span class="cents">${esc(small)}</span>`;
  }
  /** The locale's day/month/year order, e.g. ["day","month","year"]. */
  dateOrder() {
    this._order ||= new Intl.DateTimeFormat(this.lang, { day: "2-digit", month: "2-digit", year: "numeric" })
      .formatToParts(new Date(2001, 10, 23)).filter((p) => ["day", "month", "year"].includes(p.type)).map((p) => p.type);
    return this._order;
  }
  /** Parse a typed date ("23.11.2025", "23.11.25", "2025-11-23", locale order) to ISO, or null. */
  parseDate(text) {
    const s = String(text || "").trim();
    let y, m, d;
    let mm = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (mm) [y, m, d] = [mm[1], mm[2], mm[3]].map(Number);
    else {
      mm = s.match(/^(\d{1,4})\D(\d{1,2})\D(\d{2,4})$/);
      if (!mm) return null;
      const parts = {};
      this.dateOrder().forEach((k, i) => { parts[k] = Number(mm[i + 1]); });
      [y, m, d] = [parts.year, parts.month, parts.day];
      if (y < 100) y += y > 70 ? 1900 : 2000;
    }
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d || y < 1950 || y > 2100) return null;
    return isoDate(dt);
  }
  periodLabel(p) {
    const a = parseIso(p.start).getFullYear(), b = parseIso(p.end).getFullYear();
    return a === b ? String(a) : `${a}/${String(b).slice(2)}`;
  }
}

/** Parse pasted lines like "01.02.2024 1234,5" or "2024-02-01;1234.5". */
function parseBulk(text) {
  const rows = [], bad = [];
  for (const raw of String(text || "").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})(?:[ T,;]+(\d{1,2}):(\d{2}))?[\s;,\t]+(.+)$/) ||
      line.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?[\s;,\t]+(.+)$/);
    if (!m) { bad.push(line); continue; }
    let y, mo, d;
    if (line.match(/^\d{4}-/)) { [y, mo, d] = [m[1], m[2], m[3]].map(Number); }
    else { [d, mo, y] = [m[1], m[2], m[3]].map(Number); if (y < 100) y += 2000; }
    const value = parseNum(m[6].split(/[\s;\t]/)[0]);
    const date = new Date(y, mo - 1, d, m[4] ? Number(m[4]) : 12, m[5] ? Number(m[5]) : 0);
    if (Number.isNaN(value) || date.getMonth() !== mo - 1) { bad.push(line); continue; }
    rows.push({ ts: isoMinute(date), value });
  }
  rows.sort((a, b) => a.ts.localeCompare(b.ts));
  return { rows, bad };
}

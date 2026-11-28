/* ------------------------------------------------------------------ *
 *  <hearth-energy-panel> sidebar panel
 *  Overview question: "Will the next bill bring money back or cost extra?"
 *  Meter question:    "What will this period's bill be, and how does it
 *                      compare with earlier periods?"
 * ------------------------------------------------------------------ */
const UNIT_CLASS = { kWh: "energy", Wh: "energy", MWh: "energy", "m³": "volume", L: "volume" };
const DEVICE_CLASS_FOR = { energy: ["energy"], volume: ["gas", "water", "volume"] };
const HUE = "var(--kc)";
const SRC_COLORS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)", "var(--c6)", "var(--c7)"];
const srcColor = (i) => SRC_COLORS[i % SRC_COLORS.length];
/** Months between two payments, same rule as the engine. */
const paymentStep = (months, n) => (n > 0 && n * 2 <= months && months % n === 0 ? months / n : 1);

class HearthEnergyPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.s = { view: "all", tab: "overview", metric: "consumption", bulk: "", draft: null, dirty: false, dialog: null, pop: null, toast: null, cands: null };
    this.data = null;
    this._width = 0;
  }

  /* ---------------- lifecycle ---------------- */
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const dark = !!hass?.themes?.darkMode;
    if (dark !== this.hasAttribute("dark")) this.toggleAttribute("dark", dark);
    if (first) this._init();
    const mb = this.shadowRoot.querySelector("ha-menu-button");
    if (mb) { mb.hass = hass; mb.narrow = this.narrow; }
  }
  get hass() { return this._hass; }
  set narrow(v) { this._narrow = v; const mb = this.shadowRoot?.querySelector("ha-menu-button"); if (mb) mb.narrow = v; }
  get narrow() { return this._narrow; }
  set panel(p) { this._panel = p; }
  set route(r) { this._route = r; }

  connectedCallback() {
    if (this._hass && !this._unsub) this._subscribe();
    this._ro ||= new ResizeObserver(() => {
      const w = this.shadowRoot.querySelector(".wrap")?.clientWidth || 0;
      if (Math.abs(w - this._width) > 8) { this._width = w; this.fillCharts(); }
    });
    const wrap = this.shadowRoot.querySelector(".wrap");
    if (wrap) this._ro.observe(wrap);
  }
  disconnectedCallback() {
    this._unsubscribe();
    this._ro?.disconnect();
  }

  _init() {
    const lang = (this._hass.locale?.language || this._hass.language || "en").split("-")[0];
    this.lang = STRINGS[lang] ? lang : "en";
    this.fmt = new Fmt(this._hass.locale?.language || this.lang, this._hass.config?.currency || "EUR");
    if (!document.getElementById("hearth-font")) {
      const font = document.createElement("style");
      font.id = "hearth-font";
      font.textContent = `@font-face{font-family:"Hearth Sans";src:url(data:font/woff2;base64,${HEARTH_FONT_B64}) format("woff2");font-weight:300 900;font-style:normal;font-display:swap}`;
      document.head.appendChild(font);
    }
    this.shadowRoot.innerHTML = `<style>${PANEL_CSS}</style>
      <div class="top"><ha-menu-button></ha-menu-button><div class="brand"><span class="mark">${ico("zap", 16)}</span>${esc(this.t("title"))}</div><div class="spacer"></div></div>
      <div class="wrap"><nav class="meters"></nav><main></main></div>
      <div class="tooltip" hidden></div><div class="layer"></div>`;
    const mb = this.shadowRoot.querySelector("ha-menu-button");
    mb.hass = this._hass; mb.narrow = this.narrow;
    this._readUrl();
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("input", (e) => this._onInput(e));
    this.shadowRoot.addEventListener("change", (e) => this._onChange(e));
    this.shadowRoot.addEventListener("keydown", (e) => this._onKey(e));
    window.addEventListener("location-changed", () => { if (this.isConnected) { this._readUrl(); this.render(); } });
    this.render();
    this._subscribe();
    this.connectedCallback();
  }

  async _subscribe() {
    if (this._unsub || !this._hass?.connection) return;
    try {
      this._unsub = await this._hass.connection.subscribeMessage((payload) => this._onData(payload), { type: "hearth_energy/subscribe" });
    } catch (err) {
      this.data = { loaded: false, error: err?.message || String(err) };
      this.render();
    }
  }
  _unsubscribe() {
    if (this._unsub) { Promise.resolve(this._unsub).then((u) => u && u()).catch(() => {}); this._unsub = null; }
  }

  _onData(payload) {
    this.data = payload;
    this.fmt.currency = payload.currency || this.fmt.currency;
    if (!["all", "new"].includes(this.s.view) && !this.meter(this.s.view)) this.s.view = "all";
    // Never rebuild a form that is being edited.
    if ((this.s.tab === "settings" || this.s.view === "new") && this.s.dirty) { this.renderNav(); return; }
    if (this.s.view === "new") return;
    this.render();
  }

  /* ---------------- helpers ---------------- */
  t(key, vars) {
    let s = STRINGS[this.lang]?.[key] ?? STRINGS.en[key] ?? key;
    if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
    return s;
  }
  meter(id) { return this.data?.meters?.find((m) => m.id === id); }
  result(id) { return this.data?.results?.[id]; }
  get isAdmin() { return this.data?.is_admin ?? this._hass?.user?.is_admin; }
  kindLabel(k) { return this.t(`kind_${k}`); }
  billingUnit(m) {
    if (m.kind === "gas" && m.unit === "m³") return "kWh";
    if (m.unit === "L" && m.kind === "water") return "m³";
    return m.unit;
  }
  entityName(id) { return this._hass.states[id]?.attributes?.friendly_name || id; }
  areaOf(id) {
    const reg = this._hass.entities?.[id];
    const areaId = reg?.area_id || (reg?.device_id && this._hass.devices?.[reg.device_id]?.area_id);
    return areaId ? this._hass.areas?.[areaId]?.name || areaId : "";
  }
  q(sel) { return this.shadowRoot.querySelector(sel); }
  dayAfter(iso) { const d = parseIso(iso); d.setDate(d.getDate() + 1); return isoDate(d); }
  relDay(iso) {
    const n = daysBetween(parseIso(iso), new Date());
    if (n <= 0) return this.t("today").toLowerCase();
    if (n === 1) return this.t("yesterday").toLowerCase();
    return this.t("days_ago", { n });
  }
  qty(v, unit, cls = "") { return `<span class="num ${cls}">${this.fmt.auto(v)}</span><span class="unit">${esc(unit)}</span>`; }

  _readUrl() {
    const base = this._panel?.url_path || "hearth-energy";
    const parts = location.pathname.split("/").filter(Boolean);
    const i = parts.indexOf(base);
    if (i < 0) return;
    const [view, tab] = parts.slice(i + 1);
    this.s.view = view || "all";
    this.s.tab = ["overview", "readings", "settings"].includes(tab) ? tab : "overview";
  }
  _writeUrl() {
    const base = this._panel?.url_path || "hearth-energy";
    let p = `/${base}`;
    if (this.s.view !== "all") p += `/${this.s.view}`;
    if (!["all", "new"].includes(this.s.view) && this.s.tab !== "overview") p += `/${this.s.tab}`;
    if (location.pathname !== p) history.replaceState(history.state, "", p);
  }

  go(view, tab = "overview") {
    this.s.view = view;
    this.s.tab = tab;
    this.s.dirty = false;
    this.s.draft = null;
    this.s.bulk = "";
    this.s.cands = null;
    this.s.period = null;
    if (view === "new") { this.s.tab = "settings"; this.s.draft = this.newDraft(); }
    else if (tab === "settings") this.s.draft = this.toDraft(this.meter(view));
    this._writeUrl();
    this.render();
    window.scrollTo?.(0, 0);
  }

  toast(text, bad = false) {
    this.s.toast = { text, bad };
    this.renderLayer();
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => { this.s.toast = null; this.renderLayer(); }, 2600);
  }

  async ws(msg) {
    try {
      return await this._hass.callWS(msg);
    } catch (err) {
      this.toast(`${this.t("error")}: ${err?.message || err?.code || err}`, true);
      throw err;
    }
  }

  /* ---------------- render ---------------- */
  render() {
    const main = this.q("main");
    if (!main) return;
    this.renderNav();
    if (!this.data) main.innerHTML = `<div class="card empty muted">${esc(this.t("loading"))}</div>`;
    else if (this.data.loaded === false) main.innerHTML = `<div class="card empty muted">${esc(this.data.error || this.t("not_loaded"))}</div>`;
    else if (this.s.view === "all") main.innerHTML = this.viewAll();
    else if (this.s.view === "new") main.innerHTML = this.viewNew();
    else {
      if (this.s.tab === "settings" && !this.s.draft) this.s.draft = this.toDraft(this.meter(this.s.view));
      main.innerHTML = this.viewMeter();
    }
    this.fillCharts();
    this.renderLayer();
    if (this.s.tab === "settings" && this.s.draft) this.loadCandidates();
  }

  renderNav() {
    const nav = this.q("nav.meters");
    if (!nav) return;
    const meters = this.data?.meters || [];
    nav.innerHTML = [
      `<button class="chip ${this.s.view === "all" ? "sel" : ""}" data-act="go" data-view="all">${ico("layout-dashboard", 17)}${esc(this.t("overview"))}</button>`,
      ...meters.map((m) => `<button class="chip k-${m.kind} ${this.s.view === m.id ? "sel" : ""}" data-act="go" data-view="${m.id}"><span class="dot"></span>${esc(m.name)}</button>`),
      this.isAdmin && this.data?.loaded ? `<button class="chip icon-only ${this.s.view === "new" ? "sel" : ""}" data-act="go" data-view="new" aria-label="${esc(this.t("add_meter"))}" title="${esc(this.t("add_meter"))}">${ico("plus", 18)}</button>` : "",
    ].join("");
  }

  /* ---------- bill helpers ---------- */
  /** The bill a meter is heading for: the finished period while its bill is due, else the running one. */
  billOf(m, r) {
    const s = r?.summary;
    if (!s) return null;
    const cur = r.periods.find((p) => p.status === "current");
    return { s, cur, last: s.last_period };
  }

  balancePill(v) {
    if (v == null) return "";
    const good = v >= 0;
    return `<span class="pill ${good ? "good" : "bad"}">${esc(this.t(good ? "credit" : "due"))}</span>`;
  }

  settleBar(cost, paidTotal, paidToDate) {
    if (cost == null) return "";
    const max = Math.max(cost, paidTotal, 1);
    const pct = (v) => `${clamp((v / max) * 100, 0, 100).toFixed(2)}%`;
    const gap = cost > paidTotal ? `<div class="seg-gap" style="left:${pct(paidTotal)};width:${pct(cost - paidTotal)}"></div>` : "";
    return `<div class="settle">
      <div class="track" role="img" aria-label="${esc(this.t("settle_paid", { a: this.fmt.money(paidToDate), b: this.fmt.money(paidTotal) }))}">
        <div class="seg-paid" style="width:${pct(paidToDate)}"></div>
        <div class="seg-due" style="left:${pct(paidToDate)};width:${pct(Math.max(0, paidTotal - paidToDate))}"></div>
        ${gap}<div class="tick" style="left:${pct(cost)}"></div>
      </div>
      <div class="ends"><span>${esc(this.t("paid"))} <b>${this.fmt.money(paidToDate)}</b> / ${this.fmt.money(paidTotal)}</span><span>${esc(this.t("cost"))} <b>${this.fmt.money(cost)}</b></span></div>
    </div>`;
  }

  /* ---------- all meters ---------- */
  viewAll() {
    const meters = this.data.meters || [];
    if (!meters.length) {
      return `<div class="title-row"><div><h1>${esc(this.t("overview_h1"))}</h1></div></div>
        <div class="card empty"><div class="tile lg k-electricity">${ico("zap", 26)}</div>
        <div class="t">${esc(this.t("no_meters"))}</div>
        ${this.isAdmin ? `<button class="btn primary" data-act="go" data-view="new">${ico("plus", 18)}${esc(this.t("add_meter"))}</button>` : ""}</div>`;
    }
    // The finding: the meter whose next bill differs most from its payments.
    let top = null;
    for (const m of meters) {
      const r = this.result(m.id);
      const s = r?.summary;
      if (!s) continue;
      const cand = s.last_period ? { v: s.last_period.balance, p: s.last_period } : s.balance_forecast != null ? { v: s.balance_forecast, p: r.periods.find((p) => p.status === "current") } : null;
      // A back payment needs attention first, then the largest credit.
      const score = (c) => (c.v < -0.5 ? 1e9 - c.v : c.v);
      if (cand && (!top || score(cand) > score(top))) top = { ...cand, m };
    }
    const finding = top && Math.abs(top.v) >= 1
      ? this.t(top.v < 0 ? "find_due" : "find_credit", { name: `<b>${esc(top.m.name)}</b>`, amount: `<b>${this.fmt.money(Math.abs(top.v))}</b>`, period: this.fmt.periodLabel(top.p) })
      : top ? esc(this.t("find_ok")) : "";
    return `<div class="title-row"><div><h1>${esc(this.t("overview_h1"))}</h1>${finding ? `<div class="finding">${finding}</div>` : ""}</div>
        ${this.isAdmin ? `<button class="btn" data-act="go" data-view="new">${ico("plus", 17)}${esc(this.t("add_meter"))}</button>` : ""}</div>
      <div class="grid row-2 stretch">${meters.map((m) => this.meterCard(m)).join("")}</div>`;
  }

  meterCard(m) {
    const r = this.result(m.id);
    const s = r?.summary || {};
    const cur = r?.periods?.find((p) => p.status === "current");
    const due = this.isDue(m, r);
    const last = r?.last_reading;
    const meta = [m.provider, m.name === this.kindLabel(m.kind) ? "" : this.kindLabel(m.kind)].filter(Boolean).join(", ");
    const hasForecast = s.balance_forecast != null;
    const lp = s.last_period;
    return `<article class="card meter-card k-${m.kind}" data-act="go" data-view="${m.id}" tabindex="0">
      <div class="mc-head">
        <div class="tile">${ico(KIND_ICON[m.kind], 22)}</div>
        <div class="grow"><div class="name">${esc(m.name)}</div><div class="meta">${esc(meta)}</div></div>
        <button class="btn sm" data-act="read" data-id="${m.id}">${ico("pencil", 15)}${esc(this.t("read_now"))}</button>
      </div>
      ${lp ? `<div class="kv"><div class="it"><span>${esc(this.t("last_done", { period: this.fmt.periodLabel(lp) }))}</span><b class="signed ${lp.balance >= 0 ? "good" : "bad"}">${this.fmt.moneyHtml(lp.balance, { signed: true })}</b></div></div>` : ""}
      <div>
        <div class="meta">${cur ? esc(this.t("bill_on", { date: this.fmt.date(this.dayAfter(cur.end)) })) : ""}</div>
        <div class="figline">${hasForecast
          ? `<span class="figure ${s.balance_forecast >= 0 ? "good" : "bad"}">${this.fmt.moneyHtml(s.balance_forecast, { signed: true })}</span>${this.balancePill(s.balance_forecast)}`
          : `<span class="figure muted">-</span><span class="pill">${esc(this.t("need_two"))}</span>`}</div>
        ${hasForecast ? this.settleBar(s.cost_forecast, s.paid_total, s.paid_to_date) : ""}
      </div>
      <div class="facts">
        <div><div class="k">${esc(this.t("consumption_so_far"))}</div><div class="v">${this.qty(s.consumption_to_date, m.unit)}</div>${s.vs_last_period != null ? `<div class="s">${esc(this.fmt.pct(s.vs_last_period))} ${esc(this.t("vs_last"))}</div>` : ""}</div>
        <div><div class="k">${esc(this.t("consumption_forecast"))}</div><div class="v">${hasForecast ? this.qty(s.consumption_forecast, m.unit) : "-"}</div></div>
        <div><div class="k">${esc(this.t("payment"))}</div><div class="v">${this.fmt.moneyHtml(s.monthly_payment)}</div>${s.suggested_payment != null && Math.abs(s.suggested_payment - (s.monthly_payment || 0)) >= 1 ? `<div class="s">${esc(this.t("suggested"))} ${this.fmt.money(s.suggested_payment)}</div>` : ""}</div>
      </div>
      <div class="mc-foot"><span>${last ? `${esc(this.t("read_ago", { when: this.relDay(last.ts) }))}, ${this.fmt.auto(last.value)} ${esc(m.unit)}` : esc(this.t("need_two"))}</span>${due ? `<span class="pill warn">${ico("bell", 13)}${esc(this.t("reading_due"))}</span>` : ""}</div>
    </article>`;
  }

  isDue(m, r) {
    const n = Number(m.reading_interval || 0);
    if (!n) return false;
    return r?.days_since_reading == null || r.days_since_reading >= n;
  }

  /* ---------- one meter ---------- */
  viewMeter() {
    const m = this.meter(this.s.view);
    if (!m) return `<div class="card empty muted">${esc(this.t("loading"))}</div>`;
    const tabs = [["overview", this.t("overview")], ["readings", this.t("readings")], ...(this.isAdmin ? [["settings", this.t("settings")]] : [])];
    const meta = [m.provider, m.number ? `${this.t("number")} ${m.number}` : "", this.kindLabel(m.kind)].filter(Boolean);
    const head = `<div class="title-row k-${m.kind}">
        <div class="who"><div class="tile lg">${ico(KIND_ICON[m.kind], 24)}</div>
          <div><h1>${esc(m.name)}</h1><div class="row wrap-ok meta" style="gap:4px 16px;margin-top:4px">${meta.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div></div>
        <button class="btn primary" data-act="read" data-id="${m.id}">${ico("pencil", 16)}${esc(this.t("read_now"))}</button>
      </div>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${this.s.tab === k}" class="${this.s.tab === k ? "sel" : ""}" data-act="tab" data-tab="${k}">${esc(l)}</button>`).join("")}</div>`;
    let body;
    if (this.s.tab === "readings") body = this.viewReadings(m);
    else if (this.s.tab === "settings") body = this.viewSettings(false);
    else body = this.viewOverview(m);
    return `<div class="k-${m.kind}">${head}${body}</div>`;
  }

  viewOverview(m) {
    const r = this.result(m.id);
    if (!r) return `<div class="card empty muted">${esc(this.t("loading"))}</div>`;
    const s = r.summary;
    const warn = this.warnings(r);
    if ((r.readings || []).length < 2) {
      return `${warn}<div class="card empty"><div class="tile lg">${ico(KIND_ICON[m.kind], 26)}</div>
        <div class="t">${esc(this.t("need_two"))}</div>
        <button class="btn primary" data-act="read" data-id="${m.id}">${ico("pencil", 16)}${esc(this.t("read_now"))}</button></div>`;
    }
    const cur = r.periods.find((p) => p.status === "current");
    const prev = r.periods.find((p) => p.index === -1 && p.has_data);
    const lp = s.last_period;
    const notice = lp ? `<div class="notice">
        <div class="tile" style="background:var(--surface)">${ico("bell", 20)}</div>
        <div class="grow"><b>${esc(this.t("last_done", { period: this.fmt.periodLabel(lp) }))}</b>
          <div class="small" style="margin-top:2px">${esc(this.t("cost"))} ${this.fmt.money(lp.cost_total, 2)}<span style="margin:0 10px"></span>${esc(this.t("payments_total"))} ${this.fmt.money(lp.paid_total, 2)}</div></div>
        <span class="figure">${this.fmt.moneyHtml(lp.balance, { signed: true })}</span>${this.balancePill(lp.balance)}</div>` : "";

    const bal = s.balance_forecast;
    const left = cur.payments.filter((p) => !p.done).length;
    const nextPay = cur.payments.find((p) => !p.done) || r.periods.find((p) => p.status === "next")?.payments?.[0];
    const finding = bal == null ? "" : bal < -0.5
      ? this.t("find_meter_due", { amount: this.fmt.money(-bal), pay: this.fmt.money(s.suggested_payment) })
      : this.t("find_meter_credit", { amount: this.fmt.money(bal), pay: this.fmt.money(s.suggested_payment) });
    const billCard = `<section class="card">
        <div class="card-head"><div><h2 class="card-title">${esc(this.t("bill_title", { period: this.fmt.periodLabel(cur) }))}</h2>
          <div class="card-sub">${esc(this.t("bill_on", { date: this.fmt.date(this.dayAfter(cur.end)) }))}</div></div>${this.balancePill(bal)}</div>
        <div class="figure ${bal >= 0 ? "good" : "bad"}">${this.fmt.moneyHtml(bal, { signed: true })}</div>
        ${finding ? `<div class="finding" style="margin-top:8px">${esc(finding)}</div>` : ""}
        ${this.settleBar(s.cost_forecast, s.paid_total, s.paid_to_date)}
        <div class="kv" style="margin-top:20px">
          <div class="it"><span>${esc(this.t("cost_forecast"))}</span><b class="num">${this.fmt.money(s.cost_forecast, 2)}</b></div>
          <div class="it"><span>${esc(this.t("payments_total"))}</span><b class="num">${this.fmt.money(s.paid_total, 2)}</b></div>
          <div class="it"><span>${esc(this.t("payment"))}</span><b class="num">${this.fmt.money(s.monthly_payment, 2)}${left ? ` <span class="muted" style="font-weight:500">${esc(this.t("payments_left", { n: left }))}</span>` : ""}</b></div>
          ${nextPay ? `<div class="it"><span>${esc(this.t("next_payment"))}</span><b class="num">${this.fmt.money(nextPay.amount, 2)} <span class="muted" style="font-weight:500">${this.fmt.date(nextPay.date)}</span></b></div>` : ""}
          <div class="it"><span>${esc(this.t("suggested"))}</span><b class="num">${s.suggested_payment != null ? this.fmt.money(s.suggested_payment, 2) : "-"}</b></div>
        </div>
      </section>`;

    const vs = s.vs_last_period;
    const vsHtml = vs == null ? "" : `<span class="pill ${vs > 0.03 ? "bad" : vs < -0.03 ? "good" : ""}">${esc(this.t("vs_last_full", { pct: this.fmt.pct(vs), period: prev ? this.fmt.periodLabel(prev) : "" }))}</span>`;
    const last = r.last_reading;
    const consCard = `<section class="card" style="display:flex;flex-direction:column">
        <div class="card-head"><div><h2 class="card-title">${esc(this.t("consumption"))}</h2>
          <div class="card-sub">${this.fmt.date(cur.start)} - ${this.fmt.date(cur.end)}</div></div></div>
        <div class="figure md">${this.qty(s.consumption_to_date, m.unit)}</div>
        <div class="finding" style="margin-top:8px">${esc(this.t("forecast_to", { v: `${this.fmt.auto(s.consumption_forecast)} ${m.unit}`, date: this.fmt.date(cur.end) }))}</div>
        ${vsHtml ? `<div class="row wrap-ok" style="margin-top:12px">${vsHtml}</div>` : ""}
        <div class="facts" style="margin-top:20px">
          <div><div class="k">${esc(this.t("avg_day"))}</div><div class="v">${this.qty(s.avg_daily, m.unit)}</div></div>
          <div><div class="k">${esc(this.t("last_reading"))}</div><div class="v">${last ? this.qty(last.value, m.unit) : "-"}</div>${last ? `<div class="s">${esc(this.relDay(last.ts))}</div>` : ""}</div>
          <div><div class="k">${esc(prev ? this.fmt.periodLabel(prev) : this.t("prev_period"))}</div><div class="v">${prev ? this.qty(prev.consumption, m.unit) : "-"}</div></div>
        </div>
        <div class="progress" style="margin-top:auto;padding-top:20px">
          <div class="bar-track"><div class="bar-fill" style="width:${clamp((s.progress || 0) * 100, 0, 100)}%;background:${HUE}"></div></div>
          <div class="row between meta"><span>${this.fmt.date(cur.start)}</span><span>${esc(this.t("day_of", { a: s.elapsed_days, b: s.period_days }))}</span><span>${this.fmt.date(cur.end)}</span></div>
        </div>
      </section>`;

    const periods = this.chartPeriods(r);
    const legendCum = `<div class="legend">${periods.slice(0, 2).map((p) => `<span class="it"><span class="key line" style="background:${p.color}"></span>${esc(p.label)}</span>`).join("")}${periods.length > 2 ? `<span class="it"><span class="key line" style="background:var(--older)"></span>${esc(this.t("prev_period"))}</span>` : ""}<span class="it"><span class="key dash"></span>${esc(this.t("forecast"))}</span></div>`;
    const metricSeg = `<div class="seg">${["consumption", "cost"].map((k) => `<button class="${this.s.metric === k ? "sel" : ""}" data-act="metric" data-metric="${k}">${esc(this.t(k))}</button>`).join("")}</div>`;
    const curLbl = this.fmt.periodLabel(cur);
    const prevLbl = prev ? this.fmt.periodLabel(prev) : null;
    const legendMonths = `<div class="legend" style="margin-top:6px"><span class="it"><span class="key" style="background:${HUE}"></span>${esc(curLbl)}</span><span class="it"><span class="key pale" style="background:${HUE}"></span>${esc(this.t("estimated"))}</span>${prevLbl ? `<span class="it"><span class="key" style="background:var(--older)"></span>${esc(prevLbl)}</span>` : ""}</div>`;
    const hasSources = (r.sources || []).length > 0;
    const legendDaily = hasSources
      ? `<div class="legend series">${(r.sources || []).map((id, i) => `<span class="it"><span class="key" style="background:${srcColor(i)}"></span>${esc(this.entityName(id))}</span>`).join("")}<span class="it"><span class="key" style="background:var(--rest)"></span>${esc(this.t("unmetered"))}</span><span class="it"><span class="key pale" style="background:var(--text)"></span>${esc(this.t("estimated_days"))}</span></div>`
      : `<div class="legend"><span class="it"><span class="key" style="background:${HUE}"></span>${esc(this.t("actual"))}</span><span class="it"><span class="key pale" style="background:${HUE}"></span>${esc(this.t("estimated_days"))}</span></div>`;
    return `${warn}${notice}
      <div class="grid row-3-2 stretch">${billCard}${consCard}</div>
      <div class="grid row-2-1 stretch section">
        <section class="card"><div class="card-head"><div><h2 class="card-title">${esc(this.t("ch_cumulative"))}</h2><div class="card-sub">${esc(this.t("ch_cumulative_sub"))}, ${esc(m.unit)}</div></div>${legendCum}</div><div class="chart-slot" data-slot="cumulative"></div></section>
        <section class="card"><div class="card-head"><div><h2 class="card-title">${esc(this.t("ch_periods"))}</h2></div></div>${this.periodList(m, r)}</section>
      </div>
      ${this.periodDetail(m, r)}
      <section class="card section"><div class="card-head"><div><h2 class="card-title">${esc(this.t("ch_months"))}</h2>${legendMonths}</div>${metricSeg}</div><div class="chart-slot" data-slot="months"></div></section>
      <div class="grid ${hasSources ? "row-2-1" : ""} stretch section">
        <section class="card"><div class="card-head"><div><h2 class="card-title">${esc(this.t("ch_daily"))}</h2><div class="card-sub">${esc(m.unit)}</div></div>${legendDaily}</div><div class="chart-slot series" data-slot="daily"></div></section>
        ${hasSources ? `<section class="card"><div class="card-head"><div><h2 class="card-title">${esc(this.t("ch_split"))}</h2><div class="card-sub">${r.split?.start ? `${this.fmt.date(r.split.start)} - ${this.fmt.date(r.split.end)}` : ""}</div></div></div>${this.splitView(m, r)}</section>` : ""}
      </div>
      <section class="card section"><div class="card-head"><div><h2 class="card-title">${esc(this.t("ch_cost"))}</h2><div class="card-sub">${esc(curLbl)}</div></div>
        <div class="legend"><span class="it"><span class="key line" style="background:${HUE}"></span>${esc(this.t("cost"))}</span><span class="it"><span class="key line" style="background:var(--text)"></span>${esc(this.t("payments_total"))}</span></div></div>
        <div class="chart-slot" data-slot="cost"></div></section>`;
  }

  warnings(r) {
    const codes = new Set((r.warnings || []).map((w) => w.code));
    const out = [];
    if (codes.has("sources_exceed_meter")) out.push(this.t("warn_sources"));
    if (codes.has("reading_decreased") || codes.has("replacement_below_previous")) out.push(this.t("warn_decreased"));
    return out.map((t) => `<div class="warnbox">${ico("bell", 18)}<span>${esc(t)}</span></div>`).join("");
  }

  /** Periods newest first: current in the meter hue, previous dark grey, older light grey. */
  chartPeriods(r) {
    const list = r.periods.filter((p) => p.status !== "next" && p.has_data).reverse();
    return list.map((p, i) => ({ ...p, color: i === 0 ? HUE : i === 1 ? "var(--past)" : "var(--older)", thin: i > 0, label: this.fmt.periodLabel(p) }));
  }

  splitView(m, r) {
    const sp = r.split || { total: 0, sources: {}, rest: 0 };
    const total = sp.total || 0;
    if (!total) return `<div class="empty muted">${esc(this.t("no_data"))}</div>`;
    const items = (r.sources || []).map((id, i) => ({ name: this.entityName(id), v: sp.sources[id] || 0, color: srcColor(i) }));
    items.push({ name: this.t("unmetered"), v: sp.rest || 0, rest: true, color: "var(--rest)" });
    items.sort((a, b) => b.v - a.v);
    const maxV = Math.max(...items.map((x) => x.v), 1e-9);
    return `<div class="barlist series">${items.map((x) => `<div class="it">
        <span class="name ${x.rest ? "muted" : ""}">${esc(x.name)}</span>
        <span class="val num">${this.fmt.auto(x.v)} ${esc(m.unit)}<span class="muted">${this.fmt.pct(x.v / total, false)}</span></span>
        <span class="bar"><i style="width:${(x.v / maxV) * 100}%;background:${x.color}"></i></span></div>`).join("")}</div>`;
  }

  periodList(m, r) {
    const rows = r.periods.filter((p) => p.has_data).slice().reverse();
    return `<div class="plist">${rows.map((p) => `<button class="it ${this.s.period === p.start ? "sel" : ""}" data-act="period" data-start="${p.start}" ${p.status === "next" ? "disabled" : ""}>
        <div class="l1">${esc(this.fmt.periodLabel(p))}${p.status === "current" ? `<span class="pill kind">${esc(this.t("current"))}</span>` : p.status === "next" ? `<span class="pill">${esc(this.t("forecast"))}</span>` : ""}</div>
        <div class="r1">${p.paid_total ? `<span class="signed ${p.balance >= 0 ? "good" : "bad"}">${this.fmt.moneyHtml(p.balance, { signed: true })}</span>` : this.fmt.moneyHtml(p.cost_total)}</div>
        <div class="l2">${this.fmt.auto(p.consumption)} ${esc(m.unit)}, ${this.fmt.auto(p.avg_daily)} ${esc(this.t("per_day"))}${p.status === "past" && p.coverage < 0.95 ? `, ${this.fmt.pct(p.coverage, false)} ${esc(this.t("coverage").toLowerCase())}` : ""}</div>
        <div class="r2">${esc(this.t("cost"))} ${this.fmt.money(p.cost_total)}</div>
      </button>`).join("")}</div>`;
  }

  /** The period picked in the list: its figures, payments, sub meters and every day as a line. */
  periodDetail(m, r) {
    const p = r.periods.find((x) => x.start === this.s.period);
    if (!p) return "";
    const src = Object.keys(p.daily_sources || {});
    const sums = src.map((id) => ({ id, v: p.daily_sources[id].reduce((a, b) => a + b, 0) }));
    const actualSum = (p.daily_actual || []).reduce((a, b) => a + b, 0);
    const restV = Math.max(0, actualSum - sums.reduce((a, b) => a + b.v, 0));
    const items = [...sums.map((x) => ({ name: this.entityName(x.id), v: x.v, color: srcColor(r.sources.indexOf(x.id)) })), { name: this.t("unmetered"), v: restV, rest: true, color: "var(--rest)" }]
      .filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
    const maxV = Math.max(1e-9, ...items.map((x) => x.v));
    const before = r.periods.find((x) => x.index === p.index - 1 && x.has_data);
    const fact = (k, v) => `<div><div class="k">${esc(k)}</div><div class="v">${v}</div></div>`;
    return `<section class="card section period-detail">
      <div class="card-head"><div><h2 class="card-title">${esc(this.t("period_h", { period: this.fmt.periodLabel(p) }))}</h2>
        <div class="card-sub">${this.fmt.date(p.start)} - ${this.fmt.date(p.end)}</div></div>
        <div class="row">${before ? `<div class="legend"><span class="it"><span class="key line" style="background:${HUE}"></span>${esc(this.fmt.periodLabel(p))}</span><span class="it"><span class="key line" style="background:var(--older)"></span>${esc(this.fmt.periodLabel(before))}</span></div>` : ""}
        <button class="ibtn" data-act="close-period" aria-label="${esc(this.t("close"))}" title="${esc(this.t("close"))}">${ico("x", 18)}</button></div></div>
      <div class="pfacts">
        ${fact(this.t("consumption"), this.qty(p.consumption, m.unit))}
        ${fact(this.t("avg_day"), this.qty(p.avg_daily, m.unit))}
        ${fact(this.t("cost"), this.fmt.moneyHtml(p.cost_total))}
        ${fact(this.t("payments_total"), this.fmt.moneyHtml(p.paid_total))}
        ${fact(this.t("balance"), p.paid_total ? `<span class="signed ${p.balance >= 0 ? "good" : "bad"}">${this.fmt.moneyHtml(p.balance, { signed: true })}</span>` : "-")}
        ${fact(this.t("coverage"), this.fmt.pct(p.coverage, false))}
      </div>
      <div class="chart-slot" data-slot="period"></div>
      <div class="grid ${items.length > 1 ? "row-2" : ""} section">
        <div><div class="subhead"><span>${esc(this.t("payments_list"))}</span></div>
          <div class="paylist">${p.payments.map((x) => `<div class="it"><span>${this.fmt.date(x.date)}</span><b class="num">${this.fmt.money(x.amount, 2)}</b></div>`).join("") || `<span class="meta">${esc(this.t("none_yet"))}</span>`}</div></div>
        ${items.length > 1 ? `<div class="series"><div class="subhead"><span>${esc(this.t("ch_split"))}</span></div><div class="barlist">${items.map((x) => `<div class="it">
          <span class="name ${x.rest ? "muted" : ""}">${esc(x.name)}</span>
          <span class="val num">${this.fmt.auto(x.v)} ${esc(m.unit)}<span class="muted">${this.fmt.pct(x.v / (actualSum || 1), false)}</span></span>
          <span class="bar"><i style="width:${(x.v / maxV) * 100}%;background:${x.color}"></i></span></div>`).join("")}</div></div>` : ""}
      </div>
    </section>`;
  }

  chPeriod(m, r, w) {
    const p = r.periods.find((x) => x.start === this.s.period);
    if (!p) return "";
    const before = r.periods.find((x) => x.index === p.index - 1 && x.has_data);
    const daily = (q) => q.cumulative.map((v, i) => +(v - (i ? q.cumulative[i - 1] : 0)).toFixed(3));
    const total = daily(p);
    const act = p.daily_actual || [];
    // A day backed by readings is solid, a guessed day (no reading around it) dashed.
    const isActual = (i) => (act[i] || 0) >= total[i] * 0.999 && total[i] > 0;
    const solid = total.map((v, i) => (isActual(i) || (i > 0 && isActual(i - 1)) ? v : null));
    const guess = total.map((v, i) => (!isActual(i) || (i > 0 && !isActual(i - 1)) ? v : null));
    const prev = before ? daily(before) : null;
    const n = total.length;
    const series = [];
    if (prev) series.push({ name: this.fmt.periodLabel(before), color: "var(--older)", thin: true, values: prev.slice(0, n) });
    if (guess.some((v) => v != null)) series.push({ name: this.t("estimated"), color: HUE, thin: true, dashed: true, values: guess });
    series.push({ name: this.fmt.periodLabel(p), color: HUE, values: solid });
    const start = parseIso(p.start);
    const srcIds = Object.keys(p.daily_sources || {});
    return lineChart({
      w, h: 260, n, series, xLabels: this.monthTicks(p.start, n, m.period_months || 12, w),
      fmtTick: (v) => this.fmt.auto(v),
      tip: (i) => {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const rows = [[HUE, this.t(isActual(i) ? "actual" : "estimated"), `${this.fmt.auto(total[i])} ${m.unit}`, isActual(i) ? "" : "est"]];
        for (const id of srcIds) {
          const v = p.daily_sources[id][i];
          if (v > 0) rows.push([srcColor(r.sources.indexOf(id)), this.entityName(id), `${this.fmt.auto(v)} ${m.unit}`]);
        }
        if (prev && prev[i] != null) rows.push(["var(--older)", this.t("same_day_before", { period: this.fmt.periodLabel(before) }), `${this.fmt.auto(prev[i])} ${m.unit}`]);
        return tipHtml(this.fmt.date(isoDate(d), { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }), rows);
      },
    });
  }

  /* ---------- charts ---------- */
  fillCharts() {
    const slots = this.shadowRoot.querySelectorAll(".chart-slot[data-slot]");
    if (!slots.length) return;
    const m = this.meter(this.s.view);
    const r = m && this.result(m.id);
    if (!r) return;
    CHARTS.clear();
    slots.forEach((slot) => {
      const w = Math.max(280, Math.floor(slot.clientWidth));
      const fn = { cumulative: this.chCumulative, cost: this.chCost, months: this.chMonths, daily: this.chDaily, period: this.chPeriod }[slot.dataset.slot];
      try { slot.innerHTML = fn ? fn.call(this, m, r, w) : ""; } catch (err) { slot.innerHTML = `<div class="empty muted">${esc(this.t("no_data"))}</div>`; console.error(err); }
    });
    bindCharts(this.shadowRoot, this.q(".tooltip"));
  }

  monthTicks(startIso, n, months, w) {
    const start = parseIso(startIso);
    const out = [];
    const ms = STRINGS[this.lang].months_short;
    const every = w < 520 ? 3 : w < 760 ? 2 : 1;
    for (let k = 0; k < months; k += every) {
      const d = new Date(start.getFullYear(), start.getMonth() + k, 1);
      const i = Math.round((d - new Date(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000);
      if (i >= 0 && i < n) out.push({ i, label: ms[d.getMonth()], anchor: i < 8 ? "start" : "middle" });
    }
    return out;
  }

  chCumulative(m, r, w) {
    const ps = this.chartPeriods(r).slice(0, 5).reverse(); // oldest first, current on top
    const cur = r.periods.find((p) => p.status === "current");
    const n = Math.max(...ps.map((p) => p.cumulative.length));
    const elapsed = r.summary.elapsed_days - 1;
    const series = ps.map((p, i) => {
      const isCur = p.status === "current";
      const isPrev = i === ps.length - 2;
      const end = p.cumulative[p.cumulative.length - 1];
      return {
        name: p.label, color: p.color, thin: !isCur, values: p.cumulative,
        dashFrom: isCur ? elapsed : undefined, dot: isCur,
        endLabel: isCur || isPrev ? `${this.fmt.auto(end)} ${m.unit}` : undefined,
        endSub: isCur ? `${p.label} ${this.t("forecast")}` : isPrev ? p.label : undefined,
      };
    });
    return lineChart({
      w, h: 280, n, series, xLabels: this.monthTicks(cur.start, n, m.period_months || 12, w),
      fmtTick: (v) => this.fmt.num(v, 0, { notation: v >= 100000 ? "compact" : "standard" }),
      markers: [{ i: elapsed, label: this.t("today") }],
      tip: (i) => {
        const d = parseIso(cur.start); d.setDate(d.getDate() + i);
        return tipHtml(`${this.fmt.date(isoDate(d), { day: "2-digit", month: "long" })}`, ps.slice().reverse().map((p) => {
          const v = p.cumulative[i];
          if (v == null) return null;
          return [p.color, p.label, `${this.fmt.auto(v)} ${m.unit}`, p.status === "current" && i > elapsed ? "est" : ""];
        }), this.t("day_of", { a: i + 1, b: cur.days }));
      },
    });
  }

  chCost(m, r, w) {
    const cur = r.periods.find((p) => p.status === "current");
    const n = cur.cost_cumulative.length;
    const start = parseIso(cur.start);
    const paid = [];
    let run = 0, pi = 0;
    const pays = cur.payments.slice().sort((a, b) => a.date.localeCompare(b.date));
    const dayIso = (i) => isoDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
    for (let i = 0; i < n; i++) {
      const d = dayIso(i);
      while (pi < pays.length && pays[pi].date <= d) run += pays[pi++].amount;
      paid.push(run);
    }
    const elapsed = r.summary.elapsed_days - 1;
    const markers = [{ i: elapsed, label: this.t("today") }];
    for (const tf of m.tariffs || []) {
      const i = daysBetween(start, parseIso(tf.valid_from));
      if (i > 0 && i < n && Math.abs(i - elapsed) > 20) markers.push({ i, label: this.t("tariff_change") });
    }
    return lineChart({
      w, h: 240, n,
      series: [
        { name: this.t("payments_total"), color: "var(--text)", values: paid, dashFrom: elapsed, step: true, thin: true, endLabel: this.fmt.money(paid[n - 1]), endSub: this.t("payments_total") },
        { name: this.t("cost"), color: HUE, values: cur.cost_cumulative, dashFrom: elapsed, dot: true, area: true, endLabel: this.fmt.money(cur.cost_cumulative[n - 1]), endSub: this.t("cost") },
      ],
      xLabels: this.monthTicks(cur.start, n, m.period_months || 12, w),
      fmtTick: (v) => this.fmt.money(v),
      markers,
      tip: (i) => {
        const diff = paid[i] - cur.cost_cumulative[i];
        return tipHtml(this.fmt.date(dayIso(i)), [
          [HUE, this.t("cost"), this.fmt.money(cur.cost_cumulative[i], 2), i > elapsed ? "est" : ""],
          ["var(--text)", this.t("payments_total"), this.fmt.money(paid[i], 2)],
          [null, this.t(diff >= 0 ? "credit" : "due"), this.fmt.money(Math.abs(diff), 2)],
        ]);
      },
    });
  }

  chMonths(m, r, w) {
    const ps = this.chartPeriods(r).slice(0, 2).reverse(); // previous, current
    const byKey = Object.fromEntries((r.months || []).map((x) => [x.month, x]));
    const cur = r.periods.find((p) => p.status === "current");
    const months = m.period_months || 12;
    const ms = STRINGS[this.lang].months_short;
    const cost = this.s.metric === "cost";
    const groups = [];
    for (let k = 0; k < months; k++) {
      const label = ms[(parseIso(cur.start).getMonth() + k) % 12];
      const stacks = [], rows = [];
      for (const p of ps) {
        const sd = parseIso(p.start);
        const d = new Date(sd.getFullYear(), sd.getMonth() + k, 1);
        const x = byKey[`${d.getFullYear()}-${pad(d.getMonth() + 1)}`];
        if (!x) { stacks.push({ segments: [] }); continue; }
        const tot = x.actual + x.estimated;
        const a = cost ? (tot ? x.cost * (x.actual / tot) : 0) : x.actual;
        const e = cost ? x.cost - a : x.estimated;
        const color = p.status === "current" ? HUE : "var(--older)";
        stacks.push({ segments: [{ v: a, color }, { v: e, color, est: true }] });
        rows.push([color, `${ms[d.getMonth()]} ${d.getFullYear()}`, cost ? this.fmt.money(a + e) : `${this.fmt.auto(a + e)} ${m.unit}`, e > a ? "est" : ""]);
      }
      groups.push({ label, stacks, rows });
    }
    return barChart({
      w, h: 240, groups, maxBar: 22, labelEvery: w < 520 ? 2 : 1,
      fmtTick: (v) => (cost ? this.fmt.money(v) : this.fmt.num(v, 0, { notation: v >= 100000 ? "compact" : "standard" })),
      tip: (i) => tipHtml(groups[i].label, groups[i].rows.slice().reverse()),
    });
  }

  chDaily(m, r, w) {
    const src = r.sources || [];
    const days = r.recent || [];
    const groups = days.map((d) => {
      const est = d.estimated > 0 && d.actual === 0;
      const total = d.actual + d.estimated;
      let segments;
      if (src.length) {
        const parts = src.map((id, i) => ({ v: d.sources?.[id] || 0, color: srcColor(i) }));
        const known = parts.reduce((a, b) => a + b.v, 0);
        segments = [...parts, { v: Math.max(0, total - known), color: "var(--rest)", est }];
      } else {
        segments = [{ v: d.actual, color: HUE }, { v: d.estimated, color: HUE, est: true }];
      }
      return { label: this.fmt.date(d.date, { day: "2-digit", month: "2-digit" }), stacks: [{ segments }], d, est };
    });
    const every = Math.ceil(groups.length / Math.max(3, Math.floor(w / 72)));
    return barChart({
      w, h: 220, groups, labelEvery: every, maxBar: 10,
      fmtTick: (v) => this.fmt.auto(v),
      tip: (i) => {
        const g = groups[i];
        const total = g.d.actual + g.d.estimated;
        const rows = [[HUE, this.t(g.est ? "estimated" : "actual"), `${this.fmt.auto(total)} ${m.unit}`, g.est ? "est" : ""]];
        let known = 0;
        src.forEach((id, k) => {
          const v = g.d.sources?.[id] || 0;
          if (v > 0) { rows.push([srcColor(k), this.entityName(id), `${this.fmt.auto(v)} ${m.unit}`]); known += v; }
        });
        if (src.length) rows.push(["var(--rest)", this.t("unmetered"), `${this.fmt.auto(Math.max(0, total - known))} ${m.unit}`, g.est ? "est" : ""]);
        return tipHtml(this.fmt.date(g.d.date, { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }), rows);
      },
    });
  }

  /* ---------- readings ---------- */
  viewReadings(m) {
    const r = this.result(m.id);
    const list = (r?.readings || []).slice().reverse();
    const parsed = parseBulk(this.s.bulk);
    const bulk = this.isAdmin ? `<section class="card"><div class="card-head"><div><h2 class="card-title">${esc(this.t("bulk"))}</h2></div></div>
      <textarea class="textarea" data-bind="bulk" placeholder="${esc(this.t("bulk_placeholder"))}">${esc(this.s.bulk)}</textarea>
      <div class="row wrap-ok between" style="margin-top:12px">
        <div class="row wrap-ok bulk-info" style="gap:6px">${this.bulkInfo(parsed)}</div>
        <button class="btn primary" data-act="bulk-import" ${parsed.rows.length ? "" : "disabled"}>${esc(this.t("bulk_import", { n: parsed.rows.length }))}</button>
      </div></section>` : "";
    const byId = Object.fromEntries((m.readings || []).map((x) => [x.id, x]));
    const rows = list.map((x, i) => {
      const prev = list[i + 1];
      const diff = prev ? x.counter - prev.counter : null;
      const days = prev ? (parseIso(x.ts) - parseIso(prev.ts)) / 86400000 : null;
      const raw = byId[x.id] || {};
      return `<tr>
        <td>${this.fmt.date(x.ts)} <span class="muted">${this.fmt.time(x.ts)}</span></td>
        <td class="r"><b>${this.fmt.num(x.value, 0, { maximumFractionDigits: 3 })}</b> <span class="muted">${esc(m.unit)}</span>${raw.old_value != null ? ` <span class="pill">${ico("rotate-ccw", 12)}${esc(this.t("swap"))}</span>` : ""}</td>
        <td class="r">${diff == null ? `<span class="muted">-</span>` : `${diff < 0 ? "" : "+"}${this.fmt.auto(diff)} <span class="muted">${esc(m.unit)}</span>`}</td>
        <td class="r">${diff == null || !days ? `<span class="muted">-</span>` : `${this.fmt.auto(diff / days)} <span class="muted">${esc(m.unit)}</span>`}</td>
        <td class="note">${esc(raw.note || "")}</td>
        <td class="act"><div class="row"><button class="ibtn" data-act="edit-reading" data-id="${x.id}" aria-label="${esc(this.t("edit"))}" title="${esc(this.t("edit"))}">${ico("pencil", 16)}</button><button class="ibtn" data-act="del-reading" data-id="${x.id}" aria-label="${esc(this.t("delete"))}" title="${esc(this.t("delete"))}">${ico("trash-2", 16)}</button></div></td>
      </tr>`;
    }).join("");
    const table = list.length
      ? `<section class="card"><div class="card-head"><div><h2 class="card-title">${esc(this.t("readings"))}</h2><div class="card-sub">${list.length}</div></div></div><div class="scroll-x"><table class="table">
        <thead><tr><th>${esc(this.t("date"))}</th><th class="r">${esc(this.t("value"))}</th><th class="r">${esc(this.t("since_prev"))}</th><th class="r">${esc(this.t("per_day"))}</th><th>${esc(this.t("note"))}</th><th></th></tr></thead>
        <tbody>${rows}</tbody></table></div></section>`
      : `<section class="card empty"><div class="tile lg">${ico(KIND_ICON[m.kind], 26)}</div><div class="t">${esc(this.t("need_two"))}</div><button class="btn primary" data-act="read" data-id="${m.id}">${ico("pencil", 16)}${esc(this.t("read_now"))}</button></section>`;
    return `${r ? this.warnings(r) : ""}<div class="grid ${bulk ? "row-2-1" : ""}">${table}${bulk}</div>`;
  }

  bulkInfo(parsed) {
    if (!this.s.bulk.trim()) return "";
    return `${parsed.rows.length ? `<span class="pill good">${ico("check", 13)}${esc(this.t("bulk_lines", { n: parsed.rows.length }))}</span>` : ""}${parsed.bad.length ? `<span class="pill bad">${ico("x", 13)}${esc(this.t("bulk_errors", { n: parsed.bad.length }))}</span>` : ""}`;
  }

  /* ---------- settings ---------- */
  newDraft() {
    const today = new Date();
    const start = `${today.getFullYear()}-01-01`;
    return this.toDraft({
      name: "", kind: "electricity", unit: "kWh", factor: 1, period_start: start, period_months: 12, payments_per_period: 12, payment_day: 1,
      tariffs: [{ valid_from: start, unit_price: 0, base_price_year: 0, monthly_payment: 0 }], sources: [], areas: [], exclude: [],
      weighting: "profile", temperature_entity: "", base_share: 0.2, reading_interval: 30, statistics: false, number: "", provider: "",
    });
  }

  toDraft(m) {
    if (!m) return null;
    const cent = this.billingUnit(m) === "kWh";
    const numStr = (v, digits) => (v == null || v === "" ? "" : this.fmt.num(Number(v), 0, { maximumFractionDigits: digits, useGrouping: false }));
    return {
      ...JSON.parse(JSON.stringify(m)),
      _calorific: numStr(m.calorific_value ?? (m.kind === "gas" ? 10.5 : ""), 4),
      _z: numStr(m.z_number ?? (m.kind === "gas" ? 0.95 : ""), 4),
      _baseMode: "year",
      payment_months: this.initialPaymentMonths(m),
      tariffs: (m.tariffs || []).map((t) => ({
        ...t,
        _up: numStr(cent ? t.unit_price * 100 : t.unit_price, 4),
        _bp: numStr(t.base_price_year, 2),
        _mp: numStr(t.monthly_payment, 2),
      })).sort((a, b) => a.valid_from.localeCompare(b.valid_from)),
    };
  }

  initialPaymentMonths(m) {
    if (m.payment_months?.length) return m.payment_months.slice();
    const cur = this.result(m.id)?.periods?.find((p) => p.status === "current");
    const months = [...new Set((cur?.payments || []).map((p) => Number(p.date.slice(5, 7))))];
    return months.length ? months : Array.from({ length: 12 }, (_, i) => i + 1);
  }

  draftFactor(d) {
    if (d.kind === "gas" && d.unit === "m³") {
      const c = parseNum(d._calorific), z = parseNum(d._z);
      return c > 0 && z > 0 ? c * z : 1;
    }
    if (d.kind === "water" && d.unit === "L") return 0.001;
    return 1;
  }

  fromDraft(d) {
    const cent = this.billingUnit(d) === "kWh";
    const n = (s) => { const v = parseNum(s); return Number.isNaN(v) ? 0 : v; };
    return {
      id: d.id, name: (d.name || "").trim(), kind: d.kind, unit: d.unit, factor: this.draftFactor(d),
      calorific_value: d.kind === "gas" ? n(d._calorific) || null : null,
      z_number: d.kind === "gas" ? n(d._z) || null : null,
      number: d.number || "", provider: d.provider || "",
      period_start: d.period_start, period_months: d.period_months, payments_per_period: d.payments_per_period, payment_day: d.payment_day,
      first_payment: null,
      payment_months: d.payment_months.slice().sort((a, b) => a - b),
      tariffs: d.tariffs.map((t) => ({
        id: t.id, valid_from: t.valid_from, note: t.note || "",
        unit_price: cent ? n(t._up) / 100 : n(t._up),
        base_price_year: d._baseMode === "month" ? n(t._bp) * 12 : n(t._bp),
        monthly_payment: n(t._mp),
      })),
      sources: d.sources, areas: d.areas, exclude: d.exclude || [],
      weighting: d.weighting, temperature_entity: d.temperature_entity || "", base_share: d.base_share,
      reading_interval: d.reading_interval, statistics: !!d.statistics, color: d.color || "",
    };
  }

  async loadCandidates() {
    const d = this.s.draft;
    if (!d) return;
    const key = `${(d.areas || []).join(",")}|${d.unit}`;
    if (this.s.cands?.key === key) return;
    this.s.cands = { key, ids: null };
    if (!d.areas?.length) { this.s.cands.ids = []; return; }
    try {
      const res = await this._hass.callWS({ type: "hearth_energy/candidates", areas: d.areas, unit: d.unit });
      if (this.s.cands?.key !== key) return;
      this.s.cands.ids = res.entities || [];
    } catch (err) {
      if (this.s.cands?.key === key) this.s.cands.ids = [];
    }
    this.renderSettingsInPlace();
  }

  dateField(path, value, label) {
    return `<div class="field">${label ? `<span class="lbl">${esc(label)}</span>` : ""}<span class="input"><input data-date="${path}" value="${esc(value ? this.fmt.date(value) : "")}" inputmode="numeric" autocomplete="off" aria-label="${esc(label || this.t("date"))}"><button class="ibtn" data-act="date" data-path="${path}" aria-label="${esc(this.t("choose"))}" title="${esc(this.t("choose"))}">${ico("clock", 17)}</button></span></div>`;
  }

  viewNew() {
    return `<div class="title-row"><div><h1>${esc(this.t("new_meter"))}</h1></div></div>${this.viewSettings(true)}`;
  }

  viewSettings(isNew) {
    const d = this.s.draft;
    if (!d) return "";
    const cent = this.billingUnit(d) === "kWh";
    const bu = this.billingUnit(d);
    const cur = this.fmt.currency === "EUR" ? "€" : this.fmt.currency;
    const priceSuffix = cent ? `ct/${bu}` : `${cur}/${bu}`;
    const seg = (key, options, label) => `<div class="field">${label ? `<span class="lbl">${esc(label)}</span>` : ""}<div class="seg">${options
      .map(([v, l, icon]) => `<button class="${String(d[key]) === String(v) ? "sel" : ""}" data-act="set" data-key="${key}" data-value="${esc(v)}">${icon ? ico(icon, 15) : ""}${esc(l)}</button>`).join("")}</div></div>`;
    const text = (key, label, opts = {}) => `<label class="field"><span class="lbl">${esc(label)}</span><span class="input ${opts.big ? "big" : ""}"><input data-bind="draft.${key}" value="${esc(d[key] ?? "")}" ${opts.num ? 'inputmode="decimal"' : ""} placeholder="${esc(opts.ph || "")}" autocomplete="off">${opts.suffix ? `<span class="suffix">${esc(opts.suffix)}</span>` : ""}</span></label>`;
    const stepper = (key, label, min, max, fmt) => `<div class="field"><span class="lbl">${esc(label)}</span><div class="stepper"><button data-act="step" data-key="${key}" data-d="-1" data-min="${min}" data-max="${max}" aria-label="-">${ico("minus", 16)}</button><span class="sv">${esc(fmt ? fmt(d[key]) : d[key])}</span><button data-act="step" data-key="${key}" data-d="1" data-min="${min}" data-max="${max}" aria-label="+">${ico("plus", 16)}</button></div></div>`;
    const row = (title, desc, panel) => `<div class="set-row"><div class="about"><div class="t">${esc(title)}</div>${desc ? `<div class="d">${esc(desc)}</div>` : ""}</div><div class="panel">${panel}</div></div>`;

    const meterPanel = `${text("name", this.t("name"), { big: true, ph: this.kindLabel(d.kind) })}
      ${seg("kind", KINDS.map((k) => [k, this.kindLabel(k), KIND_ICON[k]]), this.t("kind"))}
      ${(KIND_UNITS[d.kind] || []).length > 1 ? seg("unit", KIND_UNITS[d.kind].map((u) => [u, u]), this.t("unit")) : ""}
      ${d.kind === "gas" && d.unit === "m³" ? `<div class="fields">${text("_calorific", this.t("calorific"), { num: true, suffix: "kWh/m³" })}${text("_z", this.t("z_number"), { num: true })}</div>` : ""}
      <div class="fields">${text("number", this.t("number"))}${text("provider", this.t("provider"))}</div>`;

    const billingPanel = `<div class="fields">${this.dateField("draft.period_start", d.period_start, this.t("period_start"))}
        ${seg("period_months", [[12, "12"], [6, "6"], [3, "3"], [1, "1"]], this.t("period_length"))}</div>
      <div class="field"><span class="lbl">${esc(this.t("pay_months"))}</span><div class="monthgrid">${STRINGS[this.lang].months_short.map((l, i) => `<button class="${d.payment_months.includes(i + 1) ? "on" : ""}" data-act="pay-month" data-m="${i + 1}" aria-pressed="${d.payment_months.includes(i + 1)}">${esc(l)}</button>`).join("")}</div></div>
      <div class="fields">${stepper("payment_day", this.t("payment_day"), 1, 28, (v) => `${v}.`)}</div>`;

    const tariffsPanel = `<div class="row between"><span class="lbl">${esc(this.t("base_price"))}</span>
        <div class="seg">${["year", "month"].map((k) => `<button class="${d._baseMode === k ? "sel" : ""}" data-act="basemode" data-mode="${k}">${esc(this.t(k === "year" ? "per_year" : "per_month"))}</button>`).join("")}</div></div>
      ${d.tariffs.map((t, i) => `<div class="tariff">
        <div class="head"><div style="flex:1;max-width:260px">${this.dateField(`draft.tariffs.${i}.valid_from`, t.valid_from, this.t("valid_from"))}</div>
          ${d.tariffs.length > 1 ? `<button class="ibtn" data-act="del-tariff" data-i="${i}" aria-label="${esc(this.t("delete"))}" title="${esc(this.t("delete"))}">${ico("trash-2", 16)}</button>` : ""}</div>
        <div class="fields">
          <label class="field"><span class="lbl">${esc(this.t("unit_price"))}</span><span class="input"><input inputmode="decimal" data-bind="draft.tariffs.${i}._up" value="${esc(t._up)}"><span class="suffix">${esc(priceSuffix)}</span></span></label>
          <label class="field"><span class="lbl">${esc(this.t("base_price"))}</span><span class="input"><input inputmode="decimal" data-bind="draft.tariffs.${i}._bp" value="${esc(t._bp)}"><span class="suffix">${esc(cur)} ${esc(this.t(d._baseMode === "month" ? "per_month" : "per_year"))}</span></span></label>
          <label class="field"><span class="lbl">${esc(this.t("monthly_payment"))}</span><span class="input"><input inputmode="decimal" data-bind="draft.tariffs.${i}._mp" value="${esc(t._mp)}"><span class="suffix">${esc(cur)}</span></span></label>
        </div></div>`).join("")}
      <div><button class="btn" data-act="add-tariff">${ico("plus", 16)}${esc(this.t("add_tariff"))}</button></div>`;

    const cands = this.s.cands?.ids;
    const excl = new Set(d.exclude || []);
    const viaAreas = (cands || []).filter((id) => !d.sources.includes(id));
    const sourcesPanel = `<div class="field"><div class="subhead"><span>${esc(this.t("entities"))}</span><button class="btn sm ghost" data-act="pick-sources">${ico("plus", 15)}${esc(this.t("add"))}</button></div>
        <div class="chips">${d.sources.map((id) => `<span class="echip">${ico("plug", 15)}<span>${esc(this.entityName(id))}</span><button class="ibtn" data-act="rm-source" data-id="${esc(id)}" aria-label="${esc(this.t("delete"))}">${ico("x", 14)}</button></span>`).join("") || `<span class="meta">${esc(this.t("none"))}</span>`}</div></div>
      <div class="field"><div class="subhead"><span>${esc(this.t("areas"))}</span><button class="btn sm ghost" data-act="pick-areas">${ico("plus", 15)}${esc(this.t("add"))}</button></div>
        <div class="chips">${d.areas.map((id) => `<span class="echip">${ico("map-pin", 15)}<span>${esc(this._hass.areas?.[id]?.name || id)}</span><button class="ibtn" data-act="rm-area" data-id="${esc(id)}" aria-label="${esc(this.t("delete"))}">${ico("x", 14)}</button></span>`).join("") || `<span class="meta">${esc(this.t("none"))}</span>`}</div></div>
      ${d.areas.length ? `<div class="field"><div class="subhead"><span>${esc(this.t("from_areas"))}</span></div><div class="chips">
        ${cands == null ? `<span class="meta">${esc(this.t("loading"))}</span>` : viaAreas.map((id) => { const off = excl.has(id); return `<span class="echip ${off ? "off" : ""}">${ico("plug", 15)}<span>${esc(this.entityName(id))}</span><button class="ibtn" data-act="toggle-exclude" data-id="${esc(id)}" aria-label="${esc(this.t(off ? "add" : "delete"))}" title="${esc(this.t(off ? "add" : "delete"))}">${ico(off ? "plus" : "x", 14)}</button></span>`; }).join("") || `<span class="meta">${esc(this.t("none"))}</span>`}</div></div>` : ""}`;

    const distPanel = `${seg("weighting", [["profile", this.t("w_profile"), "leaf"], ["even", this.t("w_even"), "layers"], ["degree_days", this.t("w_degree_days"), "thermometer"]], "")}
      ${d.weighting === "degree_days" ? `<div class="fields"><div class="field"><span class="lbl">${esc(this.t("temperature"))}</span><button class="input" data-act="pick-temp">${ico("thermometer", 16)}<span class="grow">${esc(d.temperature_entity ? this.entityName(d.temperature_entity) : this.t("choose"))}</span></button></div>
        ${stepper("base_share", this.t("base_share"), 0, 0.9, (v) => this.fmt.pct(v, false))}</div>` : ""}`;

    const morePanel = `${stepper("reading_interval", this.t("reminder"), 0, 365, (v) => (Number(v) ? this.t("every_n_days", { n: v }) : this.t("off")))}
      <div class="toggle-row"><div><div class="t">${esc(this.t("statistics"))}</div><div class="meta">${esc(this.t("statistics_sub"))}</div></div>
        <button class="switch ${d.statistics ? "on" : ""}" role="switch" aria-checked="${!!d.statistics}" data-act="toggle" data-key="statistics" aria-label="${esc(this.t("statistics"))}"></button></div>
      ${isNew ? "" : `<div><button class="btn danger" data-act="del-meter">${ico("trash-2", 16)}${esc(this.t("delete_meter"))}</button></div>`}`;

    const curT = d.tariffs.slice().sort((a, b) => a.valid_from.localeCompare(b.valid_from)).filter((t) => t.valid_from <= isoDate(new Date())).pop() || d.tariffs[0];
    const descMeter = [this.kindLabel(d.kind), d.unit, d.provider].filter(Boolean).join(", ");
    const descBilling = `${this.fmt.date(d.period_start)}, ${this.t("months_n", { n: d.period_months })}. ${this.t("schedule_months", { n: d.payment_months.length * d.period_months / 12, day: d.payment_day })}`;
    const descTariff = curT ? `${curT._up || 0} ${priceSuffix}, ${this.t("payment")} ${curT._mp || 0} ${cur}` : "";
    const nSources = d.sources.length + viaAreas.filter((id) => !excl.has(id)).length;
    const descSources = `${nSources} ${this.t("entities")}${d.areas.length ? `, ${d.areas.length} ${this.t("areas")}` : ""}`;
    const descDist = this.t(`w_${d.weighting}`);

    const bar = this.s.dirty || isNew ? `<div class="savebar"><span>${esc(isNew ? this.t("new_meter") : d.name)}</span><div class="row" style="gap:8px">
      <button class="btn" data-act="discard">${esc(this.t(isNew ? "cancel" : "discard"))}</button>
      <button class="btn primary" data-act="save-meter" ${(d.name || "").trim() ? "" : "disabled"}>${ico("check", 16)}${esc(this.t("save"))}</button></div></div>` : "";
    return `<div class="settings">
      ${row(this.t("s_meter"), descMeter, meterPanel)}
      ${row(this.t("s_tariffs"), descTariff, tariffsPanel)}
      ${row(this.t("s_billing"), descBilling, billingPanel)}
      ${row(this.t("s_sources"), descSources, sourcesPanel)}
      ${row(this.t("s_distribution"), descDist, distPanel)}
      ${row(this.t("s_more"), "", morePanel)}
    </div>${bar}`;
  }

  /* ---------------- layer: dialogs, popovers, toast ---------------- */
  renderLayer(animate = false) {
    const layer = this.q(".layer");
    if (!layer) return;
    const dlg = this.s.dialog;
    let html = "";
    const cls = `scrim${animate ? " anim" : ""}`;
    if (dlg?.type === "reading") html += this.dlgReading(dlg, cls);
    if (dlg?.type === "confirm") html += `<div class="${cls}" data-act="close-dialog"><div class="dialog" role="dialog" aria-modal="true">
        <div class="dh"><div class="grow">${esc(dlg.text)}</div></div>
        <div class="actions"><button class="btn" data-act="close-dialog">${esc(this.t("cancel"))}</button><button class="btn danger" data-act="confirm">${ico("trash-2", 16)}${esc(this.t("delete"))}</button></div></div></div>`;
    if (dlg?.type === "picker") html += this.dlgPicker(dlg, cls);
    if (this.s.pop) html += this.popDate(this.s.pop);
    if (this.s.toast) html += `<div class="toast ${this.s.toast.bad ? "bad" : ""}">${ico(this.s.toast.bad ? "x" : "check", 16)}${esc(this.s.toast.text)}</div>`;
    layer.innerHTML = html;
    const focus = layer.querySelector("[autofocus]");
    if (focus && !this._focused) { focus.focus(); this._focused = true; }
  }

  dlgReading(dlg, cls) {
    const m = this.meter(dlg.meterId);
    if (!m) return "";
    const r = this.result(m.id);
    const list = (r?.readings || []).filter((x) => x.id !== dlg.r.id);
    const ts = `${dlg.r.date}T${dlg.r.time || "12:00"}`;
    const prev = list.filter((x) => x.ts <= ts).pop();
    const v = parseNum(dlg.r.value);
    const lower = prev && !dlg.r.swap && !Number.isNaN(v) && v < prev.value;
    return `<div class="${cls}" data-act="close-dialog"><div class="dialog k-${m.kind}" role="dialog" aria-modal="true">
      <div class="dh"><div class="tile sm">${ico(KIND_ICON[m.kind], 17)}</div><div class="grow">${esc(m.name)}</div><button class="ibtn" data-act="close-dialog" aria-label="${esc(this.t("cancel"))}">${ico("x", 18)}</button></div>
      ${prev ? `<div class="ref"><span class="muted">${esc(this.t("last_reading"))} ${this.fmt.date(prev.ts)}</span><b class="num">${this.fmt.num(prev.value, 0, { maximumFractionDigits: 3 })} ${esc(m.unit)}</b></div>` : ""}
      ${dlg.r.swap ? `<label class="field"><span class="lbl">${esc(this.t("old_value"))}</span><span class="input"><input inputmode="decimal" data-bind="dialog.r.old_value" value="${esc(dlg.r.old_value)}"><span class="suffix">${esc(m.unit)}</span></span></label>` : ""}
      <label class="field"><span class="lbl">${esc(this.t(dlg.r.swap ? "new_value" : "value"))}</span><span class="input big ${lower ? "invalid" : ""}"><input inputmode="decimal" data-bind="dialog.r.value" value="${esc(dlg.r.value)}" autofocus autocomplete="off"><span class="suffix">${esc(m.unit)}</span></span></label>
      <div class="row wrap-ok delta-row" style="gap:6px;min-height:24px">${this.readingDelta(m, prev, v, dlg.r.date, lower)}</div>
      <div class="fields">${this.dateField("dialog.r.date", dlg.r.date, this.t("date"))}
        <label class="field"><span class="lbl">${esc(this.t("time"))}</span><span class="input"><input inputmode="numeric" data-bind="dialog.r.time" value="${esc(dlg.r.time)}" placeholder="12:00"></span></label></div>
      <label class="field"><span class="lbl">${esc(this.t("note"))}</span><span class="input"><input data-bind="dialog.r.note" value="${esc(dlg.r.note)}"></span></label>
      <div class="toggle-row"><span class="t">${esc(this.t("swap"))}</span><button class="switch ${dlg.r.swap ? "on" : ""}" role="switch" aria-checked="${!!dlg.r.swap}" data-act="toggle-swap" aria-label="${esc(this.t("swap"))}"></button></div>
      <div class="actions">${dlg.r.id ? `<button class="btn danger" style="margin-right:auto" data-act="del-reading" data-id="${dlg.r.id}">${ico("trash-2", 16)}${esc(this.t("delete"))}</button>` : ""}
        <button class="btn" data-act="close-dialog">${esc(this.t("cancel"))}</button><button class="btn primary" data-act="save-reading" ${Number.isNaN(v) ? "disabled" : ""}>${ico("check", 16)}${esc(this.t("save"))}</button></div>
    </div></div>`;
  }

  readingDelta(m, prev, v, date, lower) {
    if (lower) return `<span class="pill bad">${ico("bell", 13)}${esc(this.t("lower_than_prev"))}</span>`;
    if (!prev || Number.isNaN(v)) return "";
    const diff = v - prev.value;
    const days = Math.max(1, daysBetween(parseIso(prev.ts), parseIso(date)));
    return `<span class="pill kind">+${this.fmt.auto(diff)} ${esc(m.unit)}</span><span class="pill">${this.fmt.auto(diff / days)} ${esc(m.unit)} ${esc(this.t("per_day"))}</span>`;
  }

  pickerItems(dlg) {
    const q = (dlg.search || "").toLowerCase();
    const items = dlg.items.filter((x) => !q || `${x.label} ${x.sub || ""} ${x.id}`.toLowerCase().includes(q));
    return items.map((x) => `<button data-act="pick" data-id="${esc(x.id)}">${dlg.multi ? `<span class="check ${dlg.selected.has(x.id) ? "on" : ""}">${ico("check", 14)}</span>` : ico(x.icon || "plug", 18)}
        <span class="grow"><div>${esc(x.label)}</div>${x.sub ? `<div class="sub">${esc(x.sub)}</div>` : ""}</span>${x.right ? `<span class="sub num">${esc(x.right)}</span>` : ""}</button>`).join("")
      || `<div class="empty muted" style="padding:32px">${esc(this.t("nothing_found"))}</div>`;
  }

  dlgPicker(dlg, cls) {
    return `<div class="${cls}" data-act="close-dialog"><div class="dialog wide" role="dialog" aria-modal="true">
      <div class="dh"><div class="grow">${esc(dlg.title)}</div><button class="ibtn" data-act="close-dialog" aria-label="${esc(this.t("cancel"))}">${ico("x", 18)}</button></div>
      <span class="input">${ico("search", 16)}<input data-bind="dialog.search" value="${esc(dlg.search || "")}" placeholder="${esc(this.t("search"))}" autofocus autocomplete="off"></span>
      <div class="list">${this.pickerItems(dlg)}</div>
      ${dlg.multi ? `<div class="actions"><button class="btn" data-act="close-dialog">${esc(this.t("cancel"))}</button><button class="btn primary" data-act="pick-done">${ico("check", 16)}${esc(this.t("save"))}</button></div>` : ""}
    </div></div>`;
  }

  popDate(pop) {
    const sel = this.getPath(pop.path);
    const month = pop.month;
    const today = isoDate(new Date());
    const nav = (d, label) => `<button class="ibtn" data-act="cal-nav" data-d="${d}" aria-label="${label}">${ico("chevron-right", 18, d < 0 ? "rot180" : "")}</button>`;
    let head, body;
    if (pop.mode === "years") {
      const from = pop.yearFrom;
      const selY = sel ? Number(sel.slice(0, 4)) : null;
      head = `${nav(-1, "-")}<span class="cal-title">${from} - ${from + 11}</span>${nav(1, "+")}`;
      body = `<div class="cal months">${Array.from({ length: 12 }, (_, i) => from + i).map((y) => `<button class="${y === selY ? "sel" : ""} ${y === new Date().getFullYear() ? "today" : ""}" data-act="cal-year" data-y="${y}">${y}</button>`).join("")}</div>`;
    } else if (pop.mode === "months") {
      const ms = STRINGS[this.lang].months_short;
      head = `${nav(-1, "-")}<button class="cal-title" data-act="cal-mode" data-mode="years">${month.getFullYear()}</button>${nav(1, "+")}`;
      body = `<div class="cal months">${ms.map((l, i) => `<button class="${sel && sel.slice(0, 7) === `${month.getFullYear()}-${pad(i + 1)}` ? "sel" : ""}" data-act="cal-month" data-m="${i}">${esc(l)}</button>`).join("")}</div>`;
    } else {
      const first = new Date(month.getFullYear(), month.getMonth(), 1);
      const offset = (first.getDay() + 6) % 7;
      const cells = [];
      for (let i = 0; i < 42; i++) {
        const d = new Date(first.getFullYear(), first.getMonth(), 1 - offset + i);
        const iso = isoDate(d);
        cells.push(`<button class="${d.getMonth() !== month.getMonth() ? "out" : ""} ${iso === today ? "today" : ""} ${iso === sel ? "sel" : ""}" data-act="pick-date" data-date="${iso}">${d.getDate()}</button>`);
      }
      const title = new Intl.DateTimeFormat(this.fmt.lang, { month: "long", year: "numeric" }).format(month);
      head = `${nav(-1, "-")}<button class="cal-title" data-act="cal-mode" data-mode="months">${esc(title)}</button>${nav(1, "+")}`;
      body = `<div class="cal">${STRINGS[this.lang].weekdays_short.map((w) => `<span class="wd">${w}</span>`).join("")}${cells.join("")}</div>`;
    }
    return `<div class="scrim" style="background:transparent" data-act="close-pop"></div><div class="pop" style="left:${pop.x}px;top:${pop.y}px">
      <div class="cal-head">${head}</div>${body}
      <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm" data-act="pick-date" data-date="${today}">${esc(this.t("today"))}</button></div>
    </div>`;
  }

  /* ---------------- paths ---------------- */
  getPath(path) {
    const [root, ...rest] = path.split(".");
    let o = root === "draft" ? this.s.draft : root === "dialog" ? this.s.dialog : this.s;
    for (const k of rest) o = o?.[k];
    return o;
  }
  setPath(path, value) {
    const [root, ...rest] = path.split(".");
    if (root === "bulk") { this.s.bulk = value; return; }
    let o = root === "draft" ? this.s.draft : root === "dialog" ? this.s.dialog : this.s;
    for (const k of rest.slice(0, -1)) o = o[k];
    o[rest[rest.length - 1]] = value;
  }

  /* ---------------- events ---------------- */
  _onInput(e) {
    const dateEl = e.target.closest?.("[data-date]");
    if (dateEl) {
      if (!dateEl.value.trim() && dateEl.dataset.date === "draft.first_payment") { this.setPath(dateEl.dataset.date, ""); this.markDirty(); return; }
      const iso = this.fmt.parseDate(dateEl.value);
      dateEl.closest(".input")?.classList.toggle("invalid", !!dateEl.value.trim() && !iso);
      if (iso) {
        this.setPath(dateEl.dataset.date, iso);
        if (dateEl.dataset.date.startsWith("draft.")) this.markDirty();
        if (dateEl.dataset.date.startsWith("dialog.r.")) this.updateReadingHints();
      }
      return;
    }
    const el = e.target.closest?.("[data-bind]");
    if (!el) return;
    const path = el.dataset.bind;
    this.setPath(path, el.value);
    if (path.startsWith("draft.")) {
      this.markDirty();
      if (path === "draft.name") this.q('[data-act="save-meter"]')?.toggleAttribute("disabled", !el.value.trim());
    } else if (path === "bulk") {
      const parsed = parseBulk(this.s.bulk);
      const info = this.q(".bulk-info"); if (info) info.innerHTML = this.bulkInfo(parsed);
      const btn = this.q('[data-act="bulk-import"]');
      if (btn) { btn.toggleAttribute("disabled", !parsed.rows.length); btn.textContent = this.t("bulk_import", { n: parsed.rows.length }); }
    } else if (path.startsWith("dialog.r.")) {
      this.updateReadingHints();
    } else if (path === "dialog.search") {
      const list = this.q(".layer .list");
      if (list) { list.innerHTML = this.pickerItems(this.s.dialog); list.scrollTop = 0; }
    }
  }

  _onChange(e) {
    const dateEl = e.target.closest?.("[data-date]");
    if (!dateEl) return;
    // On leaving the field, show the stored date in the locale's format again.
    const iso = this.getPath(dateEl.dataset.date);
    if (iso) { dateEl.value = this.fmt.date(iso); dateEl.closest(".input")?.classList.remove("invalid"); }
    if (dateEl.dataset.date.startsWith("draft.")) this.renderSettingsInPlace();
  }

  updateReadingHints() {
    const dlg = this.s.dialog, m = this.meter(dlg.meterId);
    const list = (this.result(m.id)?.readings || []).filter((x) => x.id !== dlg.r.id);
    const prev = list.filter((x) => x.ts <= `${dlg.r.date}T${dlg.r.time || "12:00"}`).pop();
    const v = parseNum(dlg.r.value);
    const lower = prev && !dlg.r.swap && !Number.isNaN(v) && v < prev.value;
    const row = this.q(".layer .delta-row"); if (row) row.innerHTML = this.readingDelta(m, prev, v, dlg.r.date, lower);
    this.q(".layer .input.big")?.classList.toggle("invalid", !!lower);
    this.q('.layer [data-act="save-reading"]')?.toggleAttribute("disabled", Number.isNaN(v));
  }

  markDirty() {
    if (this.s.dirty) return;
    this.s.dirty = true;
    this.renderSettingsInPlace();
  }

  /** Re-render the settings form keeping focus, caret and scroll. */
  renderSettingsInPlace() {
    if (!(this.s.tab === "settings" || this.s.view === "new")) return;
    const main = this.q("main");
    const y = window.scrollY;
    const active = this.shadowRoot.activeElement;
    const key = active?.dataset?.bind ? `[data-bind="${active.dataset.bind}"]` : active?.dataset?.date ? `[data-date="${active.dataset.date}"]` : null;
    let pos = null;
    try { pos = active?.selectionStart; } catch (err) { /* not a text field */ }
    const activeValue = active?.value;
    main.innerHTML = this.s.view === "new" ? this.viewNew() : this.viewMeter();
    if (key) {
      const el = this.q(key);
      if (el) {
        if (activeValue != null && el.dataset.date) el.value = activeValue;
        el.focus();
        try { if (pos != null) el.setSelectionRange(pos, pos); } catch (err) { /* not a text field */ }
      }
    }
    window.scrollTo(0, y);
  }

  rerenderDraft() {
    this.s.dirty = true;
    this.renderSettingsInPlace();
    this.loadCandidates();
  }

  _onKey(e) {
    if (e.key === "Escape") {
      if (this.s.pop) { this.s.pop = null; this.renderLayer(); }
      else if (this.s.dialog) this.closeDialog();
    }
    if (e.key === "Enter" && this.s.dialog?.type === "reading" && e.target.matches?.("input")) this.saveReading();
    if (e.key === "Enter" && e.target.matches?.("[data-date]")) e.target.blur();
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("article[data-act]")) { e.preventDefault(); this.go(e.target.dataset.view); }
  }

  closeDialog() { this.s.dialog = null; this._focused = false; this.renderLayer(); }

  async _onClick(e) {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const act = el.dataset.act;
    // A click inside a dialog must not reach the scrim behind it.
    if ((act === "close-dialog" || act === "close-pop") && el.classList.contains("scrim") && e.target.closest(".dialog, .pop")) return;
    e.stopPropagation();
    const d = this.s.draft;
    switch (act) {
      case "go": return this.go(el.dataset.view);
      case "tab": return this.go(this.s.view, el.dataset.tab);
      case "metric": this.s.metric = el.dataset.metric; return this.render();
      case "period": {
        this.s.period = this.s.period === el.dataset.start ? null : el.dataset.start;
        const y = window.scrollY;
        this.render();
        window.scrollTo(0, y);
        if (this.s.period) this.q(".period-detail")?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
        return;
      }
      case "close-period": this.s.period = null; return this.render();
      case "read": return this.openReading(el.dataset.id);
      case "edit-reading": {
        const m = this.meter(this.s.view);
        const raw = (m.readings || []).find((x) => x.id === el.dataset.id);
        if (raw) this.openReading(m.id, raw);
        return;
      }
      case "close-dialog": return this.closeDialog();
      case "close-pop": this.s.pop = null; return this.renderLayer();
      case "toggle-swap": this.s.dialog.r.swap = !this.s.dialog.r.swap; return this.renderLayer();
      case "save-reading": return this.saveReading();
      case "del-reading": {
        const meterId = this.s.dialog?.meterId || this.s.view;
        this.s.dialog = { type: "confirm", text: this.t("delete_reading_q"), run: async () => {
          await this.ws({ type: "hearth_energy/reading/delete", meter_id: meterId, reading_id: el.dataset.id });
          this.toast(this.t("reading_deleted"));
        } };
        return this.renderLayer(true);
      }
      case "confirm": {
        const run = this.s.dialog.run;
        this.closeDialog();
        try { await run(); } catch (err) { /* toast shown */ }
        return;
      }
      case "bulk-import": {
        const rows = parseBulk(this.s.bulk).rows;
        if (!rows.length) return;
        const res = await this.ws({ type: "hearth_energy/readings/import", meter_id: this.s.view, readings: rows });
        this.s.bulk = "";
        this.toast(this.t("imported", { n: res.count }));
        return this.render();
      }
      case "date": {
        const rect = (el.closest(".input") || el).getBoundingClientRect();
        const val = this.getPath(el.dataset.path) || isoDate(new Date());
        const x = clamp(rect.left, 8, window.innerWidth - 308);
        const y = rect.bottom + 370 > window.innerHeight ? Math.max(8, rect.top - 376) : rect.bottom + 6;
        const mo = parseIso(val);
        this.s.pop = { path: el.dataset.path, month: mo, mode: "days", yearFrom: mo.getFullYear() - 7, x, y };
        return this.renderLayer();
      }
      case "cal-nav": {
        const p = this.s.pop, step = Number(el.dataset.d);
        if (p.mode === "years") p.yearFrom += 12 * step;
        else if (p.mode === "months") p.month = new Date(p.month.getFullYear() + step, p.month.getMonth(), 1);
        else p.month = new Date(p.month.getFullYear(), p.month.getMonth() + step, 1);
        return this.renderLayer();
      }
      case "cal-mode": {
        const p = this.s.pop;
        p.mode = el.dataset.mode;
        if (p.mode === "years") p.yearFrom = p.month.getFullYear() - 7;
        return this.renderLayer();
      }
      case "cal-year": this.s.pop.month = new Date(Number(el.dataset.y), this.s.pop.month.getMonth(), 1); this.s.pop.mode = "months"; return this.renderLayer();
      case "cal-month": this.s.pop.month = new Date(this.s.pop.month.getFullYear(), Number(el.dataset.m), 1); this.s.pop.mode = "days"; return this.renderLayer();
      case "pick-date": {
        const path = this.s.pop.path;
        this.setPath(path, el.dataset.date);
        this.s.pop = null;
        if (path.startsWith("draft.")) this.rerenderDraft();
        else if (path.startsWith("dialog.")) { this.renderLayer(); this.updateReadingHints(); return; }
        return this.renderLayer();
      }
      case "set": {
        const key = el.dataset.key;
        let v = el.dataset.value;
        if (key === "period_months") v = Number(v);
        d[key] = v;
        if (key === "kind") {
          d.unit = KIND_UNITS[v][0];
          if ((v === "gas" || v === "heat") && d.weighting === "profile" && d.temperature_entity) d.weighting = "degree_days";
          if (v === "gas") { d._calorific ||= this.fmt.num(10.5, 1); d._z ||= this.fmt.num(0.95, 2); }
        }
        return this.rerenderDraft();
      }
      case "step": {
        const key = el.dataset.key;
        const step = key === "base_share" ? 0.05 : key === "reading_interval" ? 7 : 1;
        let v = Number(d[key] || 0) + Number(el.dataset.d) * step;
        v = clamp(Math.round(v * 100) / 100, Number(el.dataset.min), Number(el.dataset.max));
        d[key] = v;
        return this.rerenderDraft();
      }
      case "toggle": d[el.dataset.key] = !d[el.dataset.key]; return this.rerenderDraft();
      case "basemode": {
        const mode = el.dataset.mode;
        if (mode !== d._baseMode) {
          for (const t of d.tariffs) {
            const v = parseNum(t._bp);
            if (!Number.isNaN(v)) t._bp = this.fmt.num(mode === "month" ? v / 12 : v * 12, 2, { useGrouping: false });
          }
          d._baseMode = mode;
        }
        return this.rerenderDraft();
      }
      case "pay-month": {
        const mo = Number(el.dataset.m);
        d.payment_months = d.payment_months.includes(mo) ? d.payment_months.filter((x) => x !== mo) : [...d.payment_months, mo];
        d.payments_per_period = Math.max(0, Math.round((d.payment_months.length * d.period_months) / 12));
        return this.rerenderDraft();
      }
      case "add-tariff": {
        const last = d.tariffs[d.tariffs.length - 1] || {};
        d.tariffs.push({ valid_from: isoDate(new Date()), _up: last._up || "", _bp: last._bp || "", _mp: last._mp || "" });
        return this.rerenderDraft();
      }
      case "del-tariff": d.tariffs.splice(Number(el.dataset.i), 1); return this.rerenderDraft();
      case "rm-source": d.sources = d.sources.filter((x) => x !== el.dataset.id); return this.rerenderDraft();
      case "rm-area": d.areas = d.areas.filter((x) => x !== el.dataset.id); return this.rerenderDraft();
      case "toggle-exclude": {
        const id = el.dataset.id;
        d.exclude = (d.exclude || []).includes(id) ? d.exclude.filter((x) => x !== id) : [...(d.exclude || []), id];
        return this.rerenderDraft();
      }
      case "pick-sources": return this.openPicker("sources");
      case "pick-areas": return this.openPicker("areas");
      case "pick-temp": return this.openPicker("temp");
      case "pick": {
        const dlg = this.s.dialog;
        if (dlg.multi) {
          const id = el.dataset.id;
          dlg.selected.has(id) ? dlg.selected.delete(id) : dlg.selected.add(id);
          el.querySelector(".check")?.classList.toggle("on", dlg.selected.has(id));
          return;
        }
        dlg.done([el.dataset.id]);
        this.closeDialog();
        return this.rerenderDraft();
      }
      case "pick-done": {
        const dlg = this.s.dialog;
        dlg.done([...dlg.selected]);
        this.closeDialog();
        return this.rerenderDraft();
      }
      case "discard":
        if (this.s.view === "new") return this.go("all");
        return this.go(this.s.view, "settings");
      case "save-meter": return this.saveMeter();
      case "del-meter": {
        const m = this.meter(this.s.view);
        this.s.dialog = { type: "confirm", text: this.t("delete_meter_q", { name: m.name }), run: async () => {
          await this.ws({ type: "hearth_energy/meter/delete", meter_id: m.id });
          this.toast(this.t("deleted"));
          this.go("all");
        } };
        return this.renderLayer(true);
      }
      default:
    }
  }

  openReading(meterId, raw) {
    const now = new Date();
    const ts = raw ? parseIso(raw.ts) : now;
    const num = (v) => (v == null || v === "" ? "" : this.fmt.num(v, 0, { maximumFractionDigits: 3, useGrouping: false }));
    this.s.dialog = {
      type: "reading", meterId,
      r: { id: raw?.id, date: isoDate(ts), time: `${pad(ts.getHours())}:${pad(ts.getMinutes())}`, value: num(raw?.value), old_value: num(raw?.old_value), swap: raw?.old_value != null, note: raw?.note || "" },
    };
    this._focused = false;
    this.renderLayer(true);
  }

  async saveReading() {
    const dlg = this.s.dialog;
    if (!dlg || dlg.type !== "reading") return;
    const value = parseNum(dlg.r.value);
    if (Number.isNaN(value)) return;
    const tm = (dlg.r.time || "12:00").match(/^(\d{1,2})[:.]?(\d{2})?$/);
    const time = tm ? `${pad(clamp(Number(tm[1]), 0, 23))}:${pad(clamp(Number(tm[2] || 0), 0, 59))}` : "12:00";
    const reading = { ts: `${dlg.r.date}T${time}`, value, note: dlg.r.note || "" };
    if (dlg.r.id) reading.id = dlg.r.id;
    if (dlg.r.swap) {
      const old = parseNum(dlg.r.old_value);
      if (!Number.isNaN(old)) reading.old_value = old;
    }
    try {
      await this.ws({ type: "hearth_energy/reading/save", meter_id: dlg.meterId, reading });
      this.closeDialog();
      this.toast(this.t("reading_saved"));
    } catch (err) { /* toast shown */ }
  }

  async saveMeter() {
    const payload = this.fromDraft(this.s.draft);
    if (!payload.name) return;
    const btn = this.q('[data-act="save-meter"]');
    btn?.setAttribute("disabled", "");
    try {
      const res = await this.ws({ type: "hearth_energy/meter/save", meter: payload });
      this.toast(this.t("saved"));
      this.s.dirty = false;
      this.go(res.meter_id, payload.id ? "settings" : "overview");
    } catch (err) { btn?.removeAttribute("disabled"); }
  }

  openPicker(kind) {
    const d = this.s.draft;
    const hass = this._hass;
    if (kind === "areas") {
      const areas = Object.values(hass.areas || {}).sort((a, b) => a.name.localeCompare(b.name));
      this.s.dialog = {
        type: "picker", title: this.t("areas"), multi: true, selected: new Set(d.areas),
        items: areas.map((a) => ({ id: a.area_id, label: a.name, icon: "map-pin" })),
        done: (ids) => { d.areas = ids; },
      };
    } else if (kind === "sources") {
      const allowed = DEVICE_CLASS_FOR[UNIT_CLASS[d.unit]] || [];
      const items = Object.values(hass.states)
        .filter((s) => s.entity_id.startsWith("sensor.") && allowed.includes(s.attributes.device_class) && ["total", "total_increasing"].includes(s.attributes.state_class))
        .map((s) => ({ id: s.entity_id, label: s.attributes.friendly_name || s.entity_id, sub: [this.areaOf(s.entity_id), s.entity_id].filter(Boolean).join("  "), right: `${s.state} ${s.attributes.unit_of_measurement || ""}`, icon: "plug" }))
        .sort((a, b) => a.label.localeCompare(b.label));
      this.s.dialog = { type: "picker", title: this.t("entities"), multi: true, selected: new Set(d.sources), items, done: (ids) => { d.sources = ids; } };
    } else {
      const items = Object.values(hass.states)
        .filter((s) => s.entity_id.startsWith("sensor.") && s.attributes.device_class === "temperature" && s.attributes.state_class === "measurement")
        .map((s) => ({ id: s.entity_id, label: s.attributes.friendly_name || s.entity_id, sub: [this.areaOf(s.entity_id), s.entity_id].filter(Boolean).join("  "), right: `${s.state} ${s.attributes.unit_of_measurement || ""}`, icon: "thermometer" }))
        .sort((a, b) => a.label.localeCompare(b.label));
      this.s.dialog = { type: "picker", title: this.t("temperature"), multi: false, items, done: ([id]) => { d.temperature_entity = id; } };
    }
    this._focused = false;
    this.renderLayer(true);
  }
}

if (!customElements.get("hearth-energy-panel")) customElements.define("hearth-energy-panel", HearthEnergyPanel);

/* ------------------------------------------------------------------ *
 *  <hearth-energy-panel> sidebar panel
 * ------------------------------------------------------------------ */
const PERIOD_COLORS = ["var(--s1)", "var(--s2)", "var(--s3)"];
const SOURCE_COLORS = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s5)", "var(--s6)", "var(--s7)"];
const UNIT_CLASS = { kWh: "energy", Wh: "energy", MWh: "energy", "m³": "volume", L: "volume" };
const DEVICE_CLASS_FOR = { energy: ["energy"], volume: ["gas", "water", "volume"] };

class HearthEnergyPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.s = { view: "all", tab: "overview", metric: "consumption", bulk: "", draft: null, dirty: false, dialog: null, pop: null, toast: null };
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
    const font = document.createElement("style");
    font.textContent = `@font-face{font-family:"Hearth Sans";src:url(data:font/woff2;base64,${HEARTH_FONT_B64}) format("woff2");font-weight:300 900;font-style:normal;font-display:swap}`;
    if (!document.getElementById("hearth-font")) { font.id = "hearth-font"; document.head.appendChild(font); }
    this.shadowRoot.innerHTML = `<style>${PANEL_CSS}</style>
      <div class="top"><ha-menu-button></ha-menu-button><div class="ttl">${esc(this.t("title"))}</div><div class="spacer"></div></div>
      <div class="wrap"><nav class="meters"></nav><main></main></div>
      <div class="tooltip" hidden></div><div class="layer"></div>`;
    const mb = this.shadowRoot.querySelector("ha-menu-button");
    mb.hass = this._hass; mb.narrow = this.narrow;
    this._readUrl();
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("input", (e) => this._onInput(e));
    this.shadowRoot.addEventListener("keydown", (e) => this._onKey(e));
    window.addEventListener("location-changed", () => { this._readUrl(); this.render(); });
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
    if (this.s.view !== "all" && this.s.view !== "new" && !this.meter(this.s.view)) this.s.view = "all";
    // Do not rebuild an edited form under the user's hands.
    if (this.s.tab === "settings" && this.s.dirty) { this.renderNav(); return; }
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
  priceInCent(m) { return this.billingUnit(m) === "kWh"; }
  entityName(id) {
    const st = this._hass.states[id];
    return st?.attributes?.friendly_name || id;
  }
  areaOf(id) {
    const reg = this._hass.entities?.[id];
    const areaId = reg?.area_id || (reg?.device_id && this._hass.devices?.[reg.device_id]?.area_id);
    return areaId ? this._hass.areas?.[areaId]?.name || areaId : "";
  }
  q(sel) { return this.shadowRoot.querySelector(sel); }

  _readUrl() {
    const base = this._panel?.url_path || "hearth-energy";
    const parts = location.pathname.split("/").filter(Boolean);
    const i = parts.indexOf(base);
    const [view, tab] = i >= 0 ? parts.slice(i + 1) : [];
    this.s.view = view || "all";
    this.s.tab = ["overview", "readings", "settings"].includes(tab) ? tab : "overview";
  }
  _writeUrl() {
    const base = this._panel?.url_path || "hearth-energy";
    let p = `/${base}`;
    if (this.s.view !== "all") p += `/${this.s.view}`;
    if (this.s.view !== "all" && this.s.tab !== "overview") p += `/${this.s.tab}`;
    if (location.pathname !== p) history.replaceState(history.state, "", p);
  }

  go(view, tab = "overview") {
    this.s.view = view;
    this.s.tab = tab;
    this.s.dirty = false;
    this.s.draft = null;
    this.s.bulk = "";
    if (view === "new") { this.s.tab = "settings"; this.s.draft = this.newDraft(); }
    else if (tab === "settings") this.s.draft = this.toDraft(this.meter(view));
    this._writeUrl();
    this.render();
    this.q(".wrap")?.scrollIntoView?.({ block: "start" });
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
    if (!this.shadowRoot.querySelector("main")) return;
    this.renderNav();
    const main = this.q("main");
    if (!this.data) main.innerHTML = `<div class="empty muted">${esc(this.t("loading"))}</div>`;
    else if (this.data.loaded === false) main.innerHTML = `<div class="empty muted">${esc(this.data.error || this.t("not_loaded"))}</div>`;
    else if (this.s.view === "all") main.innerHTML = this.viewAll();
    else if (this.s.view === "new") main.innerHTML = this.viewSettings(true);
    else {
      if (this.s.tab === "settings" && !this.s.draft) this.s.draft = this.toDraft(this.meter(this.s.view));
      main.innerHTML = this.viewMeter();
    }
    this.fillCharts();
    this.renderLayer();
  }

  renderNav() {
    const nav = this.q("nav.meters");
    if (!nav) return;
    const meters = this.data?.meters || [];
    const chip = (id, label, icon, kind) =>
      `<button class="chip ${this.s.view === id ? "sel" : ""}" data-act="go" data-view="${id}">${icon ? ico(icon, 16) : ""}${esc(label)}</button>`;
    nav.innerHTML = [
      chip("all", this.t("all"), "layout-dashboard"),
      ...meters.map((m) => chip(m.id, m.name, KIND_ICON[m.kind], m.kind)),
      this.isAdmin && this.data?.loaded ? `<button class="chip icon-only ${this.s.view === "new" ? "sel" : ""}" data-act="go" data-view="new" aria-label="${esc(this.t("add_meter"))}">${ico("plus", 18)}</button>` : "",
    ].join("");
  }

  /* ---------- all meters ---------- */
  viewAll() {
    const meters = this.data.meters || [];
    if (!meters.length) {
      return `<div class="card empty"><div class="badge" style="--kc:var(--k-electricity)">${ico("zap", 28)}</div>
        <div class="ttl">${esc(this.t("no_meters"))}</div>
        ${this.isAdmin ? `<button class="btn primary" data-act="go" data-view="new">${ico("plus", 18)}${esc(this.t("add_meter"))}</button>` : ""}</div>`;
    }
    const sums = { balance: 0, cost: 0, payment: 0, n: 0 };
    for (const m of meters) {
      const s = this.result(m.id)?.summary;
      if (!s) continue;
      if (s.balance_forecast != null) { sums.balance += s.balance_forecast; sums.cost += s.cost_forecast; sums.n++; }
      sums.payment += s.monthly_payment || 0;
    }
    const totals = meters.length > 1 && sums.n ? `<div class="grid g-kpi" style="margin-bottom:16px">
        ${this.kpiBalance(this.t("total_balance"), sums.balance)}
        <div class="card kpi"><div class="lbl">${esc(this.t("cost_forecast"))}</div><div class="big md">${this.fmt.money(sums.cost)}</div></div>
        <div class="card kpi"><div class="lbl">${esc(this.t("payment"))}</div><div class="big md">${this.fmt.money(sums.payment)}</div><div class="lbl">${esc(this.t("per_month"))}</div></div>
      </div>` : "";
    return `${totals}<div class="grid g-meters">${meters.map((m) => this.meterCard(m)).join("")}</div>`;
  }

  balancePill(v) {
    if (v == null) return "";
    const good = v >= 0;
    return `<span class="pill ${good ? "good" : "bad"}">${ico("arrow-up-right", 13, good ? "" : "rot90")}${esc(this.t(good ? "credit" : "due"))}</span>`;
  }

  kpiBalance(label, v) {
    return `<div class="card kpi"><div class="lbl">${esc(label)}</div>
      <div class="figure"><div class="line"><span class="big md">${v == null ? "-" : this.fmt.signedMoney(v)}</span>${this.balancePill(v)}</div></div></div>`;
  }

  meterCard(m) {
    const r = this.result(m.id);
    const s = r?.summary || {};
    const due = this.isDue(m, r);
    const last = r?.last_reading;
    return `<article class="card meter-card" data-act="go" data-view="${m.id}" tabindex="0">
      <div class="mc-head">
        <div class="badge" style="--kc:var(--k-${m.kind})">${ico(KIND_ICON[m.kind], 22)}</div>
        <div class="grow"><div class="ttl">${esc(m.name)}</div>
          <div class="lbl">${last ? `${this.fmt.auto(last.value)} ${esc(m.unit)}` : esc(this.kindLabel(m.kind))}</div></div>
        <button class="btn sm" data-act="read" data-id="${m.id}">${ico("pencil", 15)}${esc(this.t("read_now"))}</button>
      </div>
      <div class="figure">
        <div class="lbl">${esc(this.t("balance"))}</div>
        <div class="line">${s.balance_forecast == null ? `<span class="big muted">-</span><span class="pill">${esc(this.t("need_two"))}</span>` : `<span class="big">${this.fmt.signedMoney(s.balance_forecast)}</span>${this.balancePill(s.balance_forecast)}`}${due ? `<span class="pill warn">${ico("bell", 13)}${esc(this.t("reading_due"))}</span>` : ""}</div>
      </div>
      ${this.progress(s)}
      <div class="mini">
        <div><div class="lbl">${esc(this.t("consumption_so_far"))}</div><div class="v">${this.fmt.auto(s.consumption_to_date)} ${esc(m.unit)}</div></div>
        <div><div class="lbl">${esc(this.t("cost_forecast"))}</div><div class="v">${this.fmt.money(s.cost_forecast)}</div></div>
        <div><div class="lbl">${esc(this.t("paid_so_far"))}</div><div class="v">${this.fmt.money(s.paid_to_date)}</div></div>
      </div>
    </article>`;
  }

  progress(s) {
    if (!s.period_start) return "";
    return `<div class="progress">
      <div class="bar-track"><div class="bar-fill" style="width:${clamp((s.progress || 0) * 100, 0, 100)}%"></div></div>
      <div class="ends lbl"><span>${this.fmt.date(s.period_start)}</span><span>${esc(this.t("day_of", { a: s.elapsed_days, b: s.period_days }))}</span><span>${this.fmt.date(s.period_end)}</span></div>
    </div>`;
  }

  isDue(m, r) {
    const n = Number(m.reading_interval || 0);
    if (!n) return false;
    return r?.days_since_reading == null || r.days_since_reading >= n;
  }

  /* ---------- one meter ---------- */
  viewMeter() {
    const m = this.meter(this.s.view);
    if (!m) return "";
    const tabs = [["overview", this.t("overview")], ["readings", this.t("readings")], ...(this.isAdmin ? [["settings", this.t("settings")]] : [])];
    const head = `<div class="row wrap-ok" style="justify-content:space-between;margin-bottom:18px">
      <div class="seg">${tabs.map(([k, l]) => `<button class="${this.s.tab === k ? "sel" : ""}" data-act="tab" data-tab="${k}">${esc(l)}</button>`).join("")}</div>
      <button class="btn primary" data-act="read" data-id="${m.id}">${ico("pencil", 16)}${esc(this.t("read_now"))}</button>
    </div>`;
    if (this.s.tab === "readings") return head + this.viewReadings(m);
    if (this.s.tab === "settings") return head + this.viewSettings(false);
    return head + this.viewOverview(m);
  }

  viewOverview(m) {
    const r = this.result(m.id);
    if (!r) return `<div class="card empty muted">${esc(this.t("loading"))}</div>`;
    const s = r.summary;
    const warn = this.warnings(r);
    if ((r.readings || []).length < 2) {
      return `${warn}<div class="card empty"><div class="badge" style="--kc:var(--k-${m.kind})">${ico(KIND_ICON[m.kind], 28)}</div>
        <div class="ttl">${esc(this.t("need_two"))}</div>
        <button class="btn primary" data-act="read" data-id="${m.id}">${ico("pencil", 16)}${esc(this.t("read_now"))}</button></div>`;
    }
    const vs = s.vs_last_period;
    const vsPill = vs == null ? "" : `<span class="pill ${vs > 0.03 ? "bad" : vs < -0.03 ? "good" : ""}">${esc(this.fmt.pct(vs))} ${esc(this.t("vs_last"))}</span>`;
    const paidMax = Math.max(s.cost_forecast || 0, s.paid_total || 0, 1);
    const sugg = s.suggested_payment;
    const kpis = `<div class="grid g-kpi">
      <div class="card kpi"><div class="lbl">${esc(this.t("balance"))}</div>
        <div class="line row wrap-ok" style="gap:10px"><span class="big">${s.balance_forecast == null ? "-" : this.fmt.signedMoney(s.balance_forecast)}</span>${this.balancePill(s.balance_forecast)}</div>
        <div class="vs">
          <div class="vrow"><span class="lbl">${esc(this.t("cost"))}</span><div class="bar-track"><div class="bar-fill" style="width:${((s.cost_forecast || 0) / paidMax) * 100}%;background:var(--s1)"></div></div><span class="num">${this.fmt.money(s.cost_forecast)}</span></div>
          <div class="vrow"><span class="lbl">${esc(this.t("payments_total"))}</span><div class="bar-track"><div class="bar-fill" style="width:${((s.paid_total || 0) / paidMax) * 100}%;background:var(--s2)"></div></div><span class="num">${this.fmt.money(s.paid_total)}</span></div>
        </div>
      </div>
      <div class="card kpi"><div class="lbl">${esc(this.t("consumption_so_far"))}</div>
        <div class="big md">${this.fmt.auto(s.consumption_to_date)} <span class="lbl">${esc(m.unit)}</span></div>
        <div class="sub">${vsPill}<span class="pill">${this.fmt.auto(s.avg_daily)} ${esc(m.unit)} ${esc(this.t("per_day"))}</span></div>
      </div>
      <div class="card kpi"><div class="lbl">${esc(this.t("consumption_forecast"))}</div>
        <div class="big md">${this.fmt.auto(s.consumption_forecast)} <span class="lbl">${esc(m.unit)}</span></div>
        <div class="sub">${m.factor && m.factor !== 1 && this.billingUnit(m) !== m.unit ? `<span class="pill">${this.fmt.auto(s.billing_consumption_forecast)} ${esc(this.billingUnit(m))}</span>` : ""}<span class="pill">${esc(this.t("cost_so_far"))} ${this.fmt.money(s.cost_to_date)}</span></div>
      </div>
      <div class="card kpi"><div class="lbl">${esc(this.t("payment"))}</div>
        <div class="big md">${this.fmt.money(s.monthly_payment)}</div>
        <div class="sub">${sugg != null ? `<span class="pill ${sugg > (s.monthly_payment || 0) ? "warn" : "good"}">${esc(this.t("suggested"))} ${this.fmt.money(sugg)}</span>` : ""}</div>
      </div>
    </div>`;
    const prog = `<div class="card tight" style="margin-top:16px">${this.progress(s)}</div>`;
    const periods = this.chartPeriods(r);
    const metricSeg = `<div class="seg">${["consumption", "cost"].map((k) => `<button class="${this.s.metric === k ? "sel" : ""}" data-act="metric" data-metric="${k}">${esc(this.t(k))}</button>`).join("")}</div>`;
    const legendPeriods = `<div class="legend">${periods.map((p) => `<span class="it"><span class="key line" style="background:${p.color}"></span>${esc(p.label)}</span>`).join("")}</div>`;
    const hasSources = (r.sources || []).length > 0;
    return `${warn}${kpis}${prog}
      <div class="grid g-2 section">
        <div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_cumulative"))}</div><div class="lbl sub">${esc(this.t("ch_cumulative_sub"))}, ${esc(m.unit)}</div></div>${legendPeriods}</div><div class="chart-slot" data-slot="cumulative"></div></div>
        <div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_cost"))}</div><div class="lbl sub">${esc(this.fmt.periodLabel(r.periods.find((p) => p.status === "current")))}</div></div>
          <div class="legend"><span class="it"><span class="key line" style="background:var(--s1)"></span>${esc(this.t("cost"))}</span><span class="it"><span class="key line" style="background:var(--s2)"></span>${esc(this.t("payments_total"))}</span></div></div>
          <div class="chart-slot" data-slot="cost"></div></div>
      </div>
      <div class="card section"><div class="card-head"><div><div class="h2">${esc(this.t("ch_months"))}</div>
          <div class="legend" style="margin-top:6px">${periods.slice(0, 3).map((p) => `<span class="it"><span class="key" style="background:${p.color}"></span>${esc(p.label)}</span>`).join("")}<span class="it"><span class="key est" style="background:var(--h-ink)"></span>${esc(this.t("estimated"))}</span></div></div>${metricSeg}</div>
        <div class="chart-slot" data-slot="months"></div></div>
      <div class="grid g-2 section">
        <div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_daily"))}</div><div class="lbl sub">${esc(m.unit)}</div></div>${this.dailyLegend(r)}</div><div class="chart-slot" data-slot="daily"></div></div>
        ${hasSources ? `<div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_split"))}</div><div class="lbl sub">${esc(this.fmt.periodLabel(r.periods.find((p) => p.status === "current")))}</div></div></div>${this.splitView(m, r)}</div>`
        : `<div class="card"><div class="card-head"><div><div class="h2">${esc(this.t("ch_forecast"))}</div><div class="lbl sub">${esc(m.unit)}</div></div></div><div class="chart-slot" data-slot="forecast"></div></div>`}
      </div>
      ${hasSources ? `<div class="card section"><div class="card-head"><div><div class="h2">${esc(this.t("ch_forecast"))}</div><div class="lbl sub">${esc(m.unit)}</div></div></div><div class="chart-slot" data-slot="forecast"></div></div>` : ""}
      <div class="card section"><div class="card-head"><div class="h2">${esc(this.t("ch_periods"))}</div></div>${this.periodTable(m, r)}</div>`;
  }

  warnings(r) {
    const codes = new Set((r.warnings || []).map((w) => w.code));
    const out = [];
    if (codes.has("sources_exceed_meter")) out.push(this.t("warn_sources"));
    if (codes.has("reading_decreased") || codes.has("replacement_below_previous")) out.push(this.t("warn_decreased"));
    return out.map((t) => `<div class="warnbox">${ico("bell", 18)}<span>${esc(t)}</span></div>`).join("");
  }

  chartPeriods(r) {
    const list = r.periods.filter((p) => p.status !== "next" && p.has_data).reverse();
    return list.map((p, i) => ({ ...p, color: i < 3 ? PERIOD_COLORS[i] : "var(--s-old)", faint: i >= 3, label: this.fmt.periodLabel(p) }));
  }

  dailyLegend(r) {
    const src = r.sources || [];
    if (!src.length) return `<div class="legend"><span class="it"><span class="key" style="background:var(--s1)"></span>${esc(this.t("actual"))}</span><span class="it"><span class="key est" style="background:var(--s1)"></span>${esc(this.t("estimated"))}</span></div>`;
    return "";
  }

  splitView(m, r) {
    const sp = r.split || { total: 0, sources: {}, rest: 0 };
    const total = sp.total || 0;
    const src = r.sources || [];
    const items = src.map((id, i) => ({ id, name: this.entityName(id), v: sp.sources[id] || 0, color: SOURCE_COLORS[i % SOURCE_COLORS.length] }));
    items.push({ id: "_rest", name: this.t("unmetered"), v: sp.rest || 0, color: "var(--s-rest)" });
    const shown = items.filter((x) => x.v > 0);
    if (!total) return `<div class="empty muted">${esc(this.t("no_data"))}</div>`;
    return `<div class="split">${shown.map((x) => `<div style="flex:${x.v};background:${x.color}"></div>`).join("")}</div>
      <div class="split-list">${items.map((x) => `<div class="it"><span class="key" style="background:${x.color}"></span><span>${esc(x.name)}</span><span class="num muted">${this.fmt.auto(x.v)} ${esc(m.unit)}</span><span class="num" style="text-align:right;font-weight:600">${this.fmt.pct(x.v / total, false)}</span></div>`).join("")}</div>`;
  }

  periodTable(m, r) {
    const rows = r.periods.filter((p) => p.has_data).slice().reverse();
    const bal = (p) => `<span class="signed ${p.balance >= 0 ? "good" : "bad"}">${this.fmt.signedMoney(p.balance)}</span>`;
    return `<div class="scroll-x"><table class="table">
      <thead><tr><th>${esc(this.t("period"))}</th><th class="r">${esc(this.t("consumption"))}</th><th class="r">${esc(this.t("avg_day"))}</th><th class="r">${esc(this.t("cost"))}</th><th class="r">${esc(this.t("payments_total"))}</th><th class="r">${esc(this.t("balance"))}</th><th class="r">${esc(this.t("coverage"))}</th></tr></thead>
      <tbody>${rows.map((p) => `<tr class="${p.status === "current" ? "cur" : ""}">
        <td>${esc(this.fmt.periodLabel(p))} ${p.status === "current" ? `<span class="pill">${esc(this.t("current"))}</span>` : p.status === "next" ? `<span class="pill">${esc(this.t("forecast"))}</span>` : ""}</td>
        <td class="r">${this.fmt.auto(p.consumption)} ${esc(m.unit)}</td>
        <td class="r">${this.fmt.auto(p.avg_daily)}</td>
        <td class="r">${this.fmt.money(p.cost_total)}</td>
        <td class="r">${p.paid_total ? this.fmt.money(p.paid_total) : "-"}</td>
        <td class="r">${p.paid_total ? bal(p) : "-"}</td>
        <td class="r">${p.status === "next" ? "-" : this.fmt.pct(p.coverage, false)}</td></tr>`).join("")}</tbody></table></div>`;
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
      const w = Math.max(260, Math.floor(slot.clientWidth));
      const fn = { cumulative: this.chCumulative, cost: this.chCost, months: this.chMonths, daily: this.chDaily, forecast: this.chForecast }[slot.dataset.slot];
      slot.innerHTML = fn ? fn.call(this, m, r, w) : "";
    });
    bindCharts(this.shadowRoot, this.q(".tooltip"));
  }

  monthTicks(startIso, n, months) {
    const start = parseIso(startIso);
    const out = [];
    const ms = STRINGS[this.lang].months_short;
    for (let k = 0; k < months; k++) {
      const d = new Date(start.getFullYear(), start.getMonth() + k, 1);
      const i = Math.round((d - new Date(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000);
      if (i >= 0 && i < n) out.push({ i, label: ms[d.getMonth()], anchor: k === 0 ? "start" : "middle" });
    }
    return out;
  }

  chCumulative(m, r, w) {
    const ps = this.chartPeriods(r).slice().reverse(); // oldest first so current draws on top
    const cur = r.periods.find((p) => p.status === "current");
    const n = Math.max(...ps.map((p) => p.cumulative.length));
    const elapsed = r.summary.elapsed_days - 1;
    const series = ps.map((p) => ({
      name: p.label, color: p.color, faint: p.faint, values: p.cumulative,
      dashFrom: p.status === "current" ? elapsed : undefined, endDot: p.status === "current",
    }));
    const ticks = this.monthTicks(cur.start, n, m.period_months || 12).filter((_, i, a) => w > 520 || i % 2 === 0);
    return lineChart({
      w, h: 240, n, series, xLabels: ticks, fmtTick: (v) => this.fmt.num(v, 0, { notation: v >= 10000 ? "compact" : "standard" }),
      markers: [{ i: elapsed }],
      tip: (i) => {
        const d = new Date(parseIso(cur.start).getTime());
        d.setDate(d.getDate() + i);
        return tipHtml(this.t("day_of", { a: i + 1, b: cur.days }), ps.slice().reverse().map((p) => {
          const v = p.cumulative[i];
          if (v == null) return null;
          const pd = parseIso(p.start); pd.setDate(pd.getDate() + i);
          const est = p.status === "current" && i > elapsed;
          return [p.color, `${p.label}  ${this.fmt.date(isoDate(pd), { day: "2-digit", month: "2-digit" })}`, `${this.fmt.auto(v)} ${m.unit}`, est ? "est" : ""];
        }));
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
    for (let i = 0; i < n; i++) {
      const d = isoDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
      while (pi < pays.length && pays[pi].date <= d) run += pays[pi++].amount;
      paid.push(run);
    }
    const elapsed = r.summary.elapsed_days - 1;
    return lineChart({
      w, h: 240, n,
      series: [
        { name: this.t("payments_total"), color: "var(--s2)", values: paid, dashFrom: elapsed, step: true },
        { name: this.t("cost"), color: "var(--s1)", values: cur.cost_cumulative, dashFrom: elapsed, endDot: true, area: true },
      ],
      xLabels: this.monthTicks(cur.start, n, m.period_months || 12).filter((_, i) => w > 520 || i % 2 === 0),
      fmtTick: (v) => this.fmt.money(v),
      markers: [{ i: elapsed }],
      tip: (i) => {
        const d = isoDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
        const diff = paid[i] - cur.cost_cumulative[i];
        return tipHtml(this.fmt.date(d), [
          ["var(--s1)", this.t("cost"), this.fmt.money(cur.cost_cumulative[i]), i > elapsed ? "est" : ""],
          ["var(--s2)", this.t("payments_total"), this.fmt.money(paid[i])],
          [null, this.t(diff >= 0 ? "credit" : "due"), this.fmt.money(Math.abs(diff))],
        ]);
      },
    });
  }

  chMonths(m, r, w) {
    const ps = this.chartPeriods(r).slice(0, 3).reverse();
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
        const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
        const x = byKey[key];
        if (!x) { stacks.push({ segments: [] }); continue; }
        const tot = x.actual + x.estimated;
        const a = cost ? (tot ? x.cost * (x.actual / tot) : 0) : x.actual;
        const e = cost ? x.cost - a : x.estimated;
        stacks.push({ segments: [{ v: a, color: p.color }, { v: e, color: p.color, est: true }] });
        rows.push([p.color, `${ms[d.getMonth()]} ${d.getFullYear()}`, cost ? this.fmt.money(a + e) : `${this.fmt.auto(a + e)} ${m.unit}`, e > a ? "est" : ""]);
      }
      groups.push({ label, stacks, rows });
    }
    return barChart({
      w, h: 240, groups, maxBar: 18,
      fmtTick: (v) => (cost ? this.fmt.money(v) : this.fmt.num(v, 0, { notation: v >= 10000 ? "compact" : "standard" })),
      tip: (i) => tipHtml(groups[i].label, groups[i].rows.slice().reverse()),
    });
  }

  chDaily(m, r, w) {
    const src = r.sources || [];
    const days = r.recent || [];
    const groups = days.map((d) => {
      const known = src.map((id, i) => ({ id, v: d.sources?.[id] || 0, color: SOURCE_COLORS[i % SOURCE_COLORS.length] }));
      const ks = known.reduce((a, b) => a + b.v, 0);
      const est = d.estimated > 0 && d.actual === 0;
      const total = d.actual + d.estimated;
      const rest = Math.max(0, total - ks);
      const segs = src.length
        ? [...known.map((k) => ({ v: k.v, color: k.color })), { v: rest, color: est ? "var(--s-rest)" : "var(--s-rest)", est }]
        : [{ v: d.actual, color: "var(--s1)" }, { v: d.estimated, color: "var(--s1)", est: true }];
      return { label: this.fmt.date(d.date, { day: "2-digit", month: "2-digit" }), stacks: [{ segments: segs }], d, known, rest, est };
    });
    const every = Math.ceil(groups.length / Math.max(2, Math.floor(w / 64)));
    return barChart({
      w, h: 220, groups, labelEvery: every, maxBar: 10,
      fmtTick: (v) => this.fmt.auto(v),
      tip: (i) => {
        const g = groups[i];
        const total = g.d.actual + g.d.estimated;
        const rows = src.length
          ? [...g.known.filter((k) => k.v > 0).map((k) => [k.color, this.entityName(k.id), `${this.fmt.auto(k.v)} ${m.unit}`]), ["var(--s-rest)", this.t("unmetered"), `${this.fmt.auto(g.rest)} ${m.unit}`, g.est ? "est" : ""]]
          : [["var(--s1)", this.t(g.est ? "estimated" : "actual"), `${this.fmt.auto(total)} ${m.unit}`, g.est ? "est" : ""]];
        return tipHtml(this.fmt.date(g.d.date, { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }), rows, src.length ? `${this.fmt.auto(total)} ${m.unit}${g.est ? `  ${this.t("estimated")}` : ""}` : "");
      },
    });
  }

  chForecast(m, r, w) {
    const ms = STRINGS[this.lang].months_short;
    const list = r.forecast_months || [];
    const groups = list.map((x, i) => {
      const [y, mo] = x.month.split("-").map(Number);
      return { label: ms[mo - 1], stacks: [{ segments: [{ v: x.consumption, color: "var(--s1)", est: i > 0 }] }], x, y, mo };
    });
    return barChart({
      w, h: 200, groups, maxBar: 22, fmtTick: (v) => this.fmt.num(v, 0, { notation: v >= 10000 ? "compact" : "standard" }),
      tip: (i) => {
        const g = groups[i];
        const price = (r.summary.unit_price || 0) * (m.factor || 1);
        return tipHtml(`${ms[g.mo - 1]} ${g.y}`, [["var(--s1)", this.t(i > 0 ? "forecast" : "consumption"), `${this.fmt.auto(g.x.consumption)} ${m.unit}`, i > 0 ? "est" : ""], [null, this.t("cost"), this.fmt.money(g.x.consumption * price)]]);
      },
    });
  }

  /* ---------- readings ---------- */
  viewReadings(m) {
    const r = this.result(m.id);
    const list = (r?.readings || []).slice().reverse();
    const parsed = parseBulk(this.s.bulk);
    const bulk = this.isAdmin ? `<div class="card section"><div class="card-head"><div class="h2">${esc(this.t("bulk"))}</div></div>
      <textarea class="textarea" data-bind="bulk" placeholder="${esc(this.t("bulk_placeholder"))}">${esc(this.s.bulk)}</textarea>
      <div class="row wrap-ok" style="justify-content:space-between;margin-top:12px">
        <div class="row wrap-ok bulk-info">${this.bulkInfo(parsed)}</div>
        <button class="btn primary" data-act="bulk-import" ${parsed.rows.length ? "" : "disabled"}>${esc(this.t("bulk_import", { n: parsed.rows.length }))}</button>
      </div></div>` : "";
    if (!list.length) {
      return `<div class="card empty"><div class="badge" style="--kc:var(--k-${m.kind})">${ico(KIND_ICON[m.kind], 28)}</div><div class="ttl">${esc(this.t("need_two"))}</div></div>${bulk}`;
    }
    const byId = Object.fromEntries((m.readings || []).map((x) => [x.id, x]));
    const rows = list.map((x, i) => {
      const prev = list[i + 1];
      const diff = prev ? x.counter - prev.counter : null;
      const days = prev ? (parseIso(x.ts) - parseIso(prev.ts)) / 86400000 : null;
      const raw = byId[x.id] || {};
      return `<tr>
        <td>${this.fmt.date(x.ts)} <span class="muted">${this.fmt.time(x.ts)}</span></td>
        <td class="r"><b>${this.fmt.num(x.value, x.value % 1 ? 1 : 0, { maximumFractionDigits: 3 })}</b> ${esc(m.unit)}${raw.old_value != null ? ` <span class="pill">${ico("rotate-ccw", 12)}${esc(this.t("swap"))}</span>` : ""}</td>
        <td class="r">${diff == null ? "-" : `${diff < 0 ? "" : "+"}${this.fmt.auto(diff)} ${esc(m.unit)}`}</td>
        <td class="r muted">${diff == null || !days ? "-" : `${this.fmt.auto(diff / days)} ${esc(m.unit)}`}</td>
        <td class="note">${esc(raw.note || "")}</td>
        <td class="act"><div class="row"><button class="ibtn" data-act="edit-reading" data-id="${x.id}" aria-label="${esc(this.t("edit"))}">${ico("pencil", 16)}</button><button class="ibtn" data-act="del-reading" data-id="${x.id}" aria-label="${esc(this.t("delete"))}">${ico("trash-2", 16)}</button></div></td>
      </tr>`;
    }).join("");
    return `${r ? this.warnings(r) : ""}<div class="card"><div class="scroll-x"><table class="table">
      <thead><tr><th>${esc(this.t("date"))}</th><th class="r">${esc(this.t("value"))}</th><th class="r">${esc(this.t("since_prev"))}</th><th class="r">${esc(this.t("per_day"))}</th><th>${esc(this.t("note"))}</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div></div>${bulk}`;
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
      tariffs: (m.tariffs || []).map((t) => ({
        ...t,
        _up: numStr(cent ? t.unit_price * 100 : t.unit_price, 4),
        _bp: numStr(t.base_price_year, 2),
        _mp: numStr(t.monthly_payment, 2),
      })),
    };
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

  viewSettings(isNew) {
    const d = this.s.draft;
    if (!d) return "";
    const cent = this.billingUnit(d) === "kWh";
    const bu = this.billingUnit(d);
    const priceSuffix = cent ? `ct/${bu}` : `${this.fmt.currency === "EUR" ? "€" : this.fmt.currency}/${bu}`;
    const cur = this.fmt.currency === "EUR" ? "€" : this.fmt.currency;
    const seg = (key, options, label) => `<div class="field">${label ? `<span class="lbl">${esc(label)}</span>` : ""}<div class="seg">${options
      .map(([v, l, icon]) => `<button class="${String(d[key]) === String(v) ? "sel" : ""}" data-act="set" data-key="${key}" data-value="${esc(v)}">${icon ? ico(icon, 15) : ""}${esc(l)}</button>`).join("")}</div></div>`;
    const text = (key, label, opts = {}) => `<label class="field"><span class="lbl">${esc(label)}</span><span class="input ${opts.big ? "big" : ""}"><input data-bind="draft.${key}" value="${esc(d[key] ?? "")}" ${opts.num ? 'inputmode="decimal"' : ""} placeholder="${esc(opts.ph || "")}" autocomplete="off">${opts.suffix ? `<span class="suffix">${esc(opts.suffix)}</span>` : ""}</span></label>`;
    const dateBtn = (path, value, label) => `<div class="field"><span class="lbl">${esc(label)}</span><button class="input" data-act="date" data-path="${path}">${ico("clock", 16)}<span>${this.fmt.date(value)}</span></button></div>`;
    const stepper = (key, label, min, max, fmt) => `<div class="field"><span class="lbl">${esc(label)}</span><div class="stepper"><button data-act="step" data-key="${key}" data-d="-1" data-min="${min}" data-max="${max}" aria-label="-">${ico("minus", 16)}</button><span class="sv">${esc(fmt ? fmt(d[key]) : d[key])}</span><button data-act="step" data-key="${key}" data-d="1" data-min="${min}" data-max="${max}" aria-label="+">${ico("plus", 16)}</button></div></div>`;

    const meterCard = `<section class="card"><div class="h2">${esc(this.t("s_meter"))}</div>
      ${text("name", this.t("name"), { big: true, ph: this.kindLabel(d.kind) })}
      ${seg("kind", KINDS.map((k) => [k, this.kindLabel(k), KIND_ICON[k]]), this.t("kind"))}
      ${(KIND_UNITS[d.kind] || []).length > 1 ? seg("unit", KIND_UNITS[d.kind].map((u) => [u, u]), this.t("unit")) : ""}
      ${d.kind === "gas" && d.unit === "m³" ? `<div class="fields">${text("_calorific", this.t("calorific"), { num: true, suffix: "kWh/m³" })}${text("_z", this.t("z_number"), { num: true })}</div>` : ""}
      <div class="fields">${text("number", this.t("number"))}${text("provider", this.t("provider"))}</div>
    </section>`;

    const billing = `<section class="card"><div class="h2">${esc(this.t("s_billing"))}</div>
      <div class="fields">${dateBtn("draft.period_start", d.period_start, this.t("period_start"))}
        ${seg("period_months", [[12, "12"], [6, "6"], [3, "3"], [1, "1"]], this.t("period_length"))}</div>
      <div class="fields">${stepper("payments_per_period", this.t("payments_n"), 0, 24)}${stepper("payment_day", this.t("payment_day"), 1, 28, (v) => `${v}.`)}</div>
    </section>`;

    const tariffs = `<section class="card"><div class="row" style="justify-content:space-between"><div class="h2">${esc(this.t("s_tariffs"))}</div>
        <div class="seg">${["year", "month"].map((k) => `<button class="${d._baseMode === k ? "sel" : ""}" data-act="basemode" data-mode="${k}">${esc(this.t(k === "year" ? "per_year" : "per_month"))}</button>`).join("")}</div></div>
      ${d.tariffs.map((t, i) => `<div class="tariff">
        <div class="head"><button class="input" style="width:auto;height:36px" data-act="date" data-path="draft.tariffs.${i}.valid_from">${ico("clock", 15)}<span>${esc(this.t("valid_from"))} ${this.fmt.date(t.valid_from)}</span></button>
          ${d.tariffs.length > 1 ? `<button class="ibtn" data-act="del-tariff" data-i="${i}" aria-label="${esc(this.t("delete"))}">${ico("trash-2", 16)}</button>` : ""}</div>
        <div class="fields">
          <label class="field"><span class="lbl">${esc(this.t("unit_price"))}</span><span class="input"><input inputmode="decimal" data-bind="draft.tariffs.${i}._up" value="${esc(t._up)}"><span class="suffix">${esc(priceSuffix)}</span></span></label>
          <label class="field"><span class="lbl">${esc(this.t("base_price"))}</span><span class="input"><input inputmode="decimal" data-bind="draft.tariffs.${i}._bp" value="${esc(t._bp)}"><span class="suffix">${esc(cur)}/${esc(this.t(d._baseMode === "month" ? "per_month" : "per_year"))}</span></span></label>
          <label class="field"><span class="lbl">${esc(this.t("monthly_payment"))}</span><span class="input"><input inputmode="decimal" data-bind="draft.tariffs.${i}._mp" value="${esc(t._mp)}"><span class="suffix">${esc(cur)}</span></span></label>
        </div></div>`).join("")}
      <div><button class="btn" data-act="add-tariff">${ico("plus", 16)}${esc(this.t("add_tariff"))}</button></div>
    </section>`;

    const resolved = (this.result(d.id)?.sources || []).filter((id) => !d.sources.includes(id));
    const sources = `<section class="card"><div class="h2">${esc(this.t("s_sources"))}</div>
      <div class="field"><div class="row" style="justify-content:space-between"><span class="lbl">${esc(this.t("entities"))}</span><button class="btn sm ghost" data-act="pick-sources">${ico("plus", 15)}${esc(this.t("add"))}</button></div>
        <div class="chips">${d.sources.map((id) => `<span class="echip">${ico("plug", 15)}<span>${esc(this.entityName(id))}</span><button class="ibtn" data-act="rm-source" data-id="${esc(id)}" aria-label="${esc(this.t("delete"))}">${ico("x", 14)}</button></span>`).join("") || `<span class="lbl">${esc(this.t("none"))}</span>`}</div></div>
      <div class="field"><div class="row" style="justify-content:space-between"><span class="lbl">${esc(this.t("areas"))}</span><button class="btn sm ghost" data-act="pick-areas">${ico("plus", 15)}${esc(this.t("add"))}</button></div>
        <div class="chips">${d.areas.map((id) => `<span class="echip">${ico("map-pin", 15)}<span>${esc(this._hass.areas?.[id]?.name || id)}</span><button class="ibtn" data-act="rm-area" data-id="${esc(id)}" aria-label="${esc(this.t("delete"))}">${ico("x", 14)}</button></span>`).join("") || `<span class="lbl">${esc(this.t("none"))}</span>`}</div></div>
      ${d.areas.length && (resolved.length || (d.exclude || []).length) ? `<div class="field"><span class="lbl">${esc(this.t("from_areas"))}</span><div class="chips">
        ${[...resolved, ...(d.exclude || [])].map((id) => { const off = (d.exclude || []).includes(id); return `<span class="echip ${off ? "off" : ""}">${ico("plug", 15)}<span>${esc(this.entityName(id))}</span><button class="ibtn" data-act="toggle-exclude" data-id="${esc(id)}" aria-label="${esc(this.t(off ? "add" : "delete"))}">${ico(off ? "plus" : "x", 14)}</button></span>`; }).join("")}</div></div>` : ""}
    </section>`;

    const dist = `<section class="card"><div class="h2">${esc(this.t("s_distribution"))}</div>
      ${seg("weighting", [["profile", this.t("w_profile"), "leaf"], ["even", this.t("w_even"), "layers"], ["degree_days", this.t("w_degree_days"), "thermometer"]], "")}
      ${d.weighting === "degree_days" ? `<div class="fields"><div class="field"><span class="lbl">${esc(this.t("temperature"))}</span><button class="input" data-act="pick-temp">${ico("thermometer", 16)}<span>${esc(d.temperature_entity ? this.entityName(d.temperature_entity) : this.t("choose"))}</span></button></div>
        ${stepper("base_share", this.t("base_share"), 0, 0.9, (v) => this.fmt.pct(v, false))}</div>` : ""}
    </section>`;

    const more = `<section class="card"><div class="h2">${esc(this.t("s_more"))}</div>
      ${stepper("reading_interval", this.t("reminder"), 0, 365, (v) => (Number(v) ? this.t("every_n_days", { n: v }) : this.t("off")))}
      <div class="toggle-row"><div><div style="font-weight:600">${esc(this.t("statistics"))}</div><div class="lbl">${esc(this.t("statistics_sub"))}</div></div>
        <button class="switch ${d.statistics ? "on" : ""}" role="switch" aria-checked="${!!d.statistics}" data-act="toggle" data-key="statistics"></button></div>
      ${isNew ? "" : `<div><button class="btn danger" data-act="del-meter">${ico("trash-2", 16)}${esc(this.t("delete_meter"))}</button></div>`}
    </section>`;

    const bar = this.s.dirty || isNew ? `<div class="savebar"><span>${esc(isNew ? this.t("new_meter") : d.name)}</span><div class="row" style="gap:8px">
      <button class="btn" data-act="discard">${esc(this.t(isNew ? "cancel" : "discard"))}</button>
      <button class="btn primary" data-act="save-meter" ${(d.name || "").trim() ? "" : "disabled"}>${ico("check", 16)}${esc(this.t("save"))}</button></div></div>` : "";
    return `<div class="settings">${meterCard}${tariffs}${billing}${sources}${dist}${more}</div>${bar}`;
  }

  /* ---------------- layer: dialogs, popovers, toast ---------------- */
  renderLayer() {
    const layer = this.q(".layer");
    if (!layer) return;
    const dlg = this.s.dialog;
    let html = "";
    if (dlg?.type === "reading") html += this.dlgReading(dlg);
    if (dlg?.type === "confirm") html += `<div class="scrim" data-act="close-dialog"><div class="dialog" role="dialog" aria-modal="true">
        <div class="ttl">${esc(dlg.text)}</div>
        <div class="actions"><button class="btn" data-act="close-dialog">${esc(this.t("cancel"))}</button><button class="btn danger" data-act="confirm">${ico("trash-2", 16)}${esc(this.t("delete"))}</button></div></div></div>`;
    if (dlg?.type === "picker") html += this.dlgPicker(dlg);
    if (this.s.pop) html += this.popDate(this.s.pop);
    if (this.s.toast) html += `<div class="toast ${this.s.toast.bad ? "bad" : ""}">${ico(this.s.toast.bad ? "x" : "check", 16)}${esc(this.s.toast.text)}</div>`;
    layer.innerHTML = html;
    const focus = layer.querySelector("[autofocus]");
    if (focus && !this._focused) { focus.focus(); this._focused = true; }
  }

  dlgReading(dlg) {
    const m = this.meter(dlg.meterId);
    if (!m) return "";
    const r = this.result(m.id);
    const list = (r?.readings || []).filter((x) => x.id !== dlg.r.id);
    const ts = `${dlg.r.date}T${dlg.r.time || "12:00"}`;
    const prev = list.filter((x) => x.ts <= ts).pop();
    const v = parseNum(dlg.r.value);
    const lower = prev && !dlg.r.swap && !Number.isNaN(v) && v < prev.value;
    return `<div class="scrim" data-act="close-dialog"><div class="dialog" role="dialog" aria-modal="true">
      <div class="dh"><div class="badge sm" style="--kc:var(--k-${m.kind})">${ico(KIND_ICON[m.kind], 17)}</div><div class="grow"><div class="ttl">${esc(m.name)}</div></div><button class="ibtn" data-act="close-dialog" aria-label="${esc(this.t("cancel"))}">${ico("x", 18)}</button></div>
      ${prev ? `<div class="ref"><span class="lbl">${esc(this.t("last_reading"))} ${this.fmt.date(prev.ts)}</span><span class="num" style="font-weight:600">${this.fmt.num(prev.value, prev.value % 1 ? 1 : 0, { maximumFractionDigits: 3 })} ${esc(m.unit)}</span></div>` : ""}
      ${dlg.r.swap ? `<label class="field"><span class="lbl">${esc(this.t("old_value"))}</span><span class="input"><input inputmode="decimal" data-bind="dialog.r.old_value" value="${esc(dlg.r.old_value)}"><span class="suffix">${esc(m.unit)}</span></span></label>` : ""}
      <label class="field"><span class="lbl">${esc(this.t(dlg.r.swap ? "new_value" : "value"))}</span><span class="input big ${lower ? "invalid" : ""}"><input inputmode="decimal" data-bind="dialog.r.value" value="${esc(dlg.r.value)}" autofocus autocomplete="off"><span class="suffix">${esc(m.unit)}</span></span></label>
      <div class="row wrap-ok delta-row">${this.readingDelta(m, prev, v, dlg.r.date, lower)}</div>
      <div class="fields"><div class="field"><span class="lbl">${esc(this.t("date"))}</span><button class="input" data-act="date" data-path="dialog.r.date">${ico("clock", 16)}<span>${this.fmt.date(dlg.r.date)}</span></button></div>
        <label class="field"><span class="lbl">${esc(this.t("time"))}</span><span class="input"><input inputmode="numeric" data-bind="dialog.r.time" value="${esc(dlg.r.time)}" placeholder="12:00"></span></label></div>
      <label class="field"><span class="lbl">${esc(this.t("note"))}</span><span class="input"><input data-bind="dialog.r.note" value="${esc(dlg.r.note)}"></span></label>
      <div class="toggle-row"><span style="font-weight:600">${esc(this.t("swap"))}</span><button class="switch ${dlg.r.swap ? "on" : ""}" role="switch" aria-checked="${!!dlg.r.swap}" data-act="toggle-swap"></button></div>
      <div class="actions">${dlg.r.id ? `<button class="btn danger" style="margin-right:auto" data-act="del-reading" data-id="${dlg.r.id}">${ico("trash-2", 16)}${esc(this.t("delete"))}</button>` : ""}
        <button class="btn" data-act="close-dialog">${esc(this.t("cancel"))}</button><button class="btn primary" data-act="save-reading" ${Number.isNaN(v) ? "disabled" : ""}>${ico("check", 16)}${esc(this.t("save"))}</button></div>
    </div></div>`;
  }

  readingDelta(m, prev, v, date, lower) {
    if (lower) return `<span class="pill bad">${ico("bell", 13)}${esc(this.t("lower_than_prev"))}</span>`;
    if (!prev || Number.isNaN(v)) return "";
    const diff = v - prev.value;
    const days = Math.max(1, daysBetween(parseIso(prev.ts), parseIso(date)));
    return `<span class="pill">+${this.fmt.auto(diff)} ${esc(m.unit)}</span><span class="pill">${this.fmt.auto(diff / days)} ${esc(m.unit)} ${esc(this.t("per_day"))}</span>`;
  }

  dlgPicker(dlg) {
    const q = (dlg.search || "").toLowerCase();
    const items = dlg.items.filter((x) => !q || `${x.label} ${x.sub || ""} ${x.id}`.toLowerCase().includes(q));
    return `<div class="scrim" data-act="close-dialog"><div class="dialog wide" role="dialog" aria-modal="true">
      <div class="dh"><div class="grow ttl">${esc(dlg.title)}</div><button class="ibtn" data-act="close-dialog" aria-label="${esc(this.t("cancel"))}">${ico("x", 18)}</button></div>
      <span class="input">${ico("search", 16)}<input data-bind="dialog.search" value="${esc(dlg.search || "")}" placeholder="${esc(this.t("search"))}" autofocus autocomplete="off"></span>
      <div class="list">${items.map((x) => `<button data-act="pick" data-id="${esc(x.id)}">${dlg.multi ? `<span class="check ${dlg.selected.has(x.id) ? "on" : ""}">${ico("check", 14)}</span>` : ico(x.icon || "plug", 18)}
        <span class="grow"><div style="font-weight:500">${esc(x.label)}</div>${x.sub ? `<div class="lbl">${esc(x.sub)}</div>` : ""}</span>${x.right ? `<span class="lbl num">${esc(x.right)}</span>` : ""}</button>`).join("") || `<div class="empty muted" style="padding:32px">${esc(this.t("nothing_found"))}</div>`}</div>
      ${dlg.multi ? `<div class="actions"><button class="btn" data-act="close-dialog">${esc(this.t("cancel"))}</button><button class="btn primary" data-act="pick-done">${ico("check", 16)}${esc(this.t("save"))}</button></div>` : ""}
    </div></div>`;
  }

  popDate(pop) {
    const sel = this.getPath(pop.path);
    const month = pop.month;
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const today = isoDate(new Date());
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(first.getFullYear(), first.getMonth(), 1 - offset + i);
      const iso = isoDate(d);
      cells.push(`<button class="${d.getMonth() !== month.getMonth() ? "out" : ""} ${iso === today ? "today" : ""} ${iso === sel ? "sel" : ""}" data-act="pick-date" data-date="${iso}">${d.getDate()}</button>`);
    }
    const title = new Intl.DateTimeFormat(this.fmt.lang, { month: "long", year: "numeric" }).format(month);
    return `<div class="scrim" style="background:transparent" data-act="close-pop"></div><div class="pop" style="left:${pop.x}px;top:${pop.y}px">
      <div class="cal-head"><button class="ibtn" data-act="cal-nav" data-d="-1" aria-label="-">${ico("chevron-right", 18, "rot180")}</button>
        <span style="font-weight:600">${esc(title)}</span>
        <button class="ibtn" data-act="cal-nav" data-d="1" aria-label="+">${ico("chevron-right", 18)}</button></div>
      <div class="cal">${STRINGS[this.lang].weekdays_short.map((w) => `<span class="wd">${w}</span>`).join("")}${cells.join("")}</div>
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
    const el = e.target.closest?.("[data-bind]");
    if (!el) return;
    const path = el.dataset.bind;
    this.setPath(path, el.value);
    if (path.startsWith("draft.")) {
      if (!this.s.dirty) { this.s.dirty = true; this.renderSavebar(); }
      if (path === "draft.name") this.q('[data-act="save-meter"]')?.toggleAttribute("disabled", !el.value.trim());
    } else if (path === "bulk") {
      const parsed = parseBulk(this.s.bulk);
      const info = this.q(".bulk-info"); if (info) info.innerHTML = this.bulkInfo(parsed);
      const btn = this.q('[data-act="bulk-import"]');
      if (btn) { btn.toggleAttribute("disabled", !parsed.rows.length); btn.textContent = this.t("bulk_import", { n: parsed.rows.length }); }
    } else if (path.startsWith("dialog.r.")) {
      const dlg = this.s.dialog, m = this.meter(dlg.meterId);
      const list = (this.result(m.id)?.readings || []).filter((x) => x.id !== dlg.r.id);
      const prev = list.filter((x) => x.ts <= `${dlg.r.date}T${dlg.r.time || "12:00"}`).pop();
      const v = parseNum(dlg.r.value);
      const lower = prev && !dlg.r.swap && !Number.isNaN(v) && v < prev.value;
      const row = this.q(".layer .delta-row"); if (row) row.innerHTML = this.readingDelta(m, prev, v, dlg.r.date, lower);
      this.q(".layer .input.big")?.classList.toggle("invalid", !!lower);
      this.q('.layer [data-act="save-reading"]')?.toggleAttribute("disabled", Number.isNaN(v));
    } else if (path === "dialog.search") {
      const pos = el.selectionStart;
      this.renderLayer();
      const inp = this.q('.layer [data-bind="dialog.search"]');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    }
  }

  renderSavebar() {
    const main = this.q("main");
    if (this.s.tab === "settings" || this.s.view === "new") {
      const y = window.scrollY;
      const active = this.shadowRoot.activeElement;
      const bind = active?.dataset?.bind, pos = active?.selectionStart;
      main.innerHTML = this.s.view === "new" ? this.viewSettings(true) : this.viewMeter();
      if (bind) { const el = this.q(`[data-bind="${bind}"]`); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) { /* not text */ } } }
      window.scrollTo(0, y);
    }
  }

  rerenderDraft() {
    this.s.dirty = true;
    this.renderSavebar();
  }

  _onKey(e) {
    if (e.key === "Escape") {
      if (this.s.pop) { this.s.pop = null; this.renderLayer(); }
      else if (this.s.dialog) { this.closeDialog(); }
    }
    if (e.key === "Enter" && this.s.dialog?.type === "reading" && e.target.matches?.("input")) this.saveReading();
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("article[data-act]")) { e.preventDefault(); this.go(e.target.dataset.view); }
  }

  closeDialog() { this.s.dialog = null; this._focused = false; this.renderLayer(); }

  async _onClick(e) {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const act = el.dataset.act;
    // A click inside a dialog must not reach the scrim behind it.
    if ((act === "close-dialog" || act === "close-pop") && e.target.closest(".dialog, .pop") && el.classList.contains("scrim")) return;
    e.stopPropagation();
    const d = this.s.draft;
    switch (act) {
      case "go": return this.go(el.dataset.view);
      case "tab": return this.go(this.s.view, el.dataset.tab);
      case "metric": this.s.metric = el.dataset.metric; return this.render();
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
        return this.renderLayer();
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
        const rect = el.getBoundingClientRect();
        const val = this.getPath(el.dataset.path) || isoDate(new Date());
        const x = clamp(rect.left, 8, window.innerWidth - 300);
        const y = rect.bottom + 360 > window.innerHeight ? Math.max(8, rect.top - 366) : rect.bottom + 6;
        this.s.pop = { path: el.dataset.path, month: parseIso(val), x, y };
        return this.renderLayer();
      }
      case "cal-nav": {
        const mo = this.s.pop.month;
        this.s.pop.month = new Date(mo.getFullYear(), mo.getMonth() + Number(el.dataset.d), 1);
        return this.renderLayer();
      }
      case "pick-date": {
        const path = this.s.pop.path;
        this.setPath(path, el.dataset.date);
        this.s.pop = null;
        if (path.startsWith("draft.")) this.rerenderDraft();
        return this.renderLayer();
      }
      case "set": {
        const key = el.dataset.key;
        let v = el.dataset.value;
        if (["period_months"].includes(key)) v = Number(v);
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
      case "add-tariff": {
        const last = d.tariffs[d.tariffs.length - 1] || {};
        d.tariffs.push({ valid_from: isoDate(new Date()), _up: last._up || "", _bp: last._bp || "", _mp: last._mp || "" });
        return this.rerenderDraft();
      }
      case "del-tariff": d.tariffs.splice(Number(el.dataset.i), 1); return this.rerenderDraft();
      case "rm-source": d.sources = d.sources.filter((x) => x !== el.dataset.id); return this.rerenderDraft();
      case "rm-area": d.areas = d.areas.filter((x) => x !== el.dataset.id); return this.rerenderDraft();
      case "toggle-exclude": {
        d.exclude ||= [];
        d.exclude = d.exclude.includes(el.dataset.id) ? d.exclude.filter((x) => x !== el.dataset.id) : [...d.exclude, el.dataset.id];
        return this.rerenderDraft();
      }
      case "pick-sources": return this.openPicker("sources");
      case "pick-areas": return this.openPicker("areas");
      case "pick-temp": return this.openPicker("temp");
      case "pick": {
        const dlg = this.s.dialog;
        if (dlg.multi) {
          dlg.selected.has(el.dataset.id) ? dlg.selected.delete(el.dataset.id) : dlg.selected.add(el.dataset.id);
          return this.renderLayer();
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
        return this.renderLayer();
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
    this.renderLayer();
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
    try {
      const res = await this.ws({ type: "hearth_energy/meter/save", meter: payload });
      this.toast(this.t("saved"));
      this.s.dirty = false;
      this.go(res.meter_id, payload.id ? "settings" : "overview");
    } catch (err) { /* toast shown */ }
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
      const cls = UNIT_CLASS[d.unit];
      const allowed = DEVICE_CLASS_FOR[cls] || [];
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
    this.renderLayer();
  }
}

if (!customElements.get("hearth-energy-panel")) customElements.define("hearth-energy-panel", HearthEnergyPanel);

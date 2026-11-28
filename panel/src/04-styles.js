/* ------------------------------------------------------------------ *
 *  Styles. "Pastel consumer": each meter type has a pale tint with the
 *  dark of its own hue as ink, one large radius stepping down inside,
 *  quiet money polarity. Ground, surface and ink come from the HA theme,
 *  every other tone is mixed from them so light and dark both hold.
 * ------------------------------------------------------------------ */
const PANEL_CSS = `
:host{
  --ground:var(--primary-background-color,#f3f5f7);
  --surface:var(--card-background-color,var(--ha-card-background,#fff));
  --text:var(--primary-text-color,#1b1d1f);
  --muted:color-mix(in srgb,var(--secondary-text-color,#5c6064) 88%,var(--text));
  --well:color-mix(in srgb,var(--text) 4%,var(--surface));
  --field:color-mix(in srgb,var(--text) 6%,var(--surface));
  --field-hover:color-mix(in srgb,var(--text) 9%,var(--surface));
  --active:color-mix(in srgb,var(--text) 9%,var(--surface));
  --border:color-mix(in srgb,var(--text) 11%,var(--surface));
  --rule:color-mix(in srgb,var(--text) 8%,var(--surface));
  --control:color-mix(in srgb,var(--text) 22%,var(--surface));
  --grid:color-mix(in srgb,var(--text) 9%,var(--surface));
  --primary:var(--text);
  --on-primary:var(--surface);
  --focus:var(--primary-color,#1d5fd6);
  --positive:#2f7a45; --negative:#c41c29;
  --pill-positive-bg:#dcfae5; --pill-positive-ink:#04250e;
  --pill-negative-bg:#ffedea; --pill-negative-ink:#831c1e;
  --pill-warning-bg:#fffbeb; --pill-warning-ink:#92400e;
  --pill-neutral-bg:color-mix(in srgb,var(--text) 7%,var(--surface)); --pill-neutral-ink:var(--text);
  --past:color-mix(in srgb,var(--text) 42%,var(--surface));
  --older:color-mix(in srgb,var(--text) 20%,var(--surface));
  --rest:color-mix(in srgb,var(--text) 16%,var(--surface));
  --r-card:20px; --r-inner:10px; --r-small:8px; --r-chip:5px;
  --gap:24px; --pad:24px;
  --font:var(--hearth-font,"Hearth Sans","Figtree",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);
  --float:0 12px 36px rgba(10,10,14,.18),0 2px 8px rgba(10,10,14,.08);
  display:block;min-height:100vh;background:var(--ground);color:var(--text);font-family:var(--font);
  font-size:16px;line-height:1.45;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;
}
:host([dark]){
  --positive:#55c27f; --negative:#f0727c;
  --pill-positive-bg:#17301f; --pill-positive-ink:#7fdca2;
  --pill-negative-bg:#3a1b1f; --pill-negative-ink:#ff9aa1;
  --pill-warning-bg:#33270f; --pill-warning-ink:#f3c26b;
  --float:0 12px 36px rgba(0,0,0,.55),0 2px 8px rgba(0,0,0,.35);
}
/* Meter types: data hue (--kc), pale tile (--ks), ink on the tile (--ki). */
.series{--c1:#2a78d6;--c2:#eb6834;--c3:#1baf7a;--c4:#eda100;--c5:#e87ba4;--c6:#008300;--c7:#6250d6}
:host([dark]) .series{--c1:#3987e5;--c2:#d95926;--c3:#199e70;--c4:#c98500;--c5:#d55181;--c6:#0ca30c;--c7:#9085e9}
.k-electricity{--kc:#b45309;--ks:#fdf0d5;--ki:#6f3800}
.k-gas{--kc:#2a8798;--ks:#d9f1f4;--ki:#0e4f5a}
.k-water{--kc:#1d5fd6;--ks:#dcf1ff;--ki:#0a3a80}
.k-heat{--kc:#be185d;--ks:#fde2ee;--ki:#831843}
.k-oil{--kc:#7c5a2e;--ks:#f1e7d8;--ki:#4a3519}
.k-other{--kc:#4b5563;--ks:#eceff3;--ki:#2d3640}
:host([dark]) .k-electricity{--kc:#e6a443;--ks:color-mix(in srgb,#e6a443 18%,var(--surface));--ki:#ffd89a}
:host([dark]) .k-gas{--kc:#4fb8c9;--ks:color-mix(in srgb,#4fb8c9 18%,var(--surface));--ki:#a9e6ef}
:host([dark]) .k-water{--kc:#6399ee;--ks:color-mix(in srgb,#6399ee 20%,var(--surface));--ki:#bcd5ff}
:host([dark]) .k-heat{--kc:#ec5f9b;--ks:color-mix(in srgb,#ec5f9b 18%,var(--surface));--ki:#ffc1dc}
:host([dark]) .k-oil{--kc:#c79c63;--ks:color-mix(in srgb,#c79c63 18%,var(--surface));--ki:#f0d6b1}
:host([dark]) .k-other{--kc:#9aa4b2;--ks:color-mix(in srgb,#9aa4b2 18%,var(--surface));--ki:#dfe5ee}

*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0;outline:none}
button:focus-visible,input:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
button:disabled{opacity:.5;cursor:default}
.ico{flex:none;display:block}
.num{font-variant-numeric:tabular-nums}
.muted{color:var(--muted)}
.small{font-size:14px}
.meta{font-size:14px;color:var(--muted)}
.unit{font-size:max(13px,.5em);font-weight:500;color:var(--muted);letter-spacing:0;margin-left:4px}
.cents{font-size:max(13px,.6em);font-weight:500;color:var(--muted);letter-spacing:0}
::selection{background:color-mix(in srgb,var(--focus) 28%,transparent)}
*{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--text) 22%,transparent) transparent}
.rot180{transform:rotate(180deg)}
.rot90{transform:rotate(90deg)}

/* ---------- shell ---------- */
.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:6px;height:56px;padding:0 16px 0 4px;background:var(--ground)}
.brand{display:flex;align-items:center;gap:10px;padding-left:8px;font-size:18px;font-weight:600;letter-spacing:-.01em}
.brand .mark{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:var(--text);color:var(--surface)}
.top .spacer{flex:1}
.wrap{max-width:1360px;margin:0 auto;padding:8px 32px 56px}
.meters{display:flex;gap:4px;overflow-x:auto;padding:0 0 20px;scrollbar-width:none}
.meters::-webkit-scrollbar{display:none}
.chip{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px 0 12px;border-radius:99px;font-weight:500;font-size:15px;white-space:nowrap;color:var(--muted);transition:background .15s,color .15s}
.chip:hover{color:var(--text);background:color-mix(in srgb,var(--text) 5%,transparent)}
.chip.sel{background:var(--surface);color:var(--text)}
.chip .dot{width:10px;height:10px;border-radius:50%;background:var(--kc,var(--muted))}
.chip.icon-only{padding:0;width:40px;justify-content:center}

/* ---------- title row ---------- */
.title-row{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin:4px 0 20px}
.title-row .who{display:flex;align-items:center;gap:16px;min-width:0}
h1{font-size:28px;font-weight:600;letter-spacing:-.02em;line-height:1.15;margin:0}
.finding{font-size:16px;color:var(--muted);margin-top:6px;max-width:72ch}
.finding b{color:var(--text);font-weight:600}
.tabs{display:flex;gap:24px;border-bottom:1px solid var(--rule);margin:0 0 var(--gap)}
.tabs button{height:44px;font-size:15px;font-weight:500;color:var(--muted);position:relative}
.tabs button:hover{color:var(--text)}
.tabs button.sel{color:var(--text)}
.tabs button.sel::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;border-radius:2px;background:var(--text)}

/* ---------- grid and cards ---------- */
.grid{display:grid;gap:var(--gap);align-items:start}
.row-3-2{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}
.row-2-1{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}
.row-2{grid-template-columns:repeat(2,minmax(0,1fr))}
.stretch{align-items:stretch}
.stack{display:flex;flex-direction:column;gap:var(--gap)}
.section{margin-top:var(--gap)}
.card{background:var(--surface);border-radius:var(--r-card);padding:var(--pad);min-width:0;position:relative}
.card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:16px}
.card-title{font-size:20px;font-weight:500;letter-spacing:-.01em;line-height:1.25;margin:0}
.card-sub{font-size:14px;color:var(--muted);margin-top:2px}
.tile{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;flex:none;background:var(--ks);color:var(--ki)}
.tile.lg{width:52px;height:52px;border-radius:16px}
.tile.sm{width:32px;height:32px;border-radius:10px}

/* ---------- buttons, pills, fields ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:99px;font-weight:600;font-size:15px;background:var(--field);color:var(--text);transition:background .15s,transform .12s;white-space:nowrap;flex:none}
.btn:hover{background:var(--field-hover)}
.btn:active{transform:scale(.97)}
.btn.primary{background:var(--primary);color:var(--on-primary)}
.btn.primary:hover{background:color-mix(in srgb,var(--primary) 86%,var(--surface))}
.btn.danger{background:transparent;color:var(--negative);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--negative) 45%,transparent)}
.btn.danger:hover{background:color-mix(in srgb,var(--negative) 8%,transparent)}
.btn.sm{height:34px;padding:0 13px;font-size:14px}
.btn.ghost{background:transparent}
.btn.ghost:hover{background:var(--field)}
.ibtn{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--muted);transition:background .15s,color .15s;flex:none}
.ibtn:hover{background:var(--field);color:var(--text)}
.ibtn.sm{width:30px;height:30px}
.pill{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 10px;border-radius:99px;font-size:13px;font-weight:600;white-space:nowrap;flex:none;background:var(--pill-neutral-bg);color:var(--pill-neutral-ink)}
.pill.good{background:var(--pill-positive-bg);color:var(--pill-positive-ink)}
.pill.bad{background:var(--pill-negative-bg);color:var(--pill-negative-ink)}
.pill.warn{background:var(--pill-warning-bg);color:var(--pill-warning-ink)}
.pill.kind{background:var(--ks);color:var(--ki)}
.seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:99px;background:var(--field);align-self:flex-start}
.seg button{display:flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 13px;border-radius:99px;font-size:14px;font-weight:500;color:var(--muted);transition:background .15s,color .15s;white-space:nowrap}
.seg button:hover{color:var(--text)}
.seg button.sel{background:var(--surface);color:var(--text);box-shadow:0 1px 2px rgba(10,10,14,.14)}
.field{display:flex;flex-direction:column;gap:8px;min-width:0}
.field > .lbl{font-size:14px;font-weight:500}
.field > .seg,.field > .stepper{align-self:flex-start}
.lbl{font-size:14px;font-weight:500;color:var(--text)}
.input{display:flex;align-items:center;gap:8px;height:42px;padding:0 6px 0 14px;border-radius:var(--r-inner);background:var(--field);box-shadow:inset 0 0 0 1px var(--border);transition:box-shadow .15s,background .15s;min-width:0}
.input:hover{background:var(--field-hover)}
.input:focus-within{box-shadow:inset 0 0 0 2px var(--focus)}
.input input{flex:1;min-width:0;border:0;background:none;font:inherit;font-size:16px;color:var(--text);outline:none;height:100%;font-variant-numeric:tabular-nums}
.input input::placeholder,.textarea::placeholder{color:var(--muted);opacity:.8}
.input .suffix{color:var(--muted);font-size:14px;white-space:nowrap;padding-right:8px}
.input .ibtn{width:32px;height:32px}
.input.big{height:60px}
.input.big input{font-size:28px;font-weight:600;letter-spacing:-.02em}
.input.invalid{box-shadow:inset 0 0 0 2px var(--negative)}
button.input{width:100%;text-align:left;font-weight:500;cursor:pointer;padding-right:14px}
button.input .ico{color:var(--muted)}
button.input .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.textarea{width:100%;min-height:140px;resize:vertical;border:0;border-radius:var(--r-inner);background:var(--field);box-shadow:inset 0 0 0 1px var(--border);padding:12px 14px;font:inherit;font-variant-numeric:tabular-nums;color:var(--text);outline:none;line-height:1.6}
.textarea:focus{box-shadow:inset 0 0 0 2px var(--focus)}
.row{display:flex;align-items:center;gap:12px}
.row.wrap-ok{flex-wrap:wrap}
.row.between{justify-content:space-between}
.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px}
.switch{width:40px;height:24px;border-radius:99px;background:var(--control);position:relative;transition:background .2s;flex:none}
.switch::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .2s ease-out}
.switch.on{background:var(--positive)}
.switch.on::after{transform:translateX(16px)}
.stepper{display:inline-flex;align-items:center;gap:2px;height:42px;padding:4px;border-radius:var(--r-inner);background:var(--field);box-shadow:inset 0 0 0 1px var(--border)}
.stepper button{width:34px;height:34px;border-radius:8px;display:grid;place-items:center;color:var(--muted)}
.stepper button:hover{background:var(--surface);color:var(--text)}
.stepper .sv{min-width:84px;text-align:center;font-weight:600;font-size:15px}
.toggle-row{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px}
.toggle-row .t{font-size:15px;font-weight:500}

/* ---------- figures ---------- */
.figure{font-size:36px;font-weight:600;letter-spacing:-.03em;line-height:1.05}
.figure.md{font-size:32px}
.figure.sm{font-size:24px}
.figure.good{color:var(--positive)}
.figure.bad{color:var(--negative)}
.figline{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:6px}
.facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.facts .k{font-size:14px;color:var(--muted)}
.facts .v{font-size:17px;font-weight:600;margin-top:4px;white-space:nowrap}
.facts .s{font-size:13px;color:var(--muted);margin-top:2px}
.kv{display:flex;flex-direction:column;background:var(--well);border-radius:var(--r-inner);padding:6px 14px}
.kv .it{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:38px;font-size:15px}
.kv .it span:first-child{color:var(--muted)}
.kv .it b{font-weight:600}
.kv .it + .it{border-top:1px solid var(--rule)}

/* settlement bar: what the bill will be against what is paid */
.settle{display:flex;flex-direction:column;gap:8px;margin-top:18px}
.settle .track{position:relative;height:14px;border-radius:99px;background:var(--well);overflow:hidden}
.settle .seg-paid{position:absolute;top:0;bottom:0;left:0;background:var(--text);border-radius:99px 0 0 99px}
.settle .seg-due{position:absolute;top:0;bottom:0;background:color-mix(in srgb,var(--text) 26%,var(--surface))}
.settle .seg-gap{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(135deg,var(--negative) 0 3px,transparent 3px 7px);opacity:.75}
.settle .seg-extra{position:absolute;top:0;bottom:0;background:color-mix(in srgb,var(--positive) 35%,var(--surface))}
.settle .tick{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1.5px;border-radius:2px;background:var(--kc)}
.settle .ends{display:flex;justify-content:space-between;gap:12px;font-size:14px;color:var(--muted)}
.settle .ends b{color:var(--text);font-weight:600}
.settle .legend{display:flex;flex-wrap:wrap;gap:6px 16px}
.legend{display:flex;flex-wrap:wrap;gap:6px 16px}
.legend .it{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--muted);white-space:nowrap}
.key{width:10px;height:10px;border-radius:3px;flex:none}
.key.line{height:3px;width:16px;border-radius:2px}
.key.dash{height:0;width:16px;border-top:2px dashed var(--kc);border-radius:0;background:none!important}
.key.pale{opacity:.4}
.key.hatch{background:repeating-linear-gradient(135deg,var(--negative) 0 2px,transparent 2px 4px)!important}
.progress{display:flex;flex-direction:column;gap:6px}
.bar-track{height:6px;border-radius:99px;background:var(--well);overflow:hidden}
.bar-fill{height:100%;border-radius:99px;background:var(--text)}
.notice{display:flex;align-items:center;gap:16px;padding:16px 20px;border-radius:var(--r-card);background:var(--ks);color:var(--ki);margin-bottom:var(--gap)}
.notice{flex-wrap:wrap}
.notice .grow{flex:1 1 240px;min-width:0}
.notice b{font-weight:600}
.notice .figure{color:inherit;font-size:26px}
.warnbox{display:flex;gap:10px;align-items:center;padding:12px 16px;border-radius:var(--r-inner);background:var(--pill-warning-bg);color:var(--pill-warning-ink);font-size:15px;font-weight:500;margin-bottom:var(--gap)}

/* ---------- meter cards ---------- */
.meter-card{display:flex;flex-direction:column;gap:20px;cursor:pointer;transition:box-shadow .15s}
.meter-card:hover{box-shadow:0 0 0 1px var(--border)}
.mc-head{display:flex;align-items:center;gap:14px}
.mc-head .grow{flex:1;min-width:0}
.mc-head .name{font-size:18px;font-weight:600;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mc-head .meta{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mc-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:14px;color:var(--muted);padding-top:16px;border-top:1px solid var(--rule)}
.empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:56px 24px;text-align:center}
.empty .t{font-size:18px;font-weight:600}

/* ---------- charts ---------- */
.chart-slot{min-height:200px;position:relative}
svg.chart{display:block;overflow:visible;touch-action:pan-y;font-family:var(--font)}
svg.chart .grid{stroke:var(--grid);stroke-width:1;shape-rendering:crispEdges}
svg.chart .base{stroke:color-mix(in srgb,var(--text) 22%,var(--surface));stroke-width:1;shape-rendering:crispEdges}
svg.chart .tick{fill:var(--muted);font-size:12px;font-weight:500}
svg.chart .endlbl{font-size:12px;font-weight:600;fill:var(--text)}
svg.chart .endlbl.sub{font-weight:500;fill:var(--muted)}
svg.chart .ann{font-size:12px;font-weight:500;fill:var(--muted)}
svg.chart .ln{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
svg.chart .ln.thin{stroke-width:1.5}
svg.chart .ln.dash{stroke-dasharray:5 5}
svg.chart .area{opacity:.12}
svg.chart .dot{stroke:var(--surface);stroke-width:2}
svg.chart .bar.est{opacity:.45}
svg.chart .cross{stroke:color-mix(in srgb,var(--text) 40%,transparent);stroke-width:1}
svg.chart .marker{stroke:color-mix(in srgb,var(--text) 45%,transparent);stroke-width:1;stroke-dasharray:3 3}
svg.chart .bandhl{fill:color-mix(in srgb,var(--text) 5%,transparent)}
.tooltip{position:fixed;left:0;top:0;z-index:30;pointer-events:none;background:var(--surface);color:var(--text);border-radius:12px;padding:10px 12px;box-shadow:var(--float);min-width:180px;font-size:14px}
.tt-title{font-weight:600;margin-bottom:4px}
.tt-row{display:grid;grid-template-columns:10px 1fr auto;gap:8px;align-items:center;line-height:1.75}
.tt-row .key{width:10px;height:10px}
.tt-row .key.none{background:transparent}
.tt-row.est .key{opacity:.4}
.tt-l{color:var(--muted)}
.tt-v{font-weight:600;text-align:right}
.tt-foot{margin-top:4px;color:var(--muted);font-size:13px}
.barlist{display:flex;flex-direction:column;gap:14px}
.barlist .it{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:baseline}
.barlist .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}
.barlist .val{font-size:15px;font-weight:600;text-align:right}
.barlist .val .muted{font-weight:500;font-size:13px;margin-left:6px}
.barlist .bar{grid-column:1/-1;height:4px;border-radius:99px;background:var(--well)}
.barlist .bar > i{display:block;height:100%;border-radius:99px;background:var(--past)}
.barlist .it.top .bar > i{background:var(--kc)}
.plist{display:flex;flex-direction:column}
.plist .it{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:12px 0}
.plist .it + .it{border-top:1px solid var(--rule)}
button.it{width:100%;text-align:left;border-radius:var(--r-small);margin:0 -10px;padding:12px 10px;width:calc(100% + 20px);transition:background .15s}
button.it:hover{background:var(--well)}
button.it.sel{background:var(--ks)}
button.it.sel .l2,button.it.sel .r2{color:var(--ki)}
.plist button.it + button.it{border-top:0}
.pfacts{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px;margin-bottom:20px}
.pfacts .k{font-size:14px;color:var(--muted)}
.pfacts .v{font-size:20px;font-weight:600;margin-top:4px;white-space:nowrap}
.monthgrid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
.monthgrid button{height:40px;border-radius:var(--r-small);background:var(--field);box-shadow:inset 0 0 0 1px var(--border);font-size:14px;font-weight:500;color:var(--muted);transition:background .15s,color .15s}
.monthgrid button:hover{color:var(--text);background:var(--field-hover)}
.monthgrid button.on{background:var(--text);color:var(--surface);box-shadow:none}
.paylist{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px 16px}
.paylist .it{display:flex;justify-content:space-between;gap:8px;font-size:14px;padding:6px 0;border-bottom:1px solid var(--rule)}
.paylist .it span:first-child{color:var(--muted)}
.plist .l1{font-size:15px;font-weight:600;display:flex;align-items:center;gap:8px}
.plist .l2{font-size:13px;color:var(--muted)}
.plist .r1{font-size:15px;font-weight:600;text-align:right}
.plist .r2{font-size:13px;color:var(--muted);text-align:right}
.signed.good{color:var(--positive)} .signed.bad{color:var(--negative)}

/* ---------- tables ---------- */
.table{width:100%;border-collapse:collapse}
.table th{font-size:13px;font-weight:500;color:var(--muted);text-align:left;padding:0 12px 10px}
.table td{padding:0 12px;height:52px;border-top:1px solid var(--rule);white-space:nowrap;font-size:15px}
.table .r{text-align:right}
.table td.note{white-space:normal;color:var(--muted);max-width:280px}
.table td.act{width:84px;text-align:right}
.table td.act .row{gap:2px;justify-content:flex-end}
.table tr:hover td{background:color-mix(in srgb,var(--text) 2.5%,transparent)}
.scroll-x{overflow-x:auto;margin:0 -12px}

/* ---------- settings ---------- */
.set-row{display:grid;grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:32px;padding:32px 0;border-top:1px solid var(--rule)}
.set-row:first-child{border-top:0;padding-top:8px}
.set-row .about .t{font-size:18px;font-weight:600;margin-top:6px}
.set-row .about .d{font-size:14px;color:var(--muted);margin-top:6px;max-width:40ch}
.set-row .panel{background:var(--surface);border-radius:var(--r-card);padding:var(--pad);display:flex;flex-direction:column;gap:20px;min-width:0}
.tariff{display:flex;flex-direction:column;gap:16px;padding:16px;border-radius:14px;background:var(--well)}
.tariff .head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.echip{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 4px 0 12px;border-radius:99px;background:var(--field);font-size:14px;font-weight:500;max-width:100%}
.echip > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.echip .ibtn{width:28px;height:28px}
.echip.off{background:transparent;box-shadow:inset 0 0 0 1px var(--border);color:var(--muted)}
.echip.off > span{text-decoration:line-through}
.subhead{font-size:14px;font-weight:500;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:34px}
.savebar{position:sticky;bottom:16px;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:24px;padding:10px 10px 10px 22px;border-radius:99px;background:var(--primary);color:var(--on-primary);box-shadow:var(--float)}
.savebar .btn{background:color-mix(in srgb,var(--on-primary) 14%,transparent);color:var(--on-primary)}
.savebar .btn.primary{background:var(--on-primary);color:var(--primary)}

/* ---------- layer: dialogs, popovers, toast ---------- */
.scrim{position:fixed;inset:0;z-index:20;background:rgba(10,10,14,.42);display:flex;align-items:center;justify-content:center;padding:16px}
.scrim.anim{animation:fade .15s ease-out}
.scrim.anim .dialog{animation:rise .18s ease-out}
.dialog{width:min(480px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--surface);border-radius:24px;padding:24px;box-shadow:var(--float);display:flex;flex-direction:column;gap:18px}
.dialog.wide{width:min(560px,100%)}
.dialog .dh{display:flex;align-items:center;gap:12px}
.dialog .dh .grow{flex:1;min-width:0;font-size:18px;font-weight:600}
.dialog .actions{display:flex;justify-content:flex-end;gap:8px;margin-top:4px}
.ref{display:flex;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:var(--r-inner);background:var(--well);font-size:15px}
.list{display:flex;flex-direction:column;gap:2px;max-height:min(420px,55vh);overflow:auto;margin:0 -8px}
.list button{display:flex;align-items:center;gap:12px;min-height:54px;padding:6px 10px;border-radius:12px;text-align:left}
.list button:hover{background:var(--field)}
.list button .grow{flex:1;min-width:0}
.list button .grow > div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.list .sub{font-size:13px;color:var(--muted)}
.check{width:22px;height:22px;border-radius:7px;display:grid;place-items:center;box-shadow:inset 0 0 0 1.5px var(--control);color:transparent;flex:none;transition:background .15s}
.check.on{background:var(--text);box-shadow:none;color:var(--surface)}
.pop{position:fixed;z-index:25;background:var(--surface);border-radius:18px;padding:14px;box-shadow:var(--float);width:300px}
.cal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.cal-title{height:36px;padding:0 12px;border-radius:10px;font-weight:600;font-size:15px}
.cal-title:hover{background:var(--field)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.cal.months{grid-template-columns:repeat(3,1fr);gap:6px}
.cal .wd{font-size:12px;color:var(--muted);text-align:center;height:26px;line-height:26px}
.cal button{height:36px;border-radius:10px;font-weight:500;font-size:14px}
.cal.months button{height:48px}
.cal button:hover{background:var(--field)}
.cal button.out{color:var(--muted);opacity:.6}
.cal button.today{box-shadow:inset 0 0 0 1.5px var(--border)}
.cal button.sel{background:var(--text);color:var(--surface)}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:40;background:var(--primary);color:var(--on-primary);padding:0 18px;height:44px;display:flex;align-items:center;gap:10px;border-radius:99px;font-weight:600;box-shadow:var(--float)}
.toast.bad{background:var(--negative);color:#fff}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

@media (max-width:1100px){
  .pfacts{grid-template-columns:repeat(3,minmax(0,1fr))}
  .row-3-2,.row-2-1{grid-template-columns:minmax(0,1fr)}
  .set-row{grid-template-columns:minmax(0,1fr);gap:16px}
}
@media (max-width:760px){
  :host{--gap:16px;--pad:18px}
  .wrap{padding:4px 16px 40px}
  .row-2{grid-template-columns:minmax(0,1fr)}
  h1{font-size:24px}
  .figure{font-size:32px}
  .title-row{flex-direction:column;align-items:stretch}
  .title-row > .btn{align-self:flex-start}
  .facts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .pfacts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .tabs{gap:18px}
  .card-head{flex-direction:column;gap:10px}
  .card-head > .pill{align-self:flex-start}
}
`;

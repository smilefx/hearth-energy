/* ------------------------------------------------------------------ *
 *  Styles. Tokens follow Hearth (font, radius, surfaces), chart colors
 *  follow the validated categorical palette (light and dark steps).
 * ------------------------------------------------------------------ */
const PANEL_CSS = `
:host{
  --h-accent:var(--hearth-accent,var(--primary-color,#2a78d6));
  --h-bg:var(--hearth-bg,var(--primary-background-color,#f4f4f1));
  --h-surface:var(--hearth-surface,var(--card-background-color,#fff));
  --h-surface-2:var(--hearth-surface-2,var(--secondary-background-color,#efefec));
  --h-ink:var(--hearth-text,var(--primary-text-color,#141416));
  --h-text-2:var(--hearth-text-2,var(--secondary-text-color,#62626a));
  --h-muted:color-mix(in srgb,var(--h-text-2) 70%,transparent);
  --h-line:color-mix(in srgb,var(--h-ink) 9%,transparent);
  --h-radius:var(--hearth-radius,22px);
  --h-radius-s:14px;
  --h-radius-xs:10px;
  --h-font:var(--hearth-font,"Hearth Sans","Figtree",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);
  --h-float:0 12px 36px rgba(10,10,14,.20),0 2px 8px rgba(10,10,14,.08);
  --good:#0f8a3c; --good-bg:color-mix(in srgb,#0f8a3c 12%,transparent);
  --bad:#c93534; --bad-bg:color-mix(in srgb,#c93534 11%,transparent);
  --warn:#a76500; --warn-bg:color-mix(in srgb,#eda100 18%,transparent);
  --s1:#2a78d6; --s2:#eb6834; --s3:#1baf7a; --s4:#eda100; --s5:#e87ba4; --s6:#008300; --s7:#6250d6; --s8:#e34948;
  --s-rest:color-mix(in srgb,var(--h-ink) 22%,var(--h-surface));
  --s-old:color-mix(in srgb,var(--h-ink) 18%,var(--h-surface));
  --k-electricity:#eda100; --k-gas:#eb6834; --k-water:#2a78d6; --k-heat:#e34948; --k-oil:#6250d6; --k-other:#1baf7a;
  display:block;min-height:100vh;background:var(--h-bg);font-family:var(--h-font);color:var(--h-ink);
  font-size:14px;line-height:1.4;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;
}
:host([dark]){
  --good:#3fbf6e; --good-bg:color-mix(in srgb,#3fbf6e 16%,transparent);
  --bad:#ef6b6a; --bad-bg:color-mix(in srgb,#ef6b6a 16%,transparent);
  --warn:#e0a630; --warn-bg:color-mix(in srgb,#c98500 22%,transparent);
  --s1:#3987e5; --s2:#d95926; --s3:#199e70; --s4:#c98500; --s5:#d55181; --s6:#0ca30c; --s7:#9085e9; --s8:#e66767;
  --h-float:0 12px 36px rgba(0,0,0,.5),0 2px 8px rgba(0,0,0,.3);
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0;outline:none}
button:focus-visible,input:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--h-accent);outline-offset:2px}
button:disabled{opacity:.45;cursor:default}
.ico{flex:none;display:block}
.lbl{font-size:12px;font-weight:500;color:var(--h-text-2);line-height:1.3}
.ttl{font-size:16px;font-weight:600;letter-spacing:-.01em;line-height:1.25}
.h2{font-size:15px;font-weight:600;line-height:1.25}
.muted{color:var(--h-text-2)}
.num{font-variant-numeric:tabular-nums}
::selection{background:color-mix(in srgb,var(--h-accent) 28%,transparent)}
*{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--h-ink) 22%,transparent) transparent}

/* ---------- frame ---------- */
.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;height:56px;padding:0 16px 0 8px;background:var(--h-bg)}
.top .ttl{font-size:20px;font-weight:650;letter-spacing:-.02em;padding-left:8px}
.top .spacer{flex:1}
.wrap{max-width:1240px;margin:0 auto;padding:4px 24px 48px}
.meters{display:flex;gap:6px;overflow-x:auto;padding:2px 0 18px;scrollbar-width:none}
.meters::-webkit-scrollbar{display:none}
.chip{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px 0 12px;border-radius:99px;background:var(--h-surface);font-weight:600;font-size:14px;white-space:nowrap;color:var(--h-text-2);transition:background .15s,color .15s}
.chip:hover{color:var(--h-ink)}
.chip.sel{background:var(--h-ink);color:var(--h-surface)}
.chip.icon-only{padding:0;width:38px;justify-content:center}
.chip .dotk{width:8px;height:8px;border-radius:50%}

.grid{display:grid;gap:16px}
.g-meters{grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}
.g-kpi{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.g-2{grid-template-columns:repeat(auto-fit,minmax(420px,1fr))}
.section{margin-top:28px}
.section > .h2{margin:0 4px 10px}
.card{background:var(--h-surface);border-radius:var(--h-radius);padding:20px;position:relative;min-width:0}
.card.tight{padding:16px}
.card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}
.card-head .sub{margin-top:2px}

/* ---------- buttons, pills, fields ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:99px;font-weight:600;font-size:14px;background:var(--h-surface-2);color:var(--h-ink);transition:background .15s,transform .12s;white-space:nowrap}
.btn:hover{background:color-mix(in srgb,var(--h-ink) 10%,var(--h-surface-2))}
.btn:active{transform:scale(.97)}
.btn.primary{background:var(--h-ink);color:var(--h-surface)}
.btn.primary:hover{background:color-mix(in srgb,var(--h-ink) 86%,var(--h-surface))}
.btn.danger{background:var(--bad-bg);color:var(--bad)}
.btn.sm{height:34px;padding:0 12px;font-size:13px}
.btn.ghost{background:transparent}
.btn.ghost:hover{background:var(--h-surface-2)}
.ibtn{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--h-text-2);transition:background .15s,color .15s;flex:none}
.ibtn:hover{background:var(--h-surface-2);color:var(--h-ink)}
.pill{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap;background:var(--h-surface-2);color:var(--h-text-2)}
.pill.good{background:var(--good-bg);color:var(--good)}
.pill.bad{background:var(--bad-bg);color:var(--bad)}
.pill.warn{background:var(--warn-bg);color:var(--warn)}
.seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:21px;background:var(--h-surface-2)}
.seg button{display:flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 12px;border-radius:99px;font-size:13px;font-weight:600;color:var(--h-text-2);transition:background .15s,color .15s;white-space:nowrap}
.seg button:hover{color:var(--h-ink)}
.seg button.sel{background:var(--h-surface);color:var(--h-ink);box-shadow:0 1px 3px rgba(10,10,14,.12)}
.field{display:flex;flex-direction:column;gap:6px;min-width:0}
.field > .lbl{padding-left:2px}
.field > .seg,.field > .stepper{align-self:flex-start}
.input{display:flex;align-items:center;gap:8px;height:44px;padding:0 14px;border-radius:var(--h-radius-xs);background:var(--h-surface-2);transition:box-shadow .15s;min-width:0}
.input:focus-within{box-shadow:inset 0 0 0 2px var(--h-accent)}
.input input{flex:1;min-width:0;border:0;background:none;font:inherit;color:var(--h-ink);outline:none;height:100%;font-variant-numeric:tabular-nums}
.input input::placeholder,.textarea::placeholder{color:var(--h-muted)}
.input .suffix{color:var(--h-text-2);font-size:13px;white-space:nowrap}
.input.big{height:56px}
.input.big input{font-size:24px;font-weight:600;letter-spacing:-.02em}
.input.invalid{box-shadow:inset 0 0 0 2px var(--bad)}
button.input{width:100%;text-align:left;font-weight:500;cursor:pointer}
button.input:hover{background:color-mix(in srgb,var(--h-ink) 7%,var(--h-surface-2))}
button.input .ico{color:var(--h-text-2)}
.textarea{width:100%;min-height:132px;resize:vertical;border:0;border-radius:var(--h-radius-xs);background:var(--h-surface-2);padding:12px 14px;font:inherit;font-variant-numeric:tabular-nums;color:var(--h-ink);outline:none;line-height:1.6}
.textarea:focus{box-shadow:inset 0 0 0 2px var(--h-accent)}
.row{display:flex;align-items:center;gap:12px}
.row.wrap-ok{flex-wrap:wrap}
.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px 14px}
.switch{width:44px;height:26px;border-radius:99px;background:color-mix(in srgb,var(--h-ink) 16%,transparent);position:relative;transition:background .2s;flex:none}
.switch::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .2s ease-out}
.switch.on{background:var(--h-accent)}
.switch.on::after{transform:translateX(18px)}
.stepper{display:inline-flex;align-items:center;gap:2px;height:44px;padding:4px;border-radius:var(--h-radius-xs);background:var(--h-surface-2)}
.stepper button{width:36px;height:36px;border-radius:8px;display:grid;place-items:center;color:var(--h-text-2)}
.stepper button:hover{background:var(--h-surface);color:var(--h-ink)}
.stepper .sv{min-width:64px;text-align:center;font-weight:600}
.toggle-row{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px}

/* ---------- meter cards ---------- */
.badge{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;flex:none;color:var(--h-ink);background:color-mix(in srgb,var(--kc) 22%,var(--h-surface))}
.badge.sm{width:32px;height:32px;border-radius:10px}
.meter-card{display:flex;flex-direction:column;gap:18px;cursor:pointer;transition:transform .15s}
.meter-card:hover{transform:translateY(-1px)}
.mc-head{display:flex;align-items:center;gap:12px}
.mc-head .grow{flex:1;min-width:0}
.mc-head .ttl,.mc-head .lbl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.big{font-size:34px;font-weight:650;letter-spacing:-.035em;line-height:1}
.big.md{font-size:26px}
.figure{display:flex;flex-direction:column;gap:6px}
.figure .line{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mini{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.mini .v{font-size:15px;font-weight:600;margin-top:3px;white-space:nowrap}
.progress{display:flex;flex-direction:column;gap:6px}
.bar-track{height:8px;border-radius:99px;background:var(--h-surface-2);overflow:hidden}
.bar-fill{height:100%;border-radius:99px;background:var(--h-ink)}
.progress .ends{display:flex;justify-content:space-between}
.empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:64px 24px;text-align:center}
.empty .badge{width:64px;height:64px;border-radius:20px}

/* ---------- KPI ---------- */
.kpi{display:flex;flex-direction:column;gap:10px}
.kpi .sub{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.vs{display:flex;flex-direction:column;gap:8px;margin-top:2px}
.vs .vrow{display:grid;grid-template-columns:72px 1fr auto;gap:10px;align-items:center}
.vs .bar-track{height:10px}
.legend{display:flex;flex-wrap:wrap;gap:6px 14px}
.legend .it{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:500;color:var(--h-text-2)}
.key{width:10px;height:10px;border-radius:3px;flex:none}
.key.line{height:3px;border-radius:2px;width:14px}
.key.est{opacity:.4}

/* ---------- charts ---------- */
.chart-slot{min-height:180px;position:relative}
svg.chart{display:block;overflow:visible;touch-action:pan-y}
svg.chart .grid{stroke:var(--h-line);stroke-width:1}
svg.chart .tick{fill:var(--h-text-2);font-size:11px;font-weight:500}
svg.chart .ln{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
svg.chart .ln.faint{stroke-width:1.5;opacity:.9}
svg.chart .ln.dash{stroke-dasharray:4 5;opacity:.85}
svg.chart .area{opacity:.1}
svg.chart .dot{stroke:var(--h-surface);stroke-width:2}
svg.chart .bar.est{opacity:.38}
svg.chart .cross,svg.chart .marker{stroke:color-mix(in srgb,var(--h-ink) 35%,transparent);stroke-width:1}
svg.chart .bandhl{fill:color-mix(in srgb,var(--h-ink) 5%,transparent)}
.tooltip{position:fixed;left:0;top:0;z-index:30;pointer-events:none;background:var(--h-surface);color:var(--h-ink);border-radius:12px;padding:10px 12px;box-shadow:var(--h-float);min-width:170px;font-size:13px}
.tt-title{font-weight:600;margin-bottom:6px}
.tt-row{display:grid;grid-template-columns:10px 1fr auto;gap:8px;align-items:center;line-height:1.7}
.tt-row .key{width:10px;height:10px}
.tt-row .key.none{background:transparent}
.tt-row.est .key{opacity:.4}
.tt-l{color:var(--h-text-2)}
.tt-v{font-weight:600;text-align:right}
.tt-foot{margin-top:6px;color:var(--h-text-2);font-size:12px}
.split{display:flex;height:14px;gap:2px;border-radius:99px;overflow:hidden;margin:4px 0 14px}
.split > div{height:100%}
.split-list{display:grid;gap:2px}
.split-list .it{display:grid;grid-template-columns:10px 1fr auto 52px;gap:10px;align-items:center;min-height:30px}
.split-list .it span:nth-child(2){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* ---------- tables ---------- */
.table{width:100%;border-collapse:collapse}
.table th{font-size:12px;font-weight:500;color:var(--h-text-2);text-align:left;padding:0 10px 8px}
.table td{padding:0 10px;height:46px;border-top:1px solid var(--h-line);white-space:nowrap}
.table .r{text-align:right}
.table tr.cur td{font-weight:600}
.table td.note{white-space:normal;color:var(--h-text-2);max-width:260px}
.table td.act{width:84px;text-align:right}
.table td.act .row{gap:2px;justify-content:flex-end}
.table tr:hover td.act .ibtn{color:var(--h-ink)}
.scroll-x{overflow-x:auto;margin:0 -10px}
.signed.good{color:var(--good)} .signed.bad{color:var(--bad)}

/* ---------- settings ---------- */
.settings{display:grid;grid-template-columns:repeat(auto-fit,minmax(460px,1fr));gap:16px;align-items:start}
.settings .card{display:flex;flex-direction:column;gap:18px}
.tariff{display:flex;flex-direction:column;gap:14px;padding:16px;border-radius:16px;background:color-mix(in srgb,var(--h-surface-2) 55%,var(--h-surface))}
.tariff .head{display:flex;align-items:center;justify-content:space-between}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.echip{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 6px 0 12px;border-radius:99px;background:var(--h-surface-2);font-size:13px;font-weight:500;max-width:100%}
.echip > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.echip .ibtn{width:26px;height:26px}
.echip.off{opacity:.5;text-decoration:line-through}
.savebar{position:sticky;bottom:16px;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:20px;padding:10px 10px 10px 20px;border-radius:99px;background:var(--h-ink);color:var(--h-surface);box-shadow:var(--h-float)}
.savebar .btn{background:color-mix(in srgb,var(--h-surface) 14%,transparent);color:var(--h-surface)}
.savebar .btn.primary{background:var(--h-surface);color:var(--h-ink)}
.warnbox{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:var(--warn-bg);color:var(--warn);font-weight:500;margin-bottom:16px}

/* ---------- layer: dialogs, popovers, toast ---------- */
.scrim{position:fixed;inset:0;z-index:20;background:rgba(10,10,14,.38);display:flex;align-items:center;justify-content:center;padding:16px;animation:fade .15s ease-out}
.dialog{width:min(480px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--h-surface);border-radius:24px;padding:22px;box-shadow:var(--h-float);display:flex;flex-direction:column;gap:18px;animation:rise .18s ease-out}
.dialog.wide{width:min(560px,100%)}
.dialog .dh{display:flex;align-items:center;gap:12px}
.dialog .dh .grow{flex:1;min-width:0}
.dialog .actions{display:flex;justify-content:flex-end;gap:8px;margin-top:4px}
.ref{display:flex;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:14px;background:var(--h-surface-2)}
.list{display:flex;flex-direction:column;gap:2px;max-height:380px;overflow:auto;margin:0 -6px}
.list button{display:flex;align-items:center;gap:12px;min-height:50px;padding:6px 10px;border-radius:12px;text-align:left}
.list button:hover{background:var(--h-surface-2)}
.list button .grow{flex:1;min-width:0}
.list button .grow > div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.check{width:22px;height:22px;border-radius:7px;display:grid;place-items:center;background:var(--h-surface-2);color:transparent;flex:none;transition:background .15s}
.check.on{background:var(--h-accent);color:#fff}
.pop{position:fixed;z-index:25;background:var(--h-surface);border-radius:18px;padding:14px;box-shadow:var(--h-float);width:292px;animation:rise .14s ease-out}
.cal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.cal .wd{font-size:11px;color:var(--h-text-2);text-align:center;height:24px;line-height:24px}
.cal button{height:36px;border-radius:10px;font-weight:500;font-size:13px}
.cal button:hover{background:var(--h-surface-2)}
.cal button.out{color:var(--h-muted)}
.cal button.today{box-shadow:inset 0 0 0 1.5px var(--h-line)}
.cal button.sel{background:var(--h-ink);color:var(--h-surface)}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:40;background:var(--h-ink);color:var(--h-surface);padding:0 18px;height:44px;display:flex;align-items:center;gap:10px;border-radius:99px;font-weight:600;box-shadow:var(--h-float);animation:rise .18s ease-out}
.toast.bad{background:var(--bad);color:#fff}
.rot180{transform:rotate(180deg)}
.rot90{transform:rotate(90deg)}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.toast{animation:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

@media (max-width:720px){
  .wrap{padding:4px 12px 40px}
  .g-2,.settings{grid-template-columns:1fr}
  .g-meters{grid-template-columns:1fr}
  .g-kpi{grid-template-columns:1fr 1fr;gap:10px}
  .g-kpi > .card:first-child{grid-column:1/-1}
  .g-kpi .big.md{font-size:22px}
  .g-kpi .card{padding:14px}
  .card{padding:16px}
  .big{font-size:30px}
  .top{padding-right:8px}
  .hide-narrow{display:none}
}
`;

// Surfaces and text follow dsh's theme tokens. Load and memory each have one
// colour everywhere (--dhw-load, --dhw-mem, set in prefs.ts). Amber and red
// appear only with a word saying what is wrong.

export const CSS = `
.dhw{--dhw-accent:var(--dsw-alias-state-business-primary,#257de0);--dhw-warn:#8a5a00;--dhw-bad:#c62828;
 --dhw-text:var(--dsw-alias-label-primary,#1c1c1e);--dhw-dim:var(--dsw-alias-label-secondary,#5f6068);
 --dhw-card:var(--dsw-alias-bg-layer-1,#fff);--dhw-line:var(--dsw-alias-border-l2,rgba(0,0,0,.1));--dhw-track:rgba(127,127,135,.2);
 box-sizing:border-box;color:var(--dhw-text);font:13px/1.45 var(--dsw-font-family,system-ui,sans-serif);font-variant-numeric:tabular-nums}
body[data-ds-dark-theme] .dhw{--dhw-accent:var(--dsw-alias-state-business-primary,#338ced);--dhw-warn:#e0a030;--dhw-bad:#ff7b72;
 --dhw-text:var(--dsw-alias-label-primary,#f2f2f4);--dhw-dim:var(--dsw-alias-label-secondary,#a8a9b2);
 --dhw-card:var(--dsw-alias-bg-layer-1,#232324);--dhw-line:var(--dsw-alias-border-l2,rgba(255,255,255,.12))}
.dhw *{box-sizing:border-box}
.dhw-panel{height:100%;overflow-y:auto;padding:16px;container-type:inline-size}
.dhw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px;max-width:1400px;margin:0 auto}
.dhw-card{container:dhw-card/inline-size;background:var(--dhw-card);border:1px solid var(--dhw-line);border-radius:12px;padding:14px 16px;min-width:0;display:flex;flex-direction:column;gap:12px}
.dhw-head{display:flex;align-items:baseline;gap:8px;min-width:0}
.dhw-name{font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.dhw-sub{color:var(--dhw-dim);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.dhw-end{margin-left:auto;flex:none}
button.dhw-name{all:unset;box-sizing:border-box;cursor:text;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;border-radius:4px}
button.dhw-name:hover{text-decoration:underline dotted;text-underline-offset:3px}
.dhw-name:focus-visible,.dhw-chip:focus-visible,.dhw-link:focus-visible,.dhw-spark:focus-visible{outline:2px solid var(--dhw-accent);outline-offset:2px}
.dhw-rename{font:inherit;font-size:14px;font-weight:600;color:inherit;background:transparent;border:0;border-bottom:1px solid var(--dhw-accent);padding:0;min-width:0;width:100%;outline:none}
.dhw-hero{display:flex;align-items:flex-end;gap:16px}
.dhw-big{font-size:32px;font-weight:600;line-height:1;letter-spacing:-.02em;min-width:2.4em}
.dhw-big.na{color:var(--dhw-dim);font-weight:400}
.dhw-spark{position:relative;flex:1;min-width:0;height:44px;border-radius:4px}
.dhw-spark svg{display:block;width:100%;height:100%;overflow:visible}
.dhw-tip{position:absolute;top:-22px;transform:translateX(-50%);background:var(--dhw-text);color:var(--dhw-card);font-size:11px;padding:1px 6px;border-radius:4px;white-space:nowrap;pointer-events:none}
.dhw-meter-top{display:flex;justify-content:space-between;gap:8px;margin-bottom:5px;flex-wrap:wrap}
.dhw-meter-top>:last-child{white-space:nowrap}
.dhw-track{display:block;height:8px;border-radius:4px;background:var(--dhw-track);overflow:hidden}
.dhw-fill{display:block;height:100%;border-radius:inherit;transition:width .4s ease,height .4s ease}
.dhw-stats{display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;gap:8px 12px;margin:0}
.dhw-stats dt{color:var(--dhw-dim);font-size:12px}
.dhw-stats dd{margin:0;white-space:nowrap}
.dhw-warn{color:var(--dhw-warn)}.dhw-bad{color:var(--dhw-bad)}
.dhw-cores{display:flex;gap:2px;height:36px}
.dhw-core{flex:1;min-width:2px;display:flex;align-items:flex-end;background:var(--dhw-track);border-radius:3px;overflow:hidden}
.dhw-core .dhw-fill{width:100%;border-radius:0}
.dhw-note{color:var(--dhw-dim);font-size:12px;margin:0}
.dhw-banner{grid-column:1/-1;border:1px solid var(--dhw-line);border-radius:8px;padding:8px 12px;color:var(--dhw-warn);margin:0}
.dhw-line{display:inline-flex;align-items:center;gap:14px}
.dhw-chip{display:inline-flex;align-items:center;height:28px;padding:0 8px;border:0;border-radius:6px;background:transparent;cursor:pointer;font-size:12px;white-space:nowrap;-webkit-app-region:no-drag}
.dhw-chip:hover,.dhw-chip[aria-expanded=true]{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,135,.14))}
.dhw-cell{display:inline-flex;align-items:center;gap:6px}
.dhw-cell .dhw-sub{font-size:11px;font-weight:500}
.dhw-cell .dhw-track{width:30px;height:5px;border-radius:3px}
.dhw-val{min-width:32px;text-align:right}
/* One row per item: labels, bars and values line up in columns, and the bars take what is left. */
.dhw-rows{display:grid;grid-template-columns:auto minmax(24px,1fr) auto;align-items:center;gap:6px 10px;width:100%;font-size:12px;text-align:left}
.dhw-rows .dhw-cell{display:contents}
.dhw-rows .dhw-sub{grid-column:1;max-width:96px}
.dhw-rows .dhw-track,.dhw-rows .dhw-mini{grid-column:2;width:100%}
.dhw-rows .dhw-val{grid-column:3}
.dhw-mini{display:block;width:44px;height:18px}
.dhw-mini svg{display:block;width:100%;height:100%}
.dhw-stacked{display:block;width:100%;height:auto;padding:6px 4px}
/* The popover sits in the header, so it would fade along when dsh-claude-style fades that. */
.dhw-pop{opacity:1!important;pointer-events:auto!important;position:fixed;inset:auto;margin:0;width:min(420px,calc(100vw - 16px));max-height:min(720px,calc(100vh - 80px));overflow-y:auto;padding:12px;white-space:normal;
 border:1px solid var(--dhw-line);border-radius:14px;background:var(--dsw-alias-bg-base,Canvas);box-shadow:0 12px 40px rgba(0,0,0,.28);-webkit-app-region:no-drag}
.dhw-pop .dhw-grid{grid-template-columns:minmax(0,1fr);gap:10px}
.dhw-pop-head{display:flex;align-items:center;justify-content:space-between;padding:0 4px 10px;font-weight:600}
.dhw-link{border:0;background:none;color:var(--dhw-accent);cursor:pointer;font:inherit;font-weight:500;padding:2px 4px;border-radius:4px}
.dhw-compact{gap:8px}
.dhw-compact .dhw-card{padding:10px 12px;gap:8px}
.dhw-compact .dhw-big{font-size:22px}
.dhw-compact .dhw-spark{height:28px}
.dhw-compact .dhw-cores{height:20px}
.dhw-settings{display:flex;flex-direction:column;gap:22px;padding-bottom:16px}
.dhw-settings h2{margin:0;font-size:16px;font-weight:600}
.dhw-preview{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px;align-items:start}
.dhw-group{border:0;margin:0;padding:0;min-width:0;display:flex;flex-direction:column;gap:8px}
.dhw-group legend{padding:0;margin-bottom:8px;font-size:14px;font-weight:500}
.dhw-options{display:flex;flex-wrap:wrap;gap:8px}
.dhw-option{display:inline-flex;align-items:center;gap:8px;min-height:32px;padding:4px 12px 4px 10px;border:1px solid var(--dhw-line);border-radius:8px;cursor:pointer}
.dhw-option:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,135,.14))}
.dhw-option:has(:checked){border-color:var(--dhw-accent)}
.dhw-option:has(:focus-visible),.dhw-reset:focus-visible{outline:2px solid var(--dhw-accent);outline-offset:2px}
.dhw-option input{accent-color:var(--dhw-accent);margin:0;outline:none}
.dhw-swatch{display:inline-flex;gap:3px}
.dhw-swatch i{display:block;width:12px;height:12px;border-radius:3px}
.dhw-on-dark{display:none!important}
body[data-ds-dark-theme] .dhw-on-dark{display:block!important}
body[data-ds-dark-theme] .dhw-on-light{display:none!important}
.dhw-color{flex:1 1 200px}
.dhw-color label{display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.dhw-color input{width:36px;height:28px;padding:0;border:1px solid var(--dhw-line);border-radius:6px;background:none;cursor:pointer}
.dhw-color .dhw-note{margin-top:4px;color:var(--dhw-warn)}
.dhw-reset{border:1px solid var(--dhw-line);border-radius:8px;background:none;color:inherit;font:inherit;padding:6px 14px;cursor:pointer}
.dhw-reset:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,135,.14))}
@container dhw-card (max-width:310px){.dhw-stats{grid-template-columns:repeat(2,1fr)}}
@media (prefers-reduced-motion:reduce){.dhw-fill{transition:none}}
`

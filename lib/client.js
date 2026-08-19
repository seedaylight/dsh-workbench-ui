window.__ModuleLoader__.load({
	id: "dsh-workbench-ui",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let React = require("react");

const WS_MONO = "'JetBrains Mono','IBM Plex Mono','SF Mono','Fira Code',ui-monospace,Menlo,Consolas,monospace"
const WS_SANS = "'Inter','Geist','IBM Plex Sans',-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif"

const injectCss = (cssText) => {
  if (typeof document === 'undefined') return
  const tagId = 'dsh-workbench-ui/skin.css'
  if (document.querySelector("style[data-plugin-css=\"" + tagId + "\"]") !== null) return
  const tag = document.createElement('style')
  tag.dataset.plugin = 'dsh-workbench-ui'
  tag.dataset.pluginCss = tagId
  tag.textContent = cssText
  document.head.appendChild(tag)
}

const fetchSnapshot = (sessionId) => {
  const q = (typeof sessionId === 'string' && sessionId) ? '?session=' + encodeURIComponent(sessionId) : ''
  return window.fetch('/__dsh-workbench-ui__/snapshot' + q, { cache: 'no-store' }).then((r) => r.json())
}

const store = {
  state: { paletteOpen: false, privacy: false },
  listeners: [],
  subscribe(fn) {
    this.listeners.push(fn)
    return () => { this.listeners = this.listeners.filter((f) => f !== fn) }
  },
  set(patch) {
    this.state = Object.assign({}, this.state, patch)
    this.listeners.forEach((fn) => fn(this.state))
  },
  get() { return this.state },
}

const THEME_TOKENS = {
  '--dsw-alias-bg-base': { light: '#FFFFFF', dark: '#07090C' },
  '--dsw-alias-bg-layer-1': { light: '#F5F5F7', dark: '#0C1015' },
  '--dsw-alias-bg-layer-2': { light: '#FFFFFF', dark: '#111820' },
  '--dsw-alias-bg-overlay': { light: '#FFFFFF', dark: '#16202A' },
  '--dsw-alias-border-l1': { light: '#E5E5EA', dark: '#18222B' },
  '--dsw-alias-border-l2': { light: '#D2D2D7', dark: '#1D2730' },
  '--dsw-alias-brand-primary': { light: '#0E7C8C', dark: '#53C6E8' },
  '--dsw-alias-label-primary': { light: '#1D1D1F', dark: '#E8F0F5' },
  '--dsw-alias-label-secondary': { light: '#6E6E73', dark: '#93A4B0' },
  '--dsw-alias-state-error-primary': { light: '#C2453F', dark: '#E05F6A' },
  '--dsw-alias-state-success-primary': { light: '#2FA36B', dark: '#3BE8A0' },
  '--dsw-alias-state-warn-primary': { light: '#B0822A', dark: '#E0A94E' },
  '--dsw-specific-sidebar-fill': { light: '#F5F5F7', dark: '#0A0D10' },
}

const CSS_TOKENS = `
:root{
  --ws-accent:#0E7C8C;--ws-accent-strong:#0A6B76;--ws-accent-contrast:#FFFFFF;
  --ws-accent-dim:rgba(14,124,140,.07);--ws-accent-line:rgba(14,124,140,.30);
  --ws-success:#2FA36B;
  --ws-bg0:#FFFFFF;--ws-bg1:#F5F5F7;--ws-bg2:#FFFFFF;--ws-bg3:#FAFAFC;--ws-bg4:#E8E8ED;
  --ws-border1:#E5E5EA;--ws-border2:#D2D2D7;
  --ws-text1:#1D1D1F;--ws-text2:#6E6E73;--ws-text3:#A1A1A6;
  --ws-warn:#B0822A;--ws-error:#C2453F;--ws-info:#2E7DA6;
  --ws-glow:rgba(14,124,140,.07);--ws-error-glow:rgba(194,69,63,.08);
  --ws-grid-line:rgba(29,29,31,.035);--ws-grid-major:rgba(29,29,31,.05);--ws-scan:rgba(14,124,140,.045);
  --ws-shadow:0 12px 32px rgba(0,0,0,.10);
  --ws-vignette:rgba(0,0,0,.03);
  --ws-sidebar:#F5F5F7;
  --ws-mono:${WS_MONO};--ws-sans:${WS_SANS};
  --ws-ease:cubic-bezier(.16,.84,.32,1);
  --dsw-font-family:${WS_SANS};
  --ds-font-family-code:${WS_MONO};
  --dsw-font-markdown-code-block:400 13px/20px ${WS_MONO};
  --dsw-font-markdown-code-block-small:400 12px/18px ${WS_MONO};
  --dsw-font-s-strong-14:500 13px/18px ${WS_SANS};
  --dsw-font-xs-13:400 12px/16px ${WS_SANS};
  --dsw-font-xxs-12:400 11px/14px ${WS_MONO};
  --dsh-scrollbar-thumb:var(--ws-border2);
  --dsh-scrollbar-thumb-hover:var(--ws-text3);
}
body[data-ds-dark-theme]{
  --ws-accent:#53C6E8;--ws-accent-strong:#7FDCF2;--ws-accent-contrast:#04121A;
  --ws-accent-dim:rgba(83,198,232,.09);--ws-accent-line:rgba(83,198,232,.30);
  --ws-success:#3BE8A0;
  --ws-bg0:#07090C;--ws-bg1:#0C1015;--ws-bg2:#111820;--ws-bg3:#16202A;--ws-bg4:#1D2730;
  --ws-border1:#18222B;--ws-border2:#1D2730;
  --ws-text1:#E8F0F5;--ws-text2:#93A4B0;--ws-text3:#5C6B77;
  --ws-warn:#E0A94E;--ws-error:#E05F6A;--ws-info:#4FB8D8;
  --ws-glow:rgba(83,198,232,.10);--ws-error-glow:rgba(224,95,106,.07);
  --ws-grid-line:rgba(200,230,255,.03);--ws-grid-major:rgba(200,230,255,.04);--ws-scan:rgba(83,198,232,.05);
  --ws-shadow:0 12px 32px rgba(0,0,0,.55);
  --ws-vignette:rgba(0,0,0,.22);
  --ws-sidebar:#0A0D10;
}
body{
  color:var(--ws-text1);
  background:var(--ws-bg0);
  font-family:${WS_SANS};
  font-size:13px;
  -webkit-font-smoothing:antialiased;
  text-rendering:optimizeLegibility;
  --dsw-static-neutral-00:#FFFFFF;--dsw-static-neutral-50:#FAFAFC;--dsw-static-neutral-60:#FAFAFC;
  --dsw-static-neutral-75:#F5F5F7;--dsw-static-neutral-100:#F0F0F3;--dsw-static-neutral-150:#F0F0F3;
  --dsw-static-neutral-200:#E8E8ED;--dsw-static-neutral-250:#D2D2D7;--dsw-static-neutral-300:#A1A1A6;
  --dsw-static-neutral-400:#86868B;--dsw-static-neutral-500:#6E6E73;--dsw-static-neutral-550:#5A5A5F;
  --dsw-static-neutral-600:#5A5A5F;--dsw-static-neutral-700:#48484C;--dsw-static-neutral-800:#333336;
  --dsw-static-neutral-850:#2A2A2D;--dsw-static-neutral-900:#161618;--dsw-static-neutral-1000:#000000;
  --dsw-static-neutral-bluish-00:#FFFFFF;--dsw-static-neutral-bluish-50:#FAFAFC;--dsw-static-neutral-bluish-60:#FAFAFC;
  --dsw-static-neutral-bluish-75:#F5F5F7;--dsw-static-neutral-bluish-100:#F0F0F3;--dsw-static-neutral-bluish-150:#F0F0F3;
  --dsw-static-neutral-bluish-200:#E8E8ED;--dsw-static-neutral-bluish-300:#A1A1A6;--dsw-static-neutral-bluish-400:#86868B;
  --dsw-static-neutral-bluish-500:#6E6E73;--dsw-static-neutral-bluish-600:#5A5A5F;--dsw-static-neutral-bluish-700:#48484C;
  --dsw-static-neutral-bluish-750:#333336;--dsw-static-neutral-bluish-800:#2A2A2D;--dsw-static-neutral-bluish-850:#1D1D1F;
  --dsw-static-neutral-bluish-875:#161618;--dsw-static-neutral-bluish-900:#0D0D0F;--dsw-static-neutral-bluish-950:#07090C;
  --dsw-static-neutral-bluish-1000:#020406;
  --dsw-static-deepseek-50:#E8F7F8;--dsw-static-deepseek-100:#D3EEF0;--dsw-static-deepseek-200:#B8E3E6;
  --dsw-static-deepseek-300:#7FCCD2;--dsw-static-deepseek-400:#0E7C8C;--dsw-static-deepseek-450:#0E7C8C;
  --dsw-static-deepseek-500:#0A6B76;--dsw-static-deepseek-600:#08565F;--dsw-static-deepseek-700:#0A454D;
  --dsw-static-deepseek-800:#0E3A40;--dsw-static-deepseek-900:#0A2A2E;
  --dsw-static-blue-50:#EFF6FF;--dsw-static-blue-50p:#EAF3FF;--dsw-static-blue-75:#E5F0FF;--dsw-static-blue-100:#DBEAFE;
  --dsw-static-blue-300:#93C5FD;--dsw-static-blue-400:#60A5FA;--dsw-static-blue-450:#4D94F8;--dsw-static-blue-500:#3B82F6;
  --dsw-static-blue-600:#2563EB;--dsw-static-blue-800:#1E40AF;--dsw-static-blue-900:#0E3074;--dsw-static-blue-950:#172554;
  --dsw-static-green-100:#DFF0E4;--dsw-static-green-400:#2FA36B;--dsw-static-green-500:#268F5A;--dsw-static-green-900:#123B26;
  --dsw-static-amber-100:#F7ECD6;--dsw-static-amber-400:#C99A4A;--dsw-static-amber-500:#B0822A;--dsw-static-amber-600:#96691F;--dsw-static-amber-900:#3A2C10;
  --dsw-static-red-50:#FDF1F0;--dsw-static-red-100:#F3D7D5;--dsw-static-red-400:#D96A64;--dsw-static-red-500:#C2453F;
  --dsw-static-red-600:#A63833;--dsw-static-red-900:#481413;
  --dsw-alias-bg-base:var(--ws-bg0);--dsw-alias-bg-layer-1:var(--ws-bg1);--dsw-alias-bg-layer-2:var(--ws-bg2);
  --dsw-alias-bg-layer-3:var(--ws-bg3);--dsw-alias-bg-overlay:var(--ws-bg2);
  --dsw-alias-bg-module-platform:var(--ws-bg1);--dsw-alias-bg-multi-select:var(--ws-bg2);
  --dsw-alias-bg-skeleton:rgba(0,0,0,.05);
  --dsw-alias-bg-mask-1:rgba(0,0,0,.30);--dsw-alias-bg-mask-2:rgba(0,0,0,.15);--dsw-alias-bg-mask-3:rgba(0,0,0,.50);
  --dsw-alias-bg-mask-photo:rgba(0,0,0,.85);--dsw-alias-bg-mask-drop:rgba(255,255,255,.75);
  --dsw-alias-border-inverted:rgba(0,0,0,.05);--dsw-alias-border-inverted2:rgba(0,0,0,.08);
  --dsw-alias-border-l1:var(--ws-border1);--dsw-alias-border-l2:var(--ws-border2);
  --dsw-alias-border-l2-darkmode-thin:#E8E8ED;--dsw-alias-border-l3:#C7C7CC;--dsw-alias-border-l4:#B0B0B5;
  --dsw-alias-line-secondary:#E5E5EA;--dsw-alias-separator-primary:#C7C7CC;
  --dsw-alias-label-caption:var(--ws-text3);--dsw-alias-label-dimmed:var(--ws-text2);
  --dsw-alias-label-primary-dimmed:#48484C;--dsw-alias-label-primary-bluish:var(--ws-text1);
  --dsw-alias-label-primary-foreground:#FFFFFF;--dsw-alias-label-primary-inverted:#FFFFFF;
  --dsw-alias-label-tertiary:var(--ws-text3);--dsw-alias-label-quaternary:#B0B0B5;
  --dsw-alias-markdown-code-block:#FAFAFC;--dsw-alias-markdown-code-block-banner:#F5F5F7;
  --dsw-alias-markdown-code-segment-selected:#FFFFFF;--dsw-alias-markdown-code-segment-unselected:#FAFAFC;
  --dsw-alias-markdown-inline-code:#F5F5F7;--dsw-alias-markdown-tag:#F5F5F7;--dsw-alias-markdown-placeholder:#F5F5F7;
  --dsw-alias-markdown-citation:#F5F5F7;
  --dsw-alias-button-contrast-fill:#1D1D1F;--dsw-alias-button-elevated-fill:#FFFFFF;
  --dsw-alias-button-floating-fill:#FFFFFF;--dsw-alias-button-floating-hover:#FAFAFC;
  --dsw-alias-button-ghost-active-fill:var(--ws-accent-dim);--dsw-alias-button-ghost-active-hover:var(--ws-accent-dim);
  --dsw-alias-button-ghost-active-border:var(--ws-accent-line);
  --dsw-alias-button-info-fill:var(--ws-accent);--dsw-alias-button-info-hover:var(--ws-accent-strong);
  --dsw-alias-button-primary-fill:var(--ws-accent);--dsw-alias-button-primary-hover:var(--ws-accent-strong);
  --dsw-alias-button-primary-dimmed:var(--ws-accent-dim);
  --dsw-alias-button-tool-bar-fill:rgba(0,0,0,.30);--dsw-alias-button-tool-bar-hover:rgba(0,0,0,.40);
  --dsw-alias-button-tool-bar-fill-invisible:rgba(0,0,0,.22);
  --dsw-alias-interactive-bg-hover:rgba(0,0,0,.04);--dsw-alias-interactive-bg-hover-solid:#FAFAFC;
  --dsw-alias-interactive-bg-hover-accent:var(--ws-accent-dim);--dsw-alias-interactive-bg-active:rgba(14,124,140,.10);
  --dsw-alias-interactive-bg-hover-danger:rgba(194,69,63,.06);
  --dsw-alias-scrollbar-bg-l1:#D2D2D7;--dsw-alias-scrollbar-bg-l2:#D2D2D7;
  --dsw-alias-scrollbar-hover-l1:#A1A1A6;--dsw-alias-scrollbar-hover-l2:#A1A1A6;
  --dsw-alias-state-business-primary:var(--ws-accent);--dsw-alias-state-business-tertiary:#DFF2F3;
  --dsw-alias-state-error-primary:var(--ws-error);--dsw-alias-state-error-secondary:#D96A64;
  --dsw-alias-state-success-primary:var(--ws-success);--dsw-alias-state-success-secondary:var(--ws-accent-strong);
  --dsw-alias-state-success-tertiary:#DFF2F3;
  --dsw-alias-state-warn-primary:var(--ws-warn);--dsw-alias-state-warn-secondary:#C99A4A;
  --dsw-alias-state-warn-tertiary:#F5EDD8;--dsw-alias-state-warn-label:#96691F;
  --dsw-alias-toast-bg:#1D1D1F;--dsw-alias-tooltip-bg:#1D1D1F;
  --dsw-specific-bubble:#FFFFFF;--dsw-specific-bubble-highlight:#F5F5F7;
  --dsw-specific-input-major:#FFFFFF;--dsw-specific-login-input:#FAFAFC;
  --dsw-specific-menu:#FFFFFF;--dsw-specific-selector:#F5F5F7;--dsw-specific-sidebar-fill:var(--ws-sidebar);
  --dsw-specific-sidebar-nav-item-active:var(--ws-accent-dim);--dsw-specific-sidebar-nav-item-active-accent:var(--ws-accent);
  --dsw-specific-sidebar-nav-item-hover:rgba(0,0,0,.04);--dsw-specific-tip:#FAFAFC;
  --dsw-shadow-lv1:none;--dsw-shadow-lv2:0 1px 2px rgba(0,0,0,.04);--dsw-shadow-lv3:0 12px 32px rgba(0,0,0,.12);
  --dsw-linear-gradient-think:linear-gradient(180deg,#FFFFFF 20%,rgba(255,255,255,0) 100%);
  --dsw-linear-think-select:linear-gradient(180deg,#FAFAFC 20%,rgba(250,250,252,0) 100%);
}
body[data-ds-dark-theme]{
  --dsw-static-neutral-00:#F2F6F8;--dsw-static-neutral-50:#E8F0F5;--dsw-static-neutral-60:#0F1419;
  --dsw-static-neutral-75:#10161C;--dsw-static-neutral-100:#CFDCE6;--dsw-static-neutral-150:#121920;
  --dsw-static-neutral-200:#AFC2D0;--dsw-static-neutral-250:#93A4B0;--dsw-static-neutral-300:#93A4B0;
  --dsw-static-neutral-400:#7A8C99;--dsw-static-neutral-500:#5C6B77;--dsw-static-neutral-550:#4E5C67;
  --dsw-static-neutral-600:#4E5C67;--dsw-static-neutral-700:#39454E;--dsw-static-neutral-800:#222C34;
  --dsw-static-neutral-850:#1A232B;--dsw-static-neutral-900:#0C1015;--dsw-static-neutral-1000:#020406;
  --dsw-static-neutral-bluish-00:#F2F6F8;--dsw-static-neutral-bluish-50:#E8F0F5;--dsw-static-neutral-bluish-60:#0F1419;
  --dsw-static-neutral-bluish-75:#10161C;--dsw-static-neutral-bluish-100:#CFDCE6;--dsw-static-neutral-bluish-150:#121920;
  --dsw-static-neutral-bluish-200:#AFC2D0;--dsw-static-neutral-bluish-300:#93A4B0;--dsw-static-neutral-bluish-400:#7A8C99;
  --dsw-static-neutral-bluish-500:#5C6B77;--dsw-static-neutral-bluish-600:#4E5C67;--dsw-static-neutral-bluish-700:#39454E;
  --dsw-static-neutral-bluish-750:#2C363E;--dsw-static-neutral-bluish-800:#222C34;--dsw-static-neutral-bluish-850:#1A232B;
  --dsw-static-neutral-bluish-875:#131B22;--dsw-static-neutral-bluish-900:#0C1015;--dsw-static-neutral-bluish-950:#07090C;
  --dsw-static-neutral-bluish-1000:#020406;
  --dsw-static-deepseek-50:#E4F7FC;--dsw-static-deepseek-100:#CCEEF8;--dsw-static-deepseek-200:#A9E0F0;
  --dsw-static-deepseek-300:#7DD4EA;--dsw-static-deepseek-400:#53C6E8;--dsw-static-deepseek-450:#53C6E8;
  --dsw-static-deepseek-500:#3FB0D4;--dsw-static-deepseek-600:#2E8FAE;--dsw-static-deepseek-700:#25728B;
  --dsw-static-deepseek-800:#16445A;--dsw-static-deepseek-900:#0D2C3C;
  --dsw-static-blue-50:#EAF4FA;--dsw-static-blue-50p:#EAF4FA;--dsw-static-blue-75:#D8EBF5;--dsw-static-blue-100:#D8EBF5;
  --dsw-static-blue-300:#9CC8E4;--dsw-static-blue-400:#5FB4D9;--dsw-static-blue-450:#4FA8D8;--dsw-static-blue-500:#3B93C4;
  --dsw-static-blue-600:#2F79A3;--dsw-static-blue-800:#1E4158;--dsw-static-blue-900:#13293A;--dsw-static-blue-950:#0D1B26;
  --dsw-static-green-100:#CFF7E5;--dsw-static-green-400:#3BE8A0;--dsw-static-green-500:#2FD392;--dsw-static-green-900:#0D2A1E;
  --dsw-static-amber-100:#F3E3C2;--dsw-static-amber-400:#E8BC77;--dsw-static-amber-500:#E0A94E;--dsw-static-amber-600:#C79443;--dsw-static-amber-900:#2E2213;
  --dsw-static-red-50:#2A1416;--dsw-static-red-100:#E8B9BE;--dsw-static-red-400:#E8848D;--dsw-static-red-500:#E05F6A;
  --dsw-static-red-600:#C24B57;--dsw-static-red-900:#3A1216;
  --dsw-alias-bg-base:var(--ws-bg0);--dsw-alias-bg-layer-1:var(--ws-bg1);--dsw-alias-bg-layer-2:var(--ws-bg2);
  --dsw-alias-bg-layer-3:var(--ws-bg3);--dsw-alias-bg-overlay:var(--ws-bg3);
  --dsw-alias-bg-module-platform:var(--ws-bg3);--dsw-alias-bg-multi-select:var(--ws-bg2);
  --dsw-alias-bg-skeleton:rgba(255,255,255,.05);
  --dsw-alias-bg-mask-1:rgba(2,4,6,.62);--dsw-alias-bg-mask-2:rgba(2,4,6,.40);--dsw-alias-bg-mask-3:rgba(2,4,6,.75);
  --dsw-alias-bg-mask-photo:rgba(2,4,6,.88);--dsw-alias-bg-mask-drop:rgba(7,9,12,.72);
  --dsw-alias-border-inverted:rgba(255,255,255,.05);--dsw-alias-border-inverted2:rgba(255,255,255,.08);
  --dsw-alias-border-l1:var(--ws-border1);--dsw-alias-border-l2:var(--ws-border2);
  --dsw-alias-border-l2-darkmode-thin:var(--ws-border1);--dsw-alias-border-l3:#26313B;--dsw-alias-border-l4:#2E3A45;
  --dsw-alias-line-secondary:var(--ws-border1);--dsw-alias-separator-primary:#26313B;
  --dsw-alias-label-caption:var(--ws-text3);--dsw-alias-label-dimmed:var(--ws-text2);
  --dsw-alias-label-primary-dimmed:#CFDCE6;--dsw-alias-label-primary-bluish:var(--ws-text1);
  --dsw-alias-label-primary-foreground:#020406;--dsw-alias-label-primary-inverted:#07090C;
  --dsw-alias-label-tertiary:var(--ws-text3);--dsw-alias-label-quaternary:#39454E;
  --dsw-alias-markdown-code-block:var(--ws-bg0);--dsw-alias-markdown-code-block-banner:var(--ws-bg1);
  --dsw-alias-markdown-code-segment-selected:var(--ws-bg3);--dsw-alias-markdown-code-segment-unselected:var(--ws-bg0);
  --dsw-alias-markdown-inline-code:var(--ws-bg1);--dsw-alias-markdown-tag:var(--ws-bg2);--dsw-alias-markdown-placeholder:var(--ws-bg1);
  --dsw-alias-markdown-citation:var(--ws-bg2);
  --dsw-alias-button-contrast-fill:#E8F0F5;--dsw-alias-button-elevated-fill:var(--ws-bg2);
  --dsw-alias-button-floating-fill:var(--ws-bg1);--dsw-alias-button-floating-hover:var(--ws-bg3);
  --dsw-alias-button-ghost-active-fill:var(--ws-accent-dim);--dsw-alias-button-ghost-active-hover:var(--ws-accent-dim);
  --dsw-alias-button-ghost-active-border:var(--ws-accent-line);
  --dsw-alias-button-info-fill:var(--ws-accent);--dsw-alias-button-info-hover:var(--ws-accent-strong);
  --dsw-alias-button-primary-fill:var(--ws-accent);--dsw-alias-button-primary-hover:var(--ws-accent-strong);
  --dsw-alias-button-primary-dimmed:var(--ws-accent-dim);
  --dsw-alias-button-tool-bar-fill:rgba(0,0,0,.4);--dsw-alias-button-tool-bar-hover:rgba(0,0,0,.5);
  --dsw-alias-button-tool-bar-fill-invisible:rgba(0,0,0,.3);
  --dsw-alias-interactive-bg-hover:rgba(255,255,255,.045);--dsw-alias-interactive-bg-hover-solid:var(--ws-bg3);
  --dsw-alias-interactive-bg-hover-accent:var(--ws-accent-dim);--dsw-alias-interactive-bg-active:var(--ws-accent-dim);
  --dsw-alias-interactive-bg-hover-danger:rgba(224,95,106,.08);
  --dsw-alias-scrollbar-bg-l1:#26313B;--dsw-alias-scrollbar-bg-l2:#26313B;
  --dsw-alias-scrollbar-hover-l1:#2E3A45;--dsw-alias-scrollbar-hover-l2:#2E3A45;
  --dsw-alias-state-business-primary:var(--ws-accent);--dsw-alias-state-business-tertiary:#0D2C3C;
  --dsw-alias-state-error-primary:var(--ws-error);--dsw-alias-state-error-secondary:#88484D;
  --dsw-alias-state-success-primary:var(--ws-success);--dsw-alias-state-success-secondary:#5FF5B9;
  --dsw-alias-state-success-tertiary:#0D2A1E;
  --dsw-alias-state-warn-primary:var(--ws-warn);--dsw-alias-state-warn-secondary:#E8BC77;
  --dsw-alias-state-warn-tertiary:#2E2213;--dsw-alias-state-warn-label:var(--ws-warn);
  --dsw-alias-toast-bg:#10161C;--dsw-alias-tooltip-bg:#10161C;
  --dsw-specific-bubble:var(--ws-bg1);--dsw-specific-bubble-highlight:var(--ws-bg3);
  --dsw-specific-input-major:var(--ws-bg0);--dsw-specific-login-input:var(--ws-bg0);
  --dsw-specific-menu:var(--ws-bg2);--dsw-specific-selector:var(--ws-bg1);--dsw-specific-sidebar-fill:var(--ws-sidebar);
  --dsw-specific-sidebar-nav-item-active:var(--ws-accent-dim);--dsw-specific-sidebar-nav-item-active-accent:var(--ws-accent);
  --dsw-specific-sidebar-nav-item-hover:rgba(255,255,255,.04);--dsw-specific-tip:var(--ws-bg0);
  --dsw-shadow-lv1:none;--dsw-shadow-lv2:none;--dsw-shadow-lv3:0 12px 32px rgba(0,0,0,.55);
  --dsw-linear-gradient-think:linear-gradient(180deg,#0C1015 20%,rgba(12,16,21,0) 100%);
  --dsw-linear-think-select:linear-gradient(180deg,#111820 20%,rgba(17,24,32,0) 100%);
}
html,body{background:var(--ws-bg0)}
::selection{background:var(--ws-accent-dim)}
:focus-visible{outline:1px solid var(--ws-accent-line);outline-offset:1px}
::placeholder{color:var(--ws-text3);opacity:1}
::backdrop{background:rgba(2,4,6,.5)}
*::-webkit-scrollbar{width:8px;height:8px}
*::-webkit-scrollbar-thumb{background:var(--ws-border2);border-radius:4px;border:2px solid transparent;background-clip:padding-box}
*::-webkit-scrollbar-thumb:hover{background:var(--ws-text3);background-clip:padding-box}
*::-webkit-scrollbar-track{background:transparent}
*::-webkit-scrollbar-corner{background:transparent}
*::-webkit-resizer{border:1px solid var(--ws-border2)}
*{scrollbar-width:thin;scrollbar-color:var(--ws-border2) transparent}
html.ws-morph body,html.ws-morph .pI_x6G_frame,html.ws-morph .pI_x6G_sidebarCol,html.ws-morph .pI_x6G_centerCol,
html.ws-morph .pI_x6G_detailsCol,html.ws-morph .ws-core,html.ws-morph .ws-statusbar,
html.ws-morph .uV2eYG_card,html.ws-morph .qDHVXG_root,html.ws-morph .ydkMvW_root{
  transition:background-color .4s var(--ws-ease),border-color .4s var(--ws-ease),color .4s var(--ws-ease)!important}
.ws-atmo,.ws-atmo *{transition:none!important}
`

const CSS_SHELL = `
.pI_x6G_frame{background:var(--ws-bg0);box-shadow:inset 0 0 0 1px var(--ws-border1)}
.pI_x6G_frame:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:0;
  background:radial-gradient(120% 90% at 50% 0%,transparent 62%,var(--ws-vignette))}
.pI_x6G_sidebarCol{background:var(--ws-sidebar)}
.pI_x6G_detailsCol{background:var(--ws-bg1)}
.pI_x6G_handle[data-side=details]:after{width:10px;height:24px;border-radius:4px;background:var(--ws-bg3);border-color:var(--ws-border2)}

.wSkVaW_root{--dsh-chat-content-width:820px}
.wSkVaW_header{padding:10px 20px 0 20px;border-bottom:1px solid var(--ws-border1)}
.wSkVaW_tabs{gap:22px;margin-top:6px;padding-left:6px}
.wSkVaW_tab{padding:0 0 9px;font:600 10px/14px ${WS_MONO};letter-spacing:.12em;text-transform:uppercase;color:var(--ws-text3)}
.wSkVaW_tab:hover{color:var(--ws-text2)}
.wSkVaW_tabActive{color:var(--ws-accent)}
.wSkVaW_tabActive:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1px;background:var(--ws-accent)}
.wSkVaW_crumb{font-size:12px;border-radius:4px;color:var(--ws-text3);padding:2px 6px}
.wSkVaW_crumbCurrent{color:var(--ws-text1)}
.wSkVaW_crumbSep{font:400 11px/16px ${WS_MONO};color:var(--ws-text3)}
.wSkVaW_composerSeat{background:linear-gradient(180deg,transparent 0,var(--ws-bg0) 28px)}
.wSkVaW_heroGlow{display:none}

.Md3f7G_scroll{padding:14px calc(var(--dsh-composer-side-clearance) + 16px) 8px}
.Md3f7G_column{gap:12px}
.Md3f7G_turnStatus{background:none!important;background-size:auto!important;background-position:0 0!important;
  color:var(--ws-text2)!important;-webkit-text-fill-color:var(--ws-text2)!important;animation:none!important;
  font:500 10px/16px ${WS_MONO};letter-spacing:.14em;text-transform:uppercase;height:auto;
  display:inline-flex;align-items:center}
.Md3f7G_turnStatus:before{content:">";color:var(--ws-accent);margin-right:6px}
.Md3f7G_turnStatus:after{content:"▌";color:var(--ws-accent);margin-left:5px;animation:ws-blink 1.1s steps(1) infinite}
.Md3f7G_turnStatusClock{font:400 10px/14px ${WS_MONO};color:var(--ws-text3)!important;-webkit-text-fill-color:var(--ws-text3)!important;
  margin-left:6px;letter-spacing:.02em;text-transform:none}
@keyframes ws-blink{50%{opacity:0}}
.Md3f7G_toBottom{border-radius:4px;background:var(--ws-bg2);border-color:var(--ws-border2);box-shadow:none;color:var(--ws-text1)}
.Md3f7G_hint{font:400 11px/16px ${WS_MONO};color:var(--ws-text3)}

.gdEzaW_userStack{max-width:min(680px,88%);align-items:flex-start}
.gdEzaW_bubble{background:var(--ws-bg1);border:1px solid var(--ws-border1);border-radius:6px;padding:10px 12px;
  font-size:13px;line-height:20px;position:relative}
.gdEzaW_bubble:before{content:"INPUT";position:absolute;top:-7px;left:8px;background:var(--ws-bg0);padding:0 6px;
  font:600 8px/10px ${WS_MONO};letter-spacing:.14em;color:var(--ws-text3)}
.gdEzaW_userRow{align-items:flex-start}

.Sxvs8a_root{font-size:14px;line-height:24px;color:var(--ws-text1)}
.Sxvs8a_root:before{content:"RESULT";display:block;font:600 9px/12px ${WS_MONO};letter-spacing:.16em;color:var(--ws-text3);margin-bottom:8px}
.Sxvs8a_root a{color:var(--ws-accent);text-decoration:none;border-bottom:1px solid var(--ws-accent-line)}
.Sxvs8a_root hr{border:none;border-top:1px solid var(--ws-border1);margin:14px 0}
.Sxvs8a_root blockquote{border-left:2px solid var(--ws-accent-line);margin:10px 0;padding:2px 12px;color:var(--ws-text2)}
.Sxvs8a_root table{border-collapse:collapse;font:400 12px/18px ${WS_MONO}}
.Sxvs8a_root th{border-bottom:1px solid var(--ws-border2);color:var(--ws-text3);text-align:left;padding:4px 10px;
  font:600 9px/12px ${WS_MONO};letter-spacing:.12em;text-transform:uppercase}
.Sxvs8a_root td{border-bottom:1px solid var(--ws-border1);padding:4px 10px;color:var(--ws-text2)}
.Sxvs8a_root kbd{border:1px solid var(--ws-border2);border-bottom-width:2px;background:var(--ws-bg2);border-radius:4px;
  padding:0 5px;font:400 10px/14px ${WS_MONO};color:var(--ws-text2)}
.QWLzlG_root{position:relative;padding-left:2px}
.QWLzlG_root:before{content:"";position:absolute;left:7px;top:10px;bottom:10px;width:1px;background:var(--ws-border2)}
.QWLzlG_root:after{content:"";position:absolute;left:0;right:0;bottom:2px;height:5px;pointer-events:none;opacity:.4;
  background-image:radial-gradient(circle 1.5px at 0 50%,var(--ws-accent) 99%,transparent);
  background-size:26px 5px;background-repeat:repeat-x;animation:ws-sig 4s linear infinite}
@keyframes ws-sig{from{background-position:0 0}to{background-position:-26px 0}}
.QWLzlG_row{animation:ws-row-in .18s var(--ws-ease) both}
.QWLzlG_row:not(:last-child){opacity:.55}
.QWLzlG_leading{position:relative;z-index:2}
.QWLzlG_row:has([data-follow-end]) .QWLzlG_leading{color:var(--ws-accent)}
.QWLzlG_title{font:600 10px/14px ${WS_MONO};letter-spacing:.14em;text-transform:uppercase;color:var(--ws-text1)}
.QWLzlG_summary{font:400 12px/18px ${WS_MONO};color:var(--ws-text3)}
.QWLzlG_summary:before{content:"";display:inline-block;width:4px;height:4px;border-radius:50%;background:var(--ws-text3);margin-right:7px;vertical-align:middle}
.QWLzlG_summary[data-follow-end]{color:var(--ws-text2)}
.QWLzlG_summary[data-follow-end]:before{background:var(--ws-accent);animation:ws-pulse 2.2s var(--ws-ease) infinite}
.QWLzlG_summary[data-follow-end]:after{content:"▌";color:var(--ws-accent);margin-left:3px;animation:ws-blink 1.1s steps(1) infinite}
.QWLzlG_row:after{background:linear-gradient(90deg,transparent,var(--ws-accent-line) 45%,transparent 55%);
  height:1px;inset-block:auto;top:50%;width:44%;animation:none;transition:none}
.QWLzlG_row:has([data-follow-end]):after{animation:ws-scan 1.6s linear infinite}
@keyframes ws-scan{from{left:-44%}to{left:104%}}
@keyframes ws-row-in{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
@keyframes ws-pulse{0%,100%{opacity:1}50%{opacity:.3}}
.QWLzlG_thinkBody{font:400 12px/18px ${WS_MONO};color:var(--ws-text3);margin-left:8px;padding:4px 0 4px 14px;border-left:1px solid var(--ws-border1)}
.QWLzlG_separator{background:var(--ws-text3)}
._Xvjua_body{border-radius:6px;background:var(--ws-bg0);border-color:var(--ws-border1);font:400 12px/18px ${WS_MONO};color:var(--ws-text2)}

.o3BgMG_row{animation:ws-row-in .18s var(--ws-ease) both}
.o3BgMG_title{font:500 11px/16px ${WS_MONO};color:var(--ws-text1)}
.o3BgMG_summary,.o3BgMG_summarySuffix{font:400 12px/18px ${WS_MONO};color:var(--ws-text3)}
.o3BgMG_fileLink{font:400 12px/18px ${WS_MONO};color:var(--ws-text2)}
.o3BgMG_ioCard{border-radius:6px;background:var(--ws-bg2);border-color:var(--ws-border1);font:400 12px/18px ${WS_MONO}}
.o3BgMG_ioLabel{color:var(--ws-text3);text-transform:uppercase;font-size:10px;letter-spacing:.1em}
.o3BgMG_ioText{color:var(--ws-text2)}
.o3BgMG_ioDivider{background:var(--ws-border1)}
.o3BgMG_inspectButton{border-radius:4px;font:400 10px/14px ${WS_MONO};color:var(--ws-text3);border-color:var(--ws-border2)}
.o3BgMG_inspectButton:hover{color:var(--ws-accent);border-color:var(--ws-accent-line)}
.o3BgMG_terminalBody{border-radius:6px}

._block_10eou_7{--dsl-terminal-radius:6px;border:1px solid var(--ws-border1);background:var(--ws-bg2)}
._header_10eou_38{border-bottom-color:var(--ws-border1);background:var(--ws-bg1)}
._prompt_10eou_76{font:400 12px/20px ${WS_MONO}}
._command_10eou_122{color:var(--ws-text1)}
._cwd_10eou_114{color:var(--ws-text3)}
._runState_10eou_97{color:var(--ws-accent)}
._block_10eou_7[data-running] ._runState_10eou_97{animation:ws-pulse 2s var(--ws-ease) infinite}
._block_10eou_7[data-running] ._promptLine_10eou_84:after{content:"▌";color:var(--ws-accent);margin-left:4px;animation:ws-blink 1.1s steps(1) infinite}
._line_10eou_186{animation:ws-row-in .12s var(--ws-ease) both}
._output_10eou_162{color:var(--ws-text2)}

._add_srovd_76{background:var(--ws-accent-dim);color:var(--ws-accent);animation:ws-line-in .3s var(--ws-ease) 1}
._del_srovd_67{background:rgba(194,69,63,.06);color:var(--ws-error)}
@keyframes ws-line-in{0%{background-color:var(--ws-accent-line)}}
._path_srovd_53{font:500 11px/14px ${WS_MONO};color:var(--ws-text2)}
._block_srovd_7,._block_s66q0_7{border-radius:6px;background:var(--ws-bg2);border:1px solid var(--ws-border1)}
._line_srovd_44,._line_s66q0_60{font:400 11px/18px ${WS_MONO};animation:ws-row-in .14s var(--ws-ease) both}
._lineNumber_s66q0_68{color:var(--ws-text3)}
.Y0dWHa_promptDiffLineadded{background:var(--ws-accent-dim)}
.Y0dWHa_promptDiffLineremoved{background:rgba(194,69,63,.06)}
.Y0dWHa_promptDiffLinecontext{color:var(--ws-text3)}

.uV2eYG_card{border-radius:6px;border:1px solid var(--ws-border2);border-left:2px solid var(--ws-border2);
  background-color:var(--ws-bg1);box-shadow:none;padding-top:6px;gap:8px;font-size:14px;position:relative;
  background-image:linear-gradient(90deg,transparent,var(--ws-accent-line),transparent);
  background-size:40% 100%;background-repeat:no-repeat;background-position:-60% 0}
.uV2eYG_card:focus-within{border-color:var(--ws-accent-line);border-left-color:var(--ws-accent)}
.uV2eYG_card:focus-within{animation:ws-focus-sweep-bg .6s var(--ws-ease) 1}
@keyframes ws-focus-sweep-bg{from{background-position:-60% 0}to{background-position:160% 0}}
.uV2eYG_input{caret-color:var(--ws-accent)}
.uV2eYG_hint{color:var(--ws-text3)}
.uV2eYG_primary{background:var(--ws-accent);color:var(--ws-accent-contrast);border-radius:5px;width:30px;height:30px;transform:none}
.uV2eYG_primary:hover{background:var(--ws-accent-strong)}
.uV2eYG_add{background:var(--ws-bg2);border-radius:4px;color:var(--ws-text2)}
.uV2eYG_select{border-radius:4px;font:500 11px/16px ${WS_MONO};color:var(--ws-text2)}
.uV2eYG_notice{border-radius:4px;background:var(--ws-bg2);border:1px solid var(--ws-border1);color:var(--ws-text2);font:400 11px/16px ${WS_MONO}}
.uV2eYG_chip{background:var(--ws-accent-dim)}
.gdEzaW_refChip{background:var(--ws-accent-dim);border-radius:4px;font-family:${WS_MONO};font-size:.82em}
.uV2eYG_pending{background:var(--ws-accent)}

.bqrRRG_card{border-radius:6px;border-color:var(--ws-warn);box-shadow:none;background:var(--ws-bg1)}
.bqrRRG_strip{background:rgba(224,169,78,.08);color:var(--ws-warn);font:600 10px/14px ${WS_MONO};letter-spacing:.12em;text-transform:uppercase}
.bqrRRG_headline{font-size:13px;font-weight:500}
.bqrRRG_command{font:400 12px/18px ${WS_MONO};color:var(--ws-text3)}

.lXshSW_root{border-radius:6px;background:var(--ws-bg1);border-color:var(--ws-border1)}
.lXshSW_title{font:600 10px/14px ${WS_MONO};letter-spacing:.1em;text-transform:uppercase}
.lXshSW_progress{font:400 12px/16px ${WS_MONO};color:var(--ws-text3)}
.lXshSW_item{font:400 12px/18px ${WS_MONO};color:var(--ws-text2)}
.lXshSW_glyphProgress{color:var(--ws-accent)}
._7yHdaG_panel{border-radius:6px 6px 0 0;background:var(--ws-bg1);border:1px solid var(--ws-border1);border-bottom:none}
._7yHdaG_count{font:500 12px/18px ${WS_MONO}}

.JObwrW_track{stroke:var(--ws-bg4)}
.JObwrW_fill{stroke:var(--ws-accent)}
.JObwrW_panel{border-radius:6px;border-color:var(--ws-border2);box-shadow:var(--ws-shadow);
  background:var(--ws-bg2);color:var(--ws-text2);font:400 11px/16px ${WS_MONO}}
.JObwrW_colorTools{--meter-tint:var(--ws-accent)}
.JObwrW_colorMessages{--meter-tint:var(--ws-text2)}
.JObwrW_colorSystem{--meter-tint:var(--ws-text3)}

.ydkMvW_root{background:var(--ws-bg1);border-left-color:var(--ws-border2)}
.ydkMvW_header{padding:10px 12px;border-bottom-color:var(--ws-border1)}
.ydkMvW_title{font:600 11px/14px ${WS_MONO};letter-spacing:.1em;text-transform:uppercase}
.ydkMvW_close{border-radius:4px}
.ydkMvW_sectionLabel{font:600 9px/12px ${WS_MONO};letter-spacing:.14em;text-transform:uppercase;color:var(--ws-text3)}
.ydkMvW_code{border-radius:6px;background:var(--ws-bg2);font:400 12px/20px ${WS_MONO};padding:10px 12px}
.ydkMvW_empty{font:400 12px/18px ${WS_MONO};color:var(--ws-text3)}

._list_19372_8,._submenu_19372_9{border-radius:6px;border-color:var(--ws-border2);background:var(--ws-bg3);
  box-shadow:var(--ws-shadow);padding:3px}
._item_19372_91{min-height:30px;border-radius:4px;font-size:12.5px;line-height:18px;color:var(--ws-text2);padding:5px 8px;gap:7px}
._item_19372_91:hover:not(:disabled){background:var(--ws-accent-dim);color:var(--ws-text1)}
._selected_19372_188{background:var(--ws-accent-dim);color:var(--ws-accent)}
._label_19372_123{font:600 9px/12px ${WS_MONO};letter-spacing:.14em;text-transform:uppercase;color:var(--ws-text3);padding:6px 8px 3px}
._separator_19372_81{background:var(--ws-border1)}
._check_19372_181{color:var(--ws-accent)}
._denseList_19372_118 ._item_19372_91{min-height:28px}

._dialog_15u5s_22{border-radius:8px;border:1px solid var(--ws-border2);background:var(--ws-bg2);box-shadow:var(--ws-shadow)}
._mask_15u5s_14{background:rgba(2,4,6,.5)}
._title_15u5s_53{font:600 13px/20px ${WS_SANS}}
._close_15u5s_61{border-radius:4px}
._footer_15u5s_97{border-top:1px solid var(--ws-border1)}
._backdrop_18d3q_1{background:rgba(2,4,6,.8)}
._frame_nrncx_18{border:1px solid var(--ws-border2);background:var(--ws-bg0)}

._button_kz6gm_4{border-radius:5px;transition:background-color .12s var(--ws-ease),color .12s var(--ws-ease),border-color .12s var(--ws-ease)}
._primary_kz6gm_38{background:var(--ws-accent);color:var(--ws-accent-contrast);border:none}
._primary_kz6gm_38:hover{background:var(--ws-accent-strong)}
._ghost_kz6gm_47{background:transparent;color:var(--ws-text2)}
._ghost_kz6gm_47:hover{background:var(--ws-accent-dim);color:var(--ws-text1)}
._outline_kz6gm_56{border:1px solid var(--ws-border2);color:var(--ws-text2);background:transparent}
._outline_kz6gm_56:hover{border-color:var(--ws-accent-line);color:var(--ws-accent)}

._toast_fvpz7_7{border-radius:6px;background:var(--ws-bg2);border:1px solid var(--ws-border2);font:400 12px/16px ${WS_MONO};box-shadow:var(--ws-shadow)}
._bubble_owhem_8{border-radius:4px;background:var(--ws-bg2);border:1px solid var(--ws-border2);font:400 11px/16px ${WS_MONO};box-shadow:var(--ws-shadow)}

.pXSMma_stack{position:relative}
.pXSMma_stack:before{content:"";order:-2;align-self:center;width:96px;height:96px;margin:6px 0 18px;border:1px dashed var(--ws-border2);border-radius:50%;
  background:
    radial-gradient(circle 2px at 50% 50%,var(--ws-accent) 99%,transparent),
    radial-gradient(circle 2px at 50% 0,var(--ws-accent) 99%,transparent),
    radial-gradient(circle 2px at 50% 100%,var(--ws-accent) 99%,transparent),
    radial-gradient(circle 2px at 0 50%,var(--ws-accent) 99%,transparent),
    radial-gradient(circle 2px at 100% 50%,var(--ws-accent) 99%,transparent),
    linear-gradient(var(--ws-border1),var(--ws-border1)) 50% 0/1px 14px no-repeat,
    linear-gradient(var(--ws-border1),var(--ws-border1)) 50% 100%/1px 14px no-repeat,
    linear-gradient(90deg,var(--ws-border1),var(--ws-border1)) 0 50%/14px 1px no-repeat,
    linear-gradient(90deg,var(--ws-border1),var(--ws-border1)) 100% 50%/14px 1px no-repeat;
  animation:ws-core-spin 60s linear infinite}
.pXSMma_stack:after{content:"";order:-1;align-self:center;width:42px;height:42px;margin:-96px 0 60px;
  border:1px solid var(--ws-accent-line);animation:ws-core-spin 24s linear infinite reverse}
@keyframes ws-core-spin{to{transform:rotate(360deg)}}
html[data-ws-agent=thinking] .pXSMma_stack:before{animation-duration:20s}
html[data-ws-agent=executing] .pXSMma_stack:before{border-color:var(--ws-accent-line);animation-duration:12s}
.pXSMma_fishHitbox{display:none}
.pXSMma_headline{font-size:0;line-height:0}
.pXSMma_headline:before{content:"";grid-area:1/1;width:18px;height:18px;align-self:center;justify-self:center;
  background:
    radial-gradient(circle 1.5px at 50% 50%,var(--ws-accent) 99%,transparent),
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 0/7px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 0/1px 7px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 100%/7px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 100%/1px 7px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 0/7px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 0/1px 7px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 100%/7px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 100%/1px 7px no-repeat,
    linear-gradient(45deg,transparent 46%,var(--ws-accent) 46% 54%,transparent 54%) 50% 50%/12px 12px no-repeat}
.pXSMma_headline:after{content:"DEEPSEEK HARNESS";grid-area:1/2;font:600 12px/22px ${WS_MONO};letter-spacing:.42em;color:var(--ws-text1)}
.pXSMma_body:before{content:"SYSTEM READY — AWAITING COMMAND";display:block;text-align:center;
  font:500 10px/16px ${WS_MONO};letter-spacing:.14em;text-transform:uppercase;color:var(--ws-text3)}
.pXSMma_previewBadge{font:500 10px/16px ${WS_MONO};border-radius:4px;background:var(--ws-accent-dim);color:var(--ws-accent);border:none}
.pXSMma_workspace{border-radius:4px;font:500 12px/18px ${WS_MONO}}
.pXSMma_modalInput{border-radius:6px;font-size:13px;height:38px}

.qDHVXG_root{background:var(--ws-sidebar)}
.qDHVXG_sectionHeader{padding:8px 10px 3px}
.qDHVXG_sectionLabel{font:600 9px/12px ${WS_MONO};letter-spacing:.16em;text-transform:uppercase;color:var(--ws-text3)}
.YDXeBa_projectRow,.YDXeBa_sessionRow{border-radius:4px;margin:0 4px}
.YDXeBa_title{font-size:12px;line-height:20px;color:var(--ws-text2)}
.YDXeBa_time{font:400 10px/14px ${WS_MONO};color:var(--ws-text3)}
.YDXeBa_selected{background:var(--ws-accent-dim);position:relative}
.YDXeBa_selected:before{content:"";position:absolute;left:0;top:5px;bottom:5px;width:2px;background:var(--ws-accent)}
.YDXeBa_selected .YDXeBa_title{color:var(--ws-text1)}
.YDXeBa_projectRow:hover,.YDXeBa_sessionRow:hover{background:rgba(127,140,150,.08)}
.qDHVXG_searchInput{border-radius:4px;font:400 12px/18px ${WS_MONO}}

.Y0dWHa_table{background:var(--ws-bg1)}
.Y0dWHa_table th{border-bottom:1px solid var(--ws-border2);background:var(--ws-sidebar);color:var(--ws-text3);
  font:600 9px/14px ${WS_MONO};letter-spacing:.12em;text-transform:uppercase}
.Y0dWHa_table td{border-bottom:1px solid var(--ws-border1)}
.Y0dWHa_table tbody tr:not([data-selected=true]):hover{background:var(--ws-accent-dim)}
.Y0dWHa_table tbody tr[data-selected=true]{background:var(--ws-accent-dim)}
.Y0dWHa_turnRail{background:var(--ws-accent-line)}
.Y0dWHa_table tbody tr[data-error=true] .Y0dWHa_turnRail{background:var(--ws-error)}
.Y0dWHa_selectionRail{background:var(--ws-accent)}
.Y0dWHa_turnLabel{background:var(--ws-bg3);color:var(--ws-text3);font:400 8px/10px ${WS_MONO};border-radius:0 0 2px}
.Y0dWHa_turnLabelActive{background:var(--ws-accent-dim);color:var(--ws-accent)}
.Y0dWHa_kindTag{border:1px solid var(--ws-border2);border-radius:4px;font:600 9px/12px ${WS_MONO};letter-spacing:.08em;
  color:var(--ws-text2);text-transform:uppercase;height:19px;padding:0 5px}
.Y0dWHa_content{color:var(--ws-text2)}
.Y0dWHa_details{background:var(--ws-bg1);border-left:1px solid var(--ws-border2)}
.Y0dWHa_detailsHeader{border-bottom:1px solid var(--ws-border1)}
.Y0dWHa_detailsTitle{font:600 11px/14px ${WS_MONO};letter-spacing:.1em;text-transform:uppercase}
.Y0dWHa_detailTabs{border-bottom:1px solid var(--ws-border1)}
.Y0dWHa_detailTab{font:600 9px/14px ${WS_MONO};letter-spacing:.1em;text-transform:uppercase;color:var(--ws-text3)}
.Y0dWHa_detailTabActive{color:var(--ws-accent)}
.Y0dWHa_jsonPayload,.Y0dWHa_jsonPreview{background:var(--ws-bg0);border:1px solid var(--ws-border1);border-radius:6px;
  font:400 11px/16px ${WS_MONO}}
.Y0dWHa_historyLoadingBar{border-bottom:1px solid var(--ws-border2);background:var(--ws-bg1)}
.Y0dWHa_historyLoadingSpinner{border-top-color:var(--ws-accent)}
.Y0dWHa_markdownPreview,.Y0dWHa_payloadPreview{color:var(--ws-text2)}
.fV0t5q_searchInput{border:1px solid var(--ws-border2);border-radius:4px;background:var(--ws-bg2);
  font:400 11px/16px ${WS_MONO};color:var(--ws-text1)}
.fV0t5q_toggle,.fV0t5q_action,.fV0t5q_control{border-radius:4px;color:var(--ws-text3)}
.fV0t5q_toggle:hover,.fV0t5q_action:hover{color:var(--ws-accent)}

._spinner_9gj4p_34{border-top-color:var(--ws-accent)}
.NM4-hq_filePath,.NM4-hq_fieldValue{font-family:${WS_MONO}}
@media (prefers-reduced-motion:reduce){
  .QWLzlG_row,.o3BgMG_row,.ws-palette,.ws-palette-backdrop,.ws-atmo *,.ws-tel *{animation:none!important}
  .Md3f7G_turnStatus:after,.QWLzlG_summary[data-follow-end]:after{animation:none!important}
}
`

const CSS_WS = `
.ws-atmo{position:fixed;inset:0;pointer-events:none;z-index:24;overflow:hidden;contain:strict}
.ws-atmo-grid{position:absolute;inset:-60%;
  background-image:
    linear-gradient(var(--ws-grid-line) 1px,transparent 1px),
    linear-gradient(90deg,var(--ws-grid-line) 1px,transparent 1px),
    linear-gradient(var(--ws-grid-major) 1px,transparent 1px),
    linear-gradient(90deg,var(--ws-grid-major) 1px,transparent 1px);
  background-size:32px 32px,32px 32px,160px 160px,160px 160px;
  opacity:.35;animation:ws-grid-drift 120s linear infinite}
@keyframes ws-grid-drift{to{transform:translate(32px,32px)}}
body:not([data-ds-dark-theme]) .ws-atmo-grid{opacity:.28}
body:not([data-ds-dark-theme]) .ws-atmo-noise{opacity:.3}
.ws-atmo-wire{position:absolute;left:6%;top:16%;width:240px;height:240px;opacity:.05;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cg fill='none' stroke='%230E7C8C' stroke-width='0.7'%3E%3Cpath d='M100 18 L168 68 L142 158 L58 158 L32 68 Z'/%3E%3Cpath d='M100 18 L100 100 M168 68 L100 100 M142 158 L100 100 M58 158 L100 100 M32 68 L100 100'/%3E%3Cpath d='M58 158 L44 196 L156 196 L142 158'/%3E%3Cpath d='M44 196 L156 196'/%3E%3Ccircle cx='100' cy='100' r='26'/%3E%3C/g%3E%3C/svg%3E");
  background-size:contain;background-repeat:no-repeat;animation:ws-wire-spin 240s linear infinite}
@keyframes ws-wire-spin{to{transform:rotate(360deg)}}
.ws-atmo-noise{position:absolute;inset:0;opacity:.5;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.045'/%3E%3C/svg%3E")}
.ws-atmo-scan{position:absolute;left:0;right:0;height:140px;top:-150px;opacity:0;
  background:linear-gradient(180deg,transparent,var(--ws-scan) 45%,transparent)}
html[data-ws-agent=executing] .ws-atmo-scan{opacity:.8;animation:ws-scan-once 2.2s var(--ws-ease) 1}
@keyframes ws-scan-once{0%{transform:translateY(0);opacity:.8}100%{transform:translateY(68vh);opacity:0}}
.ws-atmo-glow{position:absolute;inset:0;opacity:0;transition:opacity .8s var(--ws-ease);
  background:radial-gradient(760px 440px at 0% 0%,var(--ws-glow),transparent 62%),
    radial-gradient(560px 360px at 100% 0%,var(--ws-glow),transparent 60%)}
.ws-atmo-particles{position:absolute;inset:0}
.ws-atmo-particles i{position:absolute;left:calc(8% + var(--i)*15%);top:-4px;width:2px;height:2px;
  background:var(--ws-accent);opacity:.3;animation:ws-particle linear infinite;
  animation-duration:calc(22s + var(--i)*4s);animation-delay:calc(var(--i)*-3s)}
@keyframes ws-particle{from{transform:translate(0,0)}to{transform:translate(46px,calc(100vh + 12px))}}
html[data-ws-agent=idle] .ws-atmo-grid{opacity:.22}
html[data-ws-agent=idle] .ws-atmo-particles i{opacity:.1}
html[data-ws-agent=thinking] .ws-atmo-glow{opacity:.6}
html[data-ws-agent=thinking] .ws-atmo-particles i{opacity:.5}
html[data-ws-agent=executing] .ws-atmo-glow{opacity:1}
html[data-ws-agent=executing] .ws-atmo-particles i{opacity:.65;animation-duration:calc(10s + var(--i)*2.4s)}
html[data-ws-agent=verifying] .ws-atmo-glow{opacity:.8}
html[data-ws-agent=completed] .ws-atmo-glow{opacity:1;animation:ws-glow-done 1.4s var(--ws-ease) 1}
@keyframes ws-glow-done{0%{opacity:1}100%{opacity:0}}
html[data-ws-agent=error] .ws-atmo-glow{opacity:.9;background:
  radial-gradient(760px 440px at 0% 0%,var(--ws-error-glow),transparent 62%),
  radial-gradient(560px 360px at 100% 0%,var(--ws-error-glow),transparent 60%)}

.ws-tel{position:fixed;inset:0;pointer-events:none;z-index:24;overflow:hidden;contain:strict;
  transform:translate(calc(var(--ws-px,0)*7px),calc(var(--ws-py,0)*4px));transition:transform .3s var(--ws-ease)}
.ws-tel span{position:absolute;font:400 9px/12px ${WS_MONO};letter-spacing:.12em;white-space:nowrap}
.ws-tel .far{color:var(--ws-text3);opacity:.14;animation:ws-tel-drift 90s ease-in-out infinite alternate}
.ws-tel .mid{color:var(--ws-text3);opacity:.22;animation:ws-tel-drift 50s ease-in-out infinite alternate-reverse}
.ws-tel .near{color:var(--ws-accent);opacity:.34;animation:ws-pulse 3s var(--ws-ease) infinite}
@keyframes ws-tel-drift{from{transform:translateY(-3px)}to{transform:translateY(5px)}}
html[data-ws-agent=executing] .ws-tel .mid{opacity:.34}
html[data-ws-agent=executing] .ws-tel .near{opacity:.5}
@media (max-width:1023px){.ws-tel .far{display:none}}

.ws-core{width:100%;max-width:calc(var(--dsh-composer-card-max-width,780px));margin:0 auto;
  border:1px solid var(--ws-border1);border-radius:6px;position:relative;
  background:linear-gradient(180deg,var(--ws-bg1),var(--ws-bg2));
  padding:7px 10px 8px;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;min-width:0}
.ws-core:before{content:"";position:absolute;inset:3px;pointer-events:none;opacity:.5;
  background:
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 0/8px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 0/1px 8px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 0/8px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 0/1px 8px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 100%/8px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 100%/1px 8px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 100%/8px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 100%/1px 8px no-repeat}
.ws-core[data-state=running]{border-color:var(--ws-accent-line);animation:ws-core-pulse 3.5s var(--ws-ease) infinite}
@keyframes ws-core-pulse{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 18px var(--ws-glow)}}
.ws-core-row1{display:flex;align-items:center;gap:10px;min-width:0}
.ws-core-task-label{font:600 9px/12px ${WS_MONO};letter-spacing:.14em;color:var(--ws-text3);flex:none}
.ws-core-task-label:before{content:"02 · "}
.ws-core-task{font:500 11px/14px ${WS_MONO};color:var(--ws-text1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ws-core-meta{margin-left:auto;font:400 10px/12px ${WS_MONO};color:var(--ws-text3);white-space:nowrap;font-variant-numeric:tabular-nums}
.ws-core-phases{display:flex;align-items:center;gap:6px}
.ws-core-node{display:inline-flex;align-items:center;gap:3px;font:600 8.5px/12px ${WS_MONO};letter-spacing:.05em;color:var(--ws-text3);flex:none}
.ws-core-node .g{font:600 9px/12px ${WS_MONO}}
.ws-core-node.done{color:var(--ws-text2)}
.ws-core-node.done .g{color:var(--ws-success)}
.ws-core-node.cur{color:var(--ws-accent)}
.ws-core-node.cur .g{animation:ws-pulse 1.6s var(--ws-ease) infinite}
.ws-core-node.fail{color:var(--ws-error)}
.ws-core-node.fail .g{color:var(--ws-error)}
.ws-core-pipe{flex:1;height:1px;background:var(--ws-border2);min-width:5px}
.ws-core-pipe.on{background:repeating-linear-gradient(90deg,var(--ws-accent) 0 3px,transparent 3px 7px);
  background-size:200% 100%;animation:ws-pipe-flow 1.2s linear infinite}
@keyframes ws-pipe-flow{to{background-position:-14px 0}}
.ws-core-tools{display:flex;align-items:center;gap:6px;font:400 10px/12px ${WS_MONO};color:var(--ws-text3);min-width:0;overflow:hidden}
.ws-core-tools .tl{flex:none}
.ws-core-tools .tn{color:var(--ws-text2);white-space:nowrap}
.ws-core-tools .tn.run{color:var(--ws-accent)}
.ws-core-tools .tn.run .g{animation:ws-pulse 1.4s var(--ws-ease) infinite}
.ws-core-proc{font:400 11px/16px ${WS_MONO};color:var(--ws-text3);display:flex;align-items:center;min-width:0}
.ws-core-proc.live{color:var(--ws-text2)}
.ws-core-proc.live:after{content:"▌";color:var(--ws-accent);margin-left:4px;animation:ws-blink 1.1s steps(1) infinite}
.ws-core-proc.done{color:var(--ws-success)}
.ws-core-proc.fault{color:var(--ws-error)}
.ws-core-proc-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

.ws-mark{width:13px;height:13px;display:inline-block;flex:none;position:relative;
  background:
    radial-gradient(circle 1.5px at 50% 50%,var(--ws-accent) 99%,transparent),
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 0/5px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 0/1px 5px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 100%/5px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 0 100%/1px 5px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 0/5px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 0/1px 5px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 100%/5px 1px no-repeat,
    linear-gradient(var(--ws-accent-line),var(--ws-accent-line)) 100% 100%/1px 5px no-repeat,
    linear-gradient(45deg,transparent 46%,var(--ws-accent) 46% 54%,transparent 54%) 50% 50%/9px 9px no-repeat}
html[data-ws-agent=executing] .ws-mark{animation:ws-pulse 1.6s var(--ws-ease) infinite}

.ws-statuschip{display:inline-flex;align-items:center;gap:8px;height:26px;padding:0 8px;
  border:1px solid var(--ws-border1);border-radius:4px;background:transparent;
  font:600 9px/12px ${WS_MONO};letter-spacing:.08em;text-transform:uppercase;color:var(--ws-text3);white-space:nowrap}
.ws-statuschip .on{color:var(--ws-accent)}
.ws-statuschip .pulse{animation:ws-pulse 2.2s var(--ws-ease) infinite}
.ws-statuschip .err{color:var(--ws-error)}
.ws-statuschip .ok{color:var(--ws-success)}
.ws-statuschip .sep{opacity:.3}

.ws-statusbar{display:flex;align-items:center;gap:14px;width:100%;
  max-width:calc(var(--dsh-composer-card-max-width,780px));margin:2px auto 0;
  padding:4px 10px;border-top:1px solid var(--ws-border1);
  color:var(--ws-text3);font:400 10px/16px ${WS_MONO};letter-spacing:.04em;text-transform:uppercase;
  box-sizing:border-box;font-variant-numeric:tabular-nums}
.ws-statusbar .ws-ok{color:var(--ws-accent)}
.ws-statusbar .sep{opacity:.3}
.ws-statusbar .priv{margin-left:auto;color:var(--ws-accent)}

.ws-palette-backdrop{position:fixed;inset:0;background:rgba(2,4,6,.5);backdrop-filter:blur(2px);z-index:70;animation:ws-fade .12s var(--ws-ease)}
@keyframes ws-fade{from{opacity:0}to{opacity:1}}
.ws-palette{position:fixed;top:16vh;left:50%;transform:translateX(-50%);width:min(560px,calc(100vw - 48px));
  background:var(--ws-bg2);border:1px solid var(--ws-border2);border-radius:6px;z-index:71;
  box-shadow:var(--ws-shadow);overflow:hidden;animation:ws-palette-in .15s var(--ws-ease)}
@keyframes ws-palette-in{from{transform:translate(-50%,-6px);opacity:0}to{transform:translate(-50%,0);opacity:1}}
.ws-palette-input{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--ws-border1)}
.ws-palette-input .p{color:var(--ws-accent);font:600 13px/18px ${WS_MONO}}
.ws-palette-input input{flex:1;background:transparent;border:none;outline:none;color:var(--ws-text1);
  font:400 13px/18px ${WS_MONO}}
.ws-palette-input input::placeholder{color:var(--ws-text3)}
.ws-palette-item{display:flex;align-items:center;gap:10px;padding:7px 12px;cursor:pointer;
  border-left:2px solid transparent;font:400 12px/18px ${WS_SANS};color:var(--ws-text2)}
.ws-palette-item:hover,.ws-palette-item.sel{background:var(--ws-bg3);color:var(--ws-text1);border-left-color:var(--ws-accent)}
.ws-palette-item .kbd{margin-left:auto;font:400 10px/14px ${WS_MONO};color:var(--ws-text3);
  border:1px solid var(--ws-border2);border-radius:3px;padding:0 5px;background:var(--ws-bg1)}
.ws-palette-empty{padding:10px 12px;font:400 11px/16px ${WS_MONO};color:var(--ws-text3)}

.ws-cordis{display:flex;flex-direction:column;gap:8px;padding:10px 12px;
  border:1px solid var(--ws-border1);border-radius:6px;background:var(--ws-bg1);
  font:400 11px/16px ${WS_MONO};color:var(--ws-text2)}
.ws-cordis .t{font:600 10px/12px ${WS_MONO};letter-spacing:.14em;color:var(--ws-text1);text-transform:uppercase}
.ws-cordis .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.ws-swatch{display:inline-flex;align-items:center;gap:5px;font:400 10px/14px ${WS_MONO};color:var(--ws-text3)}
.ws-swatch i{width:8px;height:8px;border-radius:2px}

html[data-ws-privacy] .qDHVXG_root{filter:blur(6px)}
html[data-ws-privacy] .wSkVaW_crumb,html[data-ws-privacy] .wSkVaW_crumbCurrent,html[data-ws-privacy] .wSkVaW_crumbSeg,html[data-ws-privacy] .pXSMma_workspaceLabel{filter:blur(5px)}
html[data-ws-privacy] .o3BgMG_summary,html[data-ws-privacy] .o3BgMG_summarySuffix,html[data-ws-privacy] .o3BgMG_fileLink,html[data-ws-privacy] ._path_srovd_53{filter:blur(5px)}
html[data-ws-privacy] .ws-core-task{filter:blur(5px)}
html[data-ws-privacy] .ws-tel span{filter:blur(4px)}
`

function apply(ctx) {
  const h = React.createElement
  const theme = ctx.get('theme')
  const slots = ctx.get('slots')
  const layoutSvc = ctx.get('layout')

  if (theme !== undefined) {
    try { theme.overrideTokens('dsh-workbench-ui', THEME_TOKENS) } catch (e) { console.error('aw theme tokens:', e) }
  }
  injectCss(CSS_TOKENS + CSS_SHELL + CSS_WS)

  const fmtTime = (ms) => {
    const total = Math.max(0, ms || 0) / 1000
    const m = Math.floor(total / 60)
    const s = Math.floor(total % 60)
    const d = Math.floor((total % 1) * 10)
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '.' + String(d)
  }
  const fmtNum = (n) => {
    if (n === undefined || n === null) return '—'
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
    return String(n)
  }
  const phaseIndex = {
    idle: -1, analyzing: 0, planning: 1, executing: 2, observing: 3, verifying: 4, completed: 6,
    error: -2, cancelled: -2, waiting: -2,
  }

  function useSnapshot(sessionId) {
    const [snap, setSnap] = React.useState(null)
    const [started] = React.useState(() => Date.now())
    React.useEffect(() => {
      let alive = true
      const tick = () => {
        fetchSnapshot(sessionId)
          .then((data) => { if (alive) setSnap({ data: data, now: Date.now() }) })
          .catch(() => { if (alive) setSnap((prev) => prev || { data: { ok: false }, now: Date.now() }) })
      }
      tick()
      const stop = window.setInterval(tick, 1000)
      return () => { alive = false; window.clearInterval(stop) }
    }, [sessionId])
    return { snap: snap && snap.data, started: started, now: snap && snap.now }
  }

  function useStore() {
    const [state, setState] = React.useState(store.get())
    React.useEffect(() => store.subscribe(setState), [])
    return state
  }

  function AgentCore(props) {
    const { snap, started, now } = useSnapshot(props.sessionId)
    const a = (snap && snap.agent) || {}
    const ok = !!(snap && snap.ok)
    const act = snap && snap.activity
    const machine = snap && snap.machine
    const phase = (machine && machine.phase) || (ok ? 'idle' : 'offline')
    const label = (machine && machine.label) || (ok ? 'IDLE' : 'OFFLINE')
    const running = a.state === 'running'
    const task = (snap && snap.goal && snap.goal.objective) || ''
    const tools = (snap && snap.toolNames) || []
    const agentsArr = (snap && snap.agents) || []
    let n = 1
    for (let i = 0; i < agentsArr.length; i++) {
      if (agentsArr[i].id === a.id) { n = i + 1; break }
    }
    const elapsed = now ? Math.max(0, now - started) : 0
    const stages = ['ANALYZE', 'PLAN', 'EXECUTE', 'OBSERVE', 'VERIFY', 'COMPLETE']
    const cur = phaseIndex[phase] !== undefined ? phaseIndex[phase] : -1
    const special = phase === 'error' || phase === 'cancelled' || phase === 'waiting'
    const last = (act && act.last) || {}
    let proc = 'STANDBY — AWAITING INSTRUCTION'
    let procCls = ''
    if (phase === 'executing') {
      proc = last.name ? 'EXECUTING — ' + last.name : 'EXECUTING'
      procCls = ' live'
    } else if (phase === 'observing') {
      proc = 'OBSERVING — RESULT INGESTED'
      procCls = ' live'
    } else if (phase === 'analyzing' || phase === 'planning') {
      proc = (phase === 'planning' ? 'PLANNING' : 'ANALYZING') + (last.text ? ' — ' + last.text : '')
      procCls = ' live'
    } else if (phase === 'verifying') {
      proc = 'VERIFYING — FINAL RESPONSE'
      procCls = ' live'
    } else if (phase === 'completed') {
      proc = 'COMPLETE — TASK FINISHED'
      procCls = ' done'
    } else if (phase === 'error') {
      proc = 'FAULT — INSPECT SESSION LOG'
      procCls = ' fault'
    } else if (phase === 'cancelled') {
      proc = 'CANCELLED — TURN ABORTED'
    } else if (phase === 'waiting') {
      proc = 'WAITING — BLOCKED'
    }
    const stagesEl = []
    for (let i = 0; i < stages.length; i++) {
      let glyph = '○'
      let cls = 'ws-core-node'
      if (special) {
        glyph = i < Math.max(0, cur - 1) ? '✓' : (i === stages.length - 1 ? (phase === 'error' ? '×' : '○') : '○')
        cls = i < Math.max(0, cur - 1) ? 'ws-core-node done' : (i === stages.length - 1 ? (phase === 'error' ? 'ws-core-node fail' : 'ws-core-node') : 'ws-core-node')
      } else if (i < cur) {
        glyph = '✓'
        cls = 'ws-core-node done'
      } else if (i === cur) {
        glyph = '●'
        cls = 'ws-core-node cur'
      }
      stagesEl.push(h('span', { key: 's' + i, className: cls }, h('span', { className: 'g' }, glyph), stages[i]))
      if (i < stages.length - 1) {
        stagesEl.push(h('span', { key: 'p' + i, className: 'ws-core-pipe' + (i < cur ? ' on' : '') }))
      }
    }
    const toolList = (act && act.tools) || []
    const toolEls = []
    if (toolList.length > 0) {
      toolEls.push(h('span', { className: 'tl', key: 't0' }, 'AGENT ●'))
      for (let i = 0; i < toolList.length && i < 4; i++) {
        const t = toolList[i]
        const glyph = t.state === 'running' ? '◐' : '✓'
        toolEls.push(h('span', { key: 't' + (i + 1), className: 'tn' + (t.state === 'running' ? ' run' : '') },
          h('span', { className: 'g' }, glyph), ' ' + (t.name || 'tool')))
        if (i < toolList.length - 1 && i < 3) toolEls.push(h('span', { key: 'l' + i }, '→'))
      }
    }
    return h('div', { className: 'ws-core', 'data-state': running ? 'running' : 'idle' },
      h('div', { className: 'ws-core-row1' },
        h('span', { className: 'ws-mark' }),
        h('span', { className: 'ws-core-task-label' }, 'TASK'),
        h('span', { className: 'ws-core-task' }, task || 'NO ACTIVE TASK'),
        h('span', { className: 'ws-core-meta' },
          'AGENT ' + String(n).padStart(2, '0') + ' · ' + label + ' · TOOLS ' + tools.length + ' · RT ' + fmtTime(elapsed))),
      h('div', { className: 'ws-core-phases' }, stagesEl),
      toolEls.length > 0 ? h('div', { className: 'ws-core-tools' }, toolEls) : null,
      h('div', { className: 'ws-core-proc' + procCls },
        h('span', { className: 'ws-core-proc-text' }, proc)),
    )
  }

  function SystemChip() {
    const { snap } = useSnapshot(undefined)
    const ok = !!(snap && snap.ok)
    const machine = snap && snap.machine
    const phase = (machine && machine.phase) || 'idle'
    const running = phase === 'analyzing' || phase === 'planning' || phase === 'executing' || phase === 'observing' || phase === 'verifying'
    const done = phase === 'completed'
    const fault = phase === 'error'
    const sysDot = h('span', { className: ok ? 'on' : 'err' }, ok ? '●' : '○')
    const agDot = fault
      ? h('span', { className: 'err' }, '×')
      : (done ? h('span', { className: 'ok' }, '✓') : h('span', { className: 'on' + (running ? ' pulse' : '') }, '●'))
    return h('span', { className: 'ws-statuschip' },
      h('span', { className: 'ws-mark' }),
      h('span', null, 'SYS ', sysDot, ' ', ok ? 'ONLINE' : 'OFFLINE'),
      h('span', { className: 'sep' }, '·'),
      h('span', null, 'AGENT ', agDot, ' ', done ? 'COMPLETE' : (running ? 'PROCESSING' : (fault ? 'FAULT' : 'IDLE'))),
    )
  }

  function TelemetryField() {
    const { snap } = useSnapshot(undefined)
    const g = snap && snap.git
    const env = snap && snap.env
    const t = snap && snap.tokens
    const act = snap && snap.activity
    const agentsArr = (snap && snap.agents) || []
    const toolNames = (snap && snap.toolNames) || []
    const machine = snap && snap.machine
    const running = (machine && machine.phase !== 'idle' && machine.phase !== 'completed') || false
    const head = (g && g.head) || '——'
    const changes = g ? ((g.changed || 0) + (g.added || 0) + (g.deleted || 0)) : 0
    const lastTool = (act && act.tools && act.tools.length > 0) ? act.tools[0].name : ''
    return h('div', { className: 'ws-tel', 'aria-hidden': 'true' },
      h('span', { className: 'far', style: { left: '38%', top: '9%' } }, 'SRC ' + String(head).toUpperCase()),
      h('span', { className: 'far', style: { left: '76%', top: '22%' } }, 'Δ ' + String(changes).padStart(3, '0')),
      h('span', { className: 'far', style: { left: '12%', top: '52%' } }, 'SYNC ' + String((snap && snap.sessionCount) || 0).padStart(2, '0')),
      h('span', { className: 'mid', style: { left: '58%', top: '70%' } }, 'PROC ' + String(agentsArr.length).padStart(2, '0')),
      h('span', { className: 'mid', style: { left: '30%', top: '84%' } }, 'NODE ' + String(toolNames.length).padStart(2, '0')),
      h('span', { className: 'mid', style: { left: '82%', top: '58%' } }, 'EXEC ' + String((act && act.commands) || 0).padStart(2, '0')),
      h('span', { className: 'mid', style: { left: '9%', top: '24%' } }, 'MEM ' + (t && t.total !== undefined ? fmtNum(t.total) : '——')),
      h('span', { className: 'far', style: { left: '66%', top: '40%' } }, (env && env.os) || 'OS ——'),
      running && lastTool
        ? h('span', { className: 'near', style: { right: '24%', bottom: '104px' } }, '> ' + lastTool)
        : null,
    )
  }

  function StatusBar(props) {
    const st = useStore()
    const { snap, started, now } = useSnapshot(props.sessionId)
    const ok = !!(snap && snap.ok)
    const a = (snap && snap.agent) || {}
    const g = snap && snap.git
    const m = snap && snap.model
    const t = snap && snap.tokens
    const machine = snap && snap.machine
    const state = (machine && machine.label) || (ok ? 'IDLE' : 'OFFLINE')
    const active = a.state === 'running'
    const elapsed = now ? Math.max(0, now - started) : 0
    return h('div', { className: 'ws-statusbar' },
      h('span', { className: ok ? 'ws-ok' : '' }, '● ' + (ok ? 'ONLINE' : 'OFFLINE')),
      h('span', { className: 'sep' }, '|'),
      h('span', null, 'GIT ' + (g && g.branch ? g.branch : (g && g.initialized === false ? 'NONE' : '—'))
        + (g && g.changed ? ' ' + g.changed + 'M' : '') + (g && g.added ? ' ' + g.added + 'A' : '')),
      h('span', { className: 'sep' }, '|'),
      h('span', { className: active ? 'ws-ok' : '' }, 'AGENT ' + state),
      h('span', { className: 'sep' }, '|'),
      h('span', null, 'MODEL ' + (m && (m.model || m.label) ? (m.model || m.label) : '—')),
      h('span', { className: 'sep' }, '|'),
      h('span', null, 'TOK ' + (t && t.total !== undefined ? fmtNum(t.total) : '—')),
      h('span', { className: 'sep' }, '|'),
      h('span', null, 'RT ' + fmtTime(elapsed)),
      st.privacy ? h('span', { className: 'priv' }, 'PRIVATE') : null,
    )
  }

  function Palette(props) {
    const st = useStore()
    const [query, setQuery] = React.useState('')
    const [idx, setIdx] = React.useState(0)
    if (!st.paletteOpen) return null
    const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '')
    const M = isMac ? '⌘' : 'Ctrl'
    const actions = [
      { label: 'Toggle Workspace Sidebar', kbd: M + '\\', run: () => { if (layoutSvc) layoutSvc.toggleSidebar() } },
      { label: 'Toggle Details Panel', kbd: M + 'J', run: () => { if (layoutSvc) layoutSvc.openDetails() } },
      {
        label: 'Privacy Mask (for screenshots)',
        kbd: isMac ? '⌘⇧P' : 'Ctrl+Shift+P',
        run: () => store.set({ privacy: !store.get().privacy }),
      },
    ]
    const q = query.trim().toLowerCase()
    const filtered = q ? actions.filter((a) => a.label.toLowerCase().indexOf(q) >= 0) : actions
    const i = Math.max(0, Math.min(idx, filtered.length - 1))
    const run = (a) => { store.set({ paletteOpen: false }); a.run() }
    return h('div', { className: 'ws-palette-backdrop', onClick: () => store.set({ paletteOpen: false }) },
      h('div', { className: 'ws-palette', onClick: (e) => { if (e && e.stopPropagation) e.stopPropagation() } },
        h('div', { className: 'ws-palette-input' },
          h('span', { className: 'p' }, '>'),
          h('input', {
            autoFocus: true,
            placeholder: 'Search commands...',
            value: query,
            onChange: (e) => { setQuery(e.target.value); setIdx(0) },
            onKeyDown: (e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((v) => Math.min(filtered.length - 1, v + 1)) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((v) => Math.max(0, v - 1)) }
              else if (e.key === 'Enter' && filtered.length > 0) { e.preventDefault(); run(filtered[Math.max(0, Math.min(idx, filtered.length - 1))]) }
            },
          })),
        filtered.length > 0
          ? filtered.map((a, k) => h('div', {
              key: a.label,
              className: 'ws-palette-item' + (k === i ? ' sel' : ''),
              onMouseEnter: () => setIdx(k),
              onClick: () => run(a),
            }, h('span', null, a.label), a.kbd ? h('span', { className: 'kbd' }, a.kbd) : null))
          : h('div', { className: 'ws-palette-empty' }, 'NO MATCHING COMMANDS'),
      ),
    )
  }

  function Atmosphere() {
    const { snap } = useSnapshot(undefined)
    const machine = snap && snap.machine
    const phase = (machine && machine.phase) || 'idle'
    React.useEffect(() => {
      const el = document.documentElement
      if (!el) return
      el.setAttribute('data-ws-agent', phase)
      return () => { el.removeAttribute('data-ws-agent') }
    }, [phase])
    return h('div', { className: 'ws-atmo', 'aria-hidden': 'true' },
      h('div', { className: 'ws-atmo-grid' }),
      h('div', { className: 'ws-atmo-wire' }),
      h('div', { className: 'ws-atmo-noise' }),
      h('div', { className: 'ws-atmo-scan' }),
      h('div', { className: 'ws-atmo-glow' }),
      h('div', { className: 'ws-atmo-particles' },
        [0, 1, 2, 3, 4, 5].map((i) => h('i', { key: i, style: { '--i': i } }))),
    )
  }

  function CordisPanel(props) {
    const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '')
    const privKbd = isMac ? '⌘⇧P' : 'CTRL+SHIFT+P'
    return h('div', { className: 'ws-cordis' },
      h('div', { className: 't' }, 'DSH-WORKBENCH-UI'),
      h('div', { className: 'row' }, 'PREMIUM COMPUTATIONAL INSTRUMENT'),
      h('div', { className: 'row' }, privKbd + ' PRIVACY MASK FOR SCREENSHOTS'),
      h('div', { className: 'row' }, (props.packageId || '')),
      h('div', { className: 'row', style: { color: 'var(--ws-text3)' } }, 'AI SOFTWARE ENGINEERING'),
    )
  }

  if (slots !== undefined) {
    slots.inject('conversation.input.dock', () => slots.register(
      { name: 'conversation.input.dock', id: 'wb-agent-core', order: 30, label: () => 'agent-core' },
      (props) => h(AgentCore, { sessionId: props.sessionId }),
    ))
    slots.inject('conversation.composer.dock', () => slots.register(
      { name: 'conversation.composer.dock', id: 'wb-statusbar', order: 30, label: () => 'status' },
      (props) => h(StatusBar, { sessionId: props.sessionId }),
    ))
    slots.inject('conversation.session.header.actions', () => slots.register(
      { name: 'conversation.session.header.actions', id: 'wb-system-chip', order: 39, label: () => 'system status' },
      () => h(SystemChip),
    ))
    slots.inject('shell.overlay', () => slots.register(
      { name: 'shell.overlay', id: 'wb-atmosphere', order: 0, label: () => 'atmosphere' },
      () => h(Atmosphere),
    ))
    slots.inject('shell.overlay', () => slots.register(
      { name: 'shell.overlay', id: 'wb-telemetry', order: 1, label: () => 'telemetry' },
      () => h(TelemetryField),
    ))
    slots.inject('shell.overlay', () => slots.register(
      { name: 'shell.overlay', id: 'wb-palette', order: 20, label: () => 'command palette' },
      (props) => h(Palette, props),
    ))
    slots.inject('tool.view.cordis', () => slots.register(
      { name: 'tool.view.cordis', key: 'self' },
      (props) => h(CordisPanel, { packageId: props.packageId }),
    ))
  }

  ctx.effect(() => {
    const isField = (t) => {
      const tag = t && t.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || (t && t.isContentEditable)
    }
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey
      const key = (e.key || '').toLowerCase()
      if (mod && e.shiftKey && key === 'p') {
        e.preventDefault()
        store.set({ privacy: !store.get().privacy })
      } else if (mod && (key === 'k' || key === 'p')) {
        e.preventDefault()
        store.set({ paletteOpen: !store.get().paletteOpen })
      } else if (mod && key === '\\' && !isField(e.target)) {
        e.preventDefault()
        if (layoutSvc) layoutSvc.toggleSidebar()
      } else if (mod && key === 'j' && !isField(e.target)) {
        e.preventDefault()
        if (layoutSvc) layoutSvc.openDetails()
      } else if (e.key === 'Escape') {
        const s = store.get()
        if (s.paletteOpen) store.set({ paletteOpen: false })
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  ctx.effect(() => {
    const applyPrivacy = () => {
      const el = document.documentElement
      if (!el) return
      const on = store.get().privacy
      if (on) el.setAttribute('data-ws-privacy', 'on')
      else el.removeAttribute('data-ws-privacy')
    }
    applyPrivacy()
    return store.subscribe(() => applyPrivacy())
  })

  ctx.effect(() => {
    let mq
    let timer
    try {
      mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)')
      const onTheme = () => {
        const el = document.documentElement
        if (!el) return
        el.classList.add('ws-morph')
        if (timer) window.clearTimeout(timer)
        timer = window.setTimeout(() => { el.classList.remove('ws-morph') }, 560)
      }
      if (mq && typeof mq.addEventListener === 'function') mq.addEventListener('change', onTheme)
    } catch (e) {}
    return () => {
      if (mq && typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onTheme)
      if (timer) window.clearTimeout(timer)
    }
  })

  ctx.effect(() => {
    let fine = true
    try { fine = !window.matchMedia || window.matchMedia('(pointer:fine)').matches } catch (e) {}
    if (!fine) return
    const update = (e) => {
      try {
        const w = window.innerWidth || 1
        const hgt = window.innerHeight || 1
        document.documentElement.style.setProperty('--ws-px', String(((e.clientX / w) * 2 - 1).toFixed(3)))
        document.documentElement.style.setProperty('--ws-py', String(((e.clientY / hgt) * 2 - 1).toFixed(3)))
      } catch (err) {}
    }
    const throttled = (() => {
      let pending = false
      let last = 0
      return (e) => {
        const now = Date.now()
        if (now - last < 80) return
        last = now
        update(e)
        if (pending) return
        pending = true
        window.setTimeout(() => { pending = false }, 80)
      }
    })()
    window.addEventListener('mousemove', throttled, { passive: true })
    return () => {
      window.removeEventListener('mousemove', throttled)
    }
  })
}

exports.apply = apply;
exports.name = "dsh-workbench-ui";
return module.exports;
	}
});

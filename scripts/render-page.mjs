// render-page.mjs — 把小程序页面 WXML+WXSS 转成独立 HTML，用 Chrome 无头渲染成 PNG 供可视化核对。
// 用法: node render-page.mjs <page> <mock.json> [height]
// 例如: node render-page.mjs discover scripts/preview/discover.main.json 2400
//
// 说明: 这是给开发者(我)自查颜色的离线工具, 不进小程序包。零后端, 纯静态转译。
import fs from 'fs';
import path from 'path';

const ROOT = '/Users/conrad/WorkBuddy/调酒灵感小程序/miniprogram';
const COMPONENTS_DIR = path.join(ROOT, 'components');
const OUT_DIR = '/Users/conrad/WorkBuddy/调酒灵感小程序/scripts/preview';

const page = process.argv[2];
const mockPath = process.argv[3];
const height = parseInt(process.argv[4] || '2400', 10);
if (!page || !mockPath) {
  console.error('用法: node render-page.mjs <page> <mock.json> [height]');
  process.exit(1);
}

const mock = JSON.parse(fs.readFileSync(mockPath, 'utf8'));

/* ---------- WXML 极简解析 ---------- */
function parseAttrs(s) {
  const attrs = {};
  const re = /([:\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\{([^}]*)\}\}))?/g;
  let m;
  while ((m = re.exec(s))) {
    const name = m[1];
    let val = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? '{{' + m[4] + '}}' : '';
    attrs[name] = val;
  }
  return attrs;
}

function parseWXML(src) {
  let pos = 0;
  const len = src.length;
  function parseChildren() {
    const nodes = [];
    while (pos < len) {
      if (src.startsWith('<!--', pos)) {
        const e = src.indexOf('-->', pos);
        pos = e < 0 ? len : e + 3;
        continue;
      }
      if (src.startsWith('</', pos)) return nodes;
      if (src[pos] !== '<') {
        const n = src.indexOf('<', pos);
        const text = n < 0 ? src.slice(pos) : src.slice(pos, n);
        if (text.length) nodes.push({ type: 'text', text });
        pos = n < 0 ? len : n;
        continue;
      }
      const e = src.indexOf('>', pos);
      if (e < 0) { pos = len; break; }
      const isSelf = src[e - 1] === '/';
      const raw = src.slice(pos + 1, isSelf ? e - 1 : e);
      const sp = raw.search(/\s/);
      const tag = (sp < 0 ? raw : raw.slice(0, sp)).trim();
      const attrStr = sp < 0 ? '' : raw.slice(sp + 1).trim();
      const attrs = parseAttrs(attrStr);
      pos = e + 1;
      if (isSelf) {
        nodes.push({ type: 'element', tag, attrs, children: [] });
      } else {
        const children = parseChildren();
        const ce = src.indexOf('>', pos);
        if (ce >= 0) pos = ce + 1;
        nodes.push({ type: 'element', tag, attrs, children });
      }
    }
    return nodes;
  }
  return parseChildren();
}

/* ---------- {{}} 求值 ---------- */
function evalExpr(expr, scope) {
  try {
    const keys = Object.keys(scope);
    const fn = new Function(...keys, `return (${expr});`);
    return fn(...keys.map((k) => scope[k]));
  } catch (e) {
    console.warn(`[evalExpr warn] "${expr}" -> ${e.message}`);
    return '';
  }
}
function evalRaw(raw, scope) {
  const m = String(raw).match(/\{\{\s*([\s\S]*?)\s*\}\}/);
  return evalExpr(m ? m[1] : raw, scope);
}
function resolve(val, scope) {
  if (val == null) return '';
  if (typeof val !== 'string') return String(val);
  return val.replace(/\{\{\s*([\s\S]*?)\s*\}\}/g, (_, expr) => {
    const r = evalExpr(expr, scope);
    return r == null ? '' : String(r);
  });
}

/* ---------- 组件加载 ---------- */
const components = new Map();
function loadComponent(name, dir) {
  if (components.has(name)) return;
  const wxmlPath = path.join(dir, name + '.wxml');
  if (!fs.existsSync(wxmlPath)) return;
  const templateNodes = parseWXML(fs.readFileSync(wxmlPath, 'utf8'));
  let wxss = '';
  const wxssPath = path.join(dir, name + '.wxss');
  if (fs.existsSync(wxssPath)) wxss = fs.readFileSync(wxssPath, 'utf8');
  let using = {};
  const jsonPath = path.join(dir, name + '.json');
  if (fs.existsSync(jsonPath)) {
    try { using = JSON.parse(fs.readFileSync(jsonPath, 'utf8')).usingComponents || {}; } catch {}
  }
  for (const cpath of Object.values(using)) {
    const cdir = path.resolve(dir, cpath);
    loadComponent(path.basename(cdir), cdir);
  }
  components.set(name, { templateNodes, wxss });
}
for (const name of fs.readdirSync(COMPONENTS_DIR)) {
  const dir = path.join(COMPONENTS_DIR, name);
  if (fs.statSync(dir).isDirectory()) loadComponent(name, dir);
}

/* ---------- 转译 ---------- */
const STANDARD = {
  view: 'div', text: 'span', image: 'img', 'scroll-view': 'div',
  button: 'button', input: 'input', navigator: 'a', page: 'div', icon: 'span',
};
function isEvent(k) { return k.startsWith('bind') || k.startsWith('catch'); }

function renderComponent(tag, hostAttrs, hostChildren, hostScope) {
  const comp = components.get(tag);
  if (!comp) return `<div class="comp-fallback" data-tag="${tag}"></div>`;
  const namedSlots = {};
  const slotChildren = [];
  for (const ch of hostChildren) {
    if (ch.type !== 'element') continue;
    const sn = ch.attrs.slot;
    if (sn) (namedSlots[sn] = namedSlots[sn] || []).push(ch);
    else slotChildren.push(ch);
  }
  const propScope = {};
  for (const [k, v] of Object.entries(hostAttrs)) {
    if (k === 'class' || k === 'style' || k === 'id' || k === 'slot' || isEvent(k) || k.startsWith('data-')) continue;
    propScope[k] = /\{\{/.test(v) ? evalRaw(v, hostScope) : v;
  }
  const ctx = { hostChildren: slotChildren, hostScope, namedSlots };
  return transform(comp.templateNodes, propScope, ctx);
}

function transform(nodes, scope, ctx) {
  let out = '';
  for (const node of nodes) {
    if (node.type === 'text') {
      const t = resolve(node.text, scope);
      if (t.trim()) out += t;
      continue;
    }
    const tag = node.tag;
    if (tag === 'block') { out += transform(node.children, scope, ctx); continue; }
    if (tag === 'slot') {
      const name = node.attrs.name;
      const kids = name ? ctx.namedSlots[name] || [] : ctx.hostChildren || [];
      out += transform(kids, ctx.hostScope, ctx);
      continue;
    }
    if (tag === 'template' || tag === 'import' || tag === 'wxs') continue;

    if (node.attrs['wx:if'] !== undefined) {
      if (!evalRaw(node.attrs['wx:if'], scope)) continue;
    }
    const wxFor = node.attrs['wx:for'];
    if (wxFor !== undefined) {
      const arr = evalRaw(wxFor, scope) || [];
      const itemName = node.attrs['wx:for-item'] || 'item';
      const idxName = node.attrs['wx:for-index'] || 'index';
      const childAttrs = { ...node.attrs };
      delete childAttrs['wx:for']; delete childAttrs['wx:for-item'];
      delete childAttrs['wx:for-index']; delete childAttrs['wx:key'];
      for (let i = 0; i < arr.length; i++) {
        const cs = { ...scope, [itemName]: arr[i], [idxName]: i };
        out += renderEl(tag, childAttrs, node.children, cs, ctx);
      }
      continue;
    }
    out += renderEl(tag, node.attrs, node.children, scope, ctx);
  }
  return out;
}

function renderEl(tag, attrs, children, scope, ctx) {
  if (components.has(tag)) {
    return renderComponent(tag, attrs, children, scope);
  }
  const htmlTag = STANDARD[tag] || 'div';
  let open = '<' + htmlTag;
  if (attrs.class) open += ` class="${resolve(attrs.class, scope).replace(/"/g, '&quot;')}"`;
  if (attrs.style) open += ` style="${resolve(attrs.style, scope).replace(/"/g, '&quot;')}"`;
  if (tag === 'image' && attrs.src) open += ` src="${resolve(attrs.src, scope)}"`;
  if (tag === 'button' && attrs.type) open += ` type="${attrs.type}"`;
  if (tag === 'navigator' && attrs.href) open += ` href="${resolve(attrs.href, scope)}"`;
  if (attrs.id) open += ` id="${attrs.id}"`;
  open += '>';
  const inner = transform(children, scope, ctx);
  const voidTags = new Set(['img', 'input', 'br', 'hr']);
  const close = voidTags.has(htmlTag) ? '' : `</${htmlTag}>`;
  return open + inner + close;
}

/* ---------- CSS 组装 ---------- */
function buildCss() {
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
  const pm = appSrc.match(/page\s*\{([^}]*)\}/);
  const inner = pm[1];
  const varLines = inner.split('\n').filter((l) => /^\s*--[\w-]+\s*:/.test(l));
  const baseLines = inner.split('\n')
    .filter((l) => !/^\s*--[\w-]+\s*:/.test(l) && l.trim())
    .map((l) => l.trim()).join(' ');

  let css = appSrc.replace(pm[0],
    `:root{\n${varLines.join('\n')}\n  --page-top: 88px;\n  --status-bar-height: 44px;\n}\nbody{${baseLines}}`);

  for (const comp of components.values()) css += '\n' + comp.wxss;

  // 页面自身 WXSS（页面级样式此前遗漏，导致 page-specific 改动无法在 PNG 中验证）
  const pageWxssPath = path.join(ROOT, 'pages', page, page + '.wxss');
  if (fs.existsSync(pageWxssPath)) {
    css += '\n/* page wxss */\n' + fs.readFileSync(pageWxssPath, 'utf8');
  }

  css += `
view,text,scroll-view,image,button,input,navigator{box-sizing:border-box;}
view{display:block;}
text{display:inline;}
scroll-view{display:block;}
image{display:block;max-width:100%;}
button{font-family:inherit;font-size:inherit;line-height:inherit;margin:0;padding:0;background:none;border:none;cursor:pointer;}
.shell,.body,.page{box-sizing:border-box;}
`;
  // rpx -> px (750rpx = 设计宽; 渲染在 750px 宽容器 -> 1:1)
  css = css.replace(/(\d*\.?\d+)rpx/g, '$1px');
  return css;
}

/* ---------- 生成 ---------- */
const pageWxml = fs.readFileSync(path.join(ROOT, 'pages', page, page + '.wxml'), 'utf8');
const pageNodes = parseWXML(pageWxml);
const css = buildCss();
const ctx0 = { hostChildren: [], hostScope: mock, namedSlots: {} };
const body = transform(pageNodes, mock, ctx0);

const html = `<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=750">
<style>${css}</style>
<style>
html,body{margin:0;background:#0b0e0f;}
.preview{width:750px;margin:0 auto;background:var(--cream);min-height:100vh;}
</style>
</head>
<body>
<div class="preview">${body}</div>
</body>
</html>`;

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
const base = path.basename(mockPath, '.json');
const outHtml = path.join(OUT_DIR, base + '.html');
const outPng = path.join(OUT_DIR, base + '.png');
fs.writeFileSync(outHtml, html, 'utf8');
console.log('HTML ->', outHtml);
console.log('PNG  ->', outPng, '(用 Chrome 无头渲染, 高度', height, ')');

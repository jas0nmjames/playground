'use strict';
/**
 * Writes docs/features.md, the one source for what Medianville does, into the two places that show it:
 *
 *   README.md        between <!-- BEGIN features-opening --> … END and <!-- BEGIN features-body --> … END (Markdown,
 *                    with the GIFs and the Try it links)
 *   about/index.html between <!-- BEGIN features-about --> … END and <!-- BEGIN features-real --> … END (HTML, with
 *                    static images only: no GIF, and no caption that belonged to one)
 *
 * scripts/build.js calls outputs() and writes, or with --check compares, what it returns. The format of features.md
 * is described in the comment at its top.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GH = 'https://github.com/jas0nmjames/playground/blob/main/mapping-synthetic-transactions/';

// ─── parse ────────────────────────────────────────────────────────────────

function parse(src) {
  src = src.replace(/^<!--[\s\S]*?\n-->\s*/, '');   // the notes at the top end with a --> on a line of its own (they quote others)
  const parts = src.split(/^## /m);
  const sections = [{ id: 'opening', title: null, attrs: {}, body: parts[0].trim() }];
  for (const part of parts.slice(1)) {
    const nl = part.indexOf('\n');
    const head = part.slice(0, nl);
    const m = head.match(/^(.*?)\s*\{([^}]*)\}\s*$/);
    if (!m) throw new Error(`features.md: heading "${head}" needs {#id …}`);
    const attrs = {};
    let id = null;
    for (const tok of m[2].split(/\s+/).filter(Boolean)) {
      if (tok[0] === '#') id = tok.slice(1);
      else { const [k, v] = tok.split('='); attrs[k] = v; }
    }
    sections.push({ id, title: m[1], attrs, body: part.slice(nl + 1).trim() });
  }
  return sections;
}

// <!-- only:readme --> … <!-- /only -->: kept for README, dropped for About
function applyOnly(body, target) {
  body = body.replace(/^<!-- llms: .*-->\n+/m, '');
  return body.replace(/<!-- only:readme -->\n([\s\S]*?)\n<!-- \/only -->/g, (_, inner) => (target === 'readme' ? inner : ''));
}

// ─── README (Markdown) ────────────────────────────────────────────────────

function readmeBlock(sections) {
  return sections.map(s => {
    const body = applyOnly(s.body, 'readme').replace(/<!-- (?:more: .*|\/more) -->\n+/g, '').replace(/\n*<!-- \/more -->$/, '').replace(/\]\(\.\.\//g, '](');
    return (s.title ? `## ${s.title}\n\n` : '') + body;
  }).join('\n\n');
}

// ─── About (HTML) ─────────────────────────────────────────────────────────

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = t => esc(t).replace(/"/g, '&quot;');
const typo = t => t.replace(/(\w)'(\w)/g, '$1’$2').replace(/(^|[\s(])'/g, '$1‘').replace(/'/g, '’');

function aboutUrl(u) {
  if (u.startsWith('../readme-media/')) return u;                  // the About page is one folder down, as features.md is
  if (u.startsWith('../')) return GH + u.slice(3);
  return u;
}

function inline(t) {
  const codes = [];
  t = t.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  const imgs = [];
  t = t.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, u) => { imgs.push(`<img src="${escAttr(aboutUrl(u))}" alt="${escAttr(alt)}" loading="lazy" decoding="async">`); return `\u0001${imgs.length - 1}\u0001`; });
  const links = [];
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, u) => { links.push([text, u]); return `\u0002${links.length - 1}\u0002`; });
  t = typo(esc(t));
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  t = t.replace(/\u0002(\d+)\u0002/g, (_, i) => `<a href="${escAttr(aboutUrl(links[i][1]))}">${inline(links[i][0])}</a>`);
  t = t.replace(/\u0001(\d+)\u0001/g, (_, i) => imgs[i]);
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i])}</code>`);
}

function htmlBody(body) {
  const lines = applyOnly(body, 'about').split('\n');
  const out = [];
  let para = [], list = null, dropCaption = false;
  const flush = () => {
    if (para.length) {
      const text = para.join(' ');
      const img = text.match(/^!\[[^\]]*\]\(([^)]+)\)$/);
      if (img && /\.gif$/i.test(img[1])) dropCaption = true;       // About never loads a GIF
      else if (/^\*[^*].*\*$/.test(text) && dropCaption) dropCaption = false;   // …nor the caption under it
      else { dropCaption = false; out.push(img ? `<p class="feat-img">${inline(text)}</p>` : `<p>${inline(text)}</p>`); }
      para = [];
    }
    if (list) { out.push('<ul>\n' + list.map(l => `  <li>${inline(l)}</li>`).join('\n') + '\n</ul>'); list = null; }
  };
  for (const line of lines) {
    if (!line.trim()) { flush(); continue; }
    const more = line.match(/^<!-- (?:more: (.*)|\/more) -->$/);      // a fold: a heading that opens it, then its text
    if (more) { flush(); out.push(more[1] ? `<details class="more">\n<summary><h3>${typo(esc(more[1]))}</h3></summary>` : '</details>'); continue; }
    const li = line.match(/^- (.*)$/);
    if (li) { if (para.length) flush(); (list = list || []).push(li[1]); continue; }
    if (list) flush();
    para.push(line.trim());
  }
  flush();
  return out.join('\n');
}

function aboutBlock(sections) {
  return sections.map(s => `<h2 id="${s.id}">${typo(esc(s.title))}</h2>\n${htmlBody(s.body)}`).join('\n');
}

// ─── write into the files ─────────────────────────────────────────────────

function replaceBlock(content, name, generated, file) {
  const begin = `<!-- BEGIN ${name} -->`, end = `<!-- END ${name} -->`;
  const b = content.indexOf(begin), e = content.indexOf(end);
  if (b === -1 || e === -1) throw new Error(`Markers "${begin}" / "${end}" not found in ${file}.`);
  return content.slice(0, b) + `${begin}\n${generated}\n${end}` + content.slice(e + end.length);
}

function outputs() {
  const sections = parse(fs.readFileSync(path.join(ROOT, 'docs', 'features.md'), 'utf8'));
  const readmeFile = path.join(ROOT, 'README.md'), aboutFile = path.join(ROOT, 'about', 'index.html');
  const opening = sections.filter(s => s.id === 'opening' || s.attrs.readme === 'opening');
  const body = sections.filter(s => s.id !== 'opening' && s.attrs.readme !== 'opening');
  let readme = fs.readFileSync(readmeFile, 'utf8');
  readme = replaceBlock(readme, 'features-opening', readmeBlock(opening), 'README.md');
  readme = replaceBlock(readme, 'features-body', readmeBlock(body), 'README.md');
  let about = fs.readFileSync(aboutFile, 'utf8');
  for (const name of ['features', 'real']) {
    const set = sections.filter(s => s.attrs.about === name);
    about = replaceBlock(about, `features-${name === 'features' ? 'about' : 'real'}`, aboutBlock(set), 'about/index.html');
  }
  const llmsFile = path.join(ROOT, 'llms.txt');
  const llms = sections.map(s => s.body.match(/^<!-- llms: (.*) -->$/m)).find(Boolean);
  if (!llms) throw new Error('features.md: the city section needs an "llms:" comment line');
  const viewer = '- [The viewer](https://medianville.jasonjames.works/): ';
  const text = fs.readFileSync(llmsFile, 'utf8');
  if (!text.includes(viewer)) throw new Error('llms.txt: the "The viewer" line is missing');
  const llmsOut = text.replace(new RegExp('^' + viewer.replace(/[()[\]/.]/g, '\\$&') + '.*$', 'm'), () => viewer + llms[1]);
  return [{ file: readmeFile, content: readme }, { file: aboutFile, content: about }, { file: llmsFile, content: llmsOut }];
}

module.exports = { outputs, parse };

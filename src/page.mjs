const APPS = ['Uber Eats', 'Rappi', 'DiDi Food'];
const CHANNELS = [2044, 1747, 1776, 1728];
const PROGRAM = [
  ['addi x1, x0, 3', 1, 4], ['addi x2, x0, 3', 2, 4], ['beq x1, x2, 12', 3, 4],
  ['addi x31, x31, 1', 4, 2], ['addi x31, x31, 1', 5, 1], ['addi x3, x0, 4', 6, 4],
];
const CYCLES = 9;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const radios = (name, opts) => opts.map(([v, l], i) =>
  `<label><input type="radio" name="${name}" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('');

export function page(t, s, iou) {
  const root = t.path ? '../' : '';
  const site = 'https://czuniga28.github.io/';
  const cells = ([, start, len], row) => Array.from({ length: CYCLES }, (_, i) => {
    const c = i + 1, stage = c - start;
    if (stage >= 0 && stage < len) return `<td data-c="${c}" class="s${stage}"><span>${t.cpu.stages[stage]}</span></td>`;
    if (len < 4 && c === start + len) return `<td data-c="${c}" class="drop"><span>${t.cpu.dropped}</span></td>`;
    return `<td data-c="${c}"></td>`;
  }).join('');
  const data = { sim: t.sim, knee: { b: t.knee.readBase, m: t.knee.readModel }, notes: t.cpu.notes, iou };

  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${esc(t.description)}">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${site}${t.path}">
<link rel="canonical" href="${site}${t.path}">
<link rel="alternate" hreflang="en" href="${site}">
<link rel="alternate" hreflang="es" href="${site}es/">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${root}assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="${root}assets/schibsted-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}style.css">
<script src="${root}main.js" defer></script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="bar"><nav class="wrap">
  <a class="me" href="#top">${s.name}</a>
  <a href="#work">${t.nav.work}</a><a href="#about">${t.nav.about}</a><a href="#contact">${t.nav.contact}</a>
  <a class="lang" href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a>
</nav></header>

<main id="main">
<section class="hero wrap" id="top">
  <h1>${t.hero.h1}</h1>
  <p class="lead">${t.hero.p}</p>
</section>

<section class="sim-wrap wrap" aria-labelledby="sim-t">
  <form class="sim" id="sim">
    <h2 id="sim-t">${t.sim.title}</h2>
    <div class="controls">
      <fieldset><legend>${t.sim.from}</legend><div class="seg">${radios('app', APPS.map(a => [a, a]))}</div></fieldset>
      <fieldset><legend>${t.sim.what}</legend><div class="seg">${radios('case', Object.entries(t.sim.cases))}</div></fieldset>
      <button class="btn" type="submit">${t.sim.send}</button>
    </div>
    <ol class="track">${t.sim.stations.map(x => `<li><i></i><span>${x}</span></li>`).join('')}<li class="token" aria-hidden="true"></li></ol>
    <p class="outcome" role="status">${t.sim.out.idle}</p>
  </form>
  <p class="fine">${t.sim.note}</p>
</section>

<section class="integ wrap" id="work">
  <h2>${t.integ.h2}</h2>
  <div class="prose">${t.integ.p.map(p => `<p>${p}</p>`).join('')}</div>
  <dl class="facts">${t.integ.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
</section>

<section class="panel knee" aria-labelledby="knee-t"><div class="wrap">
  <div class="head"><h2 id="knee-t">${t.knee.h2}</h2><p>${t.knee.p}</p></div>
  <fieldset class="seg dark"><legend class="sr">${t.knee.h2}</legend>${radios('knee', [['m', t.knee.model], ['b', t.knee.base]])}</fieldset>
  <div class="plot" id="plot" aria-hidden="true"><div class="goal"><span>${t.knee.line}</span></div></div>
  <div class="axis" aria-hidden="true"><span>${t.knee.axis[0]}</span><span>${t.knee.axis[1]}</span></div>
  <p class="read" id="knee-read" role="status"></p>
  <div class="foot"><p>${t.knee.foot}</p><p>${t.built} ${t.knee.built}.<br><a href="${t.knee.href}">${t.knee.link}</a></p></div>
</div></section>

<section class="voice wrap" aria-labelledby="voice-t">
  <div><h2 id="voice-t">${t.voice.h2}</h2><p>${t.voice.p}</p><p class="fine">${t.built} ${t.voice.built}.</p></div>
  <figure><ul class="chat">${t.voice.chat.map(([w, x]) => `<li class="${w}">${x}</li>`).join('')}</ul><figcaption class="fine">${t.voice.note}</figcaption></figure>
</section>

<section class="panel cpu" aria-labelledby="cpu-t"><div class="wrap">
  <div class="head"><h2 id="cpu-t">${t.cpu.h2}</h2><p>${t.cpu.p}</p></div>
  <div class="cpu-ctl"><button class="btn" id="cpu-play" type="button">${t.cpu.play}</button>
    <label>${t.cpu.cycle} <output id="cpu-out">9</output><input id="cpu-range" type="range" min="1" max="${CYCLES}" value="${CYCLES}"></label></div>
  <div class="scroll" tabindex="0" role="region" aria-labelledby="cpu-t"><table id="pipe">
    <thead><tr><th scope="col">${t.cpu.instr}</th>${Array.from({ length: CYCLES }, (_, i) => `<th scope="col" data-c="${i + 1}">${i + 1}</th>`).join('')}</tr></thead>
    <tbody>${PROGRAM.map((r, i) => `<tr><th scope="row">${r[0]}</th>${cells(r, i)}</tr>`).join('')}</tbody></table></div>
  <p class="read" id="cpu-note" role="status">${t.cpu.notes[CYCLES]}</p>
  <p><a href="${t.cpu.href}">${t.cpu.link}</a></p>
</div></section>

<section class="viz wrap" aria-labelledby="viz-t">
  <div class="tiles">${CHANNELS.map((n, i) => `<img src="${root}assets/channel-${i + 1}.webp" width="480" height="480" loading="lazy" alt="${t.viz.alt.replace('{n}', n)}">`).join('')}</div>
  <div><h2 id="viz-t">${t.viz.h2}</h2><p>${t.viz.p}</p><p>${t.viz.p2}</p><p><a href="${t.viz.href}">${t.viz.link}</a></p></div>
</section>

<section class="more wrap" aria-labelledby="more-t">
  <h2 id="more-t">${t.more.h2}</h2>
  ${t.more.items.map(p => `<details><summary><span class="t">${p.t}</span><span class="k">${p.k}</span></summary><div class="body"><p>${p.d}</p><p class="fine">${t.built} ${p.b}.${p.href ? ` <a href="${p.href}">${t.more.repo}</a>` : ''}</p></div></details>`).join('\n  ')}
</section>

<section class="about wrap" id="about">
  <h2>${t.about.h2}</h2>
  <div class="prose">${t.about.p.map(p => `<p>${p}</p>`).join('')}</div>
  <dl class="skills">${t.about.skills.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
</section>
</main>

<footer class="panel end" id="contact"><div class="wrap">
  <h2>${t.contact.h2}</h2><p>${t.contact.p}</p>
  <p class="acts"><a class="btn" href="mailto:${s.email}">${t.contact.email}</a><a href="https://github.com/czuniga28">${t.contact.gh}</a></p>
</div></footer>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
}

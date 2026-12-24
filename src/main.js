const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const data = JSON.parse($('#data').textContent);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const wait = ms => new Promise(r => setTimeout(r, still.matches ? 0 : ms));

// Order simulation
{
  const HOP = 620, STOP_AT = { ok: Infinity, dup: 2, forged: 1 };
  const form = $('#sim'), button = $('button', form), token = $('.token', form), out = $('.outcome', form);
  const stations = $$('.track li:not(.token)', form);
  let busy = false;

  const place = i => {
    const dot = $('i', stations[i]).getBoundingClientRect(), track = token.parentElement.getBoundingClientRect();
    const half = (dot.width - token.offsetWidth) / 2;
    token.style.transform = `translate(${dot.left - track.left + half}px, ${dot.top - track.top + half}px)`;
  };
  const clear = () => { token.style.opacity = 0; stations.forEach(s => s.classList.remove('pass', 'stop')); };

  async function travel(stopAt) {
    clear();
    await wait(260);
    place(0);
    await wait(300);
    token.style.opacity = 1;
    for (let i = 0; i < stations.length; i++) {
      place(i);
      await wait(HOP);
      stations[i].classList.add(i === stopAt ? 'stop' : 'pass');
      if (i === stopAt) return;
    }
  }

  async function run() {
    if (busy) return;
    busy = button.disabled = true;
    const f = new FormData(form), kind = f.get('case'), app = f.get('app');
    button.textContent = out.textContent = data.sim.sending;
    if (kind === 'dup') { await travel(Infinity); await wait(500); }
    await travel(STOP_AT[kind]);
    out.textContent = data.sim.out[kind].replace('{app}', app);
    button.textContent = data.sim.send;
    busy = button.disabled = false;
  }
  form.addEventListener('submit', e => { e.preventDefault(); run(); });
  form.addEventListener('change', () => { if (!busy) { clear(); out.textContent = data.sim.out.idle; } });
  addEventListener('resize', () => { if (!busy) token.style.opacity = 0; });

  // One automatic run, the first time the simulation is in view
  if (!still.matches) new IntersectionObserver((es, o) => {
    if (es.some(e => e.isIntersecting)) { o.disconnect(); run(); }
  }, { threshold: .5 }).observe($('.track', form));
}

// Knee MRI dot plot
{
  const GOAL = .5, BIN = .025, plot = $('#plot'), read = $('#knee-read');
  const dots = data.iou.map(() => { const d = document.createElement('div'); d.className = 'dot'; plot.append(d); return d; });

  const draw = () => {
    const model = $('input[name=knee]:checked').value === 'm', col = model ? 1 : 0;
    const w = plot.clientWidth, h = plot.clientHeight;
    const bins = data.iou.map(v => Math.min(Math.floor(v[col] / BIN + 1e-9), 1 / BIN - 1));
    const tallest = Math.max(...[0, 1].map(c => {
      const n = {}; data.iou.forEach(v => { const b = Math.floor(v[c] / BIN + 1e-9); n[b] = (n[b] || 0) + 1; });
      return Math.max(...Object.values(n));
    }));
    const step = Math.min(w * BIN, (h - 34) / tallest), size = step * .86, stack = {};
    plot.style.setProperty('--d', `${size}px`);
    dots.forEach((d, i) => {
      const b = bins[i], level = stack[b] = (stack[b] ?? -1) + 1;
      d.style.transform = `translate(${(b + .5) * BIN * w - size / 2}px, ${-level * step - 4}px)`;
      d.classList.toggle('hit', data.iou[i][col] >= GOAL);
    });
    read.textContent = data.knee[model ? 'm' : 'b'].replace('{n}', data.iou.filter(v => v[col] >= GOAL).length);
  };
  $$('input[name=knee]').forEach(i => i.addEventListener('change', draw));
  new ResizeObserver(draw).observe(plot);
}

// Pipeline stepper
{
  const TICK = 750, range = $('#cpu-range'), out = $('#cpu-out'), note = $('#cpu-note'), play = $('#cpu-play');
  let timer;
  const show = c => {
    range.value = out.textContent = c;
    note.textContent = data.notes[c];
    $$('#pipe [data-c]').forEach(el => {
      el.classList.toggle('off', +el.dataset.c > c);
      el.classList.toggle('now', +el.dataset.c === c);
    });
  };
  range.addEventListener('input', () => { clearInterval(timer); show(+range.value); });
  play.addEventListener('click', () => {
    clearInterval(timer);
    let c = 1; show(c);
    timer = setInterval(() => { show(++c); if (c >= +range.max) clearInterval(timer); }, TICK);
  });
  show(+range.max);
}

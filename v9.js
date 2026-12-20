/* Replay observed aggregates only. No questions, predictions, or simulated answers. */
(function () {
  'use strict';
  const percent = value => value == null ? '—' : (value * 100).toFixed(1) + '%';
  function policy(data, key, index) {
    const m = data.models[key], row = m.risk_curve[index], mb = m.by_class.maybe;
    if (row.correct + row.errors !== row.accepted || row.accepted + row.held !== data.n) {
      throw new Error('Inconsistent count totals');
    }
    return {
      cut: row.threshold.toFixed(2), accuracy: percent(row.accuracy), coverage: percent(row.coverage),
      correct: row.correct, errors: row.errors, held: row.held, all: m.correct + '/' + data.n,
      maybe: mb.true_positive + '/' + mb.support, precision: percent(mb.precision),
      macro: m.macro_f1.toFixed(3),
      reading: row.correct + ' of ' + row.accepted + ' kept answers were right. That covers ' +
        percent(row.correct / data.n) + ' of the full test with a correct answer. Dots are grouped by outcome.'
    };
  }
  function transfer(name, data) {
    const m = data.models.canonical, baseline = data.models.always_yes, mb = m.by_class.maybe;
    return [
      name, percent(m.accuracy), m.correct + '/' + data.n + ' right · Always yes ' + percent(baseline.accuracy),
      mb.support ? mb.true_positive + ' of ' + mb.support + ' insufficient-evidence cases recognized.' :
        'Binary questions only. ' + data.reference_counts.yes + ' of ' + data.n + ' have a “yes” reference.'
    ];
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {policy, transfer};
    return;
  }
  const el = id => document.getElementById(id);
  async function load(name) {
    const response = await fetch('./evidence/v9_' + name + '.json');
    if (!response.ok) throw new Error('Missing ' + name);
    return response.json();
  }
  function show(data) {
    const form = el('controls'), range = el('threshold'), buttons = form.querySelectorAll('button');
    const points = Array.from({length: data.n}, () => document.createElement('i'));
    el('dots').replaceChildren(...points);
    function update() {
      const index = Number(range.value);
      const choice=el('reader').value;
      form.querySelector('fieldset').hidden=choice!=='canonical';
      const metrics = policy(data, choice==='canonical'?form.elements.weight.value:choice, index);
      for (const [id, text] of Object.entries(metrics)) el(id).textContent = text;
      const gap=450-metrics.correct;
      el('targetNote').textContent=gap>metrics.held?
        'Even perfect review would leave '+(gap-metrics.held)+' more corrections to reach 90% overall.':
        'To reach 90% overall with the kept answers unchanged, a reviewer would need '+gap+' correct decisions among '+metrics.held+' deferrals. No review outcomes were assumed.';
      range.setAttribute('aria-valuetext', metrics.cut);
      for (const b of buttons) b.setAttribute('aria-pressed', String(Number(b.dataset.gate) === index));
      points.forEach((point, i) => {
        point.className = i < metrics.correct ? '' : i < metrics.correct + metrics.errors ? 'error' : 'held';
      });
    }
    form.addEventListener('input', update);
    for (const b of buttons) b.addEventListener('click', () => { range.value = b.dataset.gate; update(); });
    form.addEventListener('submit', event => event.preventDefault());
    update();
    el('status').hidden = true;
    form.hidden = false;
  }
  function card(name, data) {
    const article = document.createElement('div'), values = transfer(name, data);
    article.className = 'card';
    ['h3', 'b', 'small', 'p'].forEach((tag, index) => {
      const node = document.createElement(tag);
      node.textContent = values[index];
      article.append(node);
    });
    el('transfer').append(article);
  }
  Promise.all([load('fixed'),load('pair'),load('cascade'),load('review')]).then(([fixed,pair,cascade,review]) => {
    show({n:fixed.n,models:{...fixed.models,...pair.models,...cascade.models,...review.models}});
  }).catch(() => {
    el('status').textContent = 'Interactive results unavailable. See the reader figure below.';
  });
  Promise.allSettled([load('external'), load('more')]).then(([external, more]) => {
    if (external.status === 'fulfilled') card('SciFact', external.value);
    if (more.status === 'fulfilled') {
      card('HealthVer', more.value.datasets.healthver);
      card('BioASQ', more.value.datasets.bioasq);
      el('more').hidden = false;
    }
    if (!el('transfer').childElementCount) el('transfer').textContent = 'View results in the transfer figure below.';
  });
})();

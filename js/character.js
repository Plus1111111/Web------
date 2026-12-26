/* ==========================================================================
   大观红楼 · 人物群像
   卡片筛选 / 人物详情弹窗 / 关系图联动
   ========================================================================== */
(function () {
  'use strict';

  const data = window.CHARACTER_DATA || [];
  const byId = new Map(data.map((c) => [c.id, c]));
  const modal = document.getElementById('charModal');
  if (!modal || !data.length) return;

  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => Array.from(p.querySelectorAll(s));
  const img = $('#modalImg');
  const fields = {
    name: $('#modalName'),
    title: $('#modalTitle'),
    seal: $('#modalSeal'),
    index: $('#modalIndex'),
    identity: $('#modalIdentity'),
    personality: $('#modalPersonality'),
    fate: $('#modalFate'),
    quote: $('#modalQuote'),
    intro: $('#modalIntro'),
    count: $('#modalCount')
  };
  let currentId = null;
  let lastFocus = null;
  let currentList = data;

  function render(id, list) {
    const c = byId.get(id);
    if (!c) return;
    currentId = id;
    currentList = list && list.length ? list : data;
    img.src = `images/characters/${c.id}.jpg`;
    img.alt = `${c.name}工笔人物插画`;
    fields.name.textContent = c.name;
    fields.title.textContent = c.title;
    fields.seal.textContent = c.seal;
    fields.index.textContent = String(data.indexOf(c) + 1).padStart(2, '0');
    fields.identity.textContent = c.identity;
    fields.personality.textContent = c.personality;
    fields.fate.textContent = c.fate;
    fields.quote.textContent = `“${c.quote}”`;
    fields.intro.textContent = c.intro;
    const pos = currentList.findIndex((x) => x.id === id);
    fields.count.textContent = `${pos + 1} / ${currentList.length}`;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('.char-modal-close', modal).focus(), 50);
  }

  function open(id, list) {
    if (!byId.has(id)) return;
    lastFocus = document.activeElement;
    render(id, list);
  }

  function close() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentId = null;
    if (lastFocus) lastFocus.focus();
  }

  function step(dir) {
    if (!currentId) return;
    const i = currentList.findIndex((x) => x.id === currentId);
    const next = currentList[(i + dir + currentList.length) % currentList.length];
    if (next) render(next.id, currentList);
  }

  /* 打开：卡片 / 十二钗 / 关系图 */
  $$('.char-card').forEach((card) => {
    card.addEventListener('click', () => open(card.dataset.id, data));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card.dataset.id, data); }
    });
  });
  $$('.medal').forEach((m) => m.addEventListener('click', () => open(m.dataset.id, data)));
  $$('.rel-node').forEach((n) => n.addEventListener('click', () => open(n.dataset.id, data)));
  const center = $('.rel-center');
  if (center) {
    center.addEventListener('click', () => open('baoyu', data));
    center.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('baoyu', data); }
    });
  }

  $$('[data-modal-close]').forEach((el) => el.addEventListener('click', close));
  $('#modalPrev').addEventListener('click', () => step(-1));
  $('#modalNext').addEventListener('click', () => step(1));
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'Tab') {
      const focusables = $$('button, [href], input, [tabindex]:not([tabindex="-1"])', modal)
        .filter((el) => !el.disabled && el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* 筛选 */
  const filterBtns = $$('.char-filters button');
  const cards = $$('.char-card');
  const empty = $('#filterEmpty');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const f = btn.dataset.filter;
      let count = 0;
      cards.forEach((card) => {
        const show = f === 'all' || card.dataset.group === f || (f === 'twelve' && card.dataset.group === 'twelve');
        card.classList.toggle('is-hidden', !show);
        if (show) count++;
      });
      if (empty) empty.hidden = count > 0;
    });
  });

  /* 支持 index.html/character.html#id 直接打开某人物 */
  const hash = decodeURIComponent(location.hash.replace('#', ''));
  if (hash && byId.has(hash)) {
    setTimeout(() => open(hash, data), 350);
  }
})();

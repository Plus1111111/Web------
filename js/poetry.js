/* ==========================================================================
   大观红楼 · 红楼诗韵
   诗卷展开 / 全文 / 背景 / 赏析 / 前后翻卷
   ========================================================================== */
(function () {
  'use strict';

  const poems = window.POEMS || [];
  if (!poems.length) return;
  const byId = new Map(poems.map((p) => [p.id, p]));
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  const modal = $('#poemModal');
  if (!modal) return;
  const f = {
    kicker: $('#poemModalKicker'),
    title: $('#poemModalTitle'),
    sub: $('#poemModalSub'),
    author: $('#poemModalAuthor'),
    chapter: $('#poemModalChapter'),
    background: $('#poemModalBackground'),
    appreciation: $('#poemModalAppreciation'),
    note: $('#poemModalNote'),
    text: $('#poemModalText'),
    count: $('#poemModalCount')
  };
  let currentId = poems[0].id;
  let lastFocus = null;

  function open(id) {
    const p = byId.get(id);
    if (!p) return;
    currentId = id;
    lastFocus = document.activeElement;
    f.kicker.textContent = `Poem Scroll · 第 ${poems.findIndex((x) => x.id === id) + 1} 卷`;
    f.title.textContent = p.title;
    f.sub.textContent = p.sub;
    f.author.textContent = p.author;
    f.chapter.textContent = p.chapter;
    f.background.textContent = p.background;
    f.appreciation.textContent = p.appreciation;
    f.note.textContent = p.note || '文字依《红楼梦》通行本录入。';
    f.text.textContent = p.text;
    f.count.textContent = `${poems.findIndex((x) => x.id === id) + 1} / ${poems.length}`;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    f.text.scrollTop = 0;
    setTimeout(() => $('.poem-modal-close', modal).focus(), 60);
  }

  function close() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  function step(dir) {
    const i = poems.findIndex((x) => x.id === currentId);
    const next = poems[(i + dir + poems.length) % poems.length];
    if (next) open(next.id);
  }

  $$('[data-poem]').forEach((btn) => {
    btn.addEventListener('click', () => open(btn.dataset.poem));
  });
  $$('[data-poem-close]').forEach((el) => el.addEventListener('click', close));
  $('#poemPrev').addEventListener('click', () => step(-1));
  $('#poemNext').addEventListener('click', () => step(1));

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

  const hash = decodeURIComponent(location.hash.replace('#', ''));
  if (hash && byId.has(hash)) setTimeout(() => open(hash), 350);
})();

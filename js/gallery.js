/* ==========================================================================
   大观红楼 · 大观园
   园林地图联动 / 九景切换 / 场景详情弹窗
   ========================================================================== */
(function () {
  'use strict';

  const scenes = window.GARDEN_DATA || [];
  if (!scenes.length) return;
  const byId = new Map(scenes.map((s) => [s.id, s]));
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  const panel = {
    img: $('#sceneImg'),
    no: $('#sceneNo'),
    resident: $('#sceneResident'),
    name: $('#sceneName'),
    en: $('#sceneEn'),
    type: $('#sceneType'),
    desc: $('#sceneDesc'),
    quote: $('#sceneQuote'),
    chapter: $('#sceneChapter')
  };

  const modal = $('#sceneModal');
  if (!modal) return;
  const modalFields = {
    img: $('#modalSceneImg'),
    no: $('#modalSceneNo'),
    kicker: $('#modalSceneKicker'),
    name: $('#modalSceneName'),
    en: $('#modalSceneEn'),
    type: $('#modalSceneType'),
    desc: $('#modalSceneDesc'),
    extra: $('#modalSceneExtra'),
    quote: $('#modalSceneQuote'),
    chapter: $('#modalSceneChapter'),
    count: $('#sceneCount')
  };

  let currentId = scenes[0].id;
  let lastFocus = null;

  function select(id, focus) {
    const s = byId.get(id);
    if (!s) return;
    currentId = id;
    panel.img.src = `images/garden/${s.id}.jpg`;
    panel.img.alt = `${s.name}园林场景`;
    panel.no.textContent = s.no;
    panel.resident.textContent = s.resident;
    panel.name.textContent = s.name;
    panel.en.textContent = s.en;
    panel.type.textContent = s.type;
    panel.desc.textContent = s.desc;
    panel.quote.textContent = `“${s.quote}”`;
    panel.chapter.textContent = `原著 · ${s.chapter}`;
    $$('.scene-marker').forEach((m) => {
      const on = m.dataset.scene === id;
      m.classList.toggle('is-active', on);
      m.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on && focus) m.focus();
    });
  }

  function open(id) {
    const s = byId.get(id);
    if (!s) return;
    select(id);
    lastFocus = document.activeElement;
    modalFields.img.src = `images/garden/${s.id}.jpg`;
    modalFields.img.alt = `${s.name}园林场景`;
    modalFields.no.textContent = s.no;
    modalFields.kicker.textContent = `Scene ${s.no} · 园中九景`;
    modalFields.name.textContent = s.name;
    modalFields.en.textContent = s.en;
    modalFields.type.textContent = `${s.type}　·　居者：${s.resident}`;
    modalFields.desc.textContent = s.desc;
    modalFields.extra.textContent = s.extra;
    modalFields.quote.textContent = `“${s.quote}”`;
    modalFields.chapter.textContent = `原著章回 · ${s.chapter}`;
    modalFields.count.textContent = `${scenes.findIndex((x) => x.id === id) + 1} / ${scenes.length}`;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('.scene-modal-close', modal).focus(), 60);
  }

  function close() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  function step(dir) {
    const i = scenes.findIndex((x) => x.id === currentId);
    const next = scenes[(i + dir + scenes.length) % scenes.length];
    if (next) open(next.id);
  }

  $$('.scene-marker').forEach((m) => {
    m.addEventListener('click', () => select(m.dataset.scene));
  });
  $$('.garden-card-btn').forEach((b) => {
    b.addEventListener('click', () => open(b.dataset.scene));
  });
  const openBtn = $('#sceneOpen');
  if (openBtn) openBtn.addEventListener('click', () => open(currentId));

  $$('[data-scene-close]').forEach((el) => el.addEventListener('click', close));
  $('#scenePrev').addEventListener('click', () => step(-1));
  $('#sceneNext').addEventListener('click', () => step(1));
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

  /* 初始选择 + 支持 #xiaoxiangguan 直接定位 */
  select(currentId);
  const hash = decodeURIComponent(location.hash.replace('#', ''));
  if (hash && byId.has(hash)) {
    setTimeout(() => {
      select(hash, true);
      $('#map').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
  }
})();

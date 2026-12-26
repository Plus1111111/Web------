/* ==========================================================================
   大观红楼 · 公共交互
   导航 / 滚动渐入 / 轮播 / 灯箱 / 背景音乐 / 返回顶部
   ========================================================================== */
(function () {
  'use strict';

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 吸顶导航与移动菜单 ---------- */
  const header = $('#siteHeader');
  const navToggle = $('#navToggle');
  const navList = $('#navList');

  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  function closeMenu() {
    document.body.classList.remove('menu-open');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', '打开导航菜单');
    }
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const open = !document.body.classList.contains('menu-open');
      document.body.classList.toggle('menu-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    });
  }
  if (navList) {
    $$('a', navList).forEach((a) => a.addEventListener('click', closeMenu));
  }

  /* ---------- 当前页高亮（HTML 已标注时以 HTML 为准） ---------- */
  const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  $$('.nav-list a').forEach((a) => {
    const href = (a.getAttribute('href') || '').split('#')[0].toLowerCase();
    if (href && href === current) a.classList.add('active');
  });

  /* ---------- 页脚年份 ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- 滚动渐入 ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = el.style.getPropertyValue('--d') || '0ms';
        el.style.transitionDelay = delay;
        el.classList.add('is-visible');
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 返回顶部 ---------- */
  const backTop = $('#backTop');
  if (backTop) {
    const toggleBackTop = () => backTop.classList.toggle('is-visible', window.scrollY > 620);
    toggleBackTop();
    window.addEventListener('scroll', toggleBackTop, { passive: true });
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 图片灯箱（页面未写灯箱节点时自动创建） ---------- */
  let lightbox = $('#lightbox');
  if (!lightbox) {
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.id = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', '图片预览');
    lightbox.innerHTML = '<button class="lightbox-close" type="button" aria-label="关闭预览">×</button><figure><img src="" alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(lightbox);
  }
  const lbImg = $('img', lightbox);
  const lbCaption = $('figcaption', lightbox);
  const lbClose = $('.lightbox-close', lightbox);
  let lastFocus = null;

  function openLightbox(src, caption, alt) {
    if (!src) return;
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || caption || '图片预览';
    lbCaption.textContent = caption || '';
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => lbClose && lbClose.focus(), 30);
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => { lbImg.src = ''; }, 250);
    if (lastFocus) lastFocus.focus();
  }
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  /* data-zoom 图片：可点击放大；图注取 alt 或 data-caption */
  $$('img[data-zoom]').forEach((img) => {
    img.classList.add('is-zoomable');
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.addEventListener('click', () => openLightbox(img.dataset.full || img.src, img.dataset.caption || img.alt, img.alt));
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(img.dataset.full || img.src, img.dataset.caption || img.alt, img.alt);
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeMenu();
    }
  });

  /* ---------- 通用轮播 ---------- */
  $$('[data-carousel]').forEach((root) => {
    const track = $('.carousel-track', root);
    if (!track) return;
    const slides = $$('.carousel-slide', track);
    if (!slides.length) return;
    const dotsWrap = $('.carousel-dots', root);
    const prev = $('[data-prev]', root);
    const next = $('[data-next]', root);
    let index = 0;
    let timer = null;
    const interval = parseInt(root.dataset.autoplay || '0', 10);
    const dots = [];

    if (dotsWrap) {
      slides.forEach((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'carousel-dot';
        b.setAttribute('aria-label', `切换到第 ${i + 1} 张`);
        b.addEventListener('click', () => { go(i); restart(); });
        dotsWrap.appendChild(b);
        dots.push(b);
      });
    }

    function render() {
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
      slides.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== index)));
    }
    function go(i) {
      index = (i + slides.length) % slides.length;
      render();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() {
      stop();
      if (interval > 0 && !reduceMotion) timer = setInterval(() => go(index + 1), interval);
    }

    if (prev) prev.addEventListener('click', () => { go(index - 1); restart(); });
    if (next) next.addEventListener('click', () => { go(index + 1); restart(); });
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', restart);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', restart);

    // 移动端左右滑动
    let startX = 0, startY = 0, touching = false;
    root.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touching = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      stop();
    }, { passive: true });
    root.addEventListener('touchend', (e) => {
      if (!touching) return;
      touching = false;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) go(index + (dx < 0 ? 1 : -1));
      restart();
    }, { passive: true });

    render();
    restart();
  });

  /* ---------- 背景音乐 ---------- */
  const music = $('#bgMusic');
  const musicBtns = $$('[data-music-toggle]');
  if (music && musicBtns.length) {
    const setState = (playing) => {
      musicBtns.forEach((btn) => {
        btn.classList.toggle('is-playing', playing);
        btn.setAttribute('aria-label', playing ? '暂停背景音乐' : '播放背景音乐');
        btn.setAttribute('title', playing ? '暂停背景音乐' : '播放背景音乐');
        const label = $('[data-music-state]', btn);
        if (label) label.textContent = playing ? '聆听中' : '播放';
      });
    };
    music.volume = 0.34;
    music.addEventListener('play', () => setState(true));
    music.addEventListener('pause', () => setState(false));
    musicBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (music.paused) {
          music.play().catch(() => {
            setState(false);
            btn.setAttribute('title', '音频暂不可用');
          });
        } else {
          music.pause();
        }
      });
    });
  }

  /* 暴露少量工具，供页面脚本复用 */
  window.DG = { $, $$, openLightbox, closeLightbox, reduceMotion };
})();

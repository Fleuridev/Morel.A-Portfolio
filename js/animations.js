/**
 * Morel.A Tailoring Studio — Animations éditoriales légères
 */
(function () {
  'use strict';

  document.documentElement.classList.add('js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Menu mobile */
  function initMenu() {
    const burger = document.getElementById('burger-btn');
    const navList = document.getElementById('nav-list');
    if (!burger || !navList) return;

    burger.addEventListener('click', () => {
      const open = navList.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      burger.textContent = open ? 'Fermer' : 'Menu';
    });

    navList.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navList.classList.remove('is-open');
        burger.textContent = 'Menu';
      });
    });
  }

  /* 2. Parallaxe différentielle déclenchée uniquement au scroll (sans boucle rAF au repos) */
  function initScrollParallax() {
    if (reduced) return;
    const nodes = Array.from(document.querySelectorAll('[data-parallax]'));
    if (!nodes.length) return;

    let ticking = false;

    function applyParallax() {
      ticking = false;
      const vh = window.innerHeight;
      for (const el of nodes) {
        const speed = parseFloat(el.dataset.parallax) || 0.05;
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
        const shift = Math.max(-36, Math.min(36, centerOffset * speed * -1));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      }
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(applyParallax);
        }
      },
      { passive: true }
    );
  }

  /* 3. Index interactif avec aperçu photo flottant au survol */
  function initHoverPreview() {
    const preview = document.getElementById('hover-preview');
    const previewImg = document.getElementById('hover-preview-img');
    const triggers = document.querySelectorAll('[data-preview]');
    if (!preview || !previewImg || !triggers.length || reduced) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let active = false;

    document.addEventListener(
      'mousemove',
      (e) => {
        targetX = e.clientX + 24;
        targetY = Math.max(84, e.clientY - 140);
      },
      { passive: true }
    );

    function loop() {
      if (!active) return;
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;
      preview.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      requestAnimationFrame(loop);
    }

    triggers.forEach((row) => {
      row.addEventListener('mouseenter', () => {
        const src = row.dataset.preview;
        if (src) previewImg.src = src;
        preview.classList.add('is-active');
        if (!active) {
          active = true;
          curX = targetX;
          curY = targetY;
          requestAnimationFrame(loop);
        }
      });

      row.addEventListener('mouseleave', () => {
        preview.classList.remove('is-active');
        active = false;
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMenu();
    initScrollParallax();
    initHoverPreview();
  });
})();

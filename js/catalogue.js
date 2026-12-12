/**
 * Catalogue Livre 3D — Morel.A Tailoring Studio
 * Pages tournantes CSS 3D avec gestion dynamique du z-index,
 * accès par chapitre et zoom haute définition sans image vide au chargement.
 */
(function () {
  'use strict';

  const stage = document.getElementById('book-stage');
  const prevBtn = document.getElementById('book-prev');
  const nextBtn = document.getElementById('book-next');
  const nextLabel = document.getElementById('book-next-label');
  const counterEl = document.getElementById('book-counter');
  const statusEl = document.getElementById('book-status');
  const progressFill = document.getElementById('book-progress-fill');
  const chapterBtns = document.querySelectorAll('.tab-btn[data-chapter]');

  const zoomOverlay = document.getElementById('zoom-overlay');
  const zoomSlot = document.getElementById('zoom-slot');
  const zoomClose = document.getElementById('zoom-close');

  if (!stage || !window.MOREL_CREATIONS) return;

  const creations = window.MOREL_CREATIONS;
  const totalCreations = creations.length;
  const totalLeaves = totalCreations + 1;
  const maxPage = totalLeaves;

  let currentPage = 0;
  let cascadeTimer = null;
  const leaves = [];

  const arrowSvg =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

  function renderCoverFront() {
    return `
      <div class="leaf-face leaf-front leaf-cover">
        <img src="web_img/Logo_Morel_A_trim.png" alt="Morel.A Tailoring Studio" class="cover-logo" />
        <div class="cover-center">
          <h2>Morel.A Tailoring Studio</h2>
          <p>Collection défilé La Rémanence, créations sur mesure de l’atelier et tenues de gala.</p>
        </div>
        <div class="cover-footer">
          <span>${String(totalCreations).padStart(2, '0')} silhouettes</span>
          <span>Ouvrir le livre</span>
        </div>
      </div>
    `;
  }

  function renderCoverBack() {
    return `
      <div class="leaf-face leaf-back leaf-cover">
        <img src="web_img/Logo_Morel_A_trim.png" alt="Morel.A Tailoring Studio" class="cover-logo" />
        <div class="cover-center">
          <h2>Sur mesure et rendez-vous</h2>
          <p>Chaque modèle présenté peut être adapté selon vos mesures et étoffes à l’atelier.</p>
          <div style="margin-top:20px;">
            <a href="contact.html" class="link-editorial" data-stop-flip>Prendre rendez-vous ${arrowSvg}</a>
          </div>
        </div>
        <div class="cover-footer">
          <span>Morel Aholou</span>
          <button type="button" data-action="restart" data-stop-flip>Revenir à la couverture</button>
        </div>
      </div>
    `;
  }

  function renderPhotoBack(item, index) {
    const num = String(index + 1).padStart(2, '0');
    return `
      <div class="leaf-face leaf-back leaf-photo-page">
        <div class="leaf-photo-frame">
          <img src="${item.image}" alt="${item.title}" />
        </div>
        <div class="leaf-folio">
          <span>Planche ${num}, ${item.collection}</span>
          <button type="button" class="zoom-trigger" data-zoom="${item.image}" data-title="${item.title}" data-stop-flip>Agrandir</button>
        </div>
      </div>
    `;
  }

  function renderTextFront(item, index) {
    const num = String(index + 1).padStart(2, '0');
    return `
      <div class="leaf-face leaf-front leaf-text-page">
        <div class="leaf-text-head">
          <span>${item.collection}</span>
          <span>N° ${num}</span>
        </div>

        <div class="leaf-text-body">
          <div class="mobile-thumb-wrap">
            <img src="${item.image}" alt="${item.title}" class="mobile-thumb" />
            <button type="button" class="mobile-zoom-btn" data-zoom="${item.image}" data-title="${item.title}" data-stop-flip>Agrandir</button>
          </div>
          <h2>${item.title}</h2>
          <p class="leaf-desc">${item.description}</p>
          <div class="spec-table">
            <div class="spec-row">
              <span>Présentation</span>
              <strong>${item.year}</strong>
            </div>
            <div class="spec-row">
              <span>Matière</span>
              <strong>${item.material}</strong>
            </div>
            <div class="spec-row">
              <span>Confection</span>
              <strong>Sur mesure à l’atelier</strong>
            </div>
          </div>
        </div>

        <div class="leaf-text-foot">
          <a href="contact.html?piece=${encodeURIComponent(item.title)}" class="link-editorial" data-stop-flip>Commander ${arrowSvg}</a>
          <span>${num} / ${String(totalCreations).padStart(2, '0')}</span>
        </div>
      </div>
    `;
  }

  function buildBook() {
    stage.innerHTML = '';
    leaves.length = 0;

    for (let i = 0; i < totalLeaves; i++) {
      const leaf = document.createElement('div');
      leaf.className = 'book-leaf';
      leaf.dataset.leafIndex = String(i);

      const frontHTML =
        i === 0 ? renderCoverFront() : renderTextFront(creations[i - 1], i - 1);
      const backHTML =
        i === totalLeaves - 1 ? renderCoverBack() : renderPhotoBack(creations[i], i);

      leaf.innerHTML = frontHTML + backHTML;

      leaf.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-flip]')) return;
        if (leaf.classList.contains('is-flipped')) {
          goToPage(currentPage - 1);
        } else {
          goToPage(currentPage + 1);
        }
      });

      stage.appendChild(leaf);
      leaves.push(leaf);
    }

    stage.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (zoomSlot) {
          zoomSlot.innerHTML = '';
          const img = document.createElement('img');
          img.src = btn.dataset.zoom;
          img.alt = btn.dataset.title || '';
          zoomSlot.appendChild(img);
        }
        zoomOverlay?.classList.add('is-open');
      });
    });

    stage.querySelector('[data-action="restart"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      jumpToPage(0);
    });

    syncZIndexImmediate();
    updateUI();
  }

  function syncZIndexImmediate() {
    leaves.forEach((leaf, i) => {
      if (i < currentPage) {
        leaf.classList.add('is-flipped');
        leaf.style.zIndex = String(i + 1);
      } else {
        leaf.classList.remove('is-flipped');
        leaf.style.zIndex = String(totalLeaves - i);
      }
    });
  }

  function isMobile() {
    return window.matchMedia('(max-width: 820px)').matches;
  }

  function stepPage(direction) {
    const next = currentPage + direction;
    if (next < 0 || next > maxPage) return false;

    const leafIdx = direction > 0 ? currentPage : currentPage - 1;
    const leaf = leaves[leafIdx];
    currentPage = next;

    leaf.style.zIndex = String(totalLeaves + 12);

    if (direction > 0) {
      leaf.classList.add('is-flipped');
    } else {
      leaf.classList.remove('is-flipped');
    }

    const halfDelay = isMobile() ? 625 : 400;
    setTimeout(() => {
      if (leafIdx < currentPage) {
        leaf.style.zIndex = String(leafIdx + 1);
      } else {
        leaf.style.zIndex = String(totalLeaves - leafIdx);
      }
    }, halfDelay);

    updateUI();
    return true;
  }

  function goToPage(target) {
    if (cascadeTimer) {
      clearInterval(cascadeTimer);
      cascadeTimer = null;
    }
    const clamped = Math.max(0, Math.min(maxPage, target));
    if (clamped === currentPage) return;

    if (Math.abs(clamped - currentPage) === 1) {
      stepPage(clamped > currentPage ? 1 : -1);
    } else {
      jumpToPage(clamped);
    }
  }

  function jumpToPage(target) {
    if (cascadeTimer) clearInterval(cascadeTimer);
    const clamped = Math.max(0, Math.min(maxPage, target));
    if (clamped === currentPage) return;

    const stepInterval = isMobile() ? 180 : 65;
    cascadeTimer = setInterval(() => {
      if (currentPage === clamped) {
        clearInterval(cascadeTimer);
        cascadeTimer = null;
        syncZIndexImmediate();
        return;
      }
      stepPage(clamped > currentPage ? 1 : -1);
    }, stepInterval);
  }

  function updateUI() {
    stage.classList.toggle('is-closed-front', currentPage === 0);
    stage.classList.toggle('is-closed-back', currentPage === maxPage);

    if (prevBtn) prevBtn.disabled = currentPage === 0;
    if (nextBtn) nextBtn.disabled = currentPage === maxPage;
    if (nextLabel) {
      nextLabel.textContent = currentPage === 0 ? 'Ouvrir' : 'Page suivante';
    }

    const displayNum =
      currentPage === 0
        ? '00'
        : currentPage > totalCreations
        ? String(totalCreations).padStart(2, '0')
        : String(currentPage).padStart(2, '0');
    if (counterEl) {
      counterEl.textContent = `${displayNum} / ${String(totalCreations).padStart(2, '0')}`;
    }

    const ratio = currentPage / maxPage;
    if (progressFill) {
      progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    let activeChapter = 'cover';
    if (currentPage === 0) {
      if (statusEl) statusEl.textContent = 'Couverture';
      activeChapter = 'cover';
    } else if (currentPage === maxPage) {
      if (statusEl) statusEl.textContent = 'Fin du catalogue';
      activeChapter = 'evenements';
    } else {
      const item = creations[currentPage - 1];
      if (statusEl) statusEl.textContent = item.collection;
      activeChapter = item.category;
    }

    chapterBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.chapter === activeChapter);
    });
  }

  function getChapterStartPage(chapter) {
    if (chapter === 'cover') return 0;
    const idx = creations.findIndex((c) => c.category === chapter);
    return idx >= 0 ? idx + 1 : 1;
  }

  prevBtn?.addEventListener('click', () => goToPage(currentPage - 1));
  nextBtn?.addEventListener('click', () => goToPage(currentPage + 1));

  chapterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      goToPage(getChapterStartPage(btn.dataset.chapter));
    });
  });

  function closeZoom() {
    zoomOverlay?.classList.remove('is-open');
    if (zoomSlot) zoomSlot.innerHTML = '';
  }

  document.addEventListener('keydown', (e) => {
    if (zoomOverlay?.classList.contains('is-open')) {
      if (e.key === 'Escape') closeZoom();
      return;
    }
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
    if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
  });

  let touchStartX = 0;
  stage.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        goToPage(dx < 0 ? currentPage + 1 : currentPage - 1);
      }
    },
    { passive: true }
  );

  zoomClose?.addEventListener('click', closeZoom);
  zoomOverlay?.addEventListener('click', (e) => {
    if (e.target === zoomOverlay) closeZoom();
  });

  buildBook();

  const params = new URLSearchParams(window.location.search);
  const col = params.get('collection');
  if (col && ['remanence', 'studio', 'evenements'].includes(col)) {
    setTimeout(() => goToPage(getChapterStartPage(col)), 240);
  }
})();

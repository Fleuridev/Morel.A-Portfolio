/**
 * Page Contact — Préparation honnête du message (copie ou client mail local)
 */
(function () {
  'use strict';

  const form = document.getElementById('contact-form');
  const confirmBox = document.getElementById('form-confirm');
  const draftBox = document.getElementById('draft-box');
  const copyBtn = document.getElementById('copy-draft');
  const resetBtn = document.getElementById('form-reset');
  const msg = document.getElementById('message');
  const service = document.getElementById('service');

  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const piece = params.get('piece');
  if (piece && msg) {
    msg.value = `Bonjour,\nJe souhaite commander sur mesure ou obtenir des informations sur la création « ${piece} ».`;
    if (service) service.value = 'sur-mesure';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name')?.value.trim() || '';
    const contact = document.getElementById('email')?.value.trim() || '';
    const objLabel = service?.options[service.selectedIndex]?.text || '';
    const body = msg?.value.trim() || '';

    const fullText = `Nom : ${name}\nContact : ${contact}\nObjet : ${objLabel}\n\n${body}`;
    if (draftBox) draftBox.textContent = fullText;

    form.style.display = 'none';
    confirmBox?.classList.add('is-visible');
  });

  copyBtn?.addEventListener('click', async () => {
    if (!draftBox) return;
    try {
      await navigator.clipboard.writeText(draftBox.textContent || '');
      copyBtn.textContent = 'Message copié';
    } catch {
      copyBtn.textContent = 'Copie manuelle requise';
    }
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    if (copyBtn) copyBtn.textContent = 'Copier le message';
    form.style.display = 'grid';
    confirmBox?.classList.remove('is-visible');
  });
})();

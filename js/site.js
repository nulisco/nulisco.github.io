document.addEventListener('DOMContentLoaded', () => {
  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Interactive F9 Classic vs 2026 compare sliders
  document.querySelectorAll('[data-compare]').forEach((box) => {
    const range = box.querySelector('.compare-range');
    const after = box.querySelector('.compare-after');
    const divider = box.querySelector('.compare-divider');
    const knob = box.querySelector('.compare-knob');
    const beforeImg = box.querySelector('.compare-before');
    const afterImg = box.querySelector('.compare-after');
    const leftLabel = box.querySelector('.compare-label.left');
    const rightLabel = box.querySelector('.compare-label.right');
    const tabs = box.querySelectorAll('.compare-tab');

    const setSplit = (pct) => {
      const clamped = Math.max(0, Math.min(100, Number(pct)));
      if (after) after.style.clipPath = `inset(0 0 0 ${clamped}%)`;
      if (divider) divider.style.left = `${clamped}%`;
      if (knob) knob.style.left = `${clamped}%`;
      if (range) range.value = String(clamped);
    };

    if (range) {
      range.addEventListener('input', (e) => setSplit(e.target.value));
      setSplit(range.value || 50);
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        if (tab.dataset.before && beforeImg) beforeImg.src = tab.dataset.before;
        if (tab.dataset.after && afterImg) afterImg.src = tab.dataset.after;
        if (tab.dataset.labelLeft && leftLabel) leftLabel.textContent = tab.dataset.labelLeft;
        if (tab.dataset.labelRight && rightLabel) rightLabel.textContent = tab.dataset.labelRight;
        if (tab.dataset.preset !== undefined) setSplit(tab.dataset.preset);
      });
    });
  });

  // Product card & gallery thumbnail switchers
  document.querySelectorAll('.product-card, .gallery-source').forEach((card) => {
    const mainImg = card.querySelector('.card-main-photo');
    const thumbs = card.querySelectorAll('.thumb-btn');
    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!mainImg || !btn.dataset.src) return;
        mainImg.src = btn.dataset.src;
        if (btn.dataset.alt) mainImg.alt = btn.dataset.alt;
        thumbs.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  });

  // Lightbox / Gallery Modal
  const dialog = document.getElementById('mediaDialog');
  const dialogTitle = document.getElementById('dialogTitle');
  const dialogMainImg = document.getElementById('dialogMainImg');
  const dialogImgWrap = document.getElementById('dialogImgWrap');
  const dialogThumbs = document.getElementById('dialogThumbs');
  const dialogNote = document.getElementById('dialogNote');
  const dialogClose = document.getElementById('dialogClose');

  const openMediaModal = ({ title, images, note, darkBg, startIndex = 0 }) => {
    if (!dialog || !dialogMainImg) return;
    const safeIdx = Math.max(0, Math.min(images.length - 1, startIndex));
    dialogTitle.textContent = title || 'Preview';
    dialogNote.textContent = note || '';
    dialogImgWrap.classList.toggle('dark-bg', Boolean(darkBg));
    dialogMainImg.src = images[safeIdx].src;
    dialogMainImg.alt = images[safeIdx].alt || title;
    dialogThumbs.innerHTML = '';

    if (images.length > 1) {
      images.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'thumb-btn' + (idx === safeIdx ? ' active' : '');
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.alt || '';
        btn.appendChild(img);
        btn.addEventListener('click', () => {
          dialogMainImg.src = item.src;
          dialogMainImg.alt = item.alt || title;
          dialogThumbs.querySelectorAll('.thumb-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
        });
        dialogThumbs.appendChild(btn);
      });
    }
    dialog.showModal();
  };

  document.querySelectorAll('[data-open-gallery]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const card = trigger.closest('.product-card, .gallery-source');
      if (!card) return;
      const title = trigger.dataset.title || card.dataset.title || 'Gallery';
      const note = trigger.dataset.note || card.dataset.note || '';
      const darkBg = trigger.dataset.dark === 'true' || card.dataset.dark === 'true';
      const specOnly = trigger.dataset.specOnly === 'true';
      let images = [];
      let startIndex = 0;

      if (specOnly && trigger.dataset.specSrc) {
        images = [{ src: trigger.dataset.specSrc, alt: `${title} Specification Sheet` }];
      } else {
        card.querySelectorAll('.thumb-btn').forEach((b) => {
          if (b.dataset.src) {
            if (b.classList.contains('active')) startIndex = images.length;
            images.push({ src: b.dataset.src, alt: b.dataset.alt || title });
          }
        });
        if (images.length === 0) {
          const single = card.querySelector('img');
          if (single) images.push({ src: single.src, alt: single.alt || title });
        }
      }
      if (images.length > 0) {
        openMediaModal({ title, images, note, darkBg, startIndex });
      }
    });
  });

  if (dialogClose && dialog) {
    dialogClose.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
});

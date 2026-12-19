/* OMODELIGHT TECHNICAL — site-wide lightbox. Every .gallery-item inside a
   .gallery-grid opens full size and cycles through its own grid (skipping
   filtered-out items); any [data-zoom] element opens on its own. Keeps the
   original IDs and window.OMD_wireGalleryLightbox so projects-data.js can
   re-wire photos it loads from Supabase. Swipe left/right on phones, swipe
   down or Esc to close. */
(function () {
  var icon = function (id) { return '<svg class="ico" aria-hidden="true"><use href="assets/icons.svg#' + id + '"/></svg>'; };
  var lb = document.getElementById('lightbox');
  if (!lb) {
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.id = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML =
      '<div class="lightbox-count" id="lightboxCount"></div>' +
      '<button class="lightbox-close" id="lightboxClose" type="button" aria-label="Close">' + icon('i-close') + '</button>' +
      '<button class="lightbox-nav lightbox-prev" id="lightboxPrev" type="button" aria-label="Previous photo">' + icon('i-left') + '</button>' +
      '<div class="lightbox-frame"><img id="lightboxImg" src="" alt=""></div>' +
      '<button class="lightbox-nav lightbox-next" id="lightboxNext" type="button" aria-label="Next photo">' + icon('i-right') + '</button>' +
      '<div class="lightbox-cap" id="lightboxCap"></div>';
    document.body.appendChild(lb);
  }

  var img = document.getElementById('lightboxImg');
  var cap = document.getElementById('lightboxCap');
  var count = document.getElementById('lightboxCount');
  var closeBtn = document.getElementById('lightboxClose');
  var prevBtn = document.getElementById('lightboxPrev');
  var nextBtn = document.getElementById('lightboxNext');
  var group = [], index = 0, lastFocus = null;

  function imgOf(el) { return el.tagName === 'IMG' ? el : el.querySelector('img'); }
  function captionOf(el) {
    var t = el.querySelector && el.querySelector('.cap-title');
    if (t) return t.textContent;
    var i = imgOf(el);
    return i ? i.alt : '';
  }
  function show(n) {
    if (!group.length) return;
    index = (n + group.length) % group.length;
    var el = group[index], i = imgOf(el);
    img.src = i.getAttribute('data-full') || i.currentSrc || i.src;
    img.alt = i.alt || '';
    cap.textContent = captionOf(el);
    if (count) count.textContent = group.length > 1 ? (index + 1) + ' / ' + group.length : '';
  }
  function open(g, n) {
    group = g;
    lastFocus = document.activeElement;
    prevBtn.hidden = nextBtn.hidden = g.length < 2;
    show(n);
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus({ preventScroll: true });
  }
  function close() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', function () { show(index - 1); });
  nextBtn.addEventListener('click', function () { show(index + 1); });
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lightbox-frame')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'Tab') {
      var f = [closeBtn, prevBtn, nextBtn].filter(function (b) { return !b.hidden; });
      var at = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  var sx = 0, sy = 0;
  lb.addEventListener('touchstart', function (e) { sx = e.changedTouches[0].clientX; sy = e.changedTouches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2 && group.length > 1) show(index + (dx < 0 ? 1 : -1));
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.2) close();
  }, { passive: true });

  function activate(el, handler) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'Open photo: ' + captionOf(el));
    el.addEventListener('click', handler);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(); }
    });
  }

  window.OMD_wireGalleryLightbox = function () {
    document.querySelectorAll('.gallery-grid').forEach(function (grid) {
      grid.querySelectorAll('.gallery-item').forEach(function (item) {
        if (item.dataset.lightboxWired) return;
        item.dataset.lightboxWired = '1';
        activate(item, function () {
          var items = Array.prototype.filter.call(grid.querySelectorAll('.gallery-item'), function (it) { return it.style.display !== 'none'; });
          open(items, items.indexOf(item));
        });
      });
    });
  };
  window.OMD_wireGalleryLightbox();

  document.querySelectorAll('[data-zoom]').forEach(function (el) { activate(el, function () { open([el], 0); }); });
  document.querySelectorAll('[data-zoom-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.querySelector(btn.getAttribute('data-zoom-open'));
      if (target) open([target], 0);
    });
  });
})();

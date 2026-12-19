/* OMODELIGHT TECHNICAL — project gallery filters (projects.html).
   Re-reads the grid on every call so it keeps working after
   projects-data.js swaps in photos from Supabase; also keeps the
   filter counts and the "N documented jobs" figures in sync. */
(function () {
  var grid = document.getElementById('galleryGrid');
  if (!grid) return;
  var btns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var current = 'all';

  function apply() {
    var items = grid.querySelectorAll('.gallery-item'), counts = { all: items.length };
    Array.prototype.forEach.call(items, function (item) {
      var c = item.getAttribute('data-category');
      counts[c] = (counts[c] || 0) + 1;
      item.style.display = current === 'all' || c === current ? '' : 'none';
    });
    btns.forEach(function (b) {
      var n = b.querySelector('.filter-count');
      if (n) n.textContent = counts[b.getAttribute('data-filter')] || 0;
    });
    document.querySelectorAll('[data-project-count]').forEach(function (el) { el.textContent = items.length; });
  }

  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      current = btn.getAttribute('data-filter');
      btns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply();
    });
  });

  window.OMD_refreshGallery = apply;
  apply();
})();

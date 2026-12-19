/* OMODELIGHT TECHNICAL — loads the gallery from Supabase (projects table)
   and replaces the static fallback in #galleryGrid. If Supabase isn't
   ready or returns nothing, the static photos stay. Photos stored in
   assets/pics-vids/ get their light 480px version in the grid; the
   lightbox opens the full-size file. */
(function () {
  var grid = document.getElementById('galleryGrid');
  if (!grid || !window.OMD || !window.OMD.ready) return;

  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  };
  var LOCAL = /^assets\/pics-vids\/[\w.-]+\.jpe?g$/i;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  window.OMD.client
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .then(function (res) {
      var data = res && res.data;
      if (!res || res.error || !data || !data.length) return;
      grid.innerHTML = data.map(function (p, i) {
        var url = String(p.image_url || '');
        var thumb = LOCAL.test(url) ? url.replace(/\.jpe?g$/i, '-480.jpeg') : url;
        return '<figure class="gallery-item" data-category="' + esc(p.category) + '">' +
          '<img src="' + esc(thumb) + '" data-full="' + esc(url) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async">' +
          '<figcaption class="gallery-cap"><span class="cap-no">Tag ' + pad(i + 1) + '</span>' +
          (p.cap_tag ? '<span class="cap-tag">' + esc(p.cap_tag) + '</span>' : '') +
          '<span class="cap-title">' + esc(p.title) + '</span></figcaption></figure>';
      }).join('');
      grid.querySelectorAll('img[data-full]').forEach(function (img) {
        img.addEventListener('error', function () {
          if (img.src.indexOf(img.getAttribute('data-full')) === -1) img.src = img.getAttribute('data-full');
        }, { once: true });
      });
      if (window.OMD_refreshGallery) window.OMD_refreshGallery();
      if (window.OMD_wireGalleryLightbox) window.OMD_wireGalleryLightbox();
    }, function () {});
})();

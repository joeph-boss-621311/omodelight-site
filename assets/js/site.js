/* OMODELIGHT TECHNICAL — site behaviour: menu, action bar, reveals,
   weld seams, counters, the services hover preview and small form helpers. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var each = function (sel, fn, ctx) { Array.prototype.forEach.call((ctx || d).querySelectorAll(sel), fn); };

  each('[data-year]', function (el) { el.textContent = new Date().getFullYear(); });

  // ---------- header state + floating call / WhatsApp / quote bar ----------
  var bar = d.querySelector('[data-abar]'), fab = d.querySelector('.wa-fab'), hdr = d.querySelector('[data-header]');
  if (bar) d.body.classList.add('has-abar');
  var onScroll = function () {
    var y = window.scrollY, on = y > Math.min(420, window.innerHeight * 0.45);
    if (bar) bar.classList.toggle('is-on', on);
    if (fab) fab.classList.toggle('is-on', on);
    if (hdr) hdr.classList.toggle('is-scrolled', y > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- liquid glass: the specular highlight follows the pointer ----------
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    d.addEventListener('pointermove', function (e) {
      var g = e.target.closest ? e.target.closest('.glass') : null;
      if (!g) return;
      var r = g.getBoundingClientRect();
      g.style.setProperty('--mx', Math.round(e.clientX - r.left) + 'px');
      g.style.setProperty('--my', Math.round(e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  // ---------- mobile menu ----------
  var mbtn = d.querySelector('[data-menu-btn]'), menu = d.getElementById('menu');
  if (mbtn && menu) {
    var setMenu = function (open) {
      mbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.classList.toggle('is-open', open);
      root.classList.toggle('menu-open', open);
      if (open) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
    };
    menu.setAttribute('inert', '');
    mbtn.addEventListener('click', function () { setMenu(mbtn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); mbtn.focus(); }
    });
    var mq = matchMedia('(min-width: 980px)');
    var onMq = function (e) { if (e.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  // ---------- reveal on scroll ----------
  if (hasIO && !reduce) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        // also reveal anything already scrolled past (fast jumps skip the in-view frame)
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        e.target.classList.add('is-in');
        rio.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    each('[data-reveal]', function (el) { rio.observe(el); });
  } else {
    each('[data-reveal]', function (el) { el.classList.add('is-in'); });
  }

  // ---------- weld seams ----------
  var SPARKS = [[-165, 28], [-142, 36], [-122, 24], [-100, 32], [-64, 22], [-38, 26], [148, 18], [118, 16]];
  var seams = Array.prototype.slice.call(d.querySelectorAll('.seam'));
  var setAxis = function (s) { s.setAttribute('data-axis', s.offsetHeight > s.offsetWidth ? 'v' : 'h'); };
  seams.forEach(function (s) {
    s.setAttribute('aria-hidden', 'true');
    var html = '<i class="seam__bead"></i><i class="seam__head">';
    SPARKS.forEach(function (p, i) {
      html += '<b style="--a:' + p[0] + 'deg;--l:' + p[1] + 'px;--d:' + (i * 0.052).toFixed(3) + 's"></b>';
    });
    s.innerHTML = html + '</i>';
    setAxis(s);
  });
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { seams.forEach(setAxis); }, 150); });

  var finish = function (s) { s.classList.add('is-done'); s.parentElement.classList.add('is-welded'); };
  var run = function (s) {
    setAxis(s);
    var len = s.getAttribute('data-axis') === 'v' ? s.offsetHeight : s.offsetWidth;
    var dur = Math.max(0.8, Math.min(2.4, len / 620));
    var host = s.parentElement;
    s.style.setProperty('--dur', dur + 's');
    host.style.setProperty('--dur', dur + 's');
    setTimeout(function () {
      s.classList.add('is-live');
      host.classList.add('is-welding');
      setTimeout(function () { finish(s); }, dur * 1000 + 80);
    }, parseInt(s.getAttribute('data-delay') || '0', 10));
  };
  if (reduce || !hasIO) {
    seams.forEach(function (s) { s.classList.add('is-static'); finish(s); });
  } else {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { sio.unobserve(e.target); run(e.target); }
        else if (e.boundingClientRect.top < 0) { sio.unobserve(e.target); e.target.classList.add('is-static'); finish(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
    seams.forEach(function (s) { sio.observe(s); });
  }

  // ---------- counters ----------
  if (hasIO && !reduce) {
    var count = function (el) {
      var end = parseInt(el.getAttribute('data-count'), 10), t0 = 0;
      var step = function (now) {
        if (!t0) t0 = now;
        var p = Math.min(1, (now - t0) / 1100);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      el.textContent = '0';
      requestAnimationFrame(step);
    };
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        count(e.target);
      });
    }, { threshold: 0.6 });
    each('[data-count]', function (el) { cio.observe(el); });
  }

  // ---------- services: photo follows the pointer (desktop only) ----------
  var list = d.querySelector('[data-svc-list]');
  if (list && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var pv = d.createElement('div'), pimg = d.createElement('img');
    pv.className = 'svc-preview'; pv.setAttribute('aria-hidden', 'true'); pimg.alt = '';
    pv.appendChild(pimg); d.body.appendChild(pv);
    var x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    var loop = function () {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2;
      pv.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(loop) : 0;
    };
    list.addEventListener('pointermove', function (e) {
      var w = pv.offsetWidth || 250, h = pv.offsetHeight || 312;
      tx = e.clientX + 32 + w > window.innerWidth ? e.clientX - w - 32 : e.clientX + 32;
      ty = Math.max(12, Math.min(window.innerHeight - h - 12, e.clientY - h / 2));
      if (!on) { x = tx; y = ty; }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    each('[data-preview]', function (a) {
      a.addEventListener('pointerenter', function () { pimg.src = a.getAttribute('data-preview'); pv.classList.add('is-on'); on = true; });
    }, list);
    list.addEventListener('pointerleave', function () { pv.classList.remove('is-on'); on = false; });
  }

  // ---------- services page: highlight the section in view ----------
  var sub = d.querySelector('[data-subnav]');
  if (sub && hasIO) {
    var links = {};
    each('a', function (a) { links[a.getAttribute('href').slice(1)] = a; }, sub);
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        each('a', function (a) { a.classList.remove('is-active'); }, sub);
        var a = links[e.target.id];
        if (!a) return;
        a.classList.add('is-active');
        sub.scrollTo({ left: a.offsetLeft - sub.clientWidth / 2 + a.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(links).forEach(function (id) { var el = d.getElementById(id); if (el) nio.observe(el); });
  }

  // ---------- contact: pre-select the service from ?service= ----------
  var sel = d.querySelector('select[name="service"]');
  if (sel && window.URLSearchParams) {
    var want = new URLSearchParams(location.search).get('service');
    if (want) {
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].text === want || sel.options[i].value === want) { sel.selectedIndex = i; break; }
      }
    }
  }
})();

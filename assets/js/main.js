/* فن الجودة — main.js (vanilla, no dependencies) */
(function () {
  'use strict';
  var doc = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header state ---------- */
  var header = doc.querySelector('.site-header');
  var toTop = doc.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY || doc.documentElement.scrollTop;
    if (header) header.classList.toggle('is-stuck', y > 24);
    if (toTop) toTop.classList.toggle('is-visible', y > 640);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- mobile nav ---------- */
  var burger = doc.querySelector('.burger');
  var mobileNav = doc.querySelector('.mobile-nav');
  function setNav(open) {
    doc.body.classList.toggle('nav-open', open);
    if (burger) burger.setAttribute('aria-expanded', String(open));
    if (mobileNav) mobileNav.setAttribute('aria-hidden', String(!open));
    if (open) {
      var links = mobileNav ? mobileNav.querySelectorAll('a') : [];
      for (var i = 0; i < links.length; i++) {
        links[i].style.transitionDelay = (60 + i * 45) + 'ms';
      }
    }
  }
  if (burger) {
    burger.addEventListener('click', function () {
      setNav(!doc.body.classList.contains('nav-open'));
    });
  }
  if (mobileNav) {
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && doc.body.classList.contains('nav-open')) setNav(false);
  });

  /* ---------- reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el, i) {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', String(i % 6));
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- gallery lightbox ---------- */
  var items = Array.prototype.slice.call(doc.querySelectorAll('.gitem'));
  var lb = doc.querySelector('.lb');
  if (items.length && lb) {
    var img = lb.querySelector('.lb__img');
    var cap = lb.querySelector('.lb__cap');
    var count = lb.querySelector('.lb__count');
    var current = 0;
    var lastFocus = null;

    var webpOk = (function () {
      try { return doc.createElement('canvas').toDataURL('image/webp').indexOf('image/webp') === 0; }
      catch (e) { return false; }
    })();
    function srcOf(el) {
      if (webpOk && el.getAttribute('data-full-webp')) return el.getAttribute('data-full-webp');
      return el.getAttribute('data-full') || (el.querySelector('img') || {}).src;
    }
    function capOf(el) { return el.getAttribute('data-cap') || ''; }

    function show(i, dir) {
      current = (i + items.length) % items.length;
      lb.classList.remove('is-ready');
      var pre = new Image();
      var url = srcOf(items[current]);
      pre.onload = function () {
        img.src = url;
        img.alt = capOf(items[current]);
        /* scale small photos up so they fill the viewer, big ones down */
        var nw = pre.naturalWidth || 1000, nh = pre.naturalHeight || 700;
        var maxW = Math.min(window.innerWidth * 0.92, 1100);
        var maxH = window.innerHeight * 0.76;
        var k = Math.min(maxW / nw, maxH / nh, 2.2);
        img.style.width = Math.round(nw * k) + 'px';
        img.style.height = Math.round(nh * k) + 'px';
        img.style.maxWidth = 'none';
        img.style.maxHeight = 'none';
        cap.textContent = capOf(items[current]);
        count.textContent = (current + 1) + ' / ' + items.length;
        requestAnimationFrame(function () { lb.classList.add('is-ready'); });
      };
      pre.onerror = pre.onload;
      pre.src = url;
    }

    function open(i) {
      lastFocus = doc.activeElement;
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      doc.body.style.overflow = 'hidden';
      show(i);
      var c = lb.querySelector('.lb__close');
      if (c) c.focus();
    }
    function close() {
      lb.classList.remove('is-open', 'is-ready');
      lb.setAttribute('aria-hidden', 'true');
      doc.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }

    items.forEach(function (el, i) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        open(i);
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
      });
    });

    lb.addEventListener('click', function (e) {
      if (e.target.closest('.lb__btn')) return;
      if (e.target === lb || e.target.classList.contains('lb__fig')) close();
    });
    lb.querySelector('.lb__close').addEventListener('click', close);
    lb.querySelector('.lb__prev').addEventListener('click', function () { show(current - 1); });
    lb.querySelector('.lb__next').addEventListener('click', function () { show(current + 1); });

    doc.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(current + 1);
      if (e.key === 'ArrowRight') show(current - 1);
    });

    /* swipe */
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 48) show(current + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });
  }

  /* ---------- before / after slider ---------- */
  var bas = Array.prototype.slice.call(doc.querySelectorAll('[data-ba]'));
  bas.forEach(function (ba) {
    var stage = ba.querySelector('.ba__stage');
    var range = ba.querySelector('.ba__range');
    if (!stage || !range) return;
    function set(v) {
      var val = Math.max(0, Math.min(100, v));
      stage.style.setProperty('--split', val + '%');
      range.setAttribute('aria-valuetext', Math.round(val) + '%');
    }
    set(parseFloat(range.value) || 50);
    range.addEventListener('input', function () { set(parseFloat(range.value)); });
    range.addEventListener('change', function () { set(parseFloat(range.value)); });
  });

  /* ---------- soft page transition (fallback when View Transitions absent) ---------- */
  if (!reduce && 'startViewTransition' in doc) {
    doc.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || a.target === '_blank' ||
          /^(https?:|mailto:|tel:)/.test(href) || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (a.hasAttribute('download')) return;
      e.preventDefault();
      doc.startViewTransition(function () { window.location.href = a.href; });
    });
  }

  /* ---------- year ---------- */
  var y = doc.querySelector('[data-year]');
  if (y) y.textContent = String(new Date().getFullYear());
})();

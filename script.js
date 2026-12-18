(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = window.matchMedia('(min-width: 861px)');

  /* ---------- Parallax hero ---------- */
  var heroImg = document.getElementById('heroImg');
  var gallery = document.getElementById('galeri');
  var track = document.getElementById('gTrack');
  var ticking = false;

  function updateParallax() {
    if (!heroImg || reduce) return;
    var y = window.scrollY;
    if (y < window.innerHeight * 1.3) {
      heroImg.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)';
    }
  }

  /* ---------- Galeri: pinned + scroll menyamping (desktop) ---------- */
  function sizeGallery() {
    if (!gallery || !track) return;
    if (!desktop.matches) {
      gallery.style.height = '';
      track.style.transform = '';
      return;
    }
    var distance = Math.max(0, track.scrollWidth - window.innerWidth);
    gallery.style.height = (distance + window.innerHeight) + 'px';
    updateGallery();
  }

  function updateGallery() {
    if (!gallery || !track || !desktop.matches) return;
    var distance = Math.max(0, track.scrollWidth - window.innerWidth);
    var range = gallery.offsetHeight - window.innerHeight;
    if (range <= 0) return;
    var p = Math.min(1, Math.max(0, -gallery.getBoundingClientRect().top / range));
    track.style.transform = 'translate3d(' + (-p * distance).toFixed(1) + 'px,0,0)';
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      updateParallax();
      updateGallery();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', sizeGallery);
  window.addEventListener('load', sizeGallery);
  if (desktop.addEventListener) desktop.addEventListener('change', sizeGallery);
  sizeGallery();
  updateParallax();

  /* ---------- Lightbox ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lbImg');
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + items.length) % items.length;
    lbImg.src = items[current].querySelector('img').getAttribute('src');
  }

  function openLb(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('lbClose').focus();
  }

  function closeLb() {
    lb.hidden = true;
    lbImg.src = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  items.forEach(function (el, i) {
    el.addEventListener('click', function () { openLb(i); });
  });
  document.getElementById('lbClose').addEventListener('click', closeLb);
  document.getElementById('lbPrev').addEventListener('click', function () { show(current - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });

  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
  });

  /* geser jari di lightbox */
  var startX = null;
  lb.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  /* ---------- Reveal saat masuk layar ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 80 + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
})();

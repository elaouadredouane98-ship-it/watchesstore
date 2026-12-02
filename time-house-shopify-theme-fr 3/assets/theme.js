(function () {
  'use strict';
  var body = document.body;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function finishLoading() {
    var loader = $('#loader');
    if (loader) {
      loader.classList.add('out');
      setTimeout(function () { loader.style.display = 'none'; }, 800);
    }
    body.classList.remove('loading');
    body.classList.add('loaded');
  }

  function startLoading() {
    var loader = $('#loader');
    var pct = $('#pct');
    if (!loader) { finishLoading(); return; }
    var n = 0;
    var done = false;
    function end() {
      if (done) return;
      done = true;
      finishLoading();
    }
    var timer = setInterval(function () {
      n += Math.max(4, Math.round((100 - n) * 0.2));
      if (n >= 100) {
        n = 100;
        clearInterval(timer);
        setTimeout(end, 180);
      }
      if (pct) pct.textContent = (n < 10 ? '0' : '') + n;
    }, 55);
    setTimeout(end, 1400);
  }

  function initClock() {
    var started = false;
    function tick() {
      var d = new Date();
      var h = ('0' + d.getHours()).slice(-2);
      var m = ('0' + d.getMinutes()).slice(-2);
      var s = ('0' + d.getSeconds()).slice(-2);
      $$('[data-clock]').forEach(function (el) { el.textContent = h + ':' + m + ':' + s; });
      var hd = ((d.getHours() % 12) + d.getMinutes() / 60) * 30;
      var md = (d.getMinutes() + d.getSeconds() / 60) * 6;
      var sd = d.getSeconds() * 6;
      $$('.js-watch').forEach(function (el) {
        el.style.setProperty('--hour', hd + 'deg');
        el.style.setProperty('--minute', md + 'deg');
        el.style.setProperty('--second', sd + 'deg');
      });
    }
    if (started) return;
    started = true;
    tick();
    setInterval(tick, 1000);
  }

  function initReveals(root) {
    var scope = root || document;
    var els = $$('[data-reveal]', scope);
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.11, rootMargin: '0px 0px -7% 0px' });
    els.forEach(function (el) {
      if (!el.classList.contains('in')) io.observe(el);
    });
  }

  function initHeader() {
    var head = $('#header');
    if (!head) return;
    var last = window.scrollY;
    var prog = $('#progress');
    function frame() {
      head.classList.toggle('hide', window.scrollY > last && window.scrollY > 350);
      last = window.scrollY;
      if (prog) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        prog.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%';
      }
    }
    window.addEventListener('scroll', function () { requestAnimationFrame(frame); }, { passive: true });
    frame();
  }

  function initTilt(root) {
    if (reduce) return;
    var objects = $$('.object', root || document);
    objects.forEach(function (obj) {
      if (obj.dataset.tiltBound === 'true') return;
      var watch = $('.watch', obj);
      if (!watch) return;
      obj.dataset.tiltBound = 'true';
      obj.addEventListener('mousemove', function (e) {
        var r = obj.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        watch.style.setProperty('--ry', (-13 + x * 18) + 'deg');
        watch.style.setProperty('--rx', (6 - y * 12) + 'deg');
        watch.style.setProperty('--rz', (3 + x * 3) + 'deg');
      });
      obj.addEventListener('mouseleave', function () {
        watch.style.setProperty('--ry', '-13deg');
        watch.style.setProperty('--rx', '6deg');
        watch.style.setProperty('--rz', '3deg');
      });
    });
  }

  function init() {
    startLoading();
    initClock();
    initReveals();
    initHeader();
    initTilt();
    document.addEventListener('shopify:section:load', function (e) {
      initReveals(e.target);
      initTilt(e.target);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

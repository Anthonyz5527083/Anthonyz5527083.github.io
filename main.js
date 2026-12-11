(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 滚动出现
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('reveal-ready');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  // 顶栏阴影 + 阅读进度
  var bar = document.querySelector('.topbar');
  var progress = document.querySelector('.progress');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (bar) bar.classList.toggle('is-scrolled', y > 8);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, y / max) : 0;
        progress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // 当前区块高亮
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  // 手机首页动效
  var home = document.body.classList.contains('home');
  var mobile = window.matchMedia && window.matchMedia('(max-width: 1024px)').matches;
  if (home && mobile && !reduce && 'IntersectionObserver' in window) {
    var words = Array.prototype.slice.call(document.querySelectorAll('.intro-text .mw-in'));
    words.forEach(function (w, i) { w.style.setProperty('--wd', (i * 0.07).toFixed(2) + 's'); });
    var blocks = Array.prototype.slice.call(document.querySelectorAll('[data-mreveal]'));
    blocks.forEach(function (el, i) {
      if (!el.classList.contains('intro-text')) el.style.setProperty('--md', Math.min(i, 3) * 0.06 + 's');
    });
    root.classList.add('motion-ready');
    var mio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          mio.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    blocks.forEach(function (el) { mio.observe(el); });
  }
})();

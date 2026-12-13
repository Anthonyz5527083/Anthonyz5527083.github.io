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

  // ===================== 交互 / 动效 =====================

  // iOS Safari 需要一个 touchstart 监听，:active 按下反馈才会生效
  document.addEventListener('touchstart', function () {}, { passive: true });

  // 悬停 / 按下站内页面链接时预取，点击后切换更快更顺
  var prefetched = {};
  function maybePrefetch(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if (!/^https?:$/.test(location.protocol) || a.origin !== location.origin) return;
    if (!/\.html$/i.test(a.pathname) || a.pathname === location.pathname) return;
    if (prefetched[a.pathname]) return;
    prefetched[a.pathname] = true;
    var l = document.createElement('link');
    l.rel = 'prefetch';
    l.href = a.pathname;
    document.head.appendChild(l);
  }
  document.addEventListener('pointerover', maybePrefetch, { passive: true });
  document.addEventListener('touchstart', maybePrefetch, { passive: true });
  document.addEventListener('focusin', maybePrefetch);

  // 横向缩略图条：鼠标拖拽滚动 + 滚轮转横向；拖拽后不触发链接
  var strip = document.querySelector('.strip');
  if (strip) {
    var fine = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : { matches: false };
    var drag = null;
    var suppressClick = false;
    var raf = 0;
    var target = null;

    var maxScroll = function () { return Math.max(0, strip.scrollWidth - strip.clientWidth); };
    var stopAnim = function () {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      target = null;
      strip.classList.remove('is-gliding');
    };

    var glide = function (v) { // v: px/ms
      var last = performance.now();
      strip.classList.add('is-gliding');
      var step = function (now) {
        var dt = Math.min(32, now - last);
        last = now;
        var before = strip.scrollLeft;
        strip.scrollLeft = before + v * dt;
        v *= Math.pow(0.94, dt / 16);
        var stuck = Math.abs(strip.scrollLeft - before) < 0.1 && Math.abs(v * dt) >= 1;
        if (Math.abs(v) > 0.03 && !stuck) raf = window.requestAnimationFrame(step);
        else stopAnim();
      };
      raf = window.requestAnimationFrame(step);
    };

    strip.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      stopAnim();
      drag = { id: e.pointerId, x: e.clientX, left: strip.scrollLeft, moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
    });

    strip.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!(e.buttons & 1)) { drag = null; strip.classList.remove('is-dragging'); return; }
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        drag.moved = true;
        strip.classList.add('is-dragging');
        try { strip.setPointerCapture(e.pointerId); } catch (err) {}
      }
      e.preventDefault();
      strip.scrollLeft = drag.left - dx;
      var dt = e.timeStamp - drag.lastT;
      if (dt > 0) drag.v = 0.8 * ((drag.lastX - e.clientX) / dt) + 0.2 * drag.v;
      drag.lastX = e.clientX;
      drag.lastT = e.timeStamp;
    });

    var endDrag = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag;
      drag = null;
      if (!d.moved) return;
      strip.classList.remove('is-dragging');
      // 拖拽结束后紧跟的 click 不应打开链接
      suppressClick = true;
      window.setTimeout(function () { suppressClick = false; }, 0);
      var v = (e.timeStamp - d.lastT) > 80 ? 0 : d.v;
      if (!reduce && Math.abs(v) > 0.1) glide(Math.max(-4, Math.min(4, v)));
    };
    strip.addEventListener('pointerup', endDrag);
    strip.addEventListener('pointercancel', endDrag);

    strip.addEventListener('click', function (e) {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);

    strip.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // 竖向滚轮 → 横向滚动；到头后把滚动交还给页面，不会卡住竖向滚动
    var ease = function () {
      if (target === null) { stopAnim(); return; }
      var cur = strip.scrollLeft;
      var diff = target - cur;
      if (Math.abs(diff) < 1) { strip.scrollLeft = target; stopAnim(); return; }
      var step = diff * 0.2;
      if (Math.abs(step) < 1) step = diff < 0 ? -1 : 1;
      strip.scrollLeft = cur + step;
      if (Math.abs(strip.scrollLeft - cur) < 0.1) { stopAnim(); return; }
      raf = window.requestAnimationFrame(ease);
    };
    strip.addEventListener('wheel', function (e) {
      if (!fine.matches || e.ctrlKey || e.shiftKey || drag) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      var max = maxScroll();
      if (max <= 0) return;
      var unit = e.deltaMode === 1 ? 16 : (e.deltaMode === 2 ? strip.clientWidth : 1);
      var delta = e.deltaY * unit;
      var base = target === null ? strip.scrollLeft : target;
      if ((delta < 0 && base <= 0.5) || (delta > 0 && base >= max - 0.5)) return;
      e.preventDefault();
      if (strip.classList.contains('is-gliding')) stopAnim();
      target = Math.max(0, Math.min(max, base + delta));
      if (reduce) { strip.scrollLeft = target; target = null; return; }
      strip.classList.add('is-gliding');
      if (!raf) raf = window.requestAnimationFrame(ease);
    }, { passive: false });
  }

  // ===================== 首页草稿：背景机柜 + 子页面入口联动 =====================
  if (home) {
    var desktopMQ = window.matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)');
    var scene = document.getElementById('rack-scene');
    var stripEl = document.querySelector('.strip');

    // 桌面端大字入场：按词依次升起
    if (desktopMQ.matches && !reduce) {
      var dwords = Array.prototype.slice.call(document.querySelectorAll('.intro-text .mw-in'));
      dwords.forEach(function (w, i) { w.style.setProperty('--wd', (0.1 + i * 0.08).toFixed(2) + 's'); });
    }

    var catOf = function (href) {
      if (!href) return null;
      if (href.indexOf('engineering.html') === 0) return 'eng';
      if (href.indexOf('design.html') === 0) return 'design';
      if (href.indexOf('combat.html') === 0) return 'combat';
      if (href.indexOf('resume/') === 0) {
        if (href.indexOf('合并') !== -1 || decodeURIComponent(href).indexOf('合并') !== -1) return 'eng';
        return 'combat';
      }
      return null;
    };

    var links = Array.prototype.slice.call(document.querySelectorAll('.home a[href]'));
    var items = [];
    links.forEach(function (a) {
      var href = a.getAttribute('href');
      var cat = catOf(href);
      if (!cat) return;
      if (a.closest('.rack-bg')) return;
      a.classList.add('hl');
      items.push({ el: a, cat: cat, href: href, thumb: a.classList.contains('thumb') });
    });
    // 项目栏里的分类小标题也跟着亮
    Array.prototype.forEach.call(document.querySelectorAll('.col-projects .sub-label'), function (el) {
      var t = el.textContent;
      var cat = t.indexOf('后端') !== -1 ? 'eng' : (t.indexOf('射击') !== -1 ? 'design' : (t.indexOf('战斗') !== -1 ? 'combat' : null));
      if (!cat) return;
      el.classList.add('hl');
      items.push({ el: el, cat: cat, href: null, thumb: false });
    });

    var catThumb = {
      eng: document.querySelector('.strip .thumb[href="engineering.html"]'),
      design: document.querySelector('.strip .thumb[href="design.html"]'),
      combat: document.querySelector('.strip .thumb[href="combat.html"]')
    };

    var savedLeft = null;
    var clearTimer = 0;
    var current = null;

    var setMode = function (mode) {
      if (!scene) return;
      if (scene.getAttribute('data-mode') === (mode || '')) return;
      if (mode) scene.setAttribute('data-mode', mode);
      else scene.removeAttribute('data-mode');
    };

    var moveStrip = function (target) {
      if (!stripEl) return;
      var max = Math.max(0, stripEl.scrollWidth - stripEl.clientWidth);
      var left = Math.max(0, Math.min(max, target));
      if (!reduce) stripEl.classList.add('is-linking');
      stripEl.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
      window.setTimeout(function () { stripEl.classList.remove('is-linking'); }, 900);
    };

    var highlight = function (el) {
      if (!desktopMQ.matches) return;
      var href = el.getAttribute('href');
      var cat = el.classList ? (el.getAttribute('data-hlcat') || null) : null;
      if (!cat) {
        for (var i = 0; i < items.length; i++) if (items[i].el === el) { cat = items[i].cat; break; }
      }
      if (!cat) return;
      window.clearTimeout(clearTimer);
      var isThumb = el.classList.contains('thumb');
      var isCategoryEntry = !href || href.indexOf('#') === -1;
      if (savedLeft === null && stripEl) savedLeft = stripEl.scrollLeft;
      document.body.classList.add('hl-active');
      items.forEach(function (it) {
        var on;
        if (isThumb && !isCategoryEntry) on = it.href === href || (it.href && it.href.indexOf('#') === -1 && it.cat === cat && !it.thumb);
        else if (!isThumb && !isCategoryEntry && href && href.indexOf('#') !== -1) on = it.href === href || (it.cat === cat && it.href && it.href.indexOf('#') === -1);
        else on = it.cat === cat;
        it.el.classList.toggle('is-hl', !!on);
      });
      setMode(cat);
      // 缩略图条移到对应分类
      var ct = catThumb[cat];
      if (ct && stripEl && current !== cat) {
        var target;
        if (isThumb && !isCategoryEntry) target = el.offsetLeft - 20 - 270;
        else target = ct.offsetLeft - 20;
        moveStrip(target);
      } else if (!isThumb && !isCategoryEntry && stripEl && el.classList.contains && href && href.indexOf('#') !== -1) {
        var match = stripEl.querySelector('.thumb[href="' + href + '"]');
        if (match && current !== href) moveStrip(match.offsetLeft - 20 - 270);
      }
      current = (!isThumb && !isCategoryEntry && href && href.indexOf('#') !== -1) ? href : cat;
    };

    var clearHighlight = function () {
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(function () {
        document.body.classList.remove('hl-active');
        items.forEach(function (it) { it.el.classList.remove('is-hl'); });
        setMode(null);
        if (savedLeft !== null && stripEl) { moveStrip(savedLeft); savedLeft = null; }
        current = null;
      }, 80);
    };

    items.forEach(function (it) {
      if (it.el.tagName !== 'A') return;
      it.el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; highlight(it.el); });
      it.el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'touch') return; clearHighlight(); });
      it.el.addEventListener('focus', function () { highlight(it.el); });
      it.el.addEventListener('blur', function () { clearHighlight(); });
    });

    // SCROLL 线跟随滚动：首页能竖向滚动时跟页面，否则跟缩略图条的横向位置
    var hintLine = document.querySelector('.scroll-hint i');
    if (hintLine) {
      var updateHint = function () {
        var docMax = document.documentElement.scrollHeight - window.innerHeight;
        var p;
        if (docMax > 4) p = (window.scrollY || 0) / docMax;
        else if (stripEl && stripEl.scrollWidth > stripEl.clientWidth) p = stripEl.scrollLeft / (stripEl.scrollWidth - stripEl.clientWidth);
        else p = 0;
        p = Math.max(0, Math.min(1, p));
        hintLine.style.setProperty('--sp', p.toFixed(4));
      };
      hintLine.classList.add('is-follow');
      window.addEventListener('scroll', updateHint, { passive: true });
      if (stripEl) stripEl.addEventListener('scroll', updateHint, { passive: true });
      window.addEventListener('resize', updateHint);
      updateHint();
    }
  }

})();

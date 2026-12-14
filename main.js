(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 滚动出现
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (!reduce && matchMedia('(min-width:1025px) and (pointer:fine)').matches && 'IntersectionObserver' in window) {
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
  window.addEventListener('load', onScroll);
  onScroll();

  var home = document.body.classList.contains('home');

  // ===================== 交互 / 动效 =====================

  // iOS Safari 需要一个 touchstart 监听，:active 按下反馈才会生效
  document.addEventListener('touchstart', function () {}, { passive: true });

  // 悬停 / 按下站内页面链接时预取，点击后切换更快更顺
  var prefetched = {};
  function maybePrefetch(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if (navigator.connection && navigator.connection.saveData) return;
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

  // ===================== 首页分类联动 =====================
  if (home) {
    var desktopMQ = window.matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)');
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

      return null;
    };

    var links = Array.prototype.slice.call(document.querySelectorAll('.home a[href]'));
    var items = [];
    links.forEach(function (a) {
      var href = a.getAttribute('href');
      var cat = catOf(href);
      if (!cat) return;
      a.classList.add('hl');
      items.push({ el: a, cat: cat, href: href, thumb: a.classList.contains('thumb') });
    });
    var catThumb = {
      eng: document.querySelector('.strip .thumb[href^="engineering.html"]'),
      design: document.querySelector('.strip .thumb[href^="design.html"]'),
      combat: document.querySelector('.strip .thumb[href^="combat.html"]')
    };

    var savedLeft = null;
    var clearTimer = 0;
    var current = null;


    var moveStrip = function (target) {
      if (!stripEl) return;
      var max = Math.max(0, stripEl.scrollWidth - stripEl.clientWidth);
      var left = Math.max(0, Math.min(max, target));
      if (!reduce && fine.matches) stripEl.classList.add('is-linking');
      stripEl.scrollTo({ left: left, behavior: reduce || !fine.matches ? 'auto' : 'smooth' });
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
      if (!isThumb && savedLeft === null && stripEl) savedLeft = stripEl.scrollLeft;
      document.body.classList.add('hl-active');
      items.forEach(function (it) {
        var on;
        if (isThumb && !isCategoryEntry) on = it.href === href || (it.href && it.href.indexOf('#') === -1 && it.cat === cat && !it.thumb);
        else if (!isThumb && !isCategoryEntry && href && href.indexOf('#') !== -1) on = it.href === href || (it.cat === cat && it.href && it.href.indexOf('#') === -1);
        else on = it.cat === cat;
        it.el.classList.toggle('is-hl', !!on);
      });
      // 缩略图条移到对应分类
      var ct = catThumb[cat];
      if (!isThumb && ct && stripEl && current !== cat) {
        moveStrip(ct.offsetLeft - catThumb.eng.offsetLeft);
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

    var turns = document.querySelectorAll(".turn button");
    var rail = document.querySelector('.rail');
    if (stripEl && rail && turns.length === 2) {
      var updateRail = function () {
        var ratio = Math.min(1, stripEl.clientWidth / stripEl.scrollWidth);
        var max = stripEl.scrollWidth - stripEl.clientWidth;
        var left = Math.max(0, Math.min(max, stripEl.scrollLeft));
        rail.style.setProperty('--share', (100 * ratio) + '%');
        rail.style.setProperty('--offset', (100 * left / stripEl.clientWidth) + '%');
        turns[0].setAttribute('aria-disabled', left < 1 ? 'true' : 'false');
        turns[1].setAttribute('aria-disabled', max - left < 1 ? 'true' : 'false');
      };
      stripEl.addEventListener('scroll', updateRail, { passive: true });
      window.addEventListener('resize', updateRail);
      updateRail();
    }
    turns.forEach(function (button, i) {
      button.addEventListener("click", function () {
        if (button.getAttribute("aria-disabled") === "true") return;
        var step = stripEl.querySelector(".thumb").offsetWidth + parseFloat(getComputedStyle(stripEl.firstElementChild).gap);
        moveStrip(stripEl.scrollLeft + (i ? 1 : -1) * step * Math.max(1, Math.floor(stripEl.clientWidth / step) - 1));
      });
    });

  }

})();

// Reading and navigation on the section pages.
(function () {
  const body = document.body;
  if (!body.classList.contains('inner')) return;
  const toggle = document.querySelector('.toggle-nav');
  const menu = document.getElementById('page-menu');
  const jump = document.querySelector('main .jump-links');
  const compact = matchMedia('(max-width:860px)');
  if (jump) {
    const contents = document.createElement('div');
    contents.className = 'mobile-contents';
    contents.innerHTML = '<p>本页目录</p>';
    contents.append(jump.cloneNode(true));
    menu.append(contents);
  }
  body.classList.add('menu-ready');
  const expanded = () => toggle.getAttribute('aria-expanded') === 'true';
  function closeMenu(focus = false) {
    toggle.setAttribute('aria-expanded','false');
    if (focus) toggle.focus({preventScroll:true});
  }
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded',String(!expanded())));
  compact.addEventListener('change', () => closeMenu());
  document.addEventListener('keydown', e => {
    if (expanded() && e.key === 'Escape') closeMenu(true);
  });
  document.addEventListener('click', e => {
    if (!expanded() || toggle.contains(e.target)) return;
    const link=e.target.closest('a');
    if (!menu.contains(e.target) || link) closeMenu();
    if (link && link.getAttribute('href').startsWith('#')) {
      const section=document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (section) {
        section.setAttribute('tabindex','-1');
        section.focus({preventScroll:true});
      }
    }
  });
  document.addEventListener('focusin', e => {
    if (expanded() && !e.target.closest('.topbar')) closeMenu();
  });
  window.addEventListener('pagehide', () => closeMenu());

  const up = document.createElement('a');
  up.className = 'jump-top';
  up.href = '#top';
  up.hidden = true;
  up.setAttribute('aria-label','返回顶部');
  up.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7"/></svg>';
  body.append(up);

  const chapters = [...document.querySelectorAll('.doc-body h2[id]')];
  const chapterLinks = [...document.querySelectorAll('.doc-toc .jump-links a')];
  let scheduled = false;
  let lastChapter = -1;
  function updateReading() {
    scheduled = false;
    up.hidden = scrollY < Math.max(360,innerHeight*.65);
    if (!chapters.length) return;
    let current = 0;
    chapters.forEach((item,i) => {
      if (item.getBoundingClientRect().top < 125) current=i;
    });
    if (scrollY+innerHeight >= document.documentElement.scrollHeight-2) current=chapters.length-1;
    if (current===lastChapter) return;
    lastChapter=current;
    chapterLinks.forEach((link,i) => {
      if (i===current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleReading() {
    if (scheduled) return;
    scheduled=true;
    requestAnimationFrame(updateReading);
  }
  window.addEventListener('scroll',scheduleReading,{passive:true});
  window.addEventListener('resize',scheduleReading);
  updateReading();

  // Keep the original image links available without JavaScript or on modified clicks.
  const figures = document.querySelectorAll('.figure:not(.resume-fig) a[href$=".png"]');
  if (!figures.length || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label','查看大图');
  viewer.innerHTML = '<div class="viewer-tools"><strong></strong><a target="_blank" rel="noopener">原图 ↗</a><button class="zoom" type="button">放大</button><button class="dismiss" type="button" aria-label="关闭大图" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5"/></svg></button></div><div class="zoom-stage" tabindex="0"><img alt="" draggable="false"></div>';
  body.append(viewer);
  const stage = viewer.querySelector('.zoom-stage');
  const image = stage.querySelector('img');
  const zoom = viewer.querySelector('.zoom');
  const dismiss = viewer.querySelector('.dismiss');
  function setZoom(enlarge,point) {
    const box = image.getBoundingClientRect();
    const x=point && box.width ? (point.clientX-box.left)/box.width : .5;
    const y=point && box.height ? (point.clientY-box.top)/box.height : .5;
    stage.classList.toggle('enlarged',enlarge);
    const target=Math.max(box.width*2,Math.min(image.naturalWidth/2,stage.clientWidth*4));
    image.style.width=enlarge?target+'px':'';
    zoom.textContent=enlarge?'适应':'放大';
    stage.scrollLeft=stage.scrollWidth*x-stage.clientWidth/2;
    stage.scrollTop=stage.scrollHeight*y-stage.clientHeight/2;
  }
  zoom.addEventListener('click',()=>setZoom(!stage.classList.contains('enlarged')));
  let pan=null,dragged=false;
  image.addEventListener('pointerdown',e=>{
    dragged=false;
    if(!stage.classList.contains('enlarged') || e.pointerType!=='mouse' || e.button!==0)return;
    image.setPointerCapture(e.pointerId);
    pan={x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop,id:e.pointerId};
  });
  image.addEventListener('pointermove',e=>{
    if(!pan || pan.id!==e.pointerId)return;
    const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
    if(!dragged && Math.hypot(dx,dy)<5)return;
    dragged=true;
    stage.classList.add('panning');
    stage.scrollTo(pan.left-dx,pan.top-dy);
  });
  image.addEventListener('lostpointercapture',()=>{pan=null;stage.classList.remove('panning')});
  image.addEventListener('click',e=>{
    if (!dragged) setZoom(!stage.classList.contains('enlarged'),e);
  });
  dismiss.addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',e=>{
    if (e.target===viewer || e.target===stage) viewer.close();
  });
  viewer.addEventListener('close',()=>setZoom(false));
  figures.forEach(link => {
    const source = link.querySelector('img');
    const title=link.parentElement.querySelector('figcaption').textContent.split('，')[0];
    link.insertAdjacentHTML('beforeend','<span class="expand" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg></span>');
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',e=>{
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0) return;
      e.preventDefault();
      viewer.querySelector('strong').textContent=title;
      viewer.querySelector('a').href=link.href;
      image.alt=source.alt;
      image.src=source.currentSrc || source.src;
      viewer.showModal();
      setZoom(false);
    });
  });
})();

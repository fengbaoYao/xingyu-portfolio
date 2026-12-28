/* 星宇作品集 · 统一轻量交互层 (v5) — 零外部依赖 */
(function () {
  var root = document.documentElement;
  var isReducedMotion = function () {
    return root.getAttribute('data-motion') === 'reduced' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  var reduceMotion = isReducedMotion();
  var isCasePage = !!document.querySelector('.case-bar');
  var isHomePage = !isCasePage && (!!document.querySelector('.ys-hero') || !!document.querySelector('.ys-deck') || !!document.querySelector('[data-case-href]'));
  var HOME_SCROLL_KEY = 'xingyu_home_return';
  var HOME_RESTORE_KEY = 'xingyu_restore_home';
  var lastClickedLinkMeta = null;

  var readHomeState = function () {
    try {
      var raw = sessionStorage.getItem(HOME_SCROLL_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data.y !== 'number') return null;
      if (Date.now() - (data.ts || 0) > 30 * 60 * 1000) return null;
      return data;
    } catch (e) { return null; }
  };

  var readHomeScroll = function () {
    var st = readHomeState();
    return st ? st.y : null;
  };

  var captureHomeLink = function (el) {
    if (!isHomePage || !el || !el.closest) return;
    var anchor = el.tagName === 'A' ? el : el.closest('a[href]');
    if (!anchor) return;
    try {
      var anchors = Array.prototype.slice.call(document.querySelectorAll('a[href]'));
      var idx = anchors.indexOf(anchor);
      lastClickedLinkMeta = {
        idx: idx,
        hrefAttr: anchor.getAttribute('href') || '',
        href: anchor.href || ''
      };
    } catch (e) {}
  };

  var saveHomeState = function (extra) {
    if (!isHomePage) return;
    try {
      var uiState = typeof window.__xyGetHomeState === 'function' ? window.__xyGetHomeState() : {};
      var prev = readHomeState() || {};
      var payload = {
        y: Math.round(window.scrollY || window.pageYOffset || 0),
        workIdx: typeof uiState.workIdx === 'number' ? uiState.workIdx : prev.workIdx,
        workMode: uiState.workMode || prev.workMode,
        triptychIdx: typeof uiState.triptychIdx === 'number' ? uiState.triptychIdx : prev.triptychIdx,
        judgementIdx: typeof uiState.judgementIdx === 'number' ? uiState.judgementIdx : prev.judgementIdx,
        lastLink: (extra && extra.lastLink) || lastClickedLinkMeta || prev.lastLink || null,
        ts: Date.now()
      };
      sessionStorage.setItem(HOME_SCROLL_KEY, JSON.stringify(payload));
    } catch (e) {}
  };
  var saveHomeScroll = saveHomeState;
  window.__xyReadHomeState = readHomeState;
  window.__xySaveHomeState = saveHomeState;
  window.__xyCaptureHomeLink = captureHomeLink;

  // 从下级页面返回主页时，先标记恢复状态，等 home-yangsir.js 恢复作品卡/手风琴后再无动效还原滚动与焦点
  if (isHomePage) {
    try {
      var shouldRestore = sessionStorage.getItem(HOME_RESTORE_KEY) === '1';
      if (shouldRestore) sessionStorage.removeItem(HOME_RESTORE_KEY);
      var navEntry = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
      var isBackForward = navEntry && navEntry.type === 'back_forward';
      var savedState = readHomeState();
      if (savedState && (shouldRestore || isBackForward)) {
        window.__xyRestoredHomeState = savedState;
        window.__xyShouldRestoreHome = true;
        root.classList.add('xy-restoring-home');
        if ('scrollRestoration' in history) {
          try { history.scrollRestoration = 'manual'; } catch (e) {}
        }
      }
      window.__xyApplyHomeReturnScroll = function () {
        var st = window.__xyRestoredHomeState;
        if (!window.__xyShouldRestoreHome || !st) return;
        var restoreNow = function () {
          if (typeof st.y === 'number' && st.y >= 0) {
            window.scrollTo({ top: st.y, behavior: 'instant' });
          }
        };
        restoreNow();
        var focusLastLink = function () {
          if (!st.lastLink) return;
          try {
            var anchors = document.querySelectorAll('a[href]');
            var candidate = typeof st.lastLink.idx === 'number' ? anchors[st.lastLink.idx] : null;
            if (!candidate || (st.lastLink.hrefAttr && candidate.getAttribute('href') !== st.lastLink.hrefAttr)) {
              candidate = Array.prototype.find.call(anchors, function (a) {
                return (st.lastLink.hrefAttr && a.getAttribute('href') === st.lastLink.hrefAttr) ||
                  (st.lastLink.href && a.href === st.lastLink.href);
              }) || null;
            }
            if (candidate && !candidate.closest('[inert], [aria-hidden="true"]')) {
              candidate.focus({ preventScroll: true });
            }
          } catch (e) {}
        };
        var userInteracted = false;
        var markInteracted = function () { userInteracted = true; };
        window.addEventListener('wheel', markInteracted, { once: true, passive: true });
        window.addEventListener('touchstart', markInteracted, { once: true, passive: true });
        requestAnimationFrame(function () {
          if (!userInteracted) restoreNow();
          requestAnimationFrame(function () {
            if (!userInteracted) restoreNow();
            root.classList.remove('xy-restoring-home');
            focusLastLink();
          });
        });
        window.addEventListener('load', function () {
          if (!userInteracted) restoreNow();
          if ('scrollRestoration' in history) {
            try { history.scrollRestoration = 'auto'; } catch (e) {}
          }
        }, { once: true });
      };
    } catch (e) {}
  }

  // 同页锚点点击保留平滑滚动，避免页面加载或跨页返回时触发整页滚动动画
  document.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href === '#') return;
    var id = href.slice(1);
    var target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    var focusTarget = target.querySelector('[data-anchor-focus], h1[tabindex="-1"], h2[tabindex="-1"], h3[tabindex="-1"]');
    if (!focusTarget && target.hasAttribute('tabindex')) focusTarget = target;
    if (focusTarget && typeof focusTarget.focus === 'function') {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch (err) {
        focusTarget.focus();
      }
    }
    try {
      if (isCasePage) history.replaceState(null, '', '#' + id);
      else history.pushState(null, '', '#' + id);
    } catch (err) {}
  });

  // 1. 清理冗余 ?lang 参数
  try {
    var u0 = new URL(location.href);
    if (u0.searchParams.has('lang')) {
      u0.searchParams.delete('lang');
      history.replaceState(null, '', u0.toString());
    }
  } catch (e) {}

  function announce(msg) {
    var live = document.getElementById('live-status');
    if (live) live.textContent = msg;
  }

  // 2. 顶部极细阅读进度条
  var bar = document.querySelector('.read-progress');
  if (!bar && document.body) {
    bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i>';
    document.body.prepend(bar);
  }
  var barFill = bar ? bar.querySelector('i') : null;
  if (barFill) {
    barFill.style.width = '100%';
    barFill.style.transformOrigin = 'left center';
    var rafBar = false;
    var maxScroll = 1;
    var refreshMax = function () {
      var doc = document.documentElement;
      maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    };
    var updateBar = function () {
      rafBar = false;
      var ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      barFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };
    refreshMax();
    window.addEventListener('resize', function () {
      refreshMax();
      if (!rafBar) { rafBar = true; requestAnimationFrame(updateBar); }
    }, { passive: true });
    window.addEventListener('load', function () {
      refreshMax();
      updateBar();
    }, { passive: true });
    if ('ResizeObserver' in window && document.body) {
      new ResizeObserver(function () {
        refreshMax();
        if (!rafBar) { rafBar = true; requestAnimationFrame(updateBar); }
      }).observe(document.body);
    }
    window.addEventListener('scroll', function () {
      if (!rafBar) { rafBar = true; requestAnimationFrame(updateBar); }
    }, { passive: true });
    updateBar();
  }

  // 3. 顶部导航滚动态 + 移动端抽屉菜单
  var head = document.querySelector('.site-head');
  if (head) {
    var onScroll = function () { head.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('primary-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        var firstLink = nav.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    });
  }

  // 4. 首页双态肖像切换
  var fig = document.querySelector('[data-portrait]');
  if (fig) {
    var pWork = fig.querySelector('.p-work');
    var pLife = fig.querySelector('.p-life');
    var pBtns = Array.prototype.slice.call(fig.querySelectorAll('[data-portrait-btn]'));
    var baseY = window.scrollY, switched = false, pending = false, intent = false, touchY = null;

    var setView = function (view, manual) {
      if (manual) switched = true;
      fig.setAttribute('data-view', view);
      if (pWork && pLife) {
        pWork.setAttribute('aria-hidden', view === 'life' ? 'true' : 'false');
        pLife.setAttribute('aria-hidden', view === 'life' ? 'false' : 'true');
      }
      pBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-portrait-btn') === view));
      });
    };

    pBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        setView(b.getAttribute('data-portrait-btn') || 'work', true);
      });
    });

    var pFrame = fig.querySelector('.portrait-frame');
    if (pFrame) {
      pFrame.addEventListener('click', function () {
        var cur = fig.getAttribute('data-view') === 'life' ? 'work' : 'life';
        setView(cur, true);
      });
    }

    window.addEventListener('wheel', function (e) { if (e.deltaY > 0) intent = true; }, { passive: true });
    window.addEventListener('touchstart', function (e) { touchY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      if (touchY !== null && e.touches[0].clientY < touchY) intent = true;
      touchY = e.touches[0].clientY;
    }, { passive: true });

    var trySwitch = function () {
      if (switched || pending) return;
      if (!intent) { baseY = window.scrollY; return; }
      if (window.scrollY <= baseY + 12) { baseY = Math.min(baseY, window.scrollY); return; }
      pending = true;
      window.removeEventListener('scroll', trySwitch);
      var ready = function () { switched = true; pending = false; setView('life', false); };
      if (pLife.complete && pLife.naturalWidth) ready();
      else pLife.addEventListener('load', ready, { once: true });
    };
    if (pWork && pLife) window.addEventListener('scroll', trySwitch, { passive: true });
  }

  var isInViewportZone = function (el, topPad, bottomRatio) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    var vh = window.innerHeight || 900;
    return r.bottom > (topPad || 48) && r.top < vh * (bottomRatio || 0.84);
  };

  // 5. 克制的滚动淡入（宽容触发 + 滚动/锚点兜底，避免快速滚动出现空白卡片）
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reveals.length && !reduceMotion && 'IntersectionObserver' in window) {
    root.classList.add('js-reveal');
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          rio.unobserve(en.target);
        }
      });
    }, { rootMargin: '120px 0px 180px 0px', threshold: 0 });
    var revealVisible = function () {
      var vh = window.innerHeight || 900;
      reveals.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var rect = el.getBoundingClientRect();
        if (rect.top < vh + 160) {
          el.classList.add('in');
          rio.unobserve(el);
        }
      });
    };
    requestAnimationFrame(function () {
      reveals.forEach(function (el) {
        if (isInViewportZone(el, 48, 0.92)) el.classList.add('in');
        else rio.observe(el);
      });
      revealVisible();
    });
    var revScrollTimer = 0;
    window.addEventListener('scroll', function () {
      if (revScrollTimer) return;
      revScrollTimer = requestAnimationFrame(function () {
        revScrollTimer = 0;
        revealVisible();
      });
    }, { passive: true });
    window.addEventListener('hashchange', function () {
      requestAnimationFrame(revealVisible);
    });
    setTimeout(revealVisible, 600);
  }

  // 6. Scroll Spy（主导航 & 案例目录）
  function spy(selector, cls) {
    var links = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (l) {
      var id = (l.getAttribute('href') || '').split('#')[1];
      if (id) map[id] = l;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove(cls); });
          map[en.target.id].classList.add(cls);
        }
      });
    }, { rootMargin: '-24% 0px -64% 0px' });
    Object.keys(map).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) io.observe(sec);
    });
  }
  spy('#primary-nav a', 'cur');
  spy('.toc a', 'active');

  // 7. 一键复制（代码 & 提示词）
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.querySelector(btn.getAttribute('data-copy'));
      var text = target ? target.innerText.trim() : '';
      if (!text) return;
      var done = function () {
        var old = btn.textContent;
        btn.classList.add('done');
        btn.textContent = '已复制 ✓';
        announce('已复制到剪贴板');
        setTimeout(function () { btn.classList.remove('done'); btn.textContent = old; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        ta.remove();
      }
    });
  });

  // 8. 通用高清图表 Lightbox（自动兼容所有案例页图框）
  document.querySelectorAll('.fd-mag .fd-fig-frame, .m2n-arch-card').forEach(function (el) {
    if (el.classList.contains('fig-zoom') || el.closest('.fig-zoom')) return;
    var img = el.querySelector('img');
    if (!img) return;
    el.classList.add('fig-zoom');
    if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', '点击放大查看：' + (img.alt || '图片'));
    if (!el.querySelector('.zoom-pill')) {
      var pill = document.createElement('span');
      pill.className = 'zoom-pill';
      pill.setAttribute('aria-hidden', 'true');
      pill.textContent = '点击放大';
      el.appendChild(pill);
    }
  });
  var zoomFrames = document.querySelectorAll('.fig-zoom');
  if (zoomFrames.length) {
    var lb = document.getElementById('lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'lightbox';
      lb.className = 'lightbox';
      lb.setAttribute('aria-hidden', 'true');
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-label', '原图查看器');
      lb.innerHTML =
        '<div class="lightbox-bar">' +
          '<span id="lb-cap" class="lightbox-cap"></span>' +
          '<div class="lightbox-actions">' +
            '<button id="lb-zoom" class="lb-btn" type="button">放大 150%</button>' +
            '<button id="lb-close" class="lb-btn" type="button">关闭 (ESC)</button>' +
          '</div>' +
        '</div>' +
        '<div id="lb-stage" class="lightbox-stage"><img id="lb-img" alt=""></div>';
      document.body.appendChild(lb);
    }
    var lbImg = document.getElementById('lb-img');
    var lbCap = document.getElementById('lb-cap');
    var lbStage = document.getElementById('lb-stage');
    var lbZoom = document.getElementById('lb-zoom');
    var lbClose = document.getElementById('lb-close');

    if (lbImg && lbImg.getAttribute('src') === '') {
      lbImg.removeAttribute('src');
    }

    var closeTimer = 0;
    var closeLb = function () {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        if (!lb.classList.contains('open')) lbImg.removeAttribute('src');
      }, 220);
    };
    var openLb = function (src, alt, cap) {
      if (!src) return;
      clearTimeout(closeTimer);
      lbImg.setAttribute('src', src);
      lbImg.alt = alt || '';
      lbCap.textContent = cap || alt || '';
      lbStage.classList.remove('zoomed');
      lbZoom.textContent = '放大 150%';
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    zoomFrames.forEach(function (frame) {
      var trigger = function () {
        var img = frame.querySelector('img');
        if (!img) return;
        var figEl = frame.closest('figure');
        var capEl = figEl ? figEl.querySelector('figcaption') : null;
        openLb(img.currentSrc || img.src, img.alt, capEl ? capEl.innerText.trim() : '');
      };
      frame.addEventListener('click', trigger);
      frame.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger(); }
      });
    });

    lbZoom.addEventListener('click', function (e) {
      e.stopPropagation();
      var z = lbStage.classList.toggle('zoomed');
      lbZoom.textContent = z ? '还原适配' : '放大 150%';
    });
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lbStage) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.classList.contains('open')) closeLb();
    });
  }

  // 9. 专有名词实时过滤（foremen）
  var gSearch = document.getElementById('glossary-search');
  var gItems = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  var gCount = document.getElementById('glossary-count');
  if (gSearch && gItems.length) {
    gSearch.addEventListener('input', function () {
      var q = gSearch.value.trim().toLowerCase();
      var shown = 0;
      gItems.forEach(function (it) {
        var hit = !q || it.textContent.toLowerCase().indexOf(q) !== -1;
        it.classList.toggle('hidden', !hit);
        if (hit) shown++;
      });
      if (gCount) gCount.textContent = shown + ' / ' + gItems.length;
    });
  }

  // 10. 回到顶部 & 年份
  document.querySelectorAll('.to-top').forEach(function (b) {
    b.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });
  document.querySelectorAll('[data-year]').forEach(function (n) {
    n.textContent = String(new Date().getFullYear());
  });

  // 11. FinSearch-X 自动跳转与来源提示
  var redirect = document.querySelector('[data-redirect]');
  if (redirect && !reduceMotion) {
    var timer = setTimeout(function () {
      location.href = redirect.getAttribute('data-redirect') + '?from=finsearch-x#architecture';
    }, 5000);
    var stayBtn = document.getElementById('stay');
    if (stayBtn) {
      stayBtn.addEventListener('click', function () {
        clearTimeout(timer);
        stayBtn.disabled = true;
        var p = document.querySelector('.progress');
        if (p) p.style.visibility = 'hidden';
      });
    }
  }
  if (new URLSearchParams(location.search).get('from') === 'finsearch-x') {
    var note = document.getElementById('from-fsx');
    if (note) note.hidden = false;
  }

  // 12. 首页核心能力五维闭环图 + 一表总览粒子巡检特效 + 标签切换 + 展开全部
  var skillSection = document.getElementById('skills');
  if (skillSection) {
    var sArch = skillSection.querySelector('.skill-arch');
    var sCanvas = skillSection.querySelector('.arch-fx-canvas');
    var sLiveDot = skillSection.querySelector('.arch-live-dot');
    var sTabs = Array.prototype.slice.call(skillSection.querySelectorAll('[data-skill-tab]'));
    var sPanels = Array.prototype.slice.call(skillSection.querySelectorAll('[data-skill-panel]'));
    var sArchNodes = Array.prototype.slice.call(skillSection.querySelectorAll('.skill-arch [data-skill-target]'));
    var sJumps = Array.prototype.slice.call(skillSection.querySelectorAll('.matrix-jump[data-skill-target]'));
    var sExpandBtn = skillSection.querySelector('[data-skill-expand]');
    var activeSkillId = '01';
    var allExpanded = false;
    var PALETTE = ['#1b4d38', '#1f8a5b', '#4eb889', '#c79345'];

    var nodeById = {};
    sArchNodes.forEach(function (n) {
      nodeById[n.getAttribute('data-skill-target')] = n;
    });

    // ---- 轻量 Canvas 巡检特效引擎（仅在切换至「一表总览」时运行，结束后自动停帧） ----
    var fxCtx = sCanvas && sCanvas.getContext ? sCanvas.getContext('2d') : null;
    var fxParticles = [];
    var fxRings = [];
    var fxComets = [];
    var fxRaf = 0;
    var fxLastTs = 0;
    var clearTimers = [];

    var scheduleClear = function (fn, ms) {
      var t = setTimeout(fn, ms);
      clearTimers.push(t);
    };

    var stopAllFx = function () {
      clearTimers.forEach(clearTimeout);
      clearTimers = [];
      fxParticles = [];
      fxRings = [];
      fxComets = [];
      if (fxRaf) {
        cancelAnimationFrame(fxRaf);
        fxRaf = 0;
      }
      fxLastTs = 0;
      if (fxCtx && sCanvas && sArch) {
        var r = sArch.getBoundingClientRect();
        fxCtx.clearRect(0, 0, r.width, r.height);
      }
      if (sLiveDot) sLiveDot.classList.remove('is-pinging');
      sArchNodes.forEach(function (n) {
        n.classList.remove('is-passing');
      });
    };

    var syncCanvasSize = function () {
      if (!sCanvas || !sArch) return null;
      var rect = sArch.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(rect.width * dpr);
      var h = Math.round(rect.height * dpr);
      if (sCanvas.width !== w || sCanvas.height !== h) {
        sCanvas.width = w;
        sCanvas.height = h;
      }
      if (fxCtx) fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return rect;
    };

    var getNodePoint = function (node, baseRect, preferIcon) {
      var target = (preferIcon && node.querySelector('.arch-ico')) || node;
      var r = target.getBoundingClientRect();
      return {
        x: r.left - baseRect.left + r.width / 2,
        y: r.top - baseRect.top + r.height / 2
      };
    };

    var spawnParticle = function (x, y, vx, vy, size, life, color) {
      fxParticles.push({
        x: x,
        y: y,
        vx: vx,
        vy: vy,
        size: size,
        life: life,
        maxLife: life,
        color: color || PALETTE[Math.floor(Math.random() * PALETTE.length)]
      });
    };

    var spawnBurst = function (x, y, count, maxSpeed) {
      for (var i = 0; i < count; i++) {
        var ang = (Math.PI * 2 * i) / count + (Math.random() * 0.45 - 0.225);
        var spd = (maxSpeed || 95) * (0.45 + Math.random() * 0.7);
        spawnParticle(
          x, y,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          1.6 + Math.random() * 2.1,
          0.38 + Math.random() * 0.34,
          PALETTE[i % PALETTE.length]
        );
      }
      fxRings.push({ x: x, y: y, r: 8, maxR: 38, life: 0.46, maxLife: 0.46 });
    };

    var easeInOutCubic = function (t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    var stepFx = function (ts) {
      if (!fxCtx || !sCanvas) return;
      if (!fxLastTs) fxLastTs = ts;
      var dt = Math.min(0.05, (ts - fxLastTs) / 1000);
      fxLastTs = ts;

      var rect = sArch.getBoundingClientRect();
      fxCtx.clearRect(0, 0, rect.width, rect.height);

      for (var i = fxComets.length - 1; i >= 0; i--) {
        var c = fxComets[i];
        c.elapsed += dt;
        var rawT = Math.min(1, c.elapsed / c.duration);
        var eT = easeInOutCubic(rawT);
        var pos = c.sampler(eT);
        c.trail.push(pos);
        if (c.trail.length > 14) c.trail.shift();

        if (rawT >= 0 && Math.random() < 0.72) {
          spawnParticle(
            pos.x + (Math.random() * 6 - 3),
            pos.y + (Math.random() * 6 - 3),
            (Math.random() * 32 - 16),
            (Math.random() * 32 - 16) - 6,
            1.3 + Math.random() * 1.7,
            0.28 + Math.random() * 0.25,
            PALETTE[Math.floor(Math.random() * PALETTE.length)]
          );
        }

        if (c.trail.length > 1) {
          for (var j = 1; j < c.trail.length; j++) {
            var frac = j / c.trail.length;
            fxCtx.beginPath();
            fxCtx.moveTo(c.trail[j - 1].x, c.trail[j - 1].y);
            fxCtx.lineTo(c.trail[j].x, c.trail[j].y);
            fxCtx.strokeStyle = 'rgba(31, 138, 91, ' + (frac * 0.5).toFixed(3) + ')';
            fxCtx.lineWidth = 1.3 + frac * 2.2;
            fxCtx.lineCap = 'round';
            fxCtx.stroke();
          }
        }

        if (rawT >= 0) {
          var grad = fxCtx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 11);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          grad.addColorStop(0.35, 'rgba(78, 184, 137, 0.85)');
          grad.addColorStop(1, 'rgba(27, 77, 56, 0)');
          fxCtx.fillStyle = grad;
          fxCtx.beginPath();
          fxCtx.arc(pos.x, pos.y, 11, 0, Math.PI * 2);
          fxCtx.fill();
        }

        if (rawT >= 1) {
          if (c.onArrive) c.onArrive(pos);
          fxComets.splice(i, 1);
        }
      }

      for (var p = fxParticles.length - 1; p >= 0; p--) {
        var pt = fxParticles[p];
        pt.life -= dt;
        if (pt.life <= 0) {
          fxParticles.splice(p, 1);
          continue;
        }
        pt.vx *= 0.93;
        pt.vy *= 0.93;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        var alpha = Math.max(0, pt.life / pt.maxLife);
        fxCtx.globalAlpha = alpha * 0.9;
        fxCtx.fillStyle = pt.color;
        fxCtx.beginPath();
        fxCtx.arc(pt.x, pt.y, pt.size * (0.45 + 0.55 * alpha), 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.globalAlpha = 1;

      for (var r = fxRings.length - 1; r >= 0; r--) {
        var rg = fxRings[r];
        rg.life -= dt;
        if (rg.life <= 0) {
          fxRings.splice(r, 1);
          continue;
        }
        var prog = 1 - rg.life / rg.maxLife;
        var curR = rg.r + (rg.maxR - rg.r) * (1 - Math.pow(1 - prog, 2));
        fxCtx.strokeStyle = 'rgba(31, 138, 91, ' + ((1 - prog) * 0.52).toFixed(3) + ')';
        fxCtx.lineWidth = 1.6 * (1 - prog * 0.5);
        fxCtx.beginPath();
        fxCtx.arc(rg.x, rg.y, curR, 0, Math.PI * 2);
        fxCtx.stroke();
      }

      if (fxComets.length || fxParticles.length || fxRings.length) {
        fxRaf = requestAnimationFrame(stepFx);
      } else {
        fxRaf = 0;
        fxLastTs = 0;
        fxCtx.clearRect(0, 0, rect.width, rect.height);
      }
    };

    var triggerMatrixFx = function (fromId) {
      if (reduceMotion) return;
      stopAllFx();

      void sArch.offsetWidth;
      if (sLiveDot) {
        sLiveDot.classList.add('is-pinging');
        scheduleClear(function () { sLiveDot.classList.remove('is-pinging'); }, 720);
      }

      var baseRect = syncCanvasSize();
      if (!baseRect || !fxCtx) return;

      var fromNode = nodeById[fromId];
      var srcPt = fromNode ? getNodePoint(fromNode, baseRect, true) : { x: baseRect.width / 2, y: baseRect.height / 2 };
      spawnBurst(srcPt.x, srcPt.y, 12, 85);

      sArchNodes.forEach(function (n, idx) {
        var dst = getNodePoint(n, baseRect, true);
        fxComets.push({
          elapsed: -idx * 0.04,
          duration: 0.44,
          trail: [],
          sampler: function (t) {
            var clamped = Math.max(0, t);
            return {
              x: srcPt.x + (dst.x - srcPt.x) * clamped,
              y: srcPt.y + (dst.y - srcPt.y) * clamped - Math.sin(clamped * Math.PI) * 18
            };
          },
          onArrive: function (pos) {
            spawnBurst(pos.x, pos.y, 8, 60);
            n.classList.add('is-passing');
            scheduleClear(function () { n.classList.remove('is-passing'); }, 340);
          }
        });
      });

      fxLastTs = 0;
      fxRaf = requestAnimationFrame(stepFx);
    };

    var animateMatrixRows = function (panel) {
      if (reduceMotion || !panel || panel.hidden) return;
      panel.classList.remove('is-entering');
      void panel.offsetWidth;
      var rows = panel.querySelectorAll('.skill-matrix-table tbody tr');
      for (var i = 0; i < rows.length; i++) {
        rows[i].style.setProperty('--stagger', Math.min(i * 42, 210) + 'ms');
      }
      panel.classList.add('is-entering');
    };

    var renderSkills = function (id, expandAll, withFx) {
      var prevId = activeSkillId;
      allExpanded = !!expandAll;
      if (id) activeSkillId = id;

      if (sArch) sArch.setAttribute('data-active-node', allExpanded ? 'all' : activeSkillId);

      if (sExpandBtn) {
        sExpandBtn.setAttribute('aria-pressed', String(allExpanded));
        sExpandBtn.textContent = allExpanded ? '收起为单维视图' : '展开全部 5 维';
      }

      sTabs.forEach(function (tab) {
        var tid = tab.getAttribute('data-skill-tab');
        var on = !allExpanded && tid === activeSkillId;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', String(on));
      });

      sArchNodes.forEach(function (node) {
        var nid = node.getAttribute('data-skill-target');
        var on = allExpanded || (!allExpanded && nid === activeSkillId);
        node.classList.toggle('is-active', on);
        node.setAttribute('aria-pressed', String(on));
      });

      sPanels.forEach(function (panel) {
        var pid = panel.getAttribute('data-skill-panel');
        var show = allExpanded ? pid !== 'matrix' : pid === activeSkillId;
        panel.hidden = !show;
        if (show && pid === 'matrix') {
          animateMatrixRows(panel);
        }
      });

      if (withFx && !allExpanded && activeSkillId === 'matrix') {
        triggerMatrixFx(prevId);
      } else {
        stopAllFx();
      }
    };

    sTabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        renderSkills(tab.getAttribute('data-skill-tab'), false, true);
      });
      tab.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        var next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + sTabs.length) % sTabs.length;
        sTabs[next].focus();
        renderSkills(sTabs[next].getAttribute('data-skill-tab'), false, true);
      });
    });

    sArchNodes.forEach(function (node) {
      node.addEventListener('click', function () {
        renderSkills(node.getAttribute('data-skill-target'), false, true);
      });
    });

    sJumps.forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderSkills(btn.getAttribute('data-skill-target'), false, true);
        if (sArch) sArch.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      });
    });

    if (sExpandBtn) {
      sExpandBtn.addEventListener('click', function () {
        if (allExpanded) renderSkills(activeSkillId === 'matrix' ? '01' : activeSkillId, false, true);
        else renderSkills(activeSkillId, true, false);
      });
    }

    renderSkills('01', true, false);
  }

  // 13. 轻量 180ms 纯淡入淡出跨页转场（尊重 reduced motion 与 bfcache）
  try {
    var fadeTs = Number(sessionStorage.getItem('xingyu_fade_in') || '0');
    if (fadeTs && Date.now() - fadeTs < 5000) {
      sessionStorage.removeItem('xingyu_fade_in');
      if (!isReducedMotion()) {
        root.classList.add('xy-page-entering');
        setTimeout(function () { root.classList.remove('xy-page-entering'); }, 260);
      }
    }
  } catch (e) {}

  var navigating = false;
  var clearFadeState = function () {
    root.classList.remove('xy-page-leaving');
    root.classList.remove('xy-restoring-home');
    navigating = false;
  };
  window.addEventListener('pageshow', clearFadeState);
  window.addEventListener('pagehide', function () {
    if (!isHomePage || window.__xyHomeInitialized) saveHomeScroll();
    clearFadeState();
  });

  var navigateFade = function (href, sourceEl) {
    if (!href || navigating) return;
    if (sourceEl) captureHomeLink(sourceEl);
    saveHomeScroll();
    if (isReducedMotion()) {
      location.href = href;
      return;
    }
    navigating = true;
    try { sessionStorage.setItem('xingyu_fade_in', String(Date.now())); } catch (e) {}
    root.classList.add('xy-page-leaving');
    setTimeout(function () {
      location.href = href;
    }, 170);
  };
  window.__xyNavigateFade = navigateFade;

  // 下级页面「返回全部作品」：直接无动效恢复到主页离开时的位置
  if (isCasePage) {
    var caseBar = document.querySelector('.case-bar');
    if (caseBar) {
      var caseScrolled = null;
      var onCaseScroll = function () {
        var next = window.scrollY > 12;
        if (next === caseScrolled) return;
        caseScrolled = next;
        if (next) caseBar.setAttribute('data-scrolled', 'true');
        else caseBar.removeAttribute('data-scrolled');
      };
      onCaseScroll();
      window.addEventListener('scroll', onCaseScroll, { passive: true });
    }

    var isHomeReferrer = false;
    try {
      if (document.referrer) {
        var ref = new URL(document.referrer);
        isHomeReferrer = ref.origin === location.origin &&
          ref.pathname.indexOf('/cases/') === -1 &&
          /(?:^|\/)(?:index\.html)?$/.test(ref.pathname);
      }
    } catch (e) {}

    document.querySelectorAll('.case-bar .back, .case-foot a[href*="index.html"], footer.site-foot a[href*="index.html"]').forEach(function (backLink) {
      backLink.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        var savedY = readHomeScroll();
        if (isHomeReferrer && window.history.length > 1) {
          e.preventDefault();
          try { sessionStorage.setItem(HOME_RESTORE_KEY, '1'); } catch (err) {}
          if (isReducedMotion()) { history.back(); return; }
          root.classList.add('xy-page-leaving');
          setTimeout(function () { history.back(); }, 160);
          return;
        }
        if (typeof savedY === 'number') {
          e.preventDefault();
          try { sessionStorage.setItem(HOME_RESTORE_KEY, '1'); } catch (err) {}
          navigateFade(backLink.href.split('#')[0]);
          return;
        }
        e.preventDefault();
        navigateFade(backLink.getAttribute('href'));
      });
    });
  }

  // 全局拦截同源 .html 内部链接，统一走 180ms 淡出转场
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    var a = e.target.closest('a[href]');
    if (!a) return;
    if (a.getAttribute('target') === '_blank' || a.hasAttribute('download')) return;
    if (a.closest('.case-bar .back, .case-foot, footer.site-foot')) return;
    var raw = a.getAttribute('href') || '';
    if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(raw)) return;
    if (/\.(pdf|zip|png|jpe?g|webp|mp4)(?:$|\?)/i.test(raw)) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    var sel = window.getSelection ? window.getSelection().toString().trim() : '';
    if (sel) return;
    e.preventDefault();
    navigateFade(url.href, a);
  });

  // 详情页顶部融入动图自动播放（尊重减弱动态效果偏好）
  document.querySelectorAll('.case-hero-media video').forEach(function (v) {
    v.muted = true;
    if (isReducedMotion()) {
      v.pause();
      return;
    }
    var p = v.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  });

  var caseCards = Array.prototype.slice.call(document.querySelectorAll('[data-case-href]'));
  if (caseCards.length) {
    caseCards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        var sel = window.getSelection ? window.getSelection().toString().trim() : '';
        if (sel) return;
        var interactive = e.target.closest('a, button');
        if (interactive) {
          if (interactive.tagName === 'BUTTON') return;
          if (interactive.getAttribute('target') === '_blank') return;
          var linkHref = interactive.getAttribute('href') || '';
          if (!linkHref || /^(https?:|mailto:|tel:)/.test(linkHref)) return;
          e.preventDefault();
          navigateFade(linkHref, interactive);
          return;
        }
        e.preventDefault();
        navigateFade(card.getAttribute('data-case-href'), card.querySelector('a[href]'));
      });
    });
  }

  // 14. FinDesk 截图轻轮播（[data-carousel]）
  var carousels = Array.prototype.slice.call(document.querySelectorAll('[data-carousel]'));
  carousels.forEach(function (box) {
    var slides = Array.prototype.slice.call(box.querySelectorAll('[data-carousel-slide]'));
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[data-carousel-tab]'));
    var prevBtn = box.querySelector('[data-carousel-prev]');
    var nextBtn = box.querySelector('[data-carousel-next]');
    if (!slides.length) return;
    var cur = 0;

    var showSlide = function (nextIdx) {
      cur = ((nextIdx % slides.length) + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('is-active', i === cur);
      });
      tabs.forEach(function (t, i) {
        var on = i === cur;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
    };

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { showSlide(i); });
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { showSlide(cur - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { showSlide(cur + 1); });
  });

  // 15. 联系区一键复制邮箱
  var copyBtns = Array.prototype.slice.call(document.querySelectorAll('[data-copy-email]'));
  copyBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-copy-email') || '';
      if (!email) return;
      var finish = function () {
        var orig = btn.textContent;
        btn.textContent = '已复制';
        setTimeout(function () { btn.textContent = orig; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(finish, function () { finish(); });
      } else {
        finish();
      }
    });
  });

  // 16. 详情页章节目录 (Sticky Chapter TOC + 滑动高亮胶囊)
  var heroEl = document.querySelector('.fd-mag-hero');
  var chapters = Array.prototype.slice.call(document.querySelectorAll('section.fd-mag-chapter[id]'));
  if (heroEl && chapters.length >= 3 && !document.querySelector('.fd-sec-nav')) {
    var tocNav = document.createElement('nav');
    tocNav.className = 'fd-mag-toc';
    tocNav.setAttribute('aria-label', '章节目录');
    var tocInner = document.createElement('div');
    tocInner.className = 'fd-mag-toc-inner';
    var tocIndicator = document.createElement('span');
    tocIndicator.className = 'fd-toc-indicator';
    tocIndicator.setAttribute('aria-hidden', 'true');
    tocInner.appendChild(tocIndicator);
    tocNav.appendChild(tocInner);

    var tocLinks = [];
    var currentActiveId = '';
    chapters.forEach(function (sec) {
      var id = sec.getAttribute('id');
      var eyebrow = sec.querySelector('.fd-chap-eyebrow');
      var h2 = sec.querySelector('h2');
      var raw = (eyebrow ? eyebrow.textContent : (h2 ? h2.textContent : id)) || '';
      var label = raw.replace(/\s+/g, ' ').trim();
      if (label.length > 22) label = label.slice(0, 21) + '…';

      var a = document.createElement('a');
      a.className = 'fd-toc-link';
      a.href = '#' + id;
      a.textContent = label;
      a.addEventListener('click', function (e) {
        e.preventDefault();
        sec.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        if (history && history.replaceState) {
          history.replaceState(null, '', '#' + id);
        }
      });
      tocInner.appendChild(a);
      tocLinks.push({ id: id, sec: sec, el: a });
    });

    heroEl.insertAdjacentElement('afterend', tocNav);

    var tocOverflow = false;
    var tocClientW = 0;
    var measureToc = function () {
      tocClientW = tocInner.clientWidth;
      tocOverflow = tocInner.scrollWidth > tocClientW + 1;
      tocLinks.forEach(function (item) {
        item.left = item.el.offsetLeft;
        item.width = item.el.offsetWidth;
      });
    };

    var syncTocIndicator = function () {
      var activeItem = tocLinks.find(function (item) { return item.id === currentActiveId; }) || tocLinks[0];
      if (!activeItem) return;
      if (!activeItem.width) measureToc();
      tocIndicator.style.width = activeItem.width + 'px';
      tocIndicator.style.transform = 'translateX(' + activeItem.left + 'px)';
      tocIndicator.style.opacity = '1';
    };

    var setTocActive = function (activeId) {
      if (activeId === currentActiveId) return;
      currentActiveId = activeId;
      var activeItem = null;
      tocLinks.forEach(function (item) {
        var on = item.id === activeId;
        item.el.classList.toggle('is-active', on);
        if (on) activeItem = item;
      });
      if (activeItem && tocOverflow) {
        var targetLeft = Math.max(0, activeItem.left - Math.max(0, (tocClientW - activeItem.width) / 2));
        tocInner.scrollLeft = targetLeft;
      }
      requestAnimationFrame(syncTocIndicator);
    };

    measureToc();
    if (tocLinks.length) setTocActive(tocLinks[0].id);

    // 若页面带 #hash 跳转（如直达视频/盲抽验收/4期账本），插入 TOC 后重新对齐，避免被吸顶栏遮挡
    if (location.hash && location.hash.length > 1) {
      try {
        var initialHashId = decodeURIComponent(location.hash.slice(1));
        var hashEl = document.getElementById(initialHashId);
        if (hashEl) {
          var alignHash = function () {
            hashEl.scrollIntoView({ behavior: 'auto', block: 'start' });
          };
          alignHash();
          var targetChapter = hashEl.closest('section.fd-mag-chapter[id]') ||
            (hashEl.classList && hashEl.classList.contains('fd-mag-chapter') ? hashEl : null);
          if (!targetChapter) {
            var prevChap = null;
            tocLinks.forEach(function (item) {
              if (item.sec.compareDocumentPosition(hashEl) & Node.DOCUMENT_POSITION_FOLLOWING) {
                prevChap = item.sec;
              }
            });
            targetChapter = prevChap;
          }
          if (targetChapter && targetChapter.id) setTocActive(targetChapter.id);
          var userScrolledHash = false;
          var onUserHashScroll = function () { userScrolledHash = true; };
          window.addEventListener('wheel', onUserHashScroll, { once: true, passive: true });
          window.addEventListener('touchstart', onUserHashScroll, { once: true, passive: true });
          requestAnimationFrame(function () {
            if (!userScrolledHash) alignHash();
          });
          window.addEventListener('load', function () {
            if (!userScrolledHash) alignHash();
          }, { once: true });
        }
      } catch (e) {}
    }

    window.addEventListener('resize', function () {
      measureToc();
      syncTocIndicator();
    }, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        measureToc();
        syncTocIndicator();
      });
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setTocActive(entry.target.getAttribute('id'));
          }
        });
      }, { rootMargin: '-20% 0px -66% 0px', threshold: 0 });
      tocLinks.forEach(function (item) { io.observe(item.sec); });
    }
  }

  // 17. 全站微动效引擎：指针聚光灯 [data-spot]、CountUp [data-countup]、[data-observe]、详情页自动滚入揭幕
  (function () {
    // 自动给详情页核心卡片补上 data-spot 与 .fd-reveal 错峰入场
    if (document.body.classList.contains('fd-mag')) {
      [
        '.fd-compare-card', '.fd-principle-card', '.fd-metric-card',
        '.fd-roadmap-card', '.fd-to-v7-card', '.next-case', '.ir-router-card'
      ].forEach(function (sel) {
        document.querySelectorAll(sel).forEach(function (el) {
          el.setAttribute('data-spot', '');
        });
      });

      if (!isReducedMotion() && 'IntersectionObserver' in window) {
        root.classList.add('fd-anim');
        var revealNodes = [];
        var addReveal = function (el, delaySec) {
          if (!el || el.classList.contains('fd-reveal')) return;
          el.classList.add('fd-reveal');
          if (delaySec) el.style.setProperty('--rd', delaySec + 's');
          revealNodes.push(el);
        };
        var staggerGroup = function (selector) {
          document.querySelectorAll(selector).forEach(function (container) {
            Array.prototype.slice.call(container.children).forEach(function (child, idx) {
              addReveal(child, Math.min(idx * 0.07, 0.28));
            });
          });
        };
        [
          '.fd-mag-hero .fd-mag-kicker', '.fd-mag-hero h1', '.fd-mag-hero .fd-mag-lead',
          '.fd-mag-hero .fd-mag-meta', '.fd-mag-chapter > .fd-chap-eyebrow',
          '.fd-mag-chapter > h2', '.fd-mag-figure', '.fd-mag-quote',
          '.fd-tradeoff-block > .fd-mag-subhead', '.fd-table-wrap',
          '.fd-walkthrough-card', '.next-case', '.ir-router-card', '.fd-proof-strip'
        ].forEach(function (sel) {
          document.querySelectorAll(sel).forEach(function (el) { addReveal(el, 0); });
        });
        staggerGroup('.fd-compare-grid');
        staggerGroup('.fd-principles-grid');
        staggerGroup('.fd-metric-strip');
        staggerGroup('.fd-roadmap-grid');
        staggerGroup('.fd-shot-grid');
        document.querySelectorAll('.fd-to-v7-card').forEach(function (el, i) {
          addReveal(el, i === 0 ? 0 : 0.04);
        });

        var fdIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              en.target.classList.add('in');
              fdIo.unobserve(en.target);
            }
          });
        }, { threshold: 0, rootMargin: '120px 0px 200px 0px' });
        var revealFdInView = function () {
          var vh = window.innerHeight || 900;
          revealNodes.forEach(function (el) {
            if (el.classList.contains('in')) return;
            var rect = el.getBoundingClientRect();
            if (rect.top < vh + 180) {
              el.classList.add('in');
              fdIo.unobserve(el);
            }
          });
        };
        requestAnimationFrame(function () {
          if (location.hash && location.hash.length > 1) {
            try {
              var ht = document.getElementById(decodeURIComponent(location.hash.slice(1)));
              if (ht) {
                if (ht.classList.contains('fd-reveal')) ht.classList.add('in');
                ht.querySelectorAll('.fd-reveal').forEach(function (el) { el.classList.add('in'); });
                var nextEl = ht.nextElementSibling;
                if (nextEl && nextEl.classList.contains('fd-reveal')) nextEl.classList.add('in');
              }
            } catch (e) {}
          }
          var visibleNow = [];
          var hiddenLater = [];
          revealNodes.forEach(function (el) {
            if (el.classList.contains('in') || isInViewportZone(el, 56, 0.96)) visibleNow.push(el);
            else hiddenLater.push(el);
          });
          visibleNow.forEach(function (el) { el.classList.add('in'); });
          hiddenLater.forEach(function (el) { fdIo.observe(el); });
          revealFdInView();
        });
        var fdScrollRaf = 0;
        window.addEventListener('scroll', function () {
          if (fdScrollRaf) return;
          fdScrollRaf = requestAnimationFrame(function () {
            fdScrollRaf = 0;
            revealFdInView();
          });
        }, { passive: true });
        window.addEventListener('hashchange', function () {
          requestAnimationFrame(revealFdInView);
        });
        setTimeout(revealFdInView, 500);
      }
    }

    // [data-spot] 指针边缘聚光灯（滚动期间暂停以避免重绘卡顿）
    var canHover = !(window.matchMedia && window.matchMedia('(hover: none)').matches);
    if (canHover) {
      var spotRaf = 0;
      var lastSpot = null;
      var lastPt = { x: 0, y: 0 };
      var spotScrolling = false;
      var spotScrollTimer = 0;
      window.addEventListener('scroll', function () {
        spotScrolling = true;
        if (lastSpot) { lastSpot.removeAttribute('data-spot-active'); lastSpot = null; }
        clearTimeout(spotScrollTimer);
        spotScrollTimer = setTimeout(function () { spotScrolling = false; }, 140);
      }, { passive: true });
      document.addEventListener('pointermove', function (e) {
        if (spotScrolling || isReducedMotion()) return;
        var target = e.target && e.target.closest ? e.target.closest('[data-spot]') : null;
        if (!target) {
          if (lastSpot) { lastSpot.removeAttribute('data-spot-active'); lastSpot = null; }
          return;
        }
        if (lastSpot && lastSpot !== target) lastSpot.removeAttribute('data-spot-active');
        lastSpot = target;
        lastPt.x = e.clientX;
        lastPt.y = e.clientY;
        if (spotRaf) return;
        spotRaf = requestAnimationFrame(function () {
          spotRaf = 0;
          if (!lastSpot || spotScrolling) return;
          var r = lastSpot.getBoundingClientRect();
          lastSpot.style.setProperty('--mx', (lastPt.x - r.left).toFixed(1) + 'px');
          lastSpot.style.setProperty('--my', (lastPt.y - r.top).toFixed(1) + 'px');
          lastSpot.setAttribute('data-spot-active', 'true');
        });
      }, { passive: true });
      document.addEventListener('pointerout', function (e) {
        if (lastSpot && !lastSpot.contains(e.relatedTarget)) {
          lastSpot.removeAttribute('data-spot-active');
          lastSpot = null;
        }
      });
    }

    // 离开视口时暂停 SVG SMIL 无限动画（降低主线程持续重绘）
    if ('IntersectionObserver' in window && !isReducedMotion()) {
      var smilSvgs = [];
      document.querySelectorAll('svg').forEach(function (svg) {
        if (svg.pauseAnimations && svg.querySelector('animateMotion, animate, animateTransform')) {
          svg.pauseAnimations();
          smilSvgs.push(svg);
        }
      });
      if (smilSvgs.length) {
        var smilIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) en.target.unpauseAnimations();
            else en.target.pauseAnimations();
          });
        }, { threshold: 0.01 });
        smilSvgs.forEach(function (svg) { smilIo.observe(svg); });
      }
    }

    // [data-observe] 进入视口激活进度条 / SVG 轨迹
    var obsEls = Array.prototype.slice.call(document.querySelectorAll('[data-observe]'));
    if (obsEls.length) {
      if (isReducedMotion() || !('IntersectionObserver' in window)) {
        obsEls.forEach(function (el) { el.setAttribute('data-in', 'true'); });
      } else {
        var obsIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              en.target.setAttribute('data-in', 'true');
              obsIo.unobserve(en.target);
            }
          });
        }, { threshold: 0.22, rootMargin: '-8% 0px -18% 0px' });
        requestAnimationFrame(function () {
          obsEls.forEach(function (el) {
            if (isInViewportZone(el, 60, 0.80)) {
              el.setAttribute('data-in', 'true');
            } else {
              obsIo.observe(el);
            }
          });
        });
      }
    }

    // [data-countup] 数字滚入递增/递减动画
    var countEls = Array.prototype.slice.call(document.querySelectorAll('[data-countup]'));
    if (countEls.length) {
      var formatCount = function (val, decimals, comma, prefix, suffix) {
        var numStr = Number(val).toFixed(decimals);
        if (comma) {
          var parts = numStr.split('.');
          parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          numStr = parts.join('.');
        }
        return prefix + numStr + suffix;
      };
      var runCount = function (el) {
        if (el.dataset.counted === '1') return;
        el.dataset.counted = '1';
        var from = parseFloat(el.getAttribute('data-from') || '0');
        var to = parseFloat(el.getAttribute('data-to') || '0');
        var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        var duration = parseInt(el.getAttribute('data-duration') || '1200', 10);
        var prefix = el.getAttribute('data-prefix') || '';
        var suffix = el.getAttribute('data-suffix') || '';
        var comma = el.getAttribute('data-comma') === '1';

        if (isReducedMotion()) {
          el.textContent = formatCount(to, decimals, comma, prefix, suffix);
          return;
        }
        var t0 = performance.now();
        var tick = function (now) {
          var t = Math.min(1, (now - t0) / duration);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = formatCount(from + (to - from) * eased, decimals, comma, prefix, suffix);
          if (t < 1) requestAnimationFrame(tick);
          else el.textContent = formatCount(to, decimals, comma, prefix, suffix);
        };
        requestAnimationFrame(tick);
      };

      if (isReducedMotion() || !('IntersectionObserver' in window)) {
        countEls.forEach(runCount);
      } else {
        var cIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              runCount(en.target);
              cIo.unobserve(en.target);
            }
          });
        }, { threshold: 0.35, rootMargin: '-8% 0px -18% 0px' });
        requestAnimationFrame(function () {
          countEls.forEach(function (el) {
            if (isInViewportZone(el, 60, 0.80)) runCount(el);
            else cIo.observe(el);
          });
        });
      }

    }
  })();

  // 18. 宽表格溢出滑动提示与右缘渐隐（复用已有滚动容器）
  (function initTableOverflowHints() {
    var wraps = Array.prototype.slice.call(
      document.querySelectorAll('.table-wrap, .fd-table-wrap, .skill-table-wrap')
    );
    if (!wraps.length) return;

    var entries = wraps.map(function (wrap) {
      var shell = wrap.parentElement;
      if (!shell || !shell.classList.contains('xy-table-shell')) {
        shell = document.createElement('div');
        shell.className = 'xy-table-shell';
        wrap.parentNode.insertBefore(shell, wrap);
        shell.appendChild(wrap);
      }
      var hint = shell.querySelector('.xy-table-hint');
      if (!hint) {
        hint = document.createElement('span');
        hint.className = 'xy-table-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.textContent = '← 左右滑动查看完整表格 →';
        shell.insertBefore(hint, wrap);
      }
      var fade = shell.querySelector('.xy-table-fade');
      if (!fade) {
        fade = document.createElement('span');
        fade.className = 'xy-table-fade';
        fade.setAttribute('aria-hidden', 'true');
        shell.appendChild(fade);
      }

      var update = function () {
        var overflow = wrap.scrollWidth - wrap.clientWidth > 2;
        var atEnd = wrap.scrollLeft + wrap.clientWidth >= wrap.scrollWidth - 2;
        shell.setAttribute('data-overflow', overflow ? 'true' : 'false');
        shell.setAttribute('data-at-end', atEnd ? 'true' : 'false');
      };

      wrap.addEventListener('scroll', update, { passive: true });
      return { wrap: wrap, update: update };
    });

    var updateAll = function () {
      entries.forEach(function (item) { item.update(); });
    };

    var rafId = 0;
    var scheduleUpdate = function () {
      if (rafId) return;
      rafId = requestAnimationFrame(function () {
        rafId = 0;
        updateAll();
      });
    };

    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('orientationchange', function () {
      setTimeout(updateAll, 120);
    }, { passive: true });
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(scheduleUpdate);
      entries.forEach(function (item) { ro.observe(item.wrap); });
    }
    requestAnimationFrame(updateAll);
  })();

  // 详情页媒体加载兜底（视频 / 配图加载失败时展示明确提示与重试按钮）
  (function initMediaFallback() {
    var showVideoFallback = function (video) {
      if (!video || !video.parentElement) return;
      if (video.parentElement.querySelector('.xy-video-fallback')) return;
      var box = document.createElement('div');
      box.className = 'xy-video-fallback';
      box.setAttribute('role', 'status');
      var msg = document.createElement('span');
      msg.textContent = '演示视频暂未加载完成，可检查网络后重试。';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'xy-media-retry';
      btn.textContent = '重新加载视频';
      btn.addEventListener('click', function () {
        box.remove();
        video.load();
        var p = video.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      });
      box.appendChild(msg);
      box.appendChild(btn);
      video.insertAdjacentElement('afterend', box);
    };

    document.querySelectorAll('video').forEach(function (video) {
      video.addEventListener('error', function () { showVideoFallback(video); });
      video.querySelectorAll('source').forEach(function (src) {
        src.addEventListener('error', function () {
          if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || video.error) {
            showVideoFallback(video);
          }
        });
      });
      if (video.error) showVideoFallback(video);
    });

    document.querySelectorAll('.fd-fig-frame img, .m2n-arch-card img, .fd-mag-wide img').forEach(function (img) {
      var onImgErr = function () {
        img.classList.add('xy-img-broken');
        if (!img.parentElement || img.parentElement.querySelector('.xy-img-fallback')) return;
        var box = document.createElement('div');
        box.className = 'xy-img-fallback';
        var msg = document.createElement('span');
        msg.textContent = img.alt ? '配图加载失败：' + img.alt : '配图加载失败，请重试。';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'xy-media-retry';
        btn.textContent = '重新加载图片';
        btn.addEventListener('click', function () {
          box.remove();
          img.classList.remove('xy-img-broken');
          var baseSrc = img.getAttribute('src') || '';
          if (baseSrc) {
            img.src = baseSrc.split('?')[0] + '?retry=' + Date.now();
          }
        });
        box.appendChild(msg);
        box.appendChild(btn);
        img.insertAdjacentElement('afterend', box);
      };
      img.addEventListener('error', onImgErr);
      if (img.complete && img.naturalWidth === 0) onImgErr();
    });
  })();
})();

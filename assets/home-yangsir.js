/* YangSir-style lightweight accent, scroll % & tweak panel controller */
(function () {
  var root = document.documentElement;
  var ACCENT_KEY = 'xy_accent_v2';
  var MOTION_KEY = 'xy_motion';

  var getSaved = function (k, fallback) {
    try { return localStorage.getItem(k) || fallback; } catch (e) { return fallback; }
  };
  var setSaved = function (k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  };

  var tweakToggle = document.getElementById('ys-tweak-toggle');
  var tweakPanel = document.getElementById('ys-tweak-panel');
  var tweakClose = document.getElementById('ys-tweak-close');
  var pctEl = document.getElementById('ys-scroll-pct');

  var syncSeg = function (attr, val) {
    document.querySelectorAll('[' + attr + ']').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute(attr) === val));
    });
  };

  var applyAccent = function (accent) {
    root.setAttribute('data-accent', accent);
    syncSeg('data-set-accent', accent);
  };

  var applyMotion = function (motion) {
    root.setAttribute('data-motion', motion);
    syncSeg('data-set-motion', motion);
  };

  root.classList.remove('dark');
  var curAccent = getSaved(ACCENT_KEY, 'moss');
  var curMotion = getSaved(MOTION_KEY, 'full');
  applyAccent(curAccent);
  applyMotion(curMotion);

  document.querySelectorAll('[data-set-accent]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      curAccent = btn.getAttribute('data-set-accent') || 'moss';
      setSaved(ACCENT_KEY, curAccent);
      applyAccent(curAccent);
    });
  });

  document.querySelectorAll('[data-set-motion]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      curMotion = btn.getAttribute('data-set-motion') || 'full';
      setSaved(MOTION_KEY, curMotion);
      applyMotion(curMotion);
    });
  });

  var setTweakOpen = function (open) {
    if (!tweakPanel || !tweakToggle) return;
    tweakPanel.hidden = !open;
    tweakToggle.setAttribute('aria-expanded', String(open));
    tweakToggle.textContent = open ? '× close' : '[ tweak ]';
  };

  if (tweakToggle && tweakPanel) {
    tweakToggle.addEventListener('click', function () {
      setTweakOpen(tweakPanel.hidden);
    });
    if (tweakClose) {
      tweakClose.addEventListener('click', function () {
        setTweakOpen(false);
        tweakToggle.focus();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !tweakPanel.hidden) {
        setTweakOpen(false);
        tweakToggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!tweakPanel.hidden && !e.target.closest('.ys-tweak-wrap')) {
        setTweakOpen(false);
      }
    });
  }

  if (pctEl) {
    var raf = false;
    var updatePct = function () {
      raf = false;
      var doc = document.documentElement;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var pct = Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
      var str = String(pct);
      while (str.length < 3) str = '0' + str;
      pctEl.textContent = str + '%';
    };
    window.addEventListener('scroll', function () {
      if (!raf) { raf = true; requestAnimationFrame(updatePct); }
    }, { passive: true });
    updatePct();
  }

  /* Smart Sticky Topbar (FinDesk SiteHeader pattern: frosted on scroll, hide down, reveal up) */
  var topbar = document.getElementById('ys-topbar');
  if (topbar) {
    var navEl = document.getElementById('primary-nav');
    var lastScrollY = window.scrollY;
    var topbarRaf = false;
    var syncTopbar = function () {
      topbarRaf = false;
      var y = window.scrollY;
      var navOpen = navEl && navEl.classList.contains('open');
      if (y > 24 || navOpen) topbar.setAttribute('data-scrolled', 'true');
      else topbar.removeAttribute('data-scrolled');

      if (navOpen || y <= 420) {
        topbar.removeAttribute('data-hidden');
        lastScrollY = y;
      } else if (Math.abs(y - lastScrollY) > 6) {
        if (y > lastScrollY) topbar.setAttribute('data-hidden', 'true');
        else topbar.removeAttribute('data-hidden');
        lastScrollY = y;
      }
    };
    syncTopbar();
    window.addEventListener('scroll', function () {
      if (!topbarRaf) {
        topbarRaf = true;
        requestAnimationFrame(syncTopbar);
      }
    }, { passive: true });
  }

  /* Hero Portrait Scroll Auto-Swap (suit by default at top -> work when scrolled) */
  var portraitEl = document.querySelector('.hero-portrait');
  if (portraitEl) {
    var portraitTag = document.getElementById('ys-portrait-tag');
    var portraitStage = portraitEl.querySelector('.hero-portrait-stage');
    var portraitImgs = Array.prototype.slice.call(portraitEl.querySelectorAll('img'));
    var syncPortraitFallback = function () {
      if (!portraitStage || !portraitImgs.length) return;
      var anyBroken = portraitImgs.some(function (im) {
        return im.classList.contains('is-broken') || (im.complete && im.naturalWidth === 0);
      });
      if (anyBroken && portraitImgs.every(function (im) { return im.classList.contains('is-broken') || (im.complete && im.naturalWidth === 0); })) {
        portraitStage.setAttribute('data-fallback', 'true');
      } else {
        portraitStage.removeAttribute('data-fallback');
      }
    };
    portraitImgs.forEach(function (im) {
      im.addEventListener('error', function () {
        im.classList.add('is-broken');
        syncPortraitFallback();
      });
      if (im.complete && im.naturalWidth === 0) {
        im.classList.add('is-broken');
      }
    });
    syncPortraitFallback();

    var SCROLL_THRESHOLD = 36;
    var setPortraitMode = function (mode) {
      var next = mode === 'work' ? 'work' : 'suit';
      if (portraitEl.getAttribute('data-portrait-mode') === next) return;
      portraitEl.setAttribute('data-portrait-mode', next);
      if (portraitTag) {
        portraitTag.textContent = next === 'work' ? '02 · 工作态 · 回顶切正装' : '01 · 正装 · 滚动切工作态';
      }
    };
    var lastScrolledAbove = window.scrollY >= SCROLL_THRESHOLD;
    setPortraitMode(lastScrolledAbove ? 'work' : 'suit');

    var portraitRaf = false;
    window.addEventListener('scroll', function () {
      if (portraitRaf) return;
      portraitRaf = true;
      requestAnimationFrame(function () {
        portraitRaf = false;
        var scrolled = window.scrollY >= SCROLL_THRESHOLD;
        if (scrolled !== lastScrolledAbove) {
          lastScrolledAbove = scrolled;
          setPortraitMode(scrolled ? 'work' : 'suit');
        }
      });
    }, { passive: true });

    portraitEl.addEventListener('click', function () {
      var cur = portraitEl.getAttribute('data-portrait-mode') || 'suit';
      setPortraitMode(cur === 'suit' ? 'work' : 'suit');
    });
  }
})();

/* #work unified 5-project Grid & Fanned Stack controller (single-screen wheel-step + big-flick escape) */
(function () {
  var deck = document.querySelector('.ys-deck');
  if (!deck) return;

  var cards = Array.prototype.slice.call(deck.querySelectorAll('.ys-deck-card'));
  var dots = Array.prototype.slice.call(deck.querySelectorAll('.ys-deck-dot'));
  var modeBtns = Array.prototype.slice.call(deck.querySelectorAll('[data-work-mode]'));
  var prevBtn = deck.querySelector('[data-deck-prev]');
  var nextBtn = deck.querySelector('[data-deck-next]');
  var counterEl = document.getElementById('ys-deck-counter');
  var progressBar = document.getElementById('ys-work-progress-bar');
  if (!cards.length) return;

  var trackEl = deck.querySelector('.ys-deck-track');
  var isMobile = function () { return window.innerWidth <= 860; };
  var pinEl = deck.closest('.ys-work-pin') || deck;
  var restoredHome = window.__xyShouldRestoreHome && window.__xyRestoredHomeState ? window.__xyRestoredHomeState : null;
  var activeIdx = restoredHome && typeof restoredHome.workIdx === 'number'
    ? Math.max(0, Math.min(cards.length - 1, restoredHome.workIdx))
    : 0;
  var curMode = restoredHome && restoredHome.workMode === 'stack'
    ? 'stack'
    : (restoredHome && restoredHome.workMode === 'grid'
        ? 'grid'
        : (isMobile() ? 'grid' : (deck.getAttribute('data-mode') || 'grid')));
  var suppressClickUntil = 0;
  var lastSwitchTs = 0;
  var STEP_COOLDOWN = 480;
  var BIG_DELTA = 260;       // single deliberate big wheel tick -> escape to prev/next section
  var BURST_DELTA = 720;     // fast cumulative flick -> escape to prev/next section
  var BURST_WINDOW = 220;
  var BYPASS_MS = 750;
  var burstSum = 0;
  var burstStartTs = 0;
  var bypassUntil = 0;
  var centerTimer = 0;
  var wasInFocus = false;
  var armedForStep = false;
  var arrivedAtTs = 0;
  var lastWheelTs = 0;
  var disarmResetTimer = 0;
  var scrollIdleTimer = 0;

  var pad2 = function (n) {
    return n < 10 ? '0' + n : String(n);
  };

  var syncCounter = function () {
    if (counterEl) counterEl.textContent = pad2(activeIdx + 1) + ' / ' + pad2(cards.length);
  };

  var updateProgress = function () {
    if (!progressBar) return;
    var pct = ((activeIdx + 1) / cards.length) * 100;
    progressBar.style.width = pct.toFixed(2) + '%';
  };

  var setActive = function (idx, dir, skipSave) {
    if (idx < 0) idx = cards.length - 1;
    if (idx >= cards.length) idx = 0;
    var prevIdx = activeIdx;
    activeIdx = idx;
    if (dir) deck.setAttribute('data-dir', dir);
    else if (idx !== prevIdx) deck.setAttribute('data-dir', idx > prevIdx ? 'down' : 'up');
    cards.forEach(function (card, i) {
      var on = i === activeIdx;
      var hiddenInGrid = curMode === 'grid' && !on;
      card.classList.toggle('is-active', on);
      card.setAttribute('aria-hidden', hiddenInGrid ? 'true' : 'false');
      if ('inert' in card) card.inert = hiddenInGrid;
    });
    dots.forEach(function (dot, i) {
      var on = i === activeIdx;
      dot.classList.toggle('is-active', on);
      dot.setAttribute('aria-selected', String(on));
    });
    syncCounter();
    updateProgress();
    if (!skipSave && window.__xyHomeInitialized && typeof window.__xySaveHomeState === 'function') {
      window.__xySaveHomeState();
    }
  };

  var centerStageInViewport = function (smooth) {
    if (isMobile() || !deck) return;
    var r = deck.getBoundingClientRect();
    var vh = window.innerHeight || 900;
    var targetTop = Math.max(56, (vh - r.height) / 2);
    var offset = r.top - targetTop;
    if (Math.abs(offset) < 8) return;
    var targetY = Math.max(0, window.scrollY + offset);
    window.scrollTo({ top: targetY, behavior: smooth === false ? 'auto' : 'smooth' });
  };

  var isStageInFocus = function () {
    if (!deck || isMobile()) return false;
    var r = deck.getBoundingClientRect();
    var vh = window.innerHeight || 900;
    if (r.height <= vh) {
      var visibleH = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      return visibleH >= r.height * 0.88;
    }
    return r.top <= 72 && r.bottom >= vh - 40;
  };

  var scrollStackToActive = function (instant) {
    if (!trackEl || curMode !== 'stack' || !cards[activeIdx]) return;
    var card = cards[activeIdx];
    var targetLeft = Math.max(0, card.offsetLeft - (trackEl.clientWidth - card.offsetWidth) / 2);
    if (typeof trackEl.scrollTo === 'function') {
      trackEl.scrollTo({ left: targetLeft, behavior: instant ? 'auto' : 'smooth' });
    } else {
      trackEl.scrollLeft = targetLeft;
    }
  };

  var setMode = function (nextMode, skipSave) {
    curMode = nextMode === 'stack' ? 'stack' : 'grid';
    deck.setAttribute('data-mode', curMode);
    if (pinEl) pinEl.setAttribute('data-work-runway', curMode);
    modeBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-work-mode') === curMode));
    });
    setActive(activeIdx, undefined, skipSave);
    if (curMode === 'stack') {
      scrollStackToActive(true);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          scrollStackToActive(true);
        });
      });
    }
  };

  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var nextMode = btn.getAttribute('data-work-mode') || 'grid';
      setMode(nextMode);
      if (nextMode === 'grid') {
        requestAnimationFrame(function () {
          centerStageInViewport(true);
        });
      }
    });
  });

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      setActive(i, i >= activeIdx ? 'down' : 'up');
      centerStageInViewport(true);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      setActive(activeIdx - 1, 'up');
      centerStageInViewport(true);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      setActive(activeIdx + 1, 'down');
      centerStageInViewport(true);
    });
  }

  // Click card surface:
  // - in stack mode: expand that card in grid mode and center it
  // - in grid mode: navigate to the active card's primary case link (unless clicking links, buttons, triptych switcher, or selecting text)
  cards.forEach(function (card, i) {
    card.addEventListener('click', function (e) {
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.target.closest('a, button')) return;
      if (curMode === 'stack') {
        e.preventDefault();
        setActive(i, 'down');
        setMode('grid');
        requestAnimationFrame(function () {
          centerStageInViewport(true);
        });
        return;
      }
      if (curMode === 'grid' && card.classList.contains('is-active')) {
        if (e.target.closest('.fd-triptych-tabs')) return;
        var stackCard = e.target.closest('.fd-stack-card');
        if (stackCard && stackCard.getAttribute('data-slot') !== '0') return;
        var sel = window.getSelection ? window.getSelection().toString() : '';
        if (sel && sel.trim().length > 0) return;
        var primaryLink = card.querySelector('.flagship-title a, .flagship-links a.text-link');
        if (primaryLink && primaryLink.getAttribute('href')) {
          var targetHref = primaryLink.getAttribute('href');
          if (window.__xyNavigateFade) window.__xyNavigateFade(targetHref, primaryLink);
          else window.location.href = targetHref;
        }
      }
    });
  });

  // Mobile & touch horizontal swipe on .ys-deck-stage (works across both card image and card body)
  var stageEl = deck.querySelector('.ys-deck-stage');
  if (stageEl) {
    var swTracking = false;
    var swMode = '';
    var swX0 = 0;
    var swY0 = 0;
    var swDx = 0;
    var swAxis = '';
    var SWIPE_THRESHOLD = 44;

    var startSwipe = function (x, y, target, mode) {
      if (curMode !== 'grid') return false;
      if (target && target.closest && target.closest('button, .fd-triptych-tabs')) return false;
      swTracking = true;
      swMode = mode;
      swX0 = x;
      swY0 = y;
      swDx = 0;
      swAxis = '';
      return true;
    };

    var moveSwipe = function (x, y, ev) {
      if (!swTracking) return;
      var dx = x - swX0;
      var dy = y - swY0;
      swDx = dx;
      if (!swAxis) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.2) swAxis = 'x';
        else {
          swAxis = 'y';
          swTracking = false;
          return;
        }
      }
      if (swAxis === 'x' && ev && ev.cancelable) {
        ev.preventDefault();
      }
    };

    var endSwipe = function () {
      if (!swTracking) return;
      var axis = swAxis;
      var dx = swDx;
      swTracking = false;
      swAxis = '';
      swMode = '';
      if (axis === 'x' && Math.abs(dx) >= SWIPE_THRESHOLD) {
        suppressClickUntil = performance.now() + 420;
        if (dx < 0) setActive(activeIdx + 1, 'down');
        else setActive(activeIdx - 1, 'up');
      }
    };

    stageEl.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) { swTracking = false; return; }
      startSwipe(e.touches[0].clientX, e.touches[0].clientY, e.target, 'touch');
    }, { passive: true });

    stageEl.addEventListener('touchmove', function (e) {
      if (!swTracking || swMode !== 'touch' || !e.touches || e.touches.length !== 1) return;
      moveSwipe(e.touches[0].clientX, e.touches[0].clientY, e);
    }, { passive: false });

    stageEl.addEventListener('touchend', function () {
      if (swMode === 'touch') endSwipe();
    }, { passive: true });

    stageEl.addEventListener('touchcancel', function () {
      swTracking = false;
      swAxis = '';
      swMode = '';
    }, { passive: true });

    stageEl.addEventListener('pointerdown', function (e) {
      if (swTracking && swMode === 'touch') return;
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
      startSwipe(e.clientX, e.clientY, e.target, 'pointer');
    }, { passive: true });

    stageEl.addEventListener('pointermove', function (e) {
      if (!swTracking || swMode !== 'pointer') return;
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
      moveSwipe(e.clientX, e.clientY, e);
    }, { passive: false });

    stageEl.addEventListener('pointerup', function () {
      if (swMode === 'pointer') endSwipe();
    }, { passive: true });

    stageEl.addEventListener('pointercancel', function () {
      if (swMode === 'pointer') {
        swTracking = false;
        swAxis = '';
        swMode = '';
      }
    }, { passive: true });
  }

  // Single-screen wheel-step interaction in grid mode:
  // - Page scrolls normally until .ys-deck is completely in focus
  // - Absorbs arrival momentum so Card 01 / 05 settles cleanly before stepping
  // - Gentle/moderate scrolls step cleanly 01 <-> 05; deliberate big wheel flicks escape immediately
  // - Boundary release exits smoothly after brief settle (>360ms) once at Card 01 (up) or Card 05 (down)
  window.addEventListener('wheel', function (e) {
    if (curMode !== 'grid' || isMobile()) return;
    if (Math.abs(e.deltaY) < 4 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

    var now = performance.now();
    var absDy = Math.abs(e.deltaY);

    if (now - burstStartTs > BURST_WINDOW) {
      burstStartTs = now;
      burstSum = 0;
    }
    burstSum += absDy;

    if (absDy >= BIG_DELTA || burstSum >= BURST_DELTA || now < bypassUntil) {
      bypassUntil = now + BYPASS_MS;
      wasInFocus = false;
      armedForStep = false;
      clearTimeout(disarmResetTimer);
      return;
    }

    var inFocus = isStageInFocus();
    if (!inFocus) {
      wasInFocus = false;
      armedForStep = false;
      clearTimeout(disarmResetTimer);
      return;
    }

    var goingDown = e.deltaY > 0;

    if (!wasInFocus) {
      wasInFocus = true;
      armedForStep = false;
      arrivedAtTs = now;
      lastWheelTs = now;
      e.preventDefault();
      clearTimeout(centerTimer);
      centerTimer = setTimeout(function () { centerStageInViewport(true); }, 30);
      clearTimeout(disarmResetTimer);
      disarmResetTimer = setTimeout(function () {
        if (isStageInFocus()) armedForStep = true;
      }, 200);
      return;
    }

    clearTimeout(disarmResetTimer);
    disarmResetTimer = setTimeout(function () {
      if (isStageInFocus()) armedForStep = true;
    }, 200);

    if (!armedForStep) {
      var gap = now - lastWheelTs;
      lastWheelTs = now;
      if (gap >= 180 || (now - arrivedAtTs >= 700)) {
        armedForStep = true;
      } else {
        e.preventDefault();
        return;
      }
    }

    lastWheelTs = now;

    if (goingDown && activeIdx >= cards.length - 1) {
      if (now - lastSwitchTs >= 360 && armedForStep) {
        clearTimeout(disarmResetTimer);
        return; // release naturally down to Annual Ledger & #judgement
      }
      e.preventDefault();
      return;
    }

    if (!goingDown && activeIdx <= 0) {
      if (now - lastSwitchTs >= 360 && armedForStep) {
        clearTimeout(disarmResetTimer);
        return; // release naturally up to Hero
      }
      e.preventDefault();
      return;
    }

    e.preventDefault();
    clearTimeout(centerTimer);
    centerTimer = setTimeout(function () { centerStageInViewport(true); }, 30);

    if (now - lastSwitchTs < STEP_COOLDOWN) return;
    lastSwitchTs = now;

    setActive(goingDown ? activeIdx + 1 : activeIdx - 1, goingDown ? 'down' : 'up');
  }, { passive: false });

  window.addEventListener('scroll', function () {
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = setTimeout(function () {
      if (curMode !== 'grid' || isMobile()) return;
      if (isStageInFocus()) {
        wasInFocus = true;
        armedForStep = true;
      } else {
        wasInFocus = false;
        armedForStep = false;
      }
    }, 260);
  }, { passive: true });

  var lastViewportMobile = isMobile();
  window.addEventListener('resize', function () {
    var nowMobile = isMobile();
    if (nowMobile !== lastViewportMobile) {
      lastViewportMobile = nowMobile;
      if (nowMobile && curMode === 'stack') setMode('grid');
      else setActive(activeIdx);
    }
  });

  deck.addEventListener('keydown', function (e) {
    if (curMode !== 'grid') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActive(activeIdx + 1, 'down');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActive(activeIdx - 1, 'up');
    }
  });

  setMode(curMode, true);
  window.__xyGetWorkState = function () {
    return { workIdx: activeIdx, workMode: curMode };
  };
})();

/* #judgement expandable principle cards accordion */
(function () {
  var list = document.querySelector('[data-judgement-accordion]');
  if (!list) return;
  var items = Array.prototype.slice.call(list.querySelectorAll('.ys-j-item'));

  var restoredHome = window.__xyShouldRestoreHome && window.__xyRestoredHomeState ? window.__xyRestoredHomeState : null;
  if (restoredHome && typeof restoredHome.judgementIdx === 'number') {
    var targetJ = restoredHome.judgementIdx;
    items.forEach(function (it, idx) {
      it.classList.toggle('is-open', idx === targetJ);
    });
  }

  var syncAccordionState = function () {
    items.forEach(function (it) {
      var open = it.classList.contains('is-open');
      var ob = it.querySelector('.ys-j-trigger');
      var panel = it.querySelector('.ys-j-panel');
      if (ob) ob.setAttribute('aria-expanded', String(open));
      if (panel) {
        panel.setAttribute('aria-hidden', String(!open));
        if ('inert' in panel) panel.inert = !open;
      }
    });
  };
  syncAccordionState();

  window.__xyGetJudgementIdx = function () {
    for (var i = 0; i < items.length; i++) {
      if (items[i].classList.contains('is-open')) return i;
    }
    return -1;
  };

  items.forEach(function (item) {
    var btn = item.querySelector('.ys-j-trigger');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var willOpen = !item.classList.contains('is-open');
      items.forEach(function (other) {
        other.classList.toggle('is-open', other === item && willOpen);
      });
      syncAccordionState();
      if (window.__xyHomeInitialized && typeof window.__xySaveHomeState === 'function') {
        window.__xySaveHomeState();
      }
    });
  });

  /* L3-A: Interactive Autonomy Slider inside #judgement #01 */
  var widget = document.querySelector('[data-autonomy-widget]');
  if (widget) {
    var range = widget.querySelector('[data-auto-range]');
    var stops = Array.prototype.slice.call(widget.querySelectorAll('[data-auto-stop]'));
    var badge = widget.querySelector('[data-auto-badge]');
    var readPill = widget.querySelector('[data-auto-perm="read"]');
    var writePill = widget.querySelector('[data-auto-perm="write"]');
    var denyPill = widget.querySelector('[data-auto-perm="deny"]');

    var STATES = [
      {
        badge: 'L1 · 辅助建议（人工触发为主）',
        read: { text: '人工触发后执行', tone: 'manual' },
        write: { text: '完全人工操作', tone: 'manual' },
        deny: { text: '红线强拦截（锁定）', tone: 'deny' }
      },
      {
        badge: 'L2 · 门禁协同（默认推荐）',
        read: { text: '自动跑完', tone: 'run' },
        write: { text: '二次审批门禁', tone: 'confirm' },
        deny: { text: '红线强拦截（锁定）', tone: 'deny' }
      },
      {
        badge: 'L3 · 低风险自跑（可中断可回溯）',
        read: { text: '自动跑完 + 定时巡检', tone: 'run' },
        write: { text: '二次审批 + 差异对比', tone: 'confirm' },
        deny: { text: '红线强拦截（锁定）', tone: 'deny' }
      }
    ];

    var applyLevel = function (lv) {
      var idx = Math.max(0, Math.min(2, Number(lv) || 0));
      var cfg = STATES[idx];
      widget.setAttribute('data-level', String(idx));
      if (range) {
        range.value = String(idx);
        range.style.setProperty('--auto-pct', (idx * 50) + '%');
      }
      if (badge) badge.textContent = cfg.badge;
      stops.forEach(function (btn) {
        var on = Number(btn.getAttribute('data-auto-stop')) === idx;
        btn.setAttribute('aria-pressed', String(on));
      });
      if (readPill) {
        readPill.textContent = cfg.read.text;
        readPill.setAttribute('data-tone', cfg.read.tone);
      }
      if (writePill) {
        writePill.textContent = cfg.write.text;
        writePill.setAttribute('data-tone', cfg.write.tone);
      }
      if (denyPill) {
        denyPill.textContent = cfg.deny.text;
        denyPill.setAttribute('data-tone', cfg.deny.tone);
      }
    };

    if (range) {
      range.addEventListener('input', function () { applyLevel(range.value); });
      range.addEventListener('change', function () { applyLevel(range.value); });
    }
    stops.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLevel(btn.getAttribute('data-auto-stop'));
      });
    });
    applyLevel(widget.getAttribute('data-level') || 1);
  }
})();

/* FinDesk Card 01 cascading 3-module triptych controller */
(function () {
  var root = document.querySelector('.fd-triptych');
  if (!root) return;

  var cards = Array.prototype.slice.call(root.querySelectorAll('.fd-stack-card'));
  var tabs = Array.prototype.slice.call(root.querySelectorAll('.fd-triptych-tab'));
  var deck = root.closest('.ys-deck');
  if (!cards.length) return;

  var isGridOrMobile = function () {
    return !deck || deck.getAttribute('data-mode') === 'grid' || window.innerWidth <= 860;
  };

  var activate = function (idx, skipSave) {
    var total = cards.length;
    var active = ((idx % total) + total) % total;
    root.setAttribute('data-active', String(active));
    cards.forEach(function (card) {
      var cardIdx = parseInt(card.getAttribute('data-idx') || '0', 10);
      var slot = (cardIdx - active + total) % total;
      card.setAttribute('data-slot', String(slot));
    });
    tabs.forEach(function (tab) {
      var tabIdx = parseInt(tab.getAttribute('data-triptych-idx') || '0', 10);
      var on = tabIdx === active;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-pressed', String(on));
    });
    if (!skipSave && window.__xyHomeInitialized && typeof window.__xySaveHomeState === 'function') {
      window.__xySaveHomeState();
    }
  };

  cards.forEach(function (card) {
    var idx = parseInt(card.getAttribute('data-idx') || '0', 10);
    card.addEventListener('click', function (e) {
      if (!isGridOrMobile()) return;
      if (card.getAttribute('data-slot') === '0') return;
      e.stopPropagation();
      activate(idx);
    });
    card.addEventListener('keydown', function (e) {
      if (!isGridOrMobile()) return;
      if (card.getAttribute('data-slot') === '0') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        activate(idx);
      }
    });
  });

  tabs.forEach(function (tab) {
    var idx = parseInt(tab.getAttribute('data-triptych-idx') || '0', 10);
    tab.addEventListener('click', function (e) {
      if (!isGridOrMobile()) return;
      e.stopPropagation();
      activate(idx);
    });
  });

  var restoredHome = window.__xyShouldRestoreHome && window.__xyRestoredHomeState ? window.__xyRestoredHomeState : null;
  var initTriptych = restoredHome && typeof restoredHome.triptychIdx === 'number' ? restoredHome.triptychIdx : 0;
  activate(initTriptych, true);
  window.__xyGetTriptychIdx = function () {
    return parseInt(root.getAttribute('data-active') || '0', 10) || 0;
  };
})();

/* Unified homepage state getter + return-scroll trigger */
(function () {
  window.__xyGetHomeState = function () {
    var w = typeof window.__xyGetWorkState === 'function' ? window.__xyGetWorkState() : {};
    return {
      workIdx: typeof w.workIdx === 'number' ? w.workIdx : 0,
      workMode: w.workMode || 'grid',
      triptychIdx: typeof window.__xyGetTriptychIdx === 'function' ? window.__xyGetTriptychIdx() : 0,
      judgementIdx: typeof window.__xyGetJudgementIdx === 'function' ? window.__xyGetJudgementIdx() : 0
    };
  };
  window.__xyHomeInitialized = true;
  if (typeof window.__xyApplyHomeReturnScroll === 'function') {
    window.__xyApplyHomeReturnScroll();
  }
})();

/* SplitText & Reveal-on-scroll controller (yangsir.net pattern) */
(function () {
  var root = document.documentElement;
  var reduce = function () {
    return root.getAttribute('data-motion') === 'reduced' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  var splitGroups = Array.prototype.slice.call(document.querySelectorAll('[data-split-group]'));
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.ys-reveal'));

  var revealSplit = function (group) {
    if (group.dataset.splitDone === '1') return;
    group.dataset.splitDone = '1';
    var lines = group.querySelectorAll('.split-line');
    lines.forEach(function (line, i) {
      setTimeout(function () {
        line.classList.add('in');
        setTimeout(function () {
          line.classList.add('is-settled');
        }, 950);
      }, i * 110);
    });
  };

  var revealBox = function (el) {
    if (el.dataset.revealDone === '1') return;
    el.dataset.revealDone = '1';
    var delay = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);
    setTimeout(function () {
      el.classList.add('in');
    }, delay);
  };

  var revealAllImmediate = function () {
    splitGroups.forEach(function (g) {
      g.dataset.splitDone = '1';
      g.querySelectorAll('.split-line').forEach(function (l) {
        l.classList.add('in', 'is-settled');
      });
    });
    reveals.forEach(function (el) {
      el.dataset.revealDone = '1';
      el.classList.add('in');
    });
  };

  if (reduce() || window.__xyShouldRestoreHome || !('IntersectionObserver' in window)) {
    revealAllImmediate();
    return;
  }

  var isActivelyVisible = function (el, bottomRatio) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || 900;
    return r.height > 0 && r.bottom > 48 && r.top < vh * (bottomRatio || 0.84);
  };

  var checkVisibleOrPassed = function () {
    var remaining = 0;
    splitGroups.forEach(function (g) {
      if (g.dataset.splitDone === '1') return;
      if (isActivelyVisible(g, 0.84)) {
        revealSplit(g);
        ioSplit.unobserve(g);
      } else {
        remaining++;
      }
    });
    reveals.forEach(function (el) {
      if (el.dataset.revealDone === '1') return;
      if (isActivelyVisible(el, 0.84)) {
        revealBox(el);
        ioRev.unobserve(el);
      } else {
        remaining++;
      }
    });
    if (remaining === 0) {
      window.removeEventListener('scroll', onScrollReveal);
    }
  };

  var ioSplit = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        revealSplit(en.target);
        ioSplit.unobserve(en.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '-6% 0px -14% 0px' });

  splitGroups.forEach(function (g) {
    ioSplit.observe(g);
  });

  var ioRev = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        revealBox(en.target);
        ioRev.unobserve(en.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '-6% 0px -14% 0px' });

  reveals.forEach(function (el) {
    ioRev.observe(el);
  });

  var scrollRaf = false;
  var onScrollReveal = function () {
    if (scrollRaf) return;
    scrollRaf = true;
    requestAnimationFrame(function () {
      scrollRaf = false;
      checkVisibleOrPassed();
    });
  };
  window.addEventListener('scroll', onScrollReveal, { passive: true });
  requestAnimationFrame(checkVisibleOrPassed);

  // If user toggles motion=reduced via [ tweak ], ensure everything is visible
  document.querySelectorAll('[data-set-motion]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.getAttribute('data-set-motion') === 'reduced') {
        revealAllImmediate();
      }
    });
  });
})();

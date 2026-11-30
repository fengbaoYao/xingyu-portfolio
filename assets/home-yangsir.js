/* YangSir-style lightweight theme, scroll % & tweak panel controller */
(function () {
  var root = document.documentElement;
  var THEME_KEY = 'xy_theme';
  var ACCENT_KEY = 'xy_accent';
  var MOTION_KEY = 'xy_motion';

  var mql = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');

  var getSaved = function (k, fallback) {
    try { return localStorage.getItem(k) || fallback; } catch (e) { return fallback; }
  };
  var setSaved = function (k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  };

  var themeBtn = document.getElementById('ys-theme-btn');
  var tweakToggle = document.getElementById('ys-tweak-toggle');
  var tweakPanel = document.getElementById('ys-tweak-panel');
  var tweakClose = document.getElementById('ys-tweak-close');
  var pctEl = document.getElementById('ys-scroll-pct');

  var syncSeg = function (attr, val) {
    document.querySelectorAll('[' + attr + ']').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute(attr) === val));
    });
  };

  var applyTheme = function (mode) {
    var isDark = mode === 'dark' || (mode === 'auto' && mql && mql.matches);
    root.classList.toggle('dark', !!isDark);
    if (themeBtn) themeBtn.textContent = isDark ? '[ dark ]' : '[ light ]';
    syncSeg('data-set-theme', mode);
  };

  var applyAccent = function (accent) {
    root.setAttribute('data-accent', accent);
    syncSeg('data-set-accent', accent);
  };

  var applyMotion = function (motion) {
    root.setAttribute('data-motion', motion);
    syncSeg('data-set-motion', motion);
  };

  var curTheme = getSaved(THEME_KEY, 'light');
  var curAccent = getSaved(ACCENT_KEY, 'moss');
  var curMotion = getSaved(MOTION_KEY, 'full');
  applyTheme(curTheme);
  applyAccent(curAccent);
  applyMotion(curMotion);

  if (mql && typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', function () {
      if (getSaved(THEME_KEY, 'light') === 'auto') applyTheme('auto');
    });
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.classList.contains('dark') ? 'light' : 'dark';
      curTheme = next;
      setSaved(THEME_KEY, next);
      applyTheme(next);
    });
  }

  document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      curTheme = btn.getAttribute('data-set-theme') || 'light';
      setSaved(THEME_KEY, curTheme);
      applyTheme(curTheme);
    });
  });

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
})();

/* #work unified 5-project Grid & Fanned Stack controller */
(function () {
  var deck = document.querySelector('.ys-deck');
  if (!deck) return;

  var cards = Array.prototype.slice.call(deck.querySelectorAll('.ys-deck-card'));
  var dots = Array.prototype.slice.call(deck.querySelectorAll('.ys-deck-dot'));
  var modeBtns = Array.prototype.slice.call(deck.querySelectorAll('[data-work-mode]'));
  var prevBtn = deck.querySelector('[data-deck-prev]');
  var nextBtn = deck.querySelector('[data-deck-next]');
  var counterEl = document.getElementById('ys-deck-counter');
  var stageEl = deck.querySelector('.ys-deck-stage');
  if (!cards.length) return;

  var activeIdx = 0;
  var curMode = deck.getAttribute('data-mode') || 'grid';
  var lastWheelTs = 0;

  var pad2 = function (n) {
    return n < 10 ? '0' + n : String(n);
  };

  var syncCounter = function () {
    if (counterEl) counterEl.textContent = pad2(activeIdx + 1) + ' / ' + pad2(cards.length);
  };

  var setActive = function (idx, dir) {
    if (idx < 0) idx = cards.length - 1;
    if (idx >= cards.length) idx = 0;
    activeIdx = idx;
    if (dir) deck.setAttribute('data-dir', dir);
    cards.forEach(function (card, i) {
      var on = i === activeIdx;
      card.classList.toggle('is-active', on);
      card.setAttribute('aria-hidden', curMode === 'grid' && !on ? 'true' : 'false');
    });
    dots.forEach(function (dot, i) {
      var on = i === activeIdx;
      dot.classList.toggle('is-active', on);
      dot.setAttribute('aria-selected', String(on));
    });
    syncCounter();
  };

  var setMode = function (nextMode) {
    curMode = nextMode === 'stack' ? 'stack' : 'grid';
    deck.setAttribute('data-mode', curMode);
    modeBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-work-mode') === curMode));
    });
    setActive(activeIdx);
  };

  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setMode(btn.getAttribute('data-work-mode') || 'grid');
    });
  });

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      setActive(i, i >= activeIdx ? 'down' : 'up');
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      setActive(activeIdx - 1, 'up');
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      setActive(activeIdx + 1, 'down');
    });
  }

  // Click card surface in stack mode to expand that card in grid mode
  cards.forEach(function (card, i) {
    card.addEventListener('click', function (e) {
      if (curMode !== 'stack') return;
      if (e.target.closest('a, button')) return;
      e.preventDefault();
      setActive(i, 'down');
      setMode('grid');
    });
  });

  // Mouse-wheel scroll switching inside grid showcase; let page scroll naturally at ends
  if (stageEl) {
    stageEl.addEventListener('wheel', function (e) {
      if (curMode !== 'grid') return;
      if (Math.abs(e.deltaY) < 18 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var goingDown = e.deltaY > 0;
      if ((goingDown && activeIdx >= cards.length - 1) || (!goingDown && activeIdx <= 0)) {
        return;
      }
      e.preventDefault();
      var now = Date.now();
      if (now - lastWheelTs < 380) return;
      lastWheelTs = now;
      setActive(goingDown ? activeIdx + 1 : activeIdx - 1, goingDown ? 'down' : 'up');
    }, { passive: false });
  }

  deck.addEventListener('keydown', function (e) {
    if (curMode !== 'grid') return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(activeIdx + 1, 'down');
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(activeIdx - 1, 'up');
    }
  });

  setMode(curMode);
})();

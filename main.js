(function () {
  'use strict';

  var fp = document.getElementById('fullpage');
  var sections = Array.from(document.querySelectorAll('.fp-section'));
  var dots = Array.from(document.querySelectorAll('.fp-dot'));
  var progressBar = document.querySelector('.fp-progress');
  var counterCurrent = document.querySelector('.fp-counter .current');
  var counterTotal = document.querySelector('.fp-counter .total');
  var current = 0;
  var busy = false;
  var LOCK_MS = 900;
  var touchStartY = 0;

  // 初期化
  if (counterTotal) {
    counterTotal.textContent = String(sections.length).padStart(2, '0');
  }
  updateUI();

  function go(idx) {
    if (busy || idx === current || idx < 0 || idx >= sections.length) return;
    busy = true;
    current = idx;
    sections[idx].scrollIntoView({ behavior: 'smooth' });
    updateUI();
    setTimeout(function () { busy = false; }, LOCK_MS);
  }

  function updateUI() {
    // ドット更新
    dots.forEach(function (d, i) {
      d.classList.toggle('active', i === current);
    });
    // プログレスバー更新
    if (progressBar) {
      var pct = sections.length > 1
        ? (current / (sections.length - 1)) * 100
        : 0;
      progressBar.style.width = pct + '%';
    }
    // カウンター更新
    if (counterCurrent) {
      counterCurrent.textContent = String(current + 1).padStart(2, '0');
    }
  }

  // ホイールイベント
  fp.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (e.deltaY > 5) {
      go(current + 1);
    } else if (e.deltaY < -5) {
      go(current - 1);
    }
  }, { passive: false });

  // タッチイベント（スワイプ）
  fp.addEventListener('touchstart', function (e) {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  fp.addEventListener('touchend', function (e) {
    var delta = touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(delta) > 60) {
      if (delta > 0) {
        go(current + 1);
      } else {
        go(current - 1);
      }
    }
  }, { passive: true });

  // キーボードナビ
  document.addEventListener('keydown', function (e) {
    switch (e.key) {
      case 'ArrowDown':
      case 'PageDown':
        e.preventDefault();
        go(current + 1);
        break;
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault();
        go(current - 1);
        break;
      case 'Home':
        e.preventDefault();
        go(0);
        break;
      case 'End':
        e.preventDefault();
        go(sections.length - 1);
        break;
    }
  });

  // ドットクリック
  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      go(i);
    });
  });

  // ナビリンクのアンカー制御
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var idx = sections.findIndex(function (s) { return s.id === id; });
      if (idx >= 0) {
        e.preventDefault();
        go(idx);
      }
    });
  });

  // ネイティブスクロール後のドット同期
  fp.addEventListener('scroll', function () {
    if (busy) return;
    var viewH = fp.clientHeight;
    var idx = Math.round(fp.scrollTop / viewH);
    if (idx !== current && idx >= 0 && idx < sections.length) {
      current = idx;
      updateUI();
    }
  });

  // リサイズ時に現在セクションへ補正
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      sections[current].scrollIntoView({ behavior: 'instant' });
    }, 150);
  });

})();

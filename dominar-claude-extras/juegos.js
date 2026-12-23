/* Animaciones y juegos de las lecciones. app.js los pide con DCW.init({pay}) después de pintar cada página. */
(function (W) {
  var E = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var shuf = function (a) { a = a.slice(); for (var k = a.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)); var t = a[k]; a[k] = a[r]; a[r] = t; } return a; };
  var hsh = function (s) { var h = 0; for (var k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) | 0; return (h >>> 0).toString(36); };
  var pay = function () {}, ANIM = {}, GAME = {};
  var btn = function (a, t, cls) { return '<button type="button" class="btn sm ' + (cls || '') + '" data-a="' + a + '">' + t + '</button>'; };
  var on = function (el, a, f) { var b = el.querySelector('[data-a="' + a + '"]'); if (b) b.onclick = f; };
  function win(el, d) { pay('g:' + hsh(JSON.stringify(d)), 5, 'Juego completado'); }

  /* Claude elige cada pieza (token) entre varias opciones con probabilidades ilustrativas */
  ANIM.gen = function (el, d) {
    var S = d.steps, N = S.length, n = 0, tm = null;
    var stop = function () { clearInterval(tm); tm = null; };
    var tick = function () { if (!el.isConnected) { stop(); return; } if (n < N) n++; if (n >= N) stop(); draw(); };
    function draw() {
      var out = S.slice(0, n).map(function (c) { return '<span class="tk">' + E(c[0][0]) + '</span>'; }).join('') + (n < N ? '<span class="cur"></span>' : '');
      var cand = n ? S[n - 1].map(function (c, k) { return '<div class="cd' + (k ? '' : ' win') + '"><span class="ct">' + E(c[0]) + '</span><span class="bar"><i style="width:' + c[1] + '%"></i></span><b>' + c[1] + ' %</b></div>'; }).join('') : '<p class="hint">Pulsa «Reproducir» y mira cómo elige cada pieza.</p>';
      el.innerHTML = '<div class="an-h">' + E(d.p) + '</div><div class="an-out" aria-live="polite">' + out + '</div><div class="an-sub">' + (n ? 'Opciones para la pieza ' + n + ' de ' + N : 'Opciones para la siguiente pieza') + '</div><div class="an-cand">' + cand + '</div><div class="an-ctl">' + btn('play', tm ? 'Pausa' : n >= N ? 'Repetir' : n ? 'Seguir' : 'Reproducir', 'pri') + btn('step', 'Siguiente pieza') + btn('reset', 'Reiniciar', 'ghost') + '</div>';
      on(el, 'play', function () { if (tm) stop(); else { if (n >= N) n = 0; tick(); if (n < N) tm = setInterval(tick, 1300); } draw(); });
      on(el, 'step', function () { stop(); if (n >= N) n = 0; n++; draw(); });
      on(el, 'reset', function () { stop(); n = 0; draw(); });
    }
    draw();
  };

  /* Pasos que se encienden uno tras otro */
  ANIM.flow = function (el, d) {
    var S = d.steps, N = S.length, i = -1, tm = null;
    var stop = function () { clearInterval(tm); tm = null; };
    var tick = function () { if (!el.isConnected) { stop(); return; } if (i < N - 1) i++; if (i >= N - 1) stop(); draw(); };
    function draw() {
      el.innerHTML = '<ol class="an-flow">' + S.map(function (s, k) { return '<li class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"><b>' + (k < i ? '✓' : k + 1) + '</b><span>' + E(s[0]) + '</span></li>'; }).join('') + '</ol><div class="an-desc" aria-live="polite">' + (i >= 0 ? '<b>' + E(S[i][0]) + '.</b> ' + E(S[i][1]) : '<span class="hint">Pulsa «Reproducir» para ver el recorrido paso a paso.</span>') + '</div><div class="an-ctl">' + btn('play', tm ? 'Pausa' : i >= N - 1 ? 'Repetir' : i >= 0 ? 'Seguir' : 'Reproducir', 'pri') + btn('step', 'Siguiente paso') + btn('reset', 'Reiniciar', 'ghost') + '</div>';
      on(el, 'play', function () { if (tm) stop(); else { if (i >= N - 1) i = -1; tick(); if (i < N - 1) tm = setInterval(tick, 1800); } draw(); });
      on(el, 'step', function () { stop(); if (i >= N - 1) i = -1; i++; draw(); });
      on(el, 'reset', function () { stop(); i = -1; draw(); });
    }
    draw();
  };

  /* Juego: ordenar pasos tocándolos en orden */
  GAME.order = function (el, d) {
    var items = d.items, pool, next, errs, msg;
    function start() { pool = shuf(items); next = 0; errs = 0; msg = ''; draw(); }
    function draw() {
      var done = next >= items.length;
      el.innerHTML = '<h3>' + E(d.t) + '</h3><p class="sub">Toca los pasos en el orden correcto.</p><ol class="g-placed">' + items.slice(0, next).map(function (s) { return '<li>' + E(s) + '</li>'; }).join('') + '</ol>'
        + (done ? '<div class="g-fin"><b>¡Listo!</b> ' + (errs ? 'Con ' + errs + (errs === 1 ? ' tropiezo' : ' tropiezos') + '.' : 'Sin ningún error.') + '</div>' + btn('again', 'Jugar otra vez', 'ghost')
          : '<div class="g-pool">' + pool.map(function (s, k) { return '<button type="button" class="g-chip" data-k="' + k + '">' + E(s) + '</button>'; }).join('') + '</div><p class="g-msg" aria-live="polite">' + msg + '</p>');
      on(el, 'again', start);
      el.querySelectorAll('.g-chip').forEach(function (b) {
        b.onclick = function () {
          var s = pool[+b.dataset.k];
          if (s === items[next]) { pool.splice(+b.dataset.k, 1); next++; msg = ''; if (next >= items.length) win(el, d); draw(); }
          else { errs++; msg = 'Ese todavía no. Piensa qué pasa justo antes.'; b.classList.add('shake'); el.querySelector('.g-msg').textContent = msg; setTimeout(function () { b.classList.remove('shake'); }, 400); }
        };
      });
    }
    start();
  };

  /* Juego: ¿buena o mala idea? */
  GAME.judge = function (el, d) {
    var C, i, score, ans;
    function start() { C = shuf(d.cards); i = 0; score = 0; ans = null; draw(); }
    function draw() {
      if (i >= C.length) { el.innerHTML = '<h3>' + E(d.t) + '</h3><div class="g-fin"><b>' + score + ' de ' + C.length + '</b> ' + (score === C.length ? '¡Perfecto!' : 'Repásalo y vuelve a intentarlo.') + '</div>' + btn('again', 'Jugar otra vez', 'ghost'); on(el, 'again', start); return; }
      var c = C[i];
      el.innerHTML = '<h3>' + E(d.t) + '</h3><p class="g-n">' + (i + 1) + ' / ' + C.length + '</p><p class="g-card">' + E(c[0]) + '</p>'
        + (ans === null ? '<div class="g-two"><button type="button" class="g-big yes" data-v="1">' + E(d.y || 'Buena idea') + '</button><button type="button" class="g-big no" data-v="0">' + E(d.n || 'Mala idea') + '</button></div>'
          : '<p class="g-fb ' + ((ans === c[1]) ? 'good' : 'bad') + '" aria-live="polite"><b>' + (ans === c[1] ? '¡Correcto!' : 'Casi.') + '</b> ' + E(c[2]) + '</p>' + btn('next', i === C.length - 1 ? 'Ver resultado' : 'Siguiente', 'pri'));
      el.querySelectorAll('.g-big').forEach(function (b) { b.onclick = function () { ans = b.dataset.v === '1'; if (ans === c[1]) score++; draw(); }; });
      on(el, 'next', function () { i++; ans = null; if (i >= C.length) win(el, d); draw(); });
    }
    start();
  };

  /* Juego: unir cada término con su definición */
  GAME.match = function (el, d) {
    var L, R, sel, okL, okR, msg;
    function start() { L = d.pairs.map(function (p, k) { return [p[0], k]; }); R = shuf(d.pairs.map(function (p, k) { return [p[1], k]; })); sel = null; okL = {}; okR = {}; msg = ''; draw(); }
    function draw() {
      var n = Object.keys(okL).length, done = n === d.pairs.length;
      el.innerHTML = '<h3>' + E(d.t) + '</h3><p class="sub">Toca un término y luego su definición.</p><div class="g-cols"><div>' + L.map(function (x) { return '<button type="button" class="g-chip' + (okL[x[1]] ? ' ok' : sel === x[1] ? ' sel' : '') + '" data-l="' + x[1] + '"' + (okL[x[1]] ? ' disabled' : '') + '>' + E(x[0]) + '</button>'; }).join('') + '</div><div>'
        + R.map(function (x) { return '<button type="button" class="g-chip def' + (okR[x[1]] ? ' ok' : '') + '" data-r="' + x[1] + '"' + (okR[x[1]] ? ' disabled' : '') + '>' + E(x[0]) + '</button>'; }).join('') + '</div></div>'
        + (done ? '<div class="g-fin"><b>¡Todas unidas!</b></div>' + btn('again', 'Jugar otra vez', 'ghost') : '<p class="g-msg" aria-live="polite">' + msg + '</p>');
      on(el, 'again', start);
      el.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { sel = +b.dataset.l; msg = ''; draw(); }; });
      el.querySelectorAll('[data-r]').forEach(function (b) {
        b.onclick = function () {
          if (sel === null) { el.querySelector('.g-msg').textContent = 'Primero toca un término.'; return; }
          if (+b.dataset.r === sel) { okL[sel] = 1; okR[sel] = 1; sel = null; msg = ''; if (Object.keys(okL).length === d.pairs.length) win(el, d); draw(); }
          else { b.classList.add('shake'); el.querySelector('.g-msg').textContent = 'Esa no corresponde. Prueba otra.'; setTimeout(function () { b.classList.remove('shake'); }, 400); }
        };
      });
    }
    start();
  };

  W.DCW = {
    init: function (o) {
      pay = (o && o.pay) || pay;
      document.querySelectorAll('[data-an]').forEach(function (el) { if (el.dataset.ok) return; el.dataset.ok = 1; try { var a = JSON.parse(el.dataset.an); if (ANIM[a[0]]) ANIM[a[0]](el, a[1]); } catch (e) {} });
      document.querySelectorAll('[data-g]').forEach(function (el) { if (el.dataset.ok) return; el.dataset.ok = 1; try { var a = JSON.parse(el.dataset.g); if (GAME[a[0]]) GAME[a[0]](el, a[1]); } catch (e) {} });
    }
  };
})(window);

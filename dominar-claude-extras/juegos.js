/* Animaciones y juegos de las lecciones. app.js los pide con DCW.init({pay}) después de pintar cada página. */
(function (W) {
  var E = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var shuf = function (a) { a = a.slice(); for (var k = a.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)); var t = a[k]; a[k] = a[r]; a[r] = t; } return a; };
  var hsh = function (s) { var h = 0; for (var k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) | 0; return (h >>> 0).toString(36); };
  var pay = function () {}, confeti = function () {}, ANIM = {}, GAME = {};
  var strip = function (s) { return String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); };
  /* sonidos suaves (se pueden silenciar con el botón de cada juego) */
  var AC = null, sound = function () { try { return localStorage.getItem('dc-sonido') !== '0'; } catch (e) { return true; } };
  function beep(ok) {
    if (!sound()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime, seq = ok ? [[660, 0], [880, .09]] : [[220, 0]];
      seq.forEach(function (n) { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(.12, t + n[1] + .02); g.gain.exponentialRampToValueAtTime(.0001, t + n[1] + .2); o.connect(g); g.connect(AC.destination); o.start(t + n[1]); o.stop(t + n[1] + .22); });
    } catch (e) {}
  }
  var snd = function () { return '<button type="button" class="g-snd" data-a="snd" aria-label="Sonido de los juegos" title="Sonido">' + (sound() ? '🔊' : '🔇') + '</button>'; };
  var bindSnd = function (el) { var b = el.querySelector('[data-a="snd"]'); if (b) b.onclick = function () { try { localStorage.setItem('dc-sonido', sound() ? '0' : '1'); } catch (e) {} b.textContent = sound() ? '🔊' : '🔇'; }; };
  var streakTxt = function (n) { return n >= 2 ? '<span class="g-streak">🔥 ' + n + ' seguidas</span>' : ''; };
  var shufDiff = function (a) { var r = shuf(a), k = 0; while (a.length > 1 && r.join('|') === a.join('|') && k++ < 8) r = shuf(a); return r; };
  var btn = function (a, t, cls) { return '<button type="button" class="btn sm ' + (cls || '') + '" data-a="' + a + '">' + t + '</button>'; };
  var on = function (el, a, f) { var b = el.querySelector('[data-a="' + a + '"]'); if (b) b.onclick = f; };
  function win(el, d) { beep(true); confeti(); pay('g:' + hsh(JSON.stringify(d)), 5, 'Juego completado'); }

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
    function start() { pool = shufDiff(items); next = 0; errs = 0; msg = ''; draw(); }
    function draw() {
      var done = next >= items.length;
      el.innerHTML = '<div class="g-top"><h3>' + E(d.t) + '</h3>' + snd() + '</div><p class="sub">Toca los pasos en el orden correcto.</p><div class="g-prog"><i style="width:' + Math.round(100 * next / items.length) + '%"></i></div><ol class="g-placed">' + items.slice(0, next).map(function (s) { return '<li>' + E(s) + '</li>'; }).join('') + '</ol>'
        + (done ? '<div class="g-fin"><b>¡Listo!</b> ' + (errs ? 'Con ' + errs + (errs === 1 ? ' tropiezo' : ' tropiezos') + '.' : 'Sin ningún error.') + '</div>' + btn('again', 'Jugar otra vez', 'ghost')
          : '<div class="g-pool">' + pool.map(function (s, k) { return '<button type="button" class="g-chip" data-k="' + k + '">' + E(s) + '</button>'; }).join('') + '</div><p class="g-msg" aria-live="polite">' + msg + '</p>');
      bindSnd(el); on(el, 'again', start);
      el.querySelectorAll('.g-chip').forEach(function (b) {
        b.onclick = function () {
          var s = pool[+b.dataset.k];
          if (s === items[next]) { pool.splice(+b.dataset.k, 1); next++; msg = ''; if (next >= items.length) win(el, d); else beep(true); draw(); }
          else { beep(false); errs++; msg = 'Ese todavía no. Piensa qué pasa justo antes.'; b.classList.add('shake'); el.querySelector('.g-msg').textContent = msg; setTimeout(function () { b.classList.remove('shake'); }, 400); }
        };
      });
    }
    start();
  };

  /* Juego de dos opciones, una carta cada vez: sirve para «buena o mala idea» y para clasificar en dos columnas */
  function twoWay(el, d, cards, labels) {
    var C, i, score, ans, streak, best;
    function start() { C = shuf(cards); i = 0; score = 0; ans = null; streak = 0; best = 0; draw(); }
    function draw() {
      var head = '<div class="g-top"><h3>' + E(d.t) + '</h3>' + snd() + '</div>';
      if (i >= C.length) { el.innerHTML = head + '<div class="g-fin"><b>' + score + ' de ' + C.length + '</b> ' + (score === C.length ? '¡Perfecto!' : 'Repásalo y vuelve a intentarlo.') + (best >= 3 ? ' Mejor racha: 🔥 ' + best + '.' : '') + '</div>' + btn('again', 'Jugar otra vez', 'ghost'); bindSnd(el); on(el, 'again', start); return; }
      var c = C[i];
      el.innerHTML = head + '<div class="g-prog"><i style="width:' + Math.round(100 * i / C.length) + '%"></i></div><p class="g-n">' + (i + 1) + ' / ' + C.length + ' ' + streakTxt(streak) + '</p><p class="g-card">' + E(c[0]) + '</p>'
        + (ans === null ? '<div class="g-two"><button type="button" class="g-big yes" data-v="0">' + E(labels[0]) + '</button><button type="button" class="g-big no" data-v="1">' + E(labels[1]) + '</button></div>'
          : '<p class="g-fb ' + (ans === c[1] ? 'good' : 'bad') + '" aria-live="polite"><b>' + (ans === c[1] ? '¡Correcto!' : 'Casi.') + '</b> ' + E(c[2]) + '</p>' + btn('next', i === C.length - 1 ? 'Ver resultado' : 'Siguiente', 'pri'));
      bindSnd(el);
      el.querySelectorAll('.g-big').forEach(function (b) { b.onclick = function () { ans = +b.dataset.v; if (ans === c[1]) { score++; streak++; best = Math.max(best, streak); beep(true); } else { streak = 0; beep(false); } draw(); }; });
      on(el, 'next', function () { i++; ans = null; if (i >= C.length) win(el, d); draw(); });
    }
    start();
  }
  GAME.judge = function (el, d) { twoWay(el, d, d.cards.map(function (c) { return [c[0], c[1] ? 0 : 1, c[2]]; }), [d.y || 'Buena idea', d.n || 'Mala idea']); };
  GAME.sort = function (el, d) { twoWay(el, d, d.items.map(function (c) { return [c[0], c[1], 'Va con «' + d['ab'[c[1]]] + '».']; }), [d.a, d.b]); };

  /* Juego: unir cada término con su definición */
  GAME.match = function (el, d) {
    var L, R, sel, okL, okR, msg, streak;
    function start() { L = d.pairs.map(function (p, k) { return [p[0], k]; }); R = shufDiff(d.pairs.map(function (p, k) { return [p[1], k]; })); sel = null; okL = {}; okR = {}; msg = ''; streak = 0; draw(); }
    function draw() {
      var n = Object.keys(okL).length, done = n === d.pairs.length;
      el.innerHTML = '<div class="g-top"><h3>' + E(d.t) + '</h3>' + snd() + '</div><p class="sub">Toca un elemento y luego el que le corresponde. ' + streakTxt(streak) + '</p><div class="g-prog"><i style="width:' + Math.round(100 * n / d.pairs.length) + '%"></i></div><div class="g-cols"><div>' + L.map(function (x) { return '<button type="button" class="g-chip' + (okL[x[1]] ? ' ok' : sel === x[1] ? ' sel' : '') + '" data-l="' + x[1] + '"' + (okL[x[1]] ? ' disabled' : '') + '>' + E(x[0]) + '</button>'; }).join('') + '</div><div>'
        + R.map(function (x) { return '<button type="button" class="g-chip def' + (okR[x[1]] ? ' ok' : '') + '" data-r="' + x[1] + '"' + (okR[x[1]] ? ' disabled' : '') + '>' + E(x[0]) + '</button>'; }).join('') + '</div></div>'
        + (done ? '<div class="g-fin"><b>¡Todas unidas!</b></div>' + btn('again', 'Jugar otra vez', 'ghost') : '<p class="g-msg" aria-live="polite">' + msg + '</p>');
      bindSnd(el); on(el, 'again', start);
      el.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { sel = +b.dataset.l; msg = ''; draw(); }; });
      el.querySelectorAll('[data-r]').forEach(function (b) {
        b.onclick = function () {
          if (sel === null) { el.querySelector('.g-msg').textContent = 'Primero toca un elemento de la izquierda.'; return; }
          if (+b.dataset.r === sel) { okL[sel] = 1; okR[sel] = 1; sel = null; msg = ''; streak++; if (Object.keys(okL).length === d.pairs.length) win(el, d); else beep(true); draw(); }
          else { beep(false); streak = 0; b.classList.add('shake'); el.querySelector('.g-msg').textContent = 'Esa no corresponde. Prueba otra.'; setTimeout(function () { b.classList.remove('shake'); }, 400); }
        };
      });
    }
    start();
  };

  /* Genera animaciones y juegos para todas las lecciones a partir de sus propios diagramas, pasos y términos */
  var uniq = function (ps) { var a = {}, b = {}; return ps.filter(function (p) { if (a[p[0]] || b[p[1]]) return false; a[p[0]] = b[p[1]] = 1; return true; }); };
  function enrich(M) {
    M.forEach(function (m) { m.L.forEach(function (l) {
      var anims = [], games = [], ins = [];
      var hasA = function (k) { return l.b[k + 1] && l.b[k + 1][0] === 'anim'; };
      var hasG = function (kind) { return l.b.some(function (b) { return b[0] === 'game' && b[1] === kind; }); };
      l.b.forEach(function (b, k) {
        if (b[0] === 'dg') {
          var kind = b[1], d = b[2];
          if (kind === 'flow' && d.length >= 3 && !hasA(k)) anims.push([k + 1, ['anim', 'flow', { steps: d.map(function (s) { return [strip(s[0]), strip(s[1])]; }) }, 'Es el mismo diagrama, pero en movimiento: pulsa Reproducir.']]);
          else if (kind === 'cycle' && d.n && d.n.length >= 3 && !hasA(k)) anims.push([k + 1, ['anim', 'flow', { steps: d.n.map(function (s, n) { return [strip(s), n === d.n.length - 1 ? 'Y el ciclo vuelve a empezar.' : 'Paso ' + (n + 1) + ' de ' + d.n.length + ' del ciclo «' + strip(d.c) + '».']; }) }, 'El ciclo en movimiento.']]);
          else if (kind === 'compare' && d.length === 2 && !hasG('sort')) {
            var it = []; d.forEach(function (c, n) { c[1].forEach(function (x) { it.push([strip(x), n]); }); });
            if (it.length >= 4) games.push([3, k + 1, ['game', 'sort', { t: 'Clasifica: ¿a cuál pertenece?', a: strip(d[0][0]), b: strip(d[1][0]), items: shuf(it).slice(0, 8) }]]);
          } else if (kind === 'tree' && d.b && d.b.length >= 3 && !hasG('match')) games.push([2, k + 1, ['game', 'match', { t: strip(d.q), pairs: uniq(d.b.map(function (x) { return [strip(x[0]), strip(x[1])]; })).slice(0, 5) }]]);
          else if (kind === 'hub' && d.n && d.n.length >= 3 && !hasG('match')) games.push([2, k + 1, ['game', 'match', { t: 'Une cada pieza de «' + strip(d.c) + '» con su función', pairs: uniq(d.n.map(function (x) { return [strip(x[0]), strip(x[1])]; })).slice(0, 5) }]]);
          else if (kind === 'scale' && d.length >= 3 && !hasG('order')) games.push([1, k + 1, ['game', 'order', { t: 'Ordénalos de menos a más, como en el diagrama', items: d.map(function (x) { return strip(x[0]); }) }]]);
        } else if (b[0] === 'steps' && b[1].length >= 3 && !hasG('order')) games.push([4, k + 1, ['game', 'order', { t: 'Ordena los pasos', items: b[1].map(function (x) { return strip(x[0]); }) }]]);
      });
      games.sort(function (a, b) { return b[0] - a[0]; });
      var seen = {}; games = games.filter(function (g) { var kd = g[2][1]; if (seen[kd]) return false; seen[kd] = 1; return true; }).slice(0, 2);
      anims.forEach(function (a) { ins.push(a); }); games.forEach(function (g) { ins.push([g[1], g[2]]); });
      var tm = (l.terms || []).filter(function (t) { return t[0] && t[1]; });
      var end = l.b.length; for (var q = l.b.length - 1; q >= 0; q--) if (l.b[q][0] === 'ex') { end = q; break; }
      if (tm.length >= 2 && !hasG('match') && !games.some(function (g) { return g[2][1] === 'match'; })) ins.push([end, ['game', 'match', { t: 'Une cada concepto con su significado', pairs: uniq(tm.map(function (t) { return [strip(t[0]), strip(t[1])]; })).slice(0, 5) }]]);
      for (var z = ins.length - 1; z >= 0; z--) { /* de atrás hacia delante para no mover los índices */ }
      ins.map(function (x, n) { return [x[0], n, x[1]]; }).sort(function (a, b) { return b[0] - a[0] || b[1] - a[1]; }).forEach(function (x) { l.b.splice(x[0], 0, x[2]); });
    }); });
  }

  W.DCW = {
    enrich: enrich,
    init: function (o) {
      pay = (o && o.pay) || pay; confeti = (o && o.confetti) || confeti;
      document.querySelectorAll('[data-an]').forEach(function (el) { if (el.dataset.ok) return; el.dataset.ok = 1; try { var a = JSON.parse(el.dataset.an); if (ANIM[a[0]]) ANIM[a[0]](el, a[1]); } catch (e) {} });
      document.querySelectorAll('[data-g]').forEach(function (el) { if (el.dataset.ok) return; el.dataset.ok = 1; try { var a = JSON.parse(el.dataset.g); if (GAME[a[0]]) GAME[a[0]](el, a[1]); } catch (e) {} });
    }
  };
})(window);

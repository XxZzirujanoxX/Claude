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


  /* Motor común de las animaciones por pasos: Reproducir, Pausa, Siguiente, Reiniciar y toque directo en cada elemento */
  function seq(el, N, view, desc, ms) {
    var i = -1, tm = null;
    var stop = function () { clearInterval(tm); tm = null; };
    var tick = function () { if (!el.isConnected) { stop(); return; } if (i < N - 1) i++; if (i >= N - 1) stop(); draw(); };
    function draw() {
      el.innerHTML = '<div class="an-stage">' + view(i) + '</div><div class="an-desc" aria-live="polite">' + (i >= 0 ? desc(i) : '<span class="hint">Pulsa «Reproducir» o toca cualquier elemento.</span>') + '</div><div class="an-ctl">' + btn('play', tm ? 'Pausa' : i >= N - 1 ? 'Repetir' : i >= 0 ? 'Seguir' : 'Reproducir', 'pri') + btn('step', 'Siguiente') + btn('reset', 'Reiniciar', 'ghost') + '</div>';
      on(el, 'play', function () { if (tm) stop(); else { if (i >= N - 1) i = -1; tick(); if (i < N - 1) tm = setInterval(tick, ms || 1700); } draw(); });
      on(el, 'step', function () { stop(); if (i >= N - 1) i = -1; i++; draw(); });
      on(el, 'reset', function () { stop(); i = -1; draw(); });
      el.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { stop(); i = +b.dataset.j; draw(); }; });
    }
    draw();
  }
  var cls = function (k, i) { return (k <= i ? ' on' : ' off') + (k === i ? ' new' : ''); };
  var PAL = ['var(--c-hoy)', 'var(--c-habitos)', 'var(--c-tareas)', 'var(--c-sueno)', 'var(--c-dinero)', 'var(--c-libros)', 'var(--c-cabina)'];
  var dsc = function (t, x) { return '<b>' + E(strip(t)) + '.</b> ' + E(strip(x)); };

  ANIM.scale = function (el, d) { var N = d.length; seq(el, N, function (i) { return '<div class="an-scale">' + d.map(function (s, k) { return '<button type="button" class="sc' + cls(k, i) + '" data-j="' + k + '"><span class="col"><i style="height:' + Math.round(22 + 78 * k / Math.max(1, N - 1)) + '%"></i></span><span class="lb">' + E(strip(s[0])) + '</span></button>'; }).join('') + '</div><div class="an-ax"><span>Menos</span><span>Más</span></div>'; }, function (i) { return dsc(d[i][0], d[i][1]); }, 1600); };
  ANIM.layers = function (el, d) { var N = d.length; seq(el, N, function (i) { return '<div class="an-layers">' + d.map(function (s, k) { return '<button type="button" class="ly' + cls(k, i) + '" data-j="' + k + '" style="width:' + Math.round(100 - k * (30 / Math.max(1, N - 1))) + '%"><b>' + E(strip(s[0])) + '</b></button>'; }).join('') + '</div>'; }, function (i) { return dsc(d[i][0], d[i][1]); }); };
  ANIM.hub = function (el, d) { var n = d.n, N = n.length; seq(el, N, function (i) { return '<div class="an-hubc' + (i >= 0 ? ' pulse' : '') + '">' + E(strip(d.c)) + '</div><div class="an-hubn">' + n.map(function (s, k) { return '<button type="button" class="hn' + cls(k, i) + '" data-j="' + k + '">' + E(strip(s[0])) + '</button>'; }).join('') + '</div>'; }, function (i) { return dsc(n[i][0], n[i][1]); }); };
  ANIM.tree = function (el, d) { var b = d.b, N = b.length; seq(el, N, function (i) { return '<div class="an-q">' + E(strip(d.q)) + '</div>' + b.map(function (x, k) { return '<div class="trw' + (k === i ? ' now new' : k < i ? ' seen' : '') + '"><button type="button" class="tc" data-j="' + k + '">' + E(strip(x[0])) + '</button><span class="arr">→</span><div class="tres">' + (k <= i ? E(strip(x[1])) : '…') + '</div></div>'; }).join(''); }, function (i) { return dsc(b[i][0], b[i][1]); }); };
  ANIM.window = function (el, d) { var N = d.length; seq(el, N, function (i) { return '<div class="an-win">' + d.map(function (s, k) { return k <= i ? '<i class="' + (k === i ? 'new' : '') + '" style="flex:' + s[1] + ';background:' + PAL[k % PAL.length] + '"></i>' : ''; }).join('') + '</div><div class="an-leg">' + d.map(function (s, k) { return '<button type="button" class="lg' + cls(k, i) + '" data-j="' + k + '"><i style="background:' + PAL[k % PAL.length] + '"></i>' + E(strip(s[0])) + ' <em>' + s[1] + ' %</em></button>'; }).join('') + '</div>'; }, function (i) { return '<b>' + E(strip(d[i][0])) + '.</b> Ocupa el ' + d[i][1] + ' % del total.'; }, 1500); };
  ANIM.bars = function (el, d) { var N = d.length, mx = Math.max.apply(null, d.map(function (r) { return r[1]; })); seq(el, N, function (i) { return '<div class="an-bars">' + d.map(function (r, k) { return '<button type="button" class="br2' + cls(k, i) + '" data-j="' + k + '"><span class="bl">' + E(strip(r[0])) + '</span><span class="bt"><i style="width:' + (k <= i ? Math.max(2, 100 * r[1] / mx) : 0) + '%"></i></span><span class="bv">' + E(strip(r[2])) + '</span></button>'; }).join('') + '</div>'; }, function (i) { return '<b>' + E(strip(d[i][0])) + ':</b> ' + E(strip(d[i][2])); }, 1500); };
  ANIM.nest = function (el, d) { var N = d.length; seq(el, N, function (i) { var h = i < 0 ? '<p class="hint">Aquí irán apareciendo las capas.</p>' : ''; for (var k = Math.min(i, N - 1); k >= 0; k--) h = '<div class="ne n' + (k % 4) + (k === i ? ' new' : '') + '"><b>' + E(strip(d[k][0])) + '</b>' + h + '</div>'; return h; }, function (i) { return dsc(d[i][0], d[i][1]); }); };
  ANIM.compare = function (el, d) { var L = [], r, c; for (r = 0; r < Math.max(d[0][1].length, d[1][1].length); r++) for (c = 0; c < 2; c++) if (d[c][1][r] !== undefined) L.push([c, r, d[c][1][r]]); var N = L.length;
    seq(el, N, function (i) { return '<div class="an-cmp">' + d.map(function (col, c) { return '<div class="cl c' + c + '"><h4>' + E(strip(col[0])) + '</h4>' + L.map(function (x, k) { return x[0] === c && k <= i ? '<p class="' + (k === i ? 'new' : '') + '">' + E(strip(x[2])) + '</p>' : ''; }).join('') + '</div>'; }).join('') + '</div>'; }, function (i) { return '<b>' + E(strip(d[L[i][0]][0])) + ':</b> ' + E(strip(L[i][2])); }, 1500); };
  ANIM.triad = function (el, d) {
    var pos = [[135, 120], [245, 120], [190, 210]], tx = [[100, 100], [280, 100], [190, 262]];
    var wr = function (t, x, y) { var w = strip(t).split(' '), ls = [], cur = ''; w.forEach(function (z) { if ((cur + ' ' + z).trim().length > 13 && cur) { ls.push(cur); cur = z; } else cur = (cur + ' ' + z).trim(); }); ls.push(cur); return ls.map(function (l, k) { return '<tspan x="' + x + '" dy="' + (k ? 17 : -(ls.length - 1) * 8.5) + '">' + E(l) + '</tspan>'; }).join(''); };
    seq(el, 4, function (i) { var s = ''; for (var k = 0; k < 3; k++) if (k <= i) s += '<circle cx="' + pos[k][0] + '" cy="' + pos[k][1] + '" r="95" class="tc' + k + (k === i ? ' new' : '') + '"/><text x="' + tx[k][0] + '" y="' + tx[k][1] + '" text-anchor="middle">' + wr(d[k], tx[k][0], tx[k][1]) + '</text>'; if (i >= 3) s += '<text x="190" y="152" text-anchor="middle" class="ct new">' + wr(d[3], 190, 152) + '</text>'; return '<svg class="an-tri" viewBox="0 0 380 330" role="img" aria-label="' + E(strip(d.join(', '))) + '">' + s + '</svg>'; }, function (i) { return i < 3 ? '<b>' + E(strip(d[i])) + '</b>' : 'Donde se cruzan: <b>' + E(strip(d[3])) + '</b>'; }, 1600); };


  /* Tabla como fichas: tocas una fila y ves sus datos */
  ANIM.tbl = function (el, d) {
    var R = d.r, H = d.h, N = R.length;
    seq(el, N, function (i) { return '<div class="an-chips">' + R.map(function (r, k) { return '<button type="button" class="hn' + (k === i ? ' on new' : '') + '" data-j="' + k + '">' + E(r[0]) + '</button>'; }).join('') + '</div>'; },
      function (i) { return '<b>' + E(R[i][0]) + '</b><ul class="an-kv">' + R[i].slice(1).map(function (c, n) { return '<li><span>' + E(H[n + 1]) + '</span> ' + E(c) + '</li>'; }).join('') + '</ul>'; }, 2600);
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


  /* Juego: tarjetas para repasar términos (¿lo sabías?) */
  GAME.flash = function (el, d) {
    var Q, shown, known, total;
    function start() { Q = shuf(d.cards); total = Q.length; known = 0; shown = false; draw(); }
    function draw() {
      var head = '<div class="g-top"><h3>' + E(d.t) + '</h3>' + snd() + '</div>';
      if (!Q.length) { el.innerHTML = head + '<div class="g-fin"><b>¡Repaso completo!</b> Dominaste las ' + total + ' tarjetas.</div>' + btn('again', 'Repetir', 'ghost'); bindSnd(el); on(el, 'again', start); return; }
      var c = Q[0];
      el.innerHTML = head + '<div class="g-prog"><i style="width:' + Math.round(100 * known / total) + '%"></i></div><button type="button" class="g-flash' + (shown ? ' back' : '') + '" data-a="flip"><small>' + (shown ? 'Significa' : 'Concepto · toca para voltear') + '</small><span>' + E(shown ? c[1] : c[0]) + '</span></button>'
        + (shown ? '<div class="g-two"><button type="button" class="g-big yes" data-a="yes">Ya lo sé</button><button type="button" class="g-big no" data-a="no">Repetir luego</button></div>' : '');
      bindSnd(el);
      on(el, 'flip', function () { shown = !shown; draw(); });
      on(el, 'yes', function () { Q.shift(); known++; shown = false; beep(true); if (!Q.length) win(el, d); draw(); });
      on(el, 'no', function () { Q.push(Q.shift()); shown = false; beep(false); draw(); });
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
          if (!hasA(k) && ((kind === 'scale' && d.length >= 3) || (kind === 'layers' && d.length >= 3) || (kind === 'window' && d.length >= 2) || (kind === 'bars' && d.length >= 3) || (kind === 'nest' && d.length >= 3) || (kind === 'triad' && d.length === 4) || (kind === 'hub' && d.n && d.n.length >= 3) || (kind === 'tree' && d.b && d.b.length >= 2) || (kind === 'compare' && d.length === 2))) anims.push([k + 1, ['anim', kind, d, 'Pulsa Reproducir o toca cualquier elemento para verlo en movimiento.']]);
          if (kind === 'compare' && d.length === 2 && !hasG('sort')) {
            var it = []; d.forEach(function (c, n) { c[1].forEach(function (x) { it.push([strip(x), n]); }); });
            if (it.length >= 4) games.push([3, k + 1, ['game', 'sort', { t: 'Clasifica: ¿a cuál pertenece?', a: strip(d[0][0]), b: strip(d[1][0]), items: shuf(it).slice(0, 8) }]]);
          } else if (kind === 'tree' && d.b && d.b.length >= 3 && !hasG('match')) games.push([2, k + 1, ['game', 'match', { t: strip(d.q), pairs: uniq(d.b.map(function (x) { return [strip(x[0]), strip(x[1])]; })).slice(0, 5) }]]);
          else if (kind === 'hub' && d.n && d.n.length >= 3 && !hasG('match')) games.push([2, k + 1, ['game', 'match', { t: 'Une cada pieza de «' + strip(d.c) + '» con su función', pairs: uniq(d.n.map(function (x) { return [strip(x[0]), strip(x[1])]; })).slice(0, 5) }]]);
          else if (kind === 'scale' && d.length >= 3 && !hasG('order')) games.push([1, k + 1, ['game', 'order', { t: 'Ordénalos de menos a más, como en el diagrama', items: d.map(function (x) { return strip(x[0]); }) }]]);
        } else if (b[0] === 'steps' && b[1].length >= 3) {
          if (!hasA(k)) anims.push([k + 1, ['anim', 'flow', { steps: b[1].map(function (x) { return [strip(x[0]), strip(x[1])]; }) }, 'Los pasos, uno tras otro.']]);
          if (!hasG('order')) games.push([4, k + 1, ['game', 'order', { t: 'Ordena los pasos', items: b[1].map(function (x) { return strip(x[0]); }) }]]);
        }
      });
      games.sort(function (a, b) { return b[0] - a[0]; });
      var seen = {}; games = games.filter(function (g) { var kd = g[2][1]; if (seen[kd]) return false; seen[kd] = 1; return true; }).slice(0, 2);
      anims.forEach(function (a) { ins.push(a); }); games.forEach(function (g) { ins.push([g[1], g[2]]); });
      var tm = (l.terms || []).filter(function (t) { return t[0] && t[1]; });
      var end = l.b.length; for (var q = l.b.length - 1; q >= 0; q--) if (l.b[q][0] === 'ex') { end = q; break; }
      if (tm.length >= 2 && !hasG('match') && !games.some(function (g) { return g[2][1] === 'match'; })) ins.push([end, ['game', 'match', { t: 'Une cada concepto con su significado', pairs: uniq(tm.map(function (t) { return [strip(t[0]), strip(t[1])]; })).slice(0, 5) }]]);
      if (tm.length >= 2 && !hasG('flash')) ins.push([end, ['game', 'flash', { t: 'Tarjetas de repaso', cards: uniq(tm.map(function (t) { return [strip(t[0]), strip(t[1])]; })).slice(0, 8) }]]);
      ins.map(function (x, n) { return [x[0], n, x[1]]; }).sort(function (a, b) { return b[0] - a[0] || b[1] - a[1]; }).forEach(function (x) { l.b.splice(x[0], 0, x[2]); });
    }); });
  }

    /* Vista visual de una lección: todo el texto sigue ahí, pero ordenado en tarjetas con la idea principal destacada */
  var open_ = function (h) { return (h.match(/<[a-z][^>]*>/gi) || []).filter(function (t) { return !/^<(br|img|hr)/i.test(t); }).length; };
  var close_ = function (h) { return (h.match(/<\/[a-z]+>/gi) || []).length; };
  function sents(h) {
    var parts = String(h).replace(/([.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡«<])/g, '$1\u0001').split('\u0001'), out = [], acc = '';
    parts.forEach(function (p) { acc = acc ? acc + ' ' + p : p; if (open_(acc) === close_(acc)) { out.push(acc); acc = ''; } });
    if (acc) out.push(acc);
    return out;
  }
  function visual(bs, blk, esc) {
    var out = [];
    bs.forEach(function (b) {
      var t = b[0];
      if (t === 'p') {
        var S = sents(b[1]);
        out.push('<div class="vp"><p class="vp-lead">' + S[0] + '</p>' + (S.length > 1 ? '<ul class="vp-list">' + S.slice(1).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + '</div>');
      } else if (t === 'ul' || t === 'ol') {
        out.push('<div class="vp-grid">' + b[1].map(function (x, n) { return '<div class="vp-item"><i>' + (t === 'ol' ? n + 1 : '') + '</i><div>' + x + '</div></div>'; }).join('') + '</div>');
      } else if (t === 'tbl' && b[2].length >= 3 && b[1].length >= 2) {
        out.push('<figure class="dg anim"><div class="wd" data-an="' + esc(JSON.stringify(['tbl', { h: b[1].map(strip), r: b[2].map(function (r) { return r.map(strip); }) }])) + '"></div><figcaption>Toca una ficha para explorarla. La tabla completa está justo debajo.</figcaption></figure>' + blk(b));
      } else out.push(blk(b));
    });
    return out.join('');
  }

  W.DCW = {
    enrich: enrich,
    visual: visual,
    init: function (o) {
      pay = (o && o.pay) || pay; confeti = (o && o.confetti) || confeti;
      document.querySelectorAll('[data-an]').forEach(function (el) { if (el.dataset.ok) return; el.dataset.ok = 1; try { var a = JSON.parse(el.dataset.an); if (ANIM[a[0]]) ANIM[a[0]](el, a[1]); } catch (e) {} });
      document.querySelectorAll('[data-g]').forEach(function (el) { if (el.dataset.ok) return; el.dataset.ok = 1; try { var a = JSON.parse(el.dataset.g); if (GAME[a[0]]) GAME[a[0]](el, a[1]); } catch (e) {} });
    }
  };
})(window);

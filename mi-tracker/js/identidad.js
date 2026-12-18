/* Identidad de la app: el nombre, el logo y los íconos de navegación viven aquí. Para renombrar la app solo cambia NOMBRE. */
(function (MT) {
  var NOMBRE = 'Trakiti';
  var P = function (d) { return '<path class="d" d="' + d + '"/><path d="' + d + '"/>'; };
  var ICONOS = {
    hoy: '<circle class="d" cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="4.6"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5 7 7M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5"/>',
    org: '<rect class="d" x="4" y="4" width="16" height="16" rx="4.5"/><rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="m8.5 12.4 2.5 2.5 4.6-5.5"/>',
    bien: P('M12 20s-7.5-4.6-7.5-10.1A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z'),
    fin: '<circle class="d" cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="8.6"/><path d="M14.6 9.6c-.4-.9-1.3-1.4-2.6-1.4-1.4 0-2.4.7-2.4 1.8s.9 1.5 2.4 1.9c1.5.4 2.4.8 2.4 1.9s-1 1.8-2.4 1.8c-1.2 0-2.1-.5-2.6-1.4M12 6.7v1.5M12 15.8v1.5"/>'
  };
  var T_DEFS = '<linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC233"/><stop offset="1" stop-color="#FF9A3C"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9A3C"/><stop offset="1" stop-color="#FF6A8A"/></linearGradient><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6A8A"/><stop offset="1" stop-color="#C77DF0"/></linearGradient><linearGradient id="g4" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#3DD68C"/><stop offset="1" stop-color="#00C2B8"/></linearGradient><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00C2B8"/><stop offset="1" stop-color="#1CB0F6"/></linearGradient><linearGradient id="g6" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1CB0F6"/><stop offset="1" stop-color="#8B7CF6"/></linearGradient><linearGradient id="g7" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1CB0F6"/><stop offset="1" stop-color="#4F6BED"/></linearGradient><linearGradient id="g8" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8B7CF6"/><stop offset="1" stop-color="#4F6BED"/></linearGradient>';
  var T_BODY = '<rect x="0" y="0" width="152" height="152" rx="42" fill="url(#g1)"/><rect x="160" y="0" width="152" height="152" rx="42" fill="url(#g2)"/><rect x="320" y="0" width="152" height="152" rx="42" fill="url(#g3)"/><rect x="160" y="160" width="152" height="152" rx="42" fill="url(#g4)"/><rect x="160" y="320" width="72" height="72" rx="22" fill="url(#g5)"/><rect x="240" y="320" width="72" height="72" rx="22" fill="url(#g6)"/><rect x="160" y="400" width="72" height="72" rx="22" fill="url(#g7)"/><rect x="240" y="400" width="72" height="72" rx="22" fill="url(#g8)"/>';
  /* T de cuadrados redondeados con degradados (mismo dibujo que logo/trakiti.svg), sin fondo para que sirva en claro y oscuro */
  function logo() {
    return '<svg viewBox="0 0 472 472" aria-hidden="true"><defs>' + T_DEFS + '</defs>' + T_BODY + '</svg>';
  }
  MT.ID = { nombre: NOMBRE, svg: function (n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONOS[n] || '') + '</svg>'; }, logo: logo };
  try {
    var l = document.createElement('link'); l.rel = 'icon'; l.href = 'data:image/svg+xml,' + encodeURIComponent(logo().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    document.head.appendChild(l);
    var a = document.createElement('link'); a.rel = 'apple-touch-icon'; a.href = 'logo/trakiti-180.png'; document.head.appendChild(a);
  } catch (e) {}
  /* Ícono de la app instalada en el escritorio (Claude lo toma de aquí). Fuera de esa ventana no hace nada. */
  try {
    var ds = globalThis.claude && globalThis.claude.use && globalThis.claude.use('desktop');
    if (ds) ds.then(function (d) {
      if (!d || !d.app || !d.app.dock) return;
      return fetch('logo/trakiti-256.png').then(function (r) { return r.blob(); }).then(function (b) {
        return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.readAsDataURL(b); });
      }).then(function (u) { return d.app.dock.setIcon(u); });
    }).catch(function () {});
  } catch (e) {}
})(globalThis.MT = globalThis.MT || {});

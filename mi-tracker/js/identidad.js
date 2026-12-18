/* Identidad de la app: el nombre, el logo y los íconos de navegación viven aquí. Para renombrar la app solo cambia NOMBRE. */
(function (MT) {
  var NOMBRE = 'Tavia';
  var P = function (d) { return '<path class="d" d="' + d + '"/><path d="' + d + '"/>'; };
  var ICONOS = {
    hoy: '<circle class="d" cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="4.6"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5 7 7M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5"/>',
    org: '<rect class="d" x="4" y="4" width="16" height="16" rx="4.5"/><rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="m8.5 12.4 2.5 2.5 4.6-5.5"/>',
    bien: P('M12 20s-7.5-4.6-7.5-10.1A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z'),
    fin: '<circle class="d" cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="8.6"/><path d="M14.6 9.6c-.4-.9-1.3-1.4-2.6-1.4-1.4 0-2.4.7-2.4 1.8s.9 1.5 2.4 1.9c1.5.4 2.4.8 2.4 1.9s-1 1.8-2.4 1.8c-1.2 0-2.1-.5-2.6-1.4M12 6.7v1.5M12 15.8v1.5"/>'
  };
  function logo() {
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#1CB0F6"/><rect y="40" width="64" height="24" rx="0" fill="#1590CC" opacity=".0"/>' +
      '<path d="M18 33l9 9 19-21" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  MT.ID = { nombre: NOMBRE, svg: function (n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONOS[n] || '') + '</svg>'; }, logo: logo };
  try {
    var l = document.createElement('link'); l.rel = 'icon'; l.href = 'data:image/svg+xml,' + encodeURIComponent(logo().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    document.head.appendChild(l);
  } catch (e) {}
})(globalThis.MT = globalThis.MT || {});

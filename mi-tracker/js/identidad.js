/* Identidad de la app: el nombre, el logo, los íconos y la mascota viven aquí. Para renombrar la app solo cambia NOMBRE. */
(function (MT) {
  var NOMBRE = 'Tavia';
  var P = function (d) { return '<path class="d" d="' + d + '"/><path d="' + d + '"/>'; };
  var ICONOS = {
    hoy: '<circle class="d" cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="4.6"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5"/>',
    org: '<rect class="d" x="4" y="4" width="16" height="16" rx="4.5"/><rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="m8.5 12.4 2.5 2.5 4.6-5.5"/>',
    bien: P('M12 20s-7.5-4.6-7.5-10.1A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z'),
    fin: '<circle class="d" cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="8.6"/><path d="M14.6 9.6c-.4-.9-1.3-1.4-2.6-1.4-1.4 0-2.4.7-2.4 1.8s.9 1.5 2.4 1.9c1.5.4 2.4.8 2.4 1.9s-1 1.8-2.4 1.8c-1.2 0-2.1-.5-2.6-1.4M12 6.7v1.5M12 15.8v1.5"/>',
    flama: P('M12 3c3 4 6 6.5 6 11a6 6 0 0 1-12 0c0-3 1.8-5 3-6 0 2 1 3 2 3 0-3 0-5 1-8z'),
    ajustes: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
    atras: '<path d="m15 5-7 7 7 7"/>'
  };
  /* Mascota: una gota con brote. Cuatro estados. Colores: cuerpo (área Hoy), brote (verde) y cara (tinta). */
  var CARA = {
    normal: '<circle cx="24" cy="33" r="2.8" fill="#1c2233"/><circle cx="40" cy="33" r="2.8" fill="#1c2233"/><path d="M28 41h8" stroke="#1c2233" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
    feliz: '<path d="M21 34q3-4 6 0M37 34q3-4 6 0" stroke="#1c2233" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M26 40q6 6 12 0" stroke="#1c2233" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
    cansado: '<path d="M21 34h6M37 34h6" stroke="#1c2233" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="32" cy="42" rx="3" ry="2.2" fill="#1c2233"/>',
    celebra: '<path d="M21 34q3-4 6 0M37 34q3-4 6 0" stroke="#1c2233" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M26 39h12q-1 8-6 8t-6-8z" fill="#1c2233"/><path d="M8 14l2 4M56 14l-2 4M5 30h4M55 30h4" stroke="#ffd166" stroke-width="2.4" stroke-linecap="round"/>'
  };
  function mascota(estado) {
    return '<svg class="mascota" viewBox="0 0 64 64" role="img" aria-label="' + NOMBRE + ' (' + (estado || 'normal') + ')">' +
      '<path d="M32 10c14 0 23 10 23 23.5S46 57 32 57 9 47 9 33.5 18 10 32 10z" fill="#5cc0f2"/>' +
      '<path d="M32 10c0-5 2-8 7-9 0 5-2 8-7 9z" fill="#3fbf7f"/><path d="M32 11v-4" stroke="#2c9a63" stroke-width="2" stroke-linecap="round"/>' +
      '<ellipse cx="17" cy="40" rx="4" ry="2.6" fill="#fff" fill-opacity=".45"/><ellipse cx="47" cy="40" rx="4" ry="2.6" fill="#fff" fill-opacity=".45"/>' +
      (CARA[estado] || CARA.normal) + '</svg>';
  }
  function logo() {
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#1c2646"/>' +
      '<path d="M32 16c10.5 0 17 7.5 17 17.5S42.5 51 32 51s-17-7.5-17-17.5S21.5 16 32 16z" fill="#5cc0f2"/><path d="M32 16c0-5 2-8 7-9 0 5-2 8-7 9z" fill="#3fbf7f"/>' +
      '<path d="M26 34q2-3 4 0M34 34q2-3 4 0M28 40q4 4 8 0" stroke="#1c2233" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';
  }
  MT.ID = {
    nombre: NOMBRE,
    svg: function (n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONOS[n] || '') + '</svg>'; },
    mascota: mascota, logo: logo
  };
  try {
    var l = document.createElement('link'); l.rel = 'icon'; l.href = 'data:image/svg+xml,' + encodeURIComponent(logo().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    document.head.appendChild(l);
  } catch (e) {}
})(globalThis.MT = globalThis.MT || {});

/* Cuerpo: recetas, menú de la semana, lista del súper y rutina de ejercicio con temporizador.
   Se carga desde index.html; usa los mismos ayudantes (MT.h, MT.store, MT.hojita…) que las demás pantallas. */
(function (MT) {
  var h = MT.h, F = MT.F;

  var CSS = [
    '#app > div.cuerpo{display:block}',
    '#app > div.cuerpo > *{margin-bottom:14px}',
    '@media (min-width:900px){body[data-mod="cuerpo"] #app{max-width:1180px;padding-left:28px;padding-right:28px}}',
    '.cx-reset{margin:6px 0 0}',
    '.cx-reset small{display:block;margin:6px 2px 0;color:var(--muted);font:700 12px var(--f)}',
    '.cx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px;align-items:start}',
    '.cx-grid > .bloque{margin:0}',
    'body[data-mod="cuerpo"] #app > div > .seg{display:flex;flex-wrap:wrap}',
    '.cx-fil{margin:0 0 14px}',
    '.cx-fil .seg{display:flex;flex-wrap:wrap;margin:0}',
    '.cx-fil .seg button{min-height:36px;padding:4px 12px;font-size:12px}',
    '.cx-rc{padding:0}',
    '.cx-rc summary{list-style:none;cursor:pointer;padding:14px 16px;display:flex;flex-direction:column;gap:2px}',
    '.cx-rc summary::-webkit-details-marker{display:none}',
    '.cx-rc .rn{font:900 16px/1.25 var(--f)}',
    '.cx-rc .rm{font:800 12px var(--f);color:var(--muted)}',
    '.cx-rc[open] summary{border-bottom:2px solid var(--soft)}',
    '.cx-rc > :not(summary){margin-left:16px;margin-right:16px}',
    '.cx-h3{margin:12px 16px 6px;font:900 12px var(--f);color:var(--muted);text-transform:uppercase;letter-spacing:.04em}',
    '.cx-ul{margin:0 16px 8px;padding-left:20px;font:700 14px/1.45 var(--f)}',
    '.cx-tip{margin:4px 16px 14px}',
    '.cx-rc ol.cx-ul{margin-bottom:14px}',
    '.cx-hoy{border-color:var(--c);border-bottom-color:var(--cd)}',
    '.cx-chip{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:99px;background:var(--c);color:var(--on);font:900 11px var(--f);text-transform:uppercase;letter-spacing:.04em;vertical-align:middle}',
    '.cx-tw{overflow-x:auto;margin:0 0 8px}',
    '.cx-t{width:100%;border-collapse:collapse;font:700 13px/1.4 var(--f)}',
    '.cx-t th{text-align:left;font:900 11px var(--f);text-transform:uppercase;color:var(--muted);padding:6px 8px;border-bottom:2px solid var(--line)}',
    '.cx-t td{padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}',
    '.cx-btns{margin:10px 16px 14px}',
    '.cx-mrow{display:flex;gap:8px;align-items:center;margin:0 0 8px}',
    '.cx-day{flex:0 0 86px;display:flex;flex-direction:column;font:900 14px var(--f)}',
    '.cx-day small{font:700 11px var(--f);color:var(--muted)}',
    '.cx-sel,.cx-in{min-height:46px;padding:6px 10px;border:2px solid var(--line);border-radius:14px;background:var(--soft);font:800 15px var(--f);color:var(--ink)}',
    '.cx-sel{flex:1 1 0;min-width:0}',
    '.cx-sel:focus,.cx-in:focus{border-color:var(--c);outline:0}',
    '.cx-lk{flex:none;width:44px;padding:0}',
    '.cx-lk svg{width:16px;height:16px}',
    '.cx-lk[aria-pressed="true"]{background:var(--cs);border-color:var(--c);border-bottom-color:var(--cd)}',
    '.cx-srow{padding:10px 0;border-bottom:2px solid var(--soft)}',
    '.cx-srow:last-child{border-bottom:0}',
    '.cx-srow .sh{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font:800 15px var(--f)}',
    '.cx-srow .sn{color:var(--muted);font:800 13px var(--f)}',
    '.cx-srow .sl{display:flex;gap:10px;align-items:center;margin-top:6px;flex-wrap:wrap}',
    '.cx-srow .sv{display:flex;gap:6px;align-items:center;flex:0 0 auto}',
    '.cx-srow .sv > span{font:900 11px var(--f);color:var(--muted);text-transform:uppercase;letter-spacing:.04em}',
    '.cx-srow .sv .cx-in{width:84px;text-align:right}',
    '.cx-srow .sv .un{font:700 12px var(--f);color:var(--muted)}',
    '.cx-srow .sres{display:flex;flex-direction:column;flex:1 1 150px;min-width:0}',
    '.cx-srow .sres b{font:900 14px var(--f);color:var(--ct)}',
    '.cx-srow .sst{font:700 12px var(--f);color:var(--muted)}',
    '.cx-srow .sstore{margin:4px 0 0;font:700 12px var(--f);color:var(--muted)}',
    '.cx-srow.ok .sres b{color:var(--muted)}',
    '.cx-stp{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}',
    '.cx-chk{display:flex;gap:8px;align-items:center;padding:8px 10px;border:2px solid var(--line);border-radius:14px;font:800 14px var(--f);min-height:44px}',
    '.cx-chk input{width:20px;height:20px;accent-color:var(--c)}',
    '.cx-shop{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:12px;margin:0 0 8px;border:2px solid var(--line);border-bottom-width:4px;border-radius:16px;background:var(--surface);color:var(--ink);font:800 15px var(--f);min-height:60px;cursor:pointer}',
    '.cx-shop .bx{flex:none;width:30px;height:30px;border-radius:50%;border:3px solid var(--line);display:grid;place-items:center;color:#fff;font:900 16px var(--f)}',
    '.cx-shop .tx{display:flex;flex-direction:column;flex:1;min-width:0}',
    '.cx-shop .nm{font:900 16px var(--f)}',
    '.cx-shop .qt{font:700 13px var(--f);color:var(--muted)}',
    '.cx-shop .pr{flex:none;font:900 14px var(--f);color:var(--ct)}',
    '.cx-shop.on{opacity:.55;background:var(--soft,var(--surface))}',
    '.cx-shop.on .bx{background:var(--c);border-color:var(--c)}',
    '.cx-shop.on .nm{text-decoration:line-through}',
    '.cx-shopbar{height:12px;border-radius:99px;background:var(--line);overflow:hidden;margin:8px 0}',
    '.cx-shopbar i{display:block;height:100%;background:var(--c);border-radius:99px;transition:width .25s}',
    '.cx-tmr{--pc:var(--c-habitos);--ps:var(--s-habitos);--pd:var(--d-habitos);--pt:var(--t-habitos);--d:min(76vw,300px);text-align:center;padding:22px 16px 20px;max-width:640px;margin-left:auto;margin-right:auto;border-radius:30px;border-width:2px;border-bottom-width:6px;border-color:var(--pc);border-bottom-color:var(--pd);background:linear-gradient(color-mix(in srgb,var(--pc) 13%,transparent) 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,color-mix(in srgb,var(--pc) 13%,transparent) 1px,transparent 1px) 0 0/24px 24px,var(--ps);transition:background-color .3s,border-color .3s}',
    '.cx-tmr[data-t="r"]{--pc:var(--c-hoy);--ps:var(--s-hoy);--pd:var(--d-hoy);--pt:var(--t-hoy)}',
    '.cx-tmr[data-t="p"]{--pc:var(--c-dinero);--ps:var(--s-dinero);--pd:var(--d-dinero);--pt:var(--t-dinero)}',
    '.cx-ph{display:inline-block;padding:5px 16px;border-radius:99px;background:var(--pc);color:#fff;font:900 13px var(--f);letter-spacing:.02em;text-shadow:0 1px 0 color-mix(in srgb,var(--pd) 70%,transparent);box-shadow:0 3px 0 var(--pd)}',
    '.cx-tmr[data-t="p"] .cx-ph{color:#3A2A00;text-shadow:none}',
    '.cx-nm{font:900 clamp(24px,6.5vw,32px)/1.15 var(--f);margin:14px 0 2px;color:var(--pt)}',
    '.cx-sd{min-height:22px;font:800 14px var(--f);color:var(--pt)}',
    '.cx-dial{position:relative;width:var(--d);height:var(--d);margin:10px auto 12px;display:grid;place-items:center}',
    '.cx-dial svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);overflow:visible}',
    '.cx-dial circle{fill:none;stroke-width:13}',
    '.cx-dial .tr{stroke:color-mix(in srgb,var(--pc) 22%,transparent)}',
    '.cx-dial .ar{stroke:var(--pc);stroke-linecap:round;stroke-dasharray:100 100;stroke-dashoffset:0;transition:stroke-dashoffset .95s linear,stroke .3s}',
    '.cx-dial::before{content:"";position:absolute;inset:11%;border-radius:50%;background:color-mix(in srgb,var(--pc) 9%,var(--surface));box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--pc) 26%,transparent)}',
    '.cx-time{position:relative;font:900 calc(var(--d) * .25)/1 var(--f);font-variant-numeric:tabular-nums;margin:0;color:var(--pt);letter-spacing:-.02em}',
    '.cx-nx{font:800 14px var(--f);color:var(--muted);margin:0 0 12px}',
    '.cx-tmr .barra{height:14px;border-radius:99px;background:color-mix(in srgb,var(--pc) 20%,transparent);overflow:hidden;margin:4px 8px 6px}',
    '.cx-tmr .barra i{display:block;height:100%;border-radius:99px;background:var(--pc);transition:width .4s,background .3s}',
    '.cx-tmr .k{margin:0 0 14px;font:800 13px var(--f);color:var(--muted)}',
    '.cx-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;max-width:640px;margin:0 auto 10px;font:900 15px var(--f)}',
    '.cx-ac{justify-content:center}',
    '.cx-cnt{margin:12px 0 0;font:900 15px var(--f);color:var(--pt)}.cx-cnt:empty{display:none}',
    '.cx-dial .ar{transition:stroke .3s!important}',
    '.cx-time{font-size:calc(var(--d) * .3)!important}',
    '.cx-main{margin:0 0 10px}',
    '.cx-sec .btn{min-height:44px;font-size:13px}.cx-sec .btn[aria-pressed="false"]{opacity:.6}.cx-sec .btn[aria-pressed="true"]{background:var(--ps);border-color:var(--pc);border-bottom-color:var(--pd);color:var(--pt)}',
    '.cx-sec .salir{flex-basis:100%}.cx-sec .salir.seguro{background:var(--rojo);border-color:var(--rojo);color:#fff}',
    '.cx-wl{margin:10px 0 0;font:700 12px var(--f);color:var(--muted)}.cx-wl:empty{display:none}',
    '.cx-tmr.pausa .cx-time{animation:cx-pausa 1.4s ease-in-out infinite}.cx-tmr.pausa .cx-dial .ar{opacity:.55}',
    '.cx-tmr.cambia .cx-nm,.cx-tmr.cambia .cx-ph,.cx-tmr.cambia .cx-cnt{animation:cx-cambia .45s var(--rebote)}',
    '.cx-tmr.cambia .cx-dial{animation:cx-pulso .45s var(--rebote)}',
    '.cx-tmr.inicia .cx-dial{animation:cx-inicia .55s var(--rebote)}',
    '@keyframes cx-pausa{50%{opacity:.45}}@keyframes cx-cambia{from{opacity:0;transform:translateY(10px) scale(.96)}}@keyframes cx-pulso{40%{transform:scale(1.04)}}@keyframes cx-inicia{from{transform:scale(.88);opacity:.4}}',
    '.cx-tmr{--d:min(76vw,44vh,340px)}',
    'body.enfoque .nav,body.enfoque #barra,body.enfoque #subnav,body.enfoque .fab{display:none!important}body.enfoque{padding-bottom:20px!important;padding-left:0!important}',
    '.cx-ac .btn{min-height:54px;min-width:96px}','.cx-ac .btn.pri{min-width:150px;min-height:64px;font-size:20px;border-radius:22px}','.cx-ac:last-child .btn{min-height:44px;min-width:0;font-size:13px}',
    '.cx-hoyt{margin:2px 0 2px;font:900 22px/1.15 var(--f)}',
    '.cx-hl{display:flex;gap:10px;align-items:baseline;padding:6px 0;border-top:2px solid var(--soft);font:800 15px/1.3 var(--f)}',
    '.cx-hl:first-of-type{border-top:0}',
    '.cx-lnk{all:unset;cursor:pointer;color:var(--ink);text-decoration:underline;text-decoration-color:var(--soft);text-decoration-thickness:2px;text-underline-offset:3px}',
    '.cx-lnk:focus-visible{outline:3px solid var(--ct);outline-offset:2px;border-radius:4px}',
    '.cx-hl b{flex:0 0 84px;font:900 12px var(--f);color:var(--ct);text-transform:uppercase;letter-spacing:.04em}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var DAYS_FULL = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  var LOCK_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 5V4a3 3 0 016 0v1h.5a.5.5 0 01.5.5v5a.5.5 0 01-.5.5h-7a.5.5 0 01-.5-.5v-5A.5.5 0 012.5 5H3zm1.2 0h3.6V4a1.8 1.8 0 00-3.6 0v1z" fill="currentColor"/></svg>';
  var OPEN_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 5V4a3 3 0 015.8-1l-1.2.4A1.8 1.8 0 004.2 4v1h5.3a.5.5 0 01.5.5v5a.5.5 0 01-.5.5h-7a.5.5 0 01-.5-.5v-5A.5.5 0 012.5 5H3z" fill="currentColor"/></svg>';

  /* Estado: lo que se guarda es solo el menú; lo demás es de la pantalla. */
  var C = { menu: null, sub: 'rut', rfil: 'all', ropen: null, rt: null, t: 0, init: false };
  var LS = 'mt-cuerpo-v1', tSave = 0;

  /* ---- datos: recetas, menú y súper ---- */
  var ING={
    platano:{n:'Plátano',u:'pza',pk:6,pl:'manojo de 6',pr:22,st:'Afuera, en la barra de la cocina. El que sobre se pela y se congela para licuados.'},
    aguacate:{n:'Aguacate',u:'pza',pk:1,pl:'pieza',pr:20,st:'Uno maduro al refrigerador y otro firme afuera hasta que madure.'},
    cherry:{n:'Tomate cherry',u:'pza',pk:26,pl:'charola de 300 g (≈ 26 pzas)',pr:35,st:'Refrigerador, sin lavar hasta usarlo.'},
    limon:{n:'Limón',u:'pza',pk:3,pl:'bolsita de 3',pr:6,st:'Refrigerador.'},
    cebolla:{n:'Cebolla',u:'pza',pk:1,pl:'pieza',pr:8,st:'Despensa.'},
    ajo:{n:'Ajo',u:'diente',pk:10,pl:'cabeza',pr:8,st:'Despensa.'},
    huevo:{n:'Huevo',u:'pza',pk:18,pl:'cartón de 18',pr:55,st:'Refrigerador; dura 3 semanas.'},
    oaxaca:{n:'Queso Oaxaca',u:'g',pk:250,pl:'bolsa de 250 g',pr:60,st:'Lo que no uses esa semana se congela en bolsitas de 40 g.'},
    philadelphia:{n:'Philadelphia',u:'g',pk:190,pl:'barra de 190 g',pr:38,st:'Refrigerador; abierta dura unos 10 días.'},
    leche:{n:'Leche entera',u:'ml',pk:1000,pl:'envase de 1 L',pr:24,st:'Larga vida en la despensa; el envase abierto va al refrigerador.'},
    jamon:{n:'Jamón',u:'g',pk:200,pl:'paquete de 200 g',pr:40,st:'Refrigerador; congela lo que no vayas a usar en 4 días.'},
    pechuga:{n:'Pechuga de pollo',u:'g',pk:100,pl:'100 g',pr:12,free:1,st:'Se divide en porciones de 150–200 g y se congela; pásala al refrigerador la noche anterior.'},
    carne:{n:'Carne molida de res',u:'g',pk:100,pl:'100 g',pr:14,free:1,st:'Pídela en el mostrador por la cantidad exacta; se cocina el domingo o se congela en porciones.'},
    tilapia:{n:'Filete de tilapia (≈ 180 g)',u:'pza',pk:1,pl:'filete',pr:25,st:'Congelador, cada filete en su bolsa.'},
    brocoli:{n:'Brócoli',u:'g',pk:400,pl:'corona de ≈ 400 g',pr:30,st:'Se lava, se corta y se congela el mismo día en bolsas de 100 g.'},
    zanahoria:{n:'Zanahoria',u:'g',pk:500,pl:'bolsa de 500 g',pr:12,st:'Se lava, se corta en cubos y se congela en bolsas.'},
    fresa:{n:'Fresa congelada',u:'g',pk:500,pl:'bolsa de 500 g',pr:55,st:'Congelador.'},
    espinaca:{n:'Espinaca congelada',u:'g',pk:400,pl:'bolsa de 400 g',pr:40,st:'Congelador; se usa sin descongelar.'},
    pan:{n:'Pan de masa madre',u:'rebanada',pk:12,pl:'hogaza (≈ 12 rebanadas)',pr:65,st:'Se rebana; 3 días afuera y el resto al congelador.'},
    tort_maiz:{n:'Tortilla de maíz',u:'pza',pk:25,pl:'¼ kg (≈ 25 pzas)',pr:8,st:'Congelador, en bolsas de 5.'},
    tort_harina:{n:'Tortilla de harina',u:'pza',pk:10,pl:'paquete de 10',pr:30,st:'Congelador, en bolsas de 3.'},
    pure:{n:'Puré de tomate',u:'g',pk:520,pl:'caja de 520 g',pr:18,st:'Abierta va tapada al refrigerador; lo que sobre se congela en bolsa.'},
    arroz:{n:'Arroz',u:'g',pk:1000,pl:'bolsa de 1 kg',pr:28,st:'Despensa.'},
    espagueti:{n:'Espagueti',u:'g',pk:500,pl:'paquete de 500 g',pr:17,st:'Despensa.'},
    avena:{n:'Avena',u:'g',pk:400,pl:'bolsa de 400 g',pr:30,st:'Despensa.'},
    parmesano:{n:'Parmesano rallado',u:'g',pk:100,pl:'frasco de 100 g',pr:45,st:'Refrigerador una vez abierto.'},
    miel:{n:'Miel',u:'g',pk:300,pl:'frasco de 300 g',pr:55,st:'Despensa.'},
    cereal:{n:'Cereal',u:'g',pk:500,pl:'caja de 500 g',pr:55,st:'Despensa.'},
    galletas:{n:'Galletas de arroz',u:'pza',pk:15,pl:'paquete de 15',pr:25,st:'Despensa.'},
    nutella:{n:'Nutella',u:'g',pk:350,pl:'frasco de 350 g',pr:75,st:'Despensa.'},
    granola:{n:'Granola',u:'g',pk:500,pl:'bolsa de 500 g',pr:55,st:'Despensa.'}
  };
  var GRP=[
    ['Fruta y verdura fresca',['platano','aguacate','cherry','limon','cebolla','ajo']],
    ['Huevo, lácteos y jamón',['huevo','oaxaca','philadelphia','leche','jamon']],
    ['Carnes y pescado',['pechuga','carne','tilapia']],
    ['Verdura y fruta para congelar',['brocoli','zanahoria','fresa','espinaca']],
    ['Pan y tortillas',['pan','tort_maiz','tort_harina']],
    ['Despensa',['pure','arroz','espagueti','avena','parmesano','miel','cereal','galletas','nutella','granola']]
  ];
  var STAPLES=[['aceite','Aceite vegetal'],['aceite_oliva','Aceite de oliva'],['sal','Sal'],['pimienta','Pimienta'],['oregano','Orégano'],['ajo_polvo','Ajo en polvo'],['canela','Canela']];
  var CENA_HR=['20:50','22:20','22:20','22:20','20:30','',''];
  var REC=[
    {id:'d1',t:'des',n:'Avocado toast con huevo estrellado',min:10,ing:[['pan',2],['aguacate',1],['huevo',2],['cherry',5]],
     st:['Tuesta las 2 rebanadas.','Estrella los huevos 3 minutos con poco aceite y sal.','Machaca el aguacate con sal y úntalo en el pan.','Pon el huevo encima y acompaña con los tomates cherry cortados a la mitad.']},
    {id:'d2',t:'des',n:'Huevo revuelto con queso Oaxaca y tostadas',min:8,ing:[['huevo',3],['oaxaca',40],['pan',2]],
     st:['Tuesta el pan.','Bate los huevos con sal y cocínalos a fuego bajo, moviendo, 2 minutos.','Agrega el Oaxaca deshebrado y apaga cuando se derrita.']},
    {id:'d3',t:'des',n:'Omelette de espinaca y queso Oaxaca',min:10,ing:[['huevo',3],['espinaca',40],['oaxaca',40],['pan',1]],
     st:['Saltea la espinaca congelada, sin descongelar, 2 minutos y escúrrela.','Bate los huevos con sal y viértelos en la sartén a fuego medio-bajo.','Agrega espinaca y Oaxaca en una mitad, dobla y deja 1 minuto.','Acompaña con una tostada.']},
    {id:'d4',t:'des',n:'Licuado de fresa, plátano y avena con tostada de Philadelphia',min:7,ing:[['fresa',75],['platano',1],['avena',30],['leche',250],['pan',2],['philadelphia',30],['cherry',5]],
     st:['Licúa la fresa congelada, el plátano, la avena y la leche hasta que quede liso.','Tuesta el pan, úntalo con Philadelphia y acomoda encima los tomates cherry cortados.']},
    {id:'d5',t:'des',n:'Hotcakes de avena y plátano con miel',min:15,ing:[['avena',60],['platano',1],['huevo',2],['leche',100],['miel',20]],
     st:['Licúa la avena, el plátano, los huevos y la leche.','Deja reposar la masa 3 minutos.','Cocina en sartén antiadherente a fuego medio-bajo, 2 minutos por lado.','Sirve con la miel.']},
    {id:'d6',t:'des',n:'Huevo revuelto con Philadelphia y tostadas',min:8,ing:[['huevo',3],['philadelphia',30],['pan',3]],
     st:['Tuesta el pan.','Revuelve los huevos con sal a fuego bajo.','Al final mezcla la Philadelphia hasta que se integre y sirve sobre las tostadas.']},
    {id:'d7',t:'des',n:'Sándwich tostado de jamón y queso Oaxaca con licuado de fresa',min:10,ing:[['pan',2],['jamon',40],['oaxaca',40],['fresa',75],['platano',1],['avena',30],['leche',250]],
     st:['Arma el sándwich con el jamón y el Oaxaca.','Tuéstalo en sartén tapada a fuego bajo, 2 minutos por lado.','Licúa fresa congelada, plátano, avena y leche.']},
    {id:'d8',t:'des',n:'Cereal con leche y plátano, con dos huevos estrellados',min:7,ing:[['cereal',50],['leche',250],['platano',1],['huevo',2]],
     st:['Estrella los huevos 3 minutos con sal.','Sirve el cereal con la leche y el plátano en rodajas.']},
    {id:'c1',t:'cen',n:'Espagueti a la boloñesa',min:35,rh:1,ing:[['espagueti',100],['carne',180],['pure',260],['cebolla',0.25],['ajo',1],['parmesano',15]],
     st:['Sofríe la cebolla y el ajo picados 2 minutos.','Agrega la carne y cocínala 8 minutos, deshaciéndola.','Añade el puré de tomate, sal, pimienta y orégano; cocina 15 minutos a fuego bajo.','Cuece el espagueti y sirve con parmesano.'],
     tip:'Cocínala el domingo y recaliéntala el martes.'},
    {id:'c2',t:'cen',n:'Espagueti con pollo, brócoli y crema',min:25,rh:1,ing:[['espagueti',100],['pechuga',150],['brocoli',100],['philadelphia',40],['parmesano',15],['ajo',1]],
     st:['Corta la pechuga en cubos y dórala 7 minutos con sal y ajo.','Cuece el espagueti; en los últimos 3 minutos agrega el brócoli congelado.','Mezcla la Philadelphia con un poco del agua de la pasta hasta que quede cremosa.','Junta todo y sirve con parmesano.']},
    {id:'c3',t:'cen',n:'Espagueti con pollo, espinaca y tomate cherry',min:25,rh:1,ing:[['espagueti',100],['pechuga',150],['espinaca',80],['cherry',8],['ajo',1],['parmesano',15]],
     st:['Dora la pechuga en cubos 7 minutos con sal y ajo.','Agrega los tomates cherry partidos y la espinaca congelada; cocina 3 minutos.','Cuece el espagueti, escúrrelo y mézclalo con todo.','Sirve con parmesano.']},
    {id:'c4',t:'cen',n:'Tacos de picadillo de res',min:25,rh:1,ing:[['carne',180],['zanahoria',60],['pure',100],['cebolla',0.25],['ajo',1],['tort_maiz',5],['oaxaca',30]],
     st:['Sofríe la cebolla y el ajo picados.','Agrega la carne y cocínala 8 minutos.','Añade la zanahoria en cubos congelada, el puré de tomate y sal; cocina 10 minutos tapado.','Calienta las tortillas y sirve con el Oaxaca.']},
    {id:'c5',t:'cen',n:'Bruschettas con huevo revuelto y Oaxaca',min:15,rh:0,ing:[['pan',2],['philadelphia',30],['cherry',8],['huevo',2],['oaxaca',30]],
     st:['Unta Philadelphia en las rebanadas y tuéstalas.','Revuelve los huevos con sal y ponlos encima.','Agrega el Oaxaca y los tomates cherry partidos.','Gratina 3 minutos en el horno eléctrico.']},
    {id:'c6',t:'cen',n:'Quesadillas de pollo con Oaxaca y aguacate',min:25,rh:0,ing:[['tort_harina',3],['pechuga',150],['oaxaca',60],['aguacate',1]],
     st:['Cocina la pechuga a la plancha 8 minutos con sal y deshébrala.','Rellena las tortillas con pollo y Oaxaca.','Dóralas en sartén 2 minutos por lado.','Sirve con el aguacate en rebanadas.']},
    {id:'c7',t:'cen',n:'Tilapia a la plancha con arroz y espinaca',min:25,rh:1,ing:[['tilapia',1],['arroz',80],['espinaca',80],['limon',1]],
     st:['Cuece el arroz (80 g con unos 170 ml de agua, tapado, 15 minutos).','Sazona la tilapia con sal y limón y cocínala 3 minutos por lado.','Saltea la espinaca congelada 3 minutos.','Sirve todo junto.']},
    {id:'c8',t:'cen',n:'Pollo al horno con brócoli y zanahoria',min:35,rh:1,ing:[['pechuga',200],['brocoli',100],['zanahoria',60],['arroz',80]],
     st:['Calienta el horno a 200 °C.','Pon la pechuga con sal, ajo en polvo y aceite en una charola, con el brócoli y la zanahoria congelados alrededor.','Hornea 25 minutos.','Acompaña con arroz cocido.'],
     tip:'Cocínalo a las 17:25 y recaliéntalo a las 22:20.'},
    {id:'c9',t:'cen',n:'Arroz con pollo, zanahoria y brócoli',min:30,rh:1,ing:[['pechuga',200],['arroz',80],['zanahoria',60],['brocoli',100],['cebolla',0.25],['ajo',1]],
     st:['Sofríe la cebolla y el ajo; agrega el arroz y dóralo 2 minutos.','Añade la pechuga en cubos, la zanahoria y el brócoli congelados, sal y unos 170 ml de agua.','Tapa y cocina a fuego bajo 18 minutos.','Deja reposar 5 minutos tapado.'],
     tip:'Cocínalo a las 14:00 y recaliéntalo a las 22:20.'},
    {id:'c10',t:'cen',n:'Tacos de pollo a la plancha con Oaxaca',min:20,rh:1,ing:[['pechuga',200],['tort_maiz',5],['oaxaca',40],['limon',1]],
     st:['Corta la pechuga en tiras y cocínala a la plancha 8 minutos con sal y limón.','Calienta las tortillas.','Arma los tacos con el pollo y el Oaxaca.']},
    {id:'c11',t:'cen',n:'Pasta de res con espinaca y Philadelphia',min:25,rh:1,ing:[['espagueti',100],['carne',150],['espinaca',80],['philadelphia',40],['ajo',1]],
     st:['Dora la carne molida con ajo y sal 8 minutos.','Agrega la espinaca congelada y cocina 3 minutos.','Cuece el espagueti y escúrrelo, guardando un poco de agua.','Mezcla todo con la Philadelphia y el agua de la pasta.']},
    {id:'c12',t:'cen',n:'Tacos de tilapia con aguacate',min:20,rh:0,ing:[['tilapia',1],['tort_maiz',4],['aguacate',1],['limon',1],['cebolla',0.25]],
     st:['Sazona la tilapia con sal y limón y cocínala 3 minutos por lado; desmenúzala.','Machaca el aguacate con limón, sal y la cebolla picada muy fina.','Calienta las tortillas y arma los tacos.']},
    {id:'k1',t:'col',n:'Licuado de fresa, plátano y avena',min:5,ing:[['leche',250],['platano',1],['avena',30],['fresa',75]],
     st:['Licúa la leche, el plátano, la avena y la fresa congelada hasta que quede liso.'],tip:'Se toma en casa, justo después de entrenar. No lo lleves fuera: no aguanta sin refrigerador.'},
    {id:'k2',t:'col',n:'3 galletas de arroz con Nutella',min:2,ing:[['galletas',3],['nutella',15]],
     st:['Unta unos 5 g de Nutella en cada galleta.'],tip:'Va en la mochila; no necesita refrigerador.'},
    {id:'k3',t:'col',n:'Granola en bolsita (40 g)',min:1,ing:[['granola',40]],
     st:['Mide 40 g de granola y guárdalos en una bolsita hermética.'],tip:'Va en la mochila; no necesita refrigerador.'}
  ];

  var RBY={};REC.forEach(function(r){RBY[r.id]=r});
  var SUGG={d:['d1','d4','d2','d3','d5','d6','d8'],c:['c3','c1','c9','c8','c5','c12','c2'],k:['k1','k2','k3','k1','k2','k3','k2']};
  var KIND={d:'des',c:'cen',k:'col'};

  function menuDefaults(){return {d:SUGG.d.slice(),c:SUGG.c.slice(),k:SUGG.k.slice(),ld:[0,0,0,0,0,0,0],lc:[0,0,0,0,0,0,0],lk:[0,0,0,0,0,0,0],have:{},sta:{},got:{}}}
  function sanitizeMenu(m){
    var o=menuDefaults();
    if(!m||typeof m!=='object')return null;
    /* El menú siempre es la semana sugerida; solo se conserva lo que ya tienes del súper. */
    for(var i=0;i<7;i++){
      o.ld[i]=m.ld&&m.ld[i]?1:0;o.lc[i]=m.lc&&m.lc[i]?1:0;o.lk[i]=m.lk&&m.lk[i]?1:0;
    }
    if(m.have&&typeof m.have==='object')Object.keys(ING).forEach(function(k){var v=+m.have[k];if(isFinite(v)&&v>0)o.have[k]=clamp(v,0,99999)});
    if(m.sta&&typeof m.sta==='object')STAPLES.forEach(function(s){if(m.sta[s[0]])o.sta[s[0]]=1});
    if(m.got&&typeof m.got==='object'){Object.keys(ING).forEach(function(k){if(m.got[k])o.got[k]=1});STAPLES.forEach(function(s){if(m.got['s:'+s[0]])o.got['s:'+s[0]]=1})}
    return o;
  }
  function fmtN(n){n=Math.round(n*10)/10;return n.toLocaleString('es-MX',{maximumFractionDigits:1})}
  function qtxt(q,u){return fmtN(q)+' '+(u==='pza'&&q!==1?'pzas':u==='rebanada'&&q!==1?'rebanadas':u==='diente'&&q!==1?'dientes':u)}
  function needs(){
    var n={},M=C.menu;
    function add(ing,mult){ing.forEach(function(x){n[x[0]]=(n[x[0]]||0)+x[1]*mult})}
    M.d.forEach(function(id){if(id)add(RBY[id].ing,1)});
    M.c.forEach(function(id){if(id)add(RBY[id].ing,1)});
    M.k.forEach(function(id){if(id)add(RBY[id].ing,1)});
    return n;
  }
  function calcRow(k,need){
    var it=ING[k],have=C.menu.have[k]||0,falta=Math.max(0,need-have);
    var packs=falta>0.0001?Math.ceil(falta/it.pk-1e-9):0;
    var buy=packs*it.pk,sobra=Math.max(0,buy-falta);
    return {falta:falta,packs:packs,buy:buy,sobra:sobra,cost:packs*it.pr};
  }
  function buyTxt(k,c){
    var it=ING[k];
    if(!c.packs)return 'No necesitas comprar';
    if(it.free)return 'Comprar '+qtxt(c.buy,it.u);
    return 'Comprar '+c.packs+' × '+it.pl;
  }
  function money0(v){return '$'+Math.round(v).toLocaleString('es-MX')}

  /* --- armado al azar --- */
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function randomMenu(){
    var M=C.menu;
    var des=REC.filter(function(r){return r.t==='des'}).map(function(r){return r.id});
    var cen=REC.filter(function(r){return r.t==='cen'}).map(function(r){return r.id});
    function fill(arr,locks,pool,need){
      var used=[];for(var i=0;i<7;i++)if(locks[i]&&arr[i])used.push(arr[i]);
      // primero los días que exigen cena recalentable
      var order=[0,1,2,3,4,5,6].sort(function(a,b){return (need(b)?1:0)-(need(a)?1:0)});
      order.forEach(function(i){
        if(locks[i]&&arr[i])return;
        var cand=shuffle(pool).filter(function(id){return used.indexOf(id)<0&&(!need(i)||RBY[id].rh)});
        if(!cand.length)cand=shuffle(pool).filter(function(id){return !need(i)||RBY[id].rh});
        arr[i]=cand[0];used.push(cand[0]);
      });
    }
    fill(M.d,M.ld,des,function(){return false});
    fill(M.c,M.lc,cen,function(i){return i>=1&&i<=3});
    var kol=REC.filter(function(r){return r.t==='col'}).map(function(r){return r.id});
    for(var i=0;i<7;i++){if(M.lk[i]&&M.k[i])continue;M.k[i]=kol[Math.floor(Math.random()*kol.length)]}
  }

  /* ---- datos: rutina ---- */
  var REH_A=[['Almeja (clamshell) con banda corta','Caderas apiladas, sin girar la pelvis',1],['Elevación de pierna de lado con banda','Pierna estirada',1],['Dead bug','Zona lumbar pegada al tapete',0],['Puente de glúteo con banda en rodillas','Pausa de 1 segundo arriba',0]];
  var FUE_A=[['Sentadilla búlgara con el pie trasero en la cama','Baja en 3 segundos',1],['Lagartijas con agarraderas','Cuerpo en línea',0],['Peso muerto a una pierna con liga bajo el pie','Espalda recta, cadera cuadrada',1],['Remo con liga anclada en la puerta','Junta los omóplatos',0],['Press de hombro con liga pisada','Sin arquear la espalda',0],['Rueda abdominal de rodillas','Abdomen apretado todo el recorrido',0]];
  var FIN_A=[['Plancha','Cadera a la altura de los hombros',0],['Mountain climbers','',0]];
  var REH_B=[['Almeja (clamshell) con banda corta','Igual que el lunes',1],['Elevación de pierna de lado con banda','Pierna estirada',1],['Dead bug','Movimiento lento',0],['Caminata lateral con banda en rodillas','Rodillas hacia afuera',0]];
  var FUE_B=[['Zancada reversa con liga sobre los hombros','Baja la rodilla casi al suelo',1],['Remo a un brazo con liga','Codo pegado al cuerpo',1],['Puente de glúteo a una pierna','Pausa de 2 segundos arriba',1],['Lagartijas con los pies sobre la cama','Codos a 45 grados',0],['Jalón de liga anclada arriba hacia la cara','Abre los codos al final',0],['Curl de bíceps y extensión de tríceps con liga','20 s cada uno, sin descanso entre uno y otro',0,['Curl de bíceps con liga','Extensión de tríceps con liga']]];
  var FIN_B=[['Plancha lateral','Cadera arriba, sin hundirte',1],['Mountain climbers','',0]];
  var REH_J=[['Almeja (clamshell) con banda corta','Caderas apiladas',1],['Elevación de pierna de lado con banda','Pierna estirada',1],['Dead bug','Zona lumbar pegada al tapete',0],['Bird dog','Pausa de 2 segundos',1],['Puente de glúteo con banda en rodillas','Pausa arriba',0],['Caminata lateral con banda','Rodillas hacia afuera',0]];
  var CAR_M=[['Burpees','',0],['Sentadilla con salto','',0],['Mountain climbers','',0],['Skaters','',0]];
  var COR_V=[['Rueda abdominal','',0],['Plancha','',0],['Hollow hold','',0],['Dead bug','',0]];
  var CIR_F=[['Sentadilla con el peso del cuerpo','',0],['Lagartijas inclinadas con las manos en la cama','',0],['Puente de glúteo con banda en rodillas','',0],['Bird dog','',1],['Remo con liga anclada en la puerta','',0],['Plancha','',0]];
  var CUER=[['Cuerda rápido','Con vecinos abajo: jumping jacks y rodillas al pecho',0]];
  var RDAYS=[
   {id:'lun',d:'Lunes',h:'19:25',n:'Full body A + 10 min de rehab',min:70,fin:'20:35',luego:'Cena 20:50',tm:1},
   {id:'mar',d:'Martes',h:'13:30',n:'Cardio con cuerda y circuito',min:60,fin:'14:30',luego:'Comida en la oficina',tm:1},
   {id:'mie',d:'Miércoles',h:'20:55',n:'Full body B + 10 min de rehab',min:70,fin:'22:05',luego:'Cena recalentada 22:20',tm:1},
   {id:'jue',d:'Jueves',h:'16:00',n:'Rehab 30 min + yoga 30 min',min:60,fin:'17:00',luego:'Cocinar 17:25',tm:1},
   {id:'vie',d:'Viernes',h:'18:00',n:'Salir a correr + finisher de core',min:60,fin:'19:00',luego:'Cena 20:30',tm:1},
   {id:'fin',d:'Fin de semana',h:'Opcional',n:'Circuito suave y movilidad',min:30,fin:'',luego:'Al menos 2 h después de comer',tm:1,opt:1}
  ];
  var RS={
   lun:{t:'Lunes 19:25: full body A (empuje y pierna)',seq:[
    {i:['Cambiarte y calentar','10 min','Ropa, ligas y tapete listos; movilidad de hombros y cadera, jumping jacks suaves']},
    {c:'Rehab',r:2,l:REH_A,b:0},{c:'Fuerza',r:4,l:FUE_A,b:60,up:1,dl:1},{c:'Finisher',r:3,l:FIN_A,b:0},
    {i:['Estiramiento','5 a 10 min','Cuádriceps, isquiotibiales, pecho y hombros, 30 segundos por postura']}]},
   mar:{t:'Martes 13:30: cardio con cuerda y circuito',seq:[
    {i:['Cambiarte y calentar','10 min','Ropa, cuerda y agua a la mano; movilidad de tobillos, caderas y hombros; 2 min de cuerda suave']},
    {c:'Cuerda',r:10,l:CUER,w:60,rr:30,b:30},{c:'Circuito',r:5,l:CAR_M,b:60},
    {i:['Enfriamiento y estiramiento','12 min','Camina en el lugar 5 min; luego pantorrillas, cuádriceps, cadera y espalda baja']}]},
   mie:{t:'Miércoles 20:55: full body B (tracción y glúteo)',seq:[
    {i:['Cambiarte y calentar','10 min','Igual que el lunes']},
    {c:'Rehab',r:2,l:REH_B,b:0},{c:'Fuerza',r:4,l:FUE_B,b:60,up:1,dl:1},{c:'Finisher',r:3,l:FIN_B,b:0},
    {i:['Estiramiento','5 a 10 min','Glúteos, cadera, dorsales y bíceps']}]},
   jue:{t:'Jueves 16:00: rehab de 30 minutos y yoga de 30',seq:[
    {i:['Rodillos de rehabilitación','6 min','Glúteos, muslos y espalda, 30 a 45 segundos por zona, despacio']},
    {c:'Rehab',r:4,l:REH_J,b:0},
    {i:['Yoga','30 min','Video de movilidad de cadera y espalda que tú elijas; termina en savasana de 3 a 5 minutos']}]},
   vie:{t:'Viernes 18:00: salir a correr al atardecer',seq:[
    {i:['Cambiarte y calentar','10 min','Ropa, tenis y agua; caminata rápida y movilidad de tobillos, rodillas y cadera']},
    {run:1},
    {i:['Enfriamiento','5 min','Caminata tranquila hasta bajar pulsaciones']},
    {c:'Core',r:2,l:COR_V,b:0,core:1},
    {i:['Estiramiento','7 min','Pantorrillas, cuádriceps, isquiotibiales y cadera']}]},
   fin:{t:'Fin de semana (opcional): circuito suave y movilidad',seq:[
    {i:['Movilidad','7 min','Rodillos de rehabilitación y 3 minutos de yoga suave']},
    {c:'Circuito',r:3,l:CIR_F,b:0},
    {i:['Estiramiento suave','5 min','Lo que sientas cargado']}]}
  };
  function fmtT(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
  function circPar(it){return {w:it.w||40,r:it.rr!=null?it.rr:20,n:it.core?2:it.r}}
  function buildSteps(id,wk){
    var out=[{t:'p',lab:'Prepárate',n:'Empezamos en unos segundos',s:10,sd:0}];
    RS[id].seq.forEach(function(it){
      if(it.run){
        out.push({t:'w',lab:'Correr',n:'Correr a tu ritmo',s:1800,sd:0,run:1});
        return;
      }
      if(!it.c)return;
      var p=circPar(it);
      for(var v2=0;v2<p.n;v2++)for(var j=0;j<it.l.length;j++){
        var e=it.l[j],lab=it.c+' · vuelta '+(v2+1)+' de '+p.n,lastE=j===it.l.length-1,lastR=v2===p.n-1;
        var rest=lastE?(it.b!=null?it.b:p.r):p.r;
        if(lastE&&lastR)rest=0;
        if(e[3]){
          out.push({t:'w',lab:lab,n:e[3][0],s:p.w/2,sd:0});
          out.push({t:'w',lab:lab,n:e[3][1],s:p.w/2,sd:0});
        }else out.push({t:'w',lab:lab,n:e[0],s:p.w,sd:e[2]?1:0});
        if(rest>0)out.push({t:'r',lab:lab,n:'Descanso',s:rest,sd:0});
      }
    });
    var nx='';
    for(var k=out.length-1;k>=0;k--){out[k].nx=nx;if(out[k].t!=='r'||out[k].run)nx=out[k].n}
    return out;
  }

  /* ---- temporizador ---- */
  var T={id:null,steps:[],i:0,left:0,run:false,end:0,iv:null,ac:null,wl:null,fin:false,ui:null,tot:0};
  function ensureAudio(){try{if(!T.ac){var C=window.AudioContext||window.webkitAudioContext;if(C)T.ac=new C()}if(T.ac&&T.ac.state==='suspended')T.ac.resume()}catch(e){}}
  var SND={tone:true,voz:true,vib:true};
  function beep(f,d){try{if(!SND.tone||!T.ac)return;var o=T.ac.createOscillator(),g=T.ac.createGain(),t=T.ac.currentTime;o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(T.ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
  function say(tx){try{if(!SND.voz||!window.speechSynthesis)return;var u=new SpeechSynthesisUtterance(tx);u.lang='es-MX';u.rate=1.05;u.volume=1;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
  function announce(st){
    if(!st)return;
    if(st.t==='p')say('Prepárate. Empezamos con '+st.nx);
    else if(st.t==='r')say(st.run?'Camina':'Descanso. Sigue '+st.nx);
    else say(st.n+(st.sd?'. Lado uno':''));
  }
  function vib(p){try{if(SND.vib&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
  function wakeOn(){
    if(T.wl&&!T.wl.released){wlTxt();return}
    try{
      if(navigator.wakeLock&&navigator.wakeLock.request)navigator.wakeLock.request('screen').then(function(l){T.wl=l;T.wlOk=1;wlTxt();l.addEventListener&&l.addEventListener('release',function(){if(T.wl===l)T.wl=null})},function(){T.wlOk=-1;wlTxt()});
      else{T.wlOk=-1;wlTxt()}
    }catch(e){T.wlOk=-1;wlTxt()}
  }
  function wlTxt(){var u=T.ui;if(u&&u.wl)u.wl.textContent=T.wlOk===1?'Pantalla encendida mientras corre':T.wlOk===-1?'Tu navegador no deja mantener la pantalla encendida: ajusta el bloqueo automático':''}
  function wakeOff(){try{if(T.wl){T.wl.release();T.wl=null}}catch(e){}T.wlOk=0}
  function tStart(id){
    T.id=id;T.rest=null;T.steps=buildSteps(id,1);T.i=0;T.left=T.steps[0].s;T.run=false;T.fin=false;
    T.tot=0;T.steps.forEach(function(s){T.tot+=s.s});
    C.rt=id;MT.repintar();window.scrollTo(0,0);
  }
  function tExit(){tPause();wakeOff();cancelAnimationFrame(T.raf);T.raf=0;C.rt=null;T.id=null;T.ui=null;document.body.classList.remove('enfoque');MT.repintar()}
  function tPause(){try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}
    if(T.run){T.rest=Math.max(0,T.end-Date.now());T.left=Math.max(1,Math.ceil(T.rest/1000))}T.run=false;clearInterval(T.iv);T.iv=null;tUpd()}
  function tPlay(){
    if(T.fin)return;
    ensureAudio();wakeOn();
    var fresh=T.i===0&&T.left===T.steps[0].s;
    T.end=Date.now()+(T.rest!=null?T.rest:T.left*1000);T.rest=null;T.run=true;clearInterval(T.iv);T.iv=setInterval(tTick,200);tUpd();
    if(fresh){beep(880,.3);announce(T.steps[0]);flash('inicia')}
    else try{if(window.speechSynthesis){var z=new SpeechSynthesisUtterance(' ');z.volume=0;speechSynthesis.speak(z)}}catch(e){}
    cancelAnimationFrame(T.raf);T.raf=requestAnimationFrame(tFrame);
  }
  /* El anillo y la barra siguen el reloj real a cada cuadro (sin saltos de segundo). */
  function tFrame(){
    T.raf=0;
    if(!T.run||!T.ui||!T.ui.card.isConnected)return;
    var st=T.steps[T.i];
    if(st){
      var rest=Math.max(0,T.end-Date.now()),done=0;
      for(var i=0;i<T.i;i++)done+=T.steps[i].s;
      done=done*1000+(st.s*1000-rest);
      if(T.ui.arc)T.ui.arc.style.strokeDashoffset=(100*(1-(st.s?rest/(st.s*1000):0))).toFixed(2);
      T.ui.bar.style.width=Math.min(100,done/(T.tot*1000)*100).toFixed(2)+'%';
    }
    T.raf=requestAnimationFrame(tFrame);
  }
  function flash(c){var u=T.ui;if(!u)return;u.card.classList.remove(c);void u.card.offsetWidth;u.card.classList.add(c);setTimeout(function(){u.card.classList.remove(c)},700)}
  function tTick(){
    if(!T.run)return;
    if(document.body.dataset.mod!=='cuerpo'){tPause();return}
    var now=Date.now(),l=Math.ceil((T.end-now)/1000);
    if(l<=0){
      /* Pasa por las fases que ya terminaron (p. ej. tras tener la app en segundo plano) sin perder la cuenta ni acumular retraso. */
      var n=T.i,end=T.end;
      while(now>=end){n++;if(n>=T.steps.length)break;end+=T.steps[n].s*1000}
      if(n>=T.steps.length){tDone();return}
      T.i=n;T.end=end;T.left=Math.max(1,Math.ceil((end-now)/1000));
      beep(T.steps[n].t==='w'?988:440,.35);vib(T.steps[n].t==='w'?[200]:[80]);announce(T.steps[n]);flash('cambia');tUpd();return
    }
    if(l!==T.left){
      T.left=l;
      var st=T.steps[T.i];
      if(l<=3&&l>=1){beep(700,.15)}
      if(st.sd&&l===Math.round(st.s/2)){beep(990,.15);setTimeout(function(){beep(990,.15)},220);vib([120,60,120]);say('Cambia de lado')}
      else if(st.t==='w'&&st.s>=60&&l===10)say('Diez segundos');
      else if(st.t==='w'&&st.s>=300&&l===Math.round(st.s/2))say('Vas a la mitad');
      tUpd();
    }
  }
  function tGo(n,auto){
    if(n<0)n=0;
    if(n>=T.steps.length){tDone();return}
    T.i=n;T.left=T.steps[n].s;T.rest=null;
    if(T.run)T.end=Date.now()+T.left*1000;
    if(T.run||auto){beep(T.steps[n].t==='w'?988:440,.35);vib(T.steps[n].t==='w'?[200]:[80]);announce(T.steps[n])}
    flash('cambia');tUpd();
  }
  function tDone(){
    T.run=false;clearInterval(T.iv);T.iv=null;T.fin=true;wakeOff();
    cancelAnimationFrame(T.raf);T.raf=0;
    beep(784,.25);setTimeout(function(){beep(988,.25)},260);setTimeout(function(){beep(1175,.5)},520);vib([300,100,300]);say('Terminaste. Buen trabajo');
    MT.repintar();setTimeout(function(){if(MT.ui&&MT.ui.celebrar)MT.ui.celebrar()},200);
  }
  function tUpd(force){
    var u=T.ui;if(!u||(!force&&!u.card.isConnected))return;
    var st=T.steps[T.i];if(!st)return;
    u.card.dataset.t=st.t;var emp=T.i>0||T.rest!=null||T.left<st.s;u.card.classList.toggle('pausa',!T.run&&!T.fin&&emp);
    u.ph.textContent=st.lab;
    u.nm.textContent=st.t==='r'&&!st.run?'Descanso':st.n;
    u.tm.textContent=fmtT(T.left);
    if(u.arc)u.arc.style.strokeDashoffset=(100*(1-(st.s?T.left/st.s:0))).toFixed(2);
    var sd='';
    if(st.sd&&st.t==='w')sd=T.left>st.s/2?'Lado 1 de 2 · cambias a los '+fmtT(st.s/2):'Lado 2 de 2';
    if(!T.run&&emp)sd='En pausa · toca Seguir';
    u.sd.textContent=sd;
    var nw=0,kw=0;T.steps.forEach(function(x,j){if(x.t==='w'){nw++;if(j<=T.i)kw++}});
    u.cnt.textContent=nw?(st.t==='w'?'Ejercicio '+kw+' de '+nw:kw?'Después del ejercicio '+kw+' de '+nw:''):'';
    u.nx.textContent=st.nx?'Sigue: '+st.nx:'Último';
    var done=0;for(var i=0;i<T.i;i++)done+=T.steps[i].s;
    done+=st.s-(T.rest!=null?T.rest/1000:T.left);
    u.bar.style.width=Math.min(100,done/T.tot*100).toFixed(1)+'%';
    u.tot.textContent='Te faltan unos '+Math.max(1,Math.round((T.tot-done)/60))+' min';
    u.pp.textContent=T.run?'Pausa':(emp?'Seguir':'Empezar');
    if(!T.run)u.arc.style.strokeDashoffset=(100*(1-(st.s?(T.rest!=null?T.rest/1000:T.left)/st.s:0))).toFixed(2);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden || !T.run) return;
    tTick(); wakeOn();
  });
  /* ---- guardado: copia local al instante y, en la hoja (pestaña Config, clave "cuerpo"), unos segundos después ---- */
  C.menu = menuDefaults();
  try { var raw0 = JSON.parse(localStorage.getItem(LS) || 'null'); if (raw0) { var m0 = sanitizeMenu(raw0.menu); if (m0) { C.menu = m0; C.t = raw0.t || 0; } } } catch (e) {}
  function guardar() {
    C.t = Date.now();
    try { localStorage.setItem(LS, JSON.stringify({ menu: C.menu, t: C.t })); } catch (e) {}
    clearTimeout(tSave); tSave = setTimeout(aHoja, 1200);
  }
  function aHoja() {
    if (!MT.store.puedeEditar()) return;
    var json = { menu: C.menu, t: C.t };
    MT.store.guardar('Config', 'cuerpo', function () { return { clave: 'cuerpo', json: json }; }).catch(function () {});
  }
  /* Si en otro aparato guardaste un menú más nuevo, lo adopta. */
  function sync() {
    var cfg = MT.store.config('cuerpo');
    if (cfg && cfg.t > C.t) { var m = sanitizeMenu(cfg.menu); if (m) { C.menu = m; C.t = cfg.t; try { localStorage.setItem(LS, JSON.stringify({ menu: C.menu, t: C.t })); } catch (e) {} } }
  }

  /* ---- vistas ---- */
  function btn(txt, cls, fn, attrs) { return h('button', Object.assign({ type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), onclick: fn }, attrs || {}), txt); }
  function go(sub) { C.sub = sub; MT.repintar(); window.scrollTo(0, 0); }

  function tabla(head, rows) {
    return h('div', { class: 'cx-tw' }, h('table', { class: 'cx-t' },
      h('thead', null, h('tr', null, head.map(function (x) { return h('th', null, x); }))),
      h('tbody', null, rows.map(function (r) { return h('tr', null, r.map(function (c) { return h('td', null, c); })); }))));
  }
  function sesRows(id) {
    var rows = [];
    RS[id].seq.forEach(function (it) {
      if (it.i) { rows.push([it.i[0], it.i[2], it.i[1]]); return; }
      if (it.run) { rows.push(['Correr', 'A tu ritmo: tú decides cuánto trotar y cuánto caminar', '30 min']); return; }
      var p = circPar(it), lead = it.c + ' (' + p.n + ' vueltas)';
      it.l.forEach(function (e, ix) {
        var tm = e[3] ? '20 s cada uno' : (p.w + ' s' + (e[2] ? ', ' + (p.w / 2) + ' s por lado' : ''));
        rows.push([ix === 0 ? lead : it.c, (it.l.length > 1 ? (ix + 1) + '. ' : '') + e[0] + (e[1] ? ' · ' + e[1] : ''), tm]);
      });
      rows.push([it.c, 'Descanso: ' + p.r + ' s entre ejercicios' + (it.b > p.r ? ' y ' + it.b + ' s entre vueltas' : ''), '']);
    });
    return rows;
  }
  function empezarTemporizador(id) { tStart(id); MT.ir('cuerpo'); }

  function viewRutina() {
    var dow = F.dow(F.hoy());
    if (C.ropen === null && !C.init) { C.ropen = 'u-' + (dow <= 5 ? RDAYS[dow - 1].id : 'fin'); }
    C.init = true;
    var cards = RDAYS.map(function (d, ix) {
      var esHoy = d.id === 'fin' ? dow >= 6 : ix + 1 === dow;
      var det = h('details', { class: 'bloque cx-rc' + (esHoy ? ' cx-hoy' : ''), open: C.ropen === 'u-' + d.id },
        h('summary', null,
          h('span', { class: 'rn' }, d.d + (d.opt ? ' · opcional' : ' · ' + d.h), esHoy ? h('span', { class: 'cx-chip' }, 'Hoy') : null),
          h('span', { class: 'rm' }, d.n + ' · ' + d.min + ' min' + (d.fin ? ' · termina ' + d.fin : '') + ' · ' + d.luego)),
        h('h3', { class: 'cx-h3' }, RS[d.id].t),
        tabla(['Bloque', 'Qué haces', 'Tiempo'], sesRows(d.id)),
        h('div', { class: 'acciones cx-btns' }, btn('Temporizador', 'pri', function () { empezarTemporizador(d.id); })));
      det.addEventListener('toggle', function () { if (det.open) C.ropen = 'u-' + d.id; else if (C.ropen === 'u-' + d.id) C.ropen = null; });
      return det;
    });
    return [
      h('p', { class: 'sub' }, 'Lunes a viernes, más una sesión opcional el fin de semana. Entrena al menos 2 horas después de comer.'),
      h('div', { class: 'cx-grid' }, cards),
      h.bloque('Reglas de la rutina', null, h('ul', { class: 'cx-ul', style: 'margin:0' }, [
        'Circuitos de tiempo: 40 segundos de trabajo y 20 de descanso; en los ejercicios de un lado cambias de lado a los 20 segundos.',
        'Exigente: trabaja casi sin pausa; si terminas sin cansancio, sube la liga o baja el ritmo de la repetición.',
        'Ligas sin marca: una sola es ligera, dos juntas son media y tres juntas son fuerte. Anota qué combinación usaste.',
        'Dolor: si un ejercicio de rehab duele de forma aguda, para y cámbialo por otro; molestia muscular normal sí está bien.'
      ].map(function (t) { return h('li', null, t); })))
    ];
  }

  function verReceta(id) {
    C.rfil = RBY[id].t; C.ropen = id; go('rec');
    setTimeout(function () { var o = document.querySelector('.cx-rc[open]'); if (o && o.scrollIntoView) o.scrollIntoView({ block: 'start' }); }, 60);
  }
  function diasEnMenu(id) {
    var M = C.menu, out = [];
    DAYS_FULL.forEach(function (dn, i) { if (M.d[i] === id || M.c[i] === id || M.k[i] === id) out.push(dn); });
    return out;
  }
  function viewRecetas() {
    var filtro = MT.ui.seg([['all', 'Todas'], ['des', 'Desayunos'], ['cen', 'Cenas'], ['col', 'Colaciones']], C.rfil, function (v) { C.rfil = v; }, 'Filtro');
    var cards = REC.filter(function (r) { return C.rfil === 'all' || r.t === C.rfil; }).map(function (r) {
      var det = h('details', { class: 'bloque cx-rc', open: C.ropen === r.id },
        h('summary', null, h('span', { class: 'rn' }, r.n),
          h('span', { class: 'rm' }, r.min + ' min' + (r.t === 'cen' ? (r.rh ? ' · se recalienta bien' : ' · mejor recién hecha') : r.t === 'col' ? ' · colación' : ''))),
        h('p', { class: 'k cx-tip' }, (function () { var d = diasEnMenu(r.id); return d.length ? 'En tu menú: ' + d.join(', ') : 'No está en el menú de esta semana'; })()),
        h('h3', { class: 'cx-h3' }, 'Ingredientes (1 vez)'),
        h('ul', { class: 'cx-ul' }, r.ing.map(function (x) { return h('li', null, qtxt(x[1], ING[x[0]].u) + ' · ' + ING[x[0]].n); })),
        h('h3', { class: 'cx-h3' }, 'Cómo se hace'),
        h('ol', { class: 'cx-ul' }, r.st.map(function (t) { return h('li', null, t); })),
        r.tip ? h('p', { class: 'k cx-tip' }, r.tip) : null);
      det.addEventListener('toggle', function () { if (det.open) C.ropen = r.id; else if (C.ropen === r.id) C.ropen = null; });
      return det;
    });
    return [h('div', { class: 'cx-fil' }, filtro), h('div', { class: 'cx-grid' }, cards)];
  }

  function slotRow(kind, i) {
    var M = C.menu, arr = M[kind], lk = kind === 'd' ? M.ld : kind === 'c' ? M.lc : M.lk;
    var etq = (kind === 'd' ? 'Desayuno ' : kind === 'c' ? 'Cena ' : 'Colación ') + DAYS_FULL[i];
    var sel = h('select', { class: 'cx-sel', 'aria-label': etq, onchange: function () { C.menu[kind][i] = this.value || null; guardar(); } },
      h('option', { value: '' }, '— Elegir —'),
      REC.filter(function (r) { return r.t === KIND[kind]; }).map(function (r) {
        var bad = kind === 'c' && i >= 1 && i <= 3 && !r.rh;
        return h('option', { value: r.id, selected: arr[i] === r.id, disabled: bad }, r.n + (bad ? ' (no se recalienta)' : ''));
      }));
    var tt = lk[i] ? 'Fijado: el azar no lo cambia' : 'Fijar para que el azar no lo cambie';
    var lb = h('button', { type: 'button', class: 'mini-btn cx-lk', title: tt, 'aria-label': tt, 'aria-pressed': lk[i] ? 'true' : 'false',
      onclick: function () { lk[i] = lk[i] ? 0 : 1; guardar(); MT.repintar(); } });
    lb.innerHTML = lk[i] ? LOCK_SVG : OPEN_SVG;
    return h('div', { class: 'cx-mrow' },
      h('div', { class: 'cx-day' }, h('b', null, DAYS_FULL[i]), kind === 'c' && CENA_HR[i] ? h('small', null, (i >= 1 && i <= 3 ? 'recalentada ' : '') + CENA_HR[i]) : null),
      sel, lb);
  }
  function viewMenu() {
    var M = C.menu;
    var filas = DAYS_FULL.map(function (dn, i) {
      return h('div', { class: 'cx-hl', style: 'display:block' },
        h('b', { style: 'display:block;margin-bottom:4px' }, dn),
        h('div', { class: 'cx-hl' }, h('b', null, 'Desayuno'), h('button', { type: 'button', class: 'cx-lnk', onclick: function () { verReceta(M.d[i]); } }, RBY[M.d[i]].n)),
        h('div', { class: 'cx-hl' }, h('b', null, 'Cena'), h('span', null, h('button', { type: 'button', class: 'cx-lnk', onclick: function () { verReceta(M.c[i]); } }, RBY[M.c[i]].n), (CENA_HR[i] ? ' · ' + (i >= 1 && i <= 3 ? 'recalentada ' : '') + CENA_HR[i] : ''))),
        h('div', { class: 'cx-hl' }, h('b', null, 'Colación'), h('button', { type: 'button', class: 'cx-lnk', onclick: function () { verReceta(M.k[i]); } }, RBY[M.k[i]].n)));
    });
    return [h.bloque('Menú de la semana', null, [
      h('p', { class: 'sub', style: 'margin:0 0 10px' }, 'Siempre es la semana sugerida. Toca Súper para ver qué comprar.'),
      h('div', { class: 'acciones' }, btn('Ver lista del súper', 'pri', function () { go('sup'); }))]),
      h('div', { class: 'cx-grid' }, filas.map(function (f) { return h.bloque(null, null, f); }))];
  }

  /* Empieza una semana nueva: borra lo que ya tenías y las palomas. Los condimentos se quedan. Con Deshacer. */
  function resetSuper() {
    var M = C.menu, ph = Object.assign({}, M.have), pg = Object.assign({}, M.got || {});
    function poner(have, got) { M.have = Object.assign({}, have); M.got = Object.assign({}, got); guardar(); MT.repintar(); return Promise.resolve(); }
    if (MT.accion) MT.accion({ hacer: function () { return poner({}, {}); }, deshacer: function () { return poner(ph, pg); }, texto: 'Lista lista para la próxima semana' });
    else poner({}, {});
  }
  function resetBox() {
    return h('div', { class: 'cx-reset' }, btn('Restablecer para la próxima semana', 'ancho', resetSuper),
      h('small', null, 'Borra lo que ya tienes y las palomas. Los condimentos se quedan marcados.'));
  }
  var shopMode = 'calc';
  function modoSeg() {
    return MT.ui.seg([['calc', 'Calcular'], ['tienda', 'En la tienda']], shopMode, function (v) { shopMode = v; }, 'Modo de la lista');
  }
  /* Modo tienda: solo lo que falta comprar, por pasillo, con casillas grandes para ir tachando. */
  function viewTienda(n) {
    var M = C.menu; M.got = M.got || {};
    var filas = [], grupos = [];
    GRP.forEach(function (g) {
      var xs = g[1].filter(function (k) { return n[k] > 0 && calcRow(k, n[k]).packs > 0; });
      if (xs.length) grupos.push({ t: g[0], ks: xs.map(function (k) { return { id: k, it: ING[k], c: calcRow(k, n[k]) }; }) });
    });
    var faltan = STAPLES.filter(function (s) { return !M.sta[s[0]]; });
    if (faltan.length) grupos.push({ t: 'Condimentos que no tienes', ks: faltan.map(function (s) { return { id: 's:' + s[0], nombre: s[1], c: { cost: 0 } }; }) });
    var todos = []; grupos.forEach(function (g) { g.ks.forEach(function (x) { todos.push(x); }); });
    if (!todos.length) return h.bloque('En la tienda', null, [h('p', { class: 'vacio' }, 'No te falta nada por comprar. Cambia a Calcular si quieres revisar lo que ya tienes.'), modoSeg()]);
    var tNum = h('p', { class: 'cifra' }, ''), tSub = h('p', { class: 'sub' }, ''), tBar = h('i'), secs = [];
    function sumar() {
      var hechos = todos.filter(function (x) { return M.got[x.id]; }), resta = todos.filter(function (x) { return !M.got[x.id]; }).reduce(function (a, x) { return a + x.c.cost; }, 0);
      tNum.textContent = hechos.length + ' de ' + todos.length;
      tSub.textContent = hechos.length === todos.length ? '¡Listo, ya tienes todo!' : 'Falta ≈ ' + money0(resta);
      tBar.style.width = Math.round(hechos.length / todos.length * 100) + '%';
      secs.forEach(function (s) { s.n.textContent = s.ks.filter(function (x) { return M.got[x.id]; }).length + ' de ' + s.ks.length; });
    }
    var bloques = grupos.map(function (g) {
      var nEl = h('span', { class: 'k' }, '');
      secs.push({ n: nEl, ks: g.ks });
      return h.bloque(g.t, nEl, g.ks.map(function (x) {
        var on = !!M.got[x.id];
        var b = h('button', { type: 'button', class: 'cx-shop' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false' },
          h('span', { class: 'bx', 'aria-hidden': 'true' }, on ? '✓' : ''),
          h('span', { class: 'tx' }, h('span', { class: 'nm' }, x.it ? x.it.n : x.nombre), h('span', { class: 'qt' }, x.it ? buyTxt(x.id, x.c) : 'Si te falta, agrégalo')),
          x.it ? h('span', { class: 'pr' }, '≈ ' + money0(x.c.cost)) : null);
        b.addEventListener('click', function () {
          if (M.got[x.id]) delete M.got[x.id]; else M.got[x.id] = 1;
          var ahora = !!M.got[x.id];
          b.classList.toggle('on', ahora); b.setAttribute('aria-pressed', ahora ? 'true' : 'false'); b.firstChild.textContent = ahora ? '✓' : '';
          sumar(); guardar();
        });
        return b;
      }));
    });
    sumar();
    var res = h('button', { type: 'button', class: 'btn ancho', onclick: function () { M.got = {}; guardar(); MT.repintar(); } }, 'Quitar todas las palomas');
    return [h.bloque('En la tienda', modoSeg(), [h('p', { class: 'k', style: 'color:var(--ct)' }, 'EN EL CARRITO'), tNum,
      h('div', { class: 'cx-shopbar', role: 'img', 'aria-label': 'Avance de la compra' }, tBar), tSub], { class: 'bloque tinta' }), h('div', { class: 'cx-grid' }, bloques), res, resetBox()];
  }

  function viewSuper() {
    var M = C.menu, n = needs(), keys = Object.keys(n), refs = {};
    if (keys.length && shopMode === 'tienda') return viewTienda(n);
    if (!keys.length) {
      return h.bloque('Lista del súper', null, [
        h('p', { class: 'vacio' }, 'Todavía no hay menú. Elige tus desayunos, cenas y colaciones, o arma la semana al azar, y aquí aparece lo que necesitas.'),
        h('div', { class: 'acciones' }, btn('Ir al menú', 'pri', function () { go('menu'); }))]);
    }
    var tv = h('p', { class: 'cifra' }, '$0'), tn = h('p', { class: 'sub' }, '');
    var sum = h.bloque('Lista del súper', modoSeg(), [
      h('p', { class: 'sub', style: 'margin:0 0 10px' }, 'Escribe cuánto ya tienes de cada producto y la lista te dice cuánto falta. Lo de despensa dura varias semanas: si ya lo tienes, ponlo en Ya tengo. Los precios son estimaciones de diciembre de 2026; compáralos en tu tienda.'),
      h('p', { class: 'k', style: 'color:var(--ct)' }, 'FALTA COMPRAR, APROX.'), tv, tn], { class: 'bloque tinta' });
    function upd() {
      var nn = needs(), total = 0, items = 0;
      Object.keys(refs).forEach(function (k) {
        var c = calcRow(k, nn[k]), r = refs[k], it = ING[k];
        r.b.textContent = buyTxt(k, c);
        r.row.classList.toggle('ok', !c.packs);
        if (c.packs) {
          var t = '≈ ' + money0(c.cost);
          if (c.sobra > 0.05 && !it.free) t += ' · te sobran ' + qtxt(c.sobra, it.u);
          r.s.textContent = t; total += c.cost; items++;
        } else r.s.textContent = 'Con lo que tienes alcanza';
      });
      tv.textContent = money0(total);
      tn.textContent = items ? items + ' producto' + (items === 1 ? '' : 's') + ' por comprar.' : 'No te falta nada.';
    }
    var grupos = [];
    GRP.forEach(function (g) {
      var ks = g[1].filter(function (k) { return n[k] > 0; });
      if (!ks.length) return;
      grupos.push(h.bloque(g[0], null, ks.map(function (k) {
        var it = ING[k], rb = h('b', null, ''), rs = h('span', { class: 'sst' }, '');
        var inp = h('input', { class: 'cx-in', type: 'number', min: '0', step: 'any', inputmode: 'decimal', placeholder: '0',
          'aria-label': 'Ya tengo de ' + it.n + ' (' + it.u + ')', value: M.have[k] ? String(M.have[k]) : null });
        inp.addEventListener('input', function () {
          var v = parseFloat(String(inp.value).replace(',', '.'));
          if (isFinite(v) && v > 0) M.have[k] = clamp(v, 0, 99999); else delete M.have[k];
          upd(); guardar();
        });
        var row = h('div', { class: 'cx-srow' },
          h('div', { class: 'sh' }, h('b', null, it.n), h('span', { class: 'sn' }, 'Necesitas ' + qtxt(n[k], it.u))),
          h('div', { class: 'sl' }, h('label', { class: 'sv' }, h('span', null, 'Ya tengo'), inp, h('span', { class: 'un' }, it.u)), h('div', { class: 'sres' }, rb, rs)),
          h('p', { class: 'sstore' }, it.st));
        refs[k] = { row: row, b: rb, s: rs };
        return row;
      })));
    });
    grupos.push(h.bloque('Revisa que tengas', null, [
      h('p', { class: 'sub', style: 'margin:0 0 10px' }, 'Condimentos y aceites que casi siempre ya están en casa. Marca los que tienes; los demás agrégalos al súper.'),
      h('div', { class: 'cx-stp' }, STAPLES.map(function (s) {
        var c = h('input', { type: 'checkbox', checked: !!M.sta[s[0]] });
        c.addEventListener('change', function () { if (c.checked) M.sta[s[0]] = 1; else delete M.sta[s[0]]; guardar(); });
        return h('label', { class: 'cx-chk' }, c, h('span', null, s[1]));
      }))]));
    upd();
    return [sum, h('div', { class: 'cx-grid' }, grupos), resetBox()];
  }

  function viewTimer() {
    var rd = RDAYS.filter(function (d) { return d.id === C.rt; })[0];
    var top = h('div', { class: 'cx-top' }, h('b', null, rd.d + ' · ' + rd.n));
    if (T.fin) {
      T.ui = null;
      return [top, h('section', { class: 'bloque cx-tmr', 'data-t': 'f' },
        h('div', { class: 'cx-nm' }, '¡Terminaste!'),
        h('p', { class: 'sub' }, 'Ahora estira y báñate.'),
        h('div', { class: 'acciones' }, btn('Volver', 'pri', tExit)))];
    }
    var ph = h('div', { class: 'cx-ph' }), cnt = h('div', { class: 'cx-cnt' }), nm = h('div', { class: 'cx-nm' }), sd = h('div', { class: 'cx-sd' }), tm = h('div', { class: 'cx-time' }), nx = h('p', { class: 'cx-nx' });
    var bi = h('i'), tot = h('p', { class: 'k' }), wl = h('p', { class: 'cx-wl' });
    var pp = btn('Empezar', 'pri', function () { if (T.run) tPause(); else tPlay(); });
    var bt = btn('Pitidos: ' + (SND.tone ? 'sí' : 'no'), null, function () { SND.tone = !SND.tone; bt.textContent = 'Pitidos: ' + (SND.tone ? 'sí' : 'no'); bt.setAttribute('aria-pressed', SND.tone ? 'true' : 'false'); ensureAudio(); beep(880, .2); }, { 'aria-pressed': SND.tone ? 'true' : 'false' });
    var bv = btn('Voz: ' + (SND.voz ? 'sí' : 'no'), null, function () { SND.voz = !SND.voz; bv.textContent = 'Voz: ' + (SND.voz ? 'sí' : 'no'); bv.setAttribute('aria-pressed', SND.voz ? 'true' : 'false'); say('Voz activada'); }, { 'aria-pressed': SND.voz ? 'true' : 'false' });
    var puedeVib = !!navigator.vibrate;
    var bvi = btn('Vibración: ' + (puedeVib ? (SND.vib ? 'sí' : 'no') : 'no disponible'), null, function () {
      if (!puedeVib) return; SND.vib = !SND.vib; bvi.textContent = 'Vibración: ' + (SND.vib ? 'sí' : 'no'); bvi.setAttribute('aria-pressed', SND.vib ? 'true' : 'false'); vib([60]);
    }, { 'aria-pressed': puedeVib && SND.vib ? 'true' : 'false', disabled: puedeVib ? null : true });
    var salirT = 0, bs = btn('Salir', 'salir', function () {
      if (!salirT) { bs.textContent = '¿Salir? Toca otra vez'; bs.classList.add('seguro'); salirT = setTimeout(function () { salirT = 0; bs.textContent = 'Salir'; bs.classList.remove('seguro'); }, 3000); return; }
      clearTimeout(salirT); tExit();
    });
    var dial = h('div', { class: 'cx-dial' });
    dial.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="tr" cx="100" cy="100" r="88"/><circle class="ar" cx="100" cy="100" r="88" pathLength="100"/></svg>';
    dial.appendChild(tm);
    var arc = dial.querySelector('.ar');
    document.body.classList.add('enfoque');
    var card = h('section', { class: 'bloque cx-tmr', 'aria-live': 'off' }, ph, cnt, nm, sd, dial, nx,
      h('div', { class: 'barra' }, bi), tot,
      h('div', { class: 'acciones cx-ac cx-main' }, pp),
      h('div', { class: 'acciones cx-ac' }, btn('Anterior', null, function () { tGo(T.i > 0 && T.left >= T.steps[T.i].s - 2 ? T.i - 1 : T.i, false); }), btn('Saltar', null, function () { tGo(T.i + 1, false); })),
      h('div', { class: 'acciones cx-ac cx-sec' }, bt, bv, bvi, bs), wl);
    T.ui = { cnt: cnt, wl: wl, arc: arc, card: card, ph: ph, nm: nm, sd: sd, tm: tm, nx: nx, bar: bi, tot: tot, pp: pp };
    tUpd(true);wlTxt();
    return [top, card, h('p', { class: 'sub', style: 'text-align:center' }, 'Pitido en los últimos 3 segundos, tono al cambiar de ejercicio y una voz que dice qué sigue y cuándo cambiar de lado. Sube el volumen, quita el modo silencio y deja la pantalla encendida.')];
  }

  MT.registrar('cuerpo', { mod: 'cuerpo', pintar: function () {
    sync();
    var dow = F.dow(F.hoy()), hoyD = dow <= 5 ? RDAYS[dow - 1] : RDAYS[5];
    document.body.classList.toggle('enfoque', !!C.rt && !T.fin);
    if (C.rt) return h('div', { class: 'cuerpo' }, viewTimer());
    var cuerpo = C.sub === 'rec' ? viewRecetas() : C.sub === 'menu' ? viewMenu() : C.sub === 'sup' ? viewSuper() : viewRutina();
    return h('div', { class: 'cuerpo' },
      MT.cabecera('Cuerpo', 'Hoy: ' + hoyD.n + (hoyD.opt ? ' (opcional)' : ' · ' + hoyD.h)),
      MT.ui.seg([['rut', 'Rutina'], ['rec', 'Recetas'], ['menu', 'Menú'], ['sup', 'Súper']], C.sub, function (v) { C.sub = v; window.scrollTo(0, 0); }, 'Sección de Cuerpo'),
      cuerpo);
  } });

  /* Tarjetas para la pantalla Hoy: el ejercicio y la comida de hoy. */
  MT.ui.cuerpoHoy = function () {
    sync();
    var dow = F.dow(F.hoy()), i = dow - 1, rd = dow <= 5 ? RDAYS[i] : RDAYS[5], M = C.menu;
    function ver(sub) { return h('button', { type: 'button', class: 'mini', onclick: function () { C.sub = sub; MT.ir('cuerpo'); } }, 'Ver todo'); }
    var ejercicio = h.bloque(null, null, [
      h('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, h('span', { class: 'k', style: 'color:var(--ct)' }, dow <= 5 ? 'EJERCICIO DE HOY' : 'EJERCICIO OPCIONAL'), ver('rut')),
      h('p', { class: 'cx-hoyt' }, rd.n),
      h('p', { class: 'sub' }, rd.min + ' min' + (rd.opt ? ' · el día que elijas' : ' · ' + rd.h)),
      h('div', { class: 'acciones' }, btn('Temporizador', 'pri', function () { empezarTemporizador(rd.id); }))
    ], { 'data-c': 'cuerpo', class: 'bloque tinta' });
    var lineas = [['Desayuno', M.d[i], null], ['Cena', M.c[i], CENA_HR[i] ? (i >= 1 && i <= 3 ? 'recalentada ' : '') + CENA_HR[i] : null], ['Colación', M.k[i], null]]
      .filter(function (x) { return x[1]; });
    var comida = h.bloque(null, null, [
      h('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, h('span', { class: 'k', style: 'color:var(--ct)' }, 'COMIDA DE HOY'), ver('menu')),
      lineas.length ? lineas.map(function (x) { return h('div', { class: 'cx-hl' }, h('b', null, x[0]), h('span', null, RBY[x[1]].n + (x[2] ? ' · ' + x[2] : ''))); })
        : [h('p', { class: 'vacio' }, 'Aún no armas el menú de la semana.'), h('div', { class: 'acciones' }, btn('Armar menú', 'pri', function () { C.sub = 'menu'; MT.ir('cuerpo'); }))]
    ], { 'data-c': 'cuerpo', class: 'bloque tinta' });
    return [ejercicio, comida];
  };

  /* Si el módulo llegó después de pintar Hoy, repinta para mostrar las tarjetas. */
  MT.repintar();
})(globalThis.MT = globalThis.MT || {});

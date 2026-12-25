/* DonPeyote Works · todo lo que se mueve en la web. Sin librerías. */
(function () {
  'use strict';
  var H = document.documentElement, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var J = window.JUEGO, D = window.DATOS || {}, calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var es = function () { return H.lang === 'es' ? 0 : 1; }, alCambiar = [];
  var reinicia = function (el, c) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  var marca = function (lista, el) { lista.forEach(function (b) { b.setAttribute('aria-pressed', b === el); }); };
  var imagen = function (n) { var i = new Image(); i.src = 'recursos/' + n; return i; };
  var alVer = function (el, f, margen) { new IntersectionObserver(function (l) { f(l[l.length - 1].isIntersecting); }, { rootMargin: margen || '0px' }).observe(el); };

  /* Datos del archivo datos.js */
  $$('[data-dato]').forEach(function (e) {
    var k = e.dataset.dato, l = e.closest('[lang]').lang, v = D[k + '_' + l] || D[k]; if (!v) return;
    if (k === 'correo') { var a = document.createElement('a'); a.href = 'mailto:' + v; a.textContent = v; e.textContent = ''; e.appendChild(a); } else e.textContent = v;
  });
  var correos = function () {
    if (!D.correo) return; $$('[data-correo],[data-borrar]').forEach(function (a) { a.hidden = false; a.href = 'mailto:' + D.correo + '?subject=' + encodeURIComponent(a.hasAttribute('data-borrar') ? (es() ? 'Delete my data' : 'Borrar mis datos') : 'N1: SLA Survival'); });
  }; correos(); alCambiar.push(correos);
  $$('[data-red]').forEach(function (a) { var u = D[a.dataset.red]; if (u === '') a.remove(); else if (u) a.href = 'https://www.instagram.com/' + encodeURIComponent(u) + '/'; });

  /* Idioma */
  $$('.idioma').forEach(function (b) { b.onclick = function () { H.lang = es() ? 'es' : 'en'; try { localStorage.setItem('idioma', H.lang); } catch (e) { /* sin almacenamiento */ } alCambiar.forEach(function (f) { f(); }); }; });

  /* Política: el índice sigue la lectura y los enlaces directos abren el idioma correcto */
  var indice = $('.indice');
  if (indice) {
    var ancla = function () { var h = location.hash.slice(1), s = h && document.getElementById(h); if (!s) return; if ((h === 'borrar' || h === 'delete')) s = document.getElementById(es() ? 'delete' : 'borrar'); s.scrollIntoView(); };
    ancla(); addEventListener('hashchange', ancla);
    var sigue = function () { var l = H.lang, act = null; $$('article[lang=' + l + '] section').forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight * 0.35) act = s.id; }); $$('a', indice).forEach(function (a) { if (a.getAttribute('href') === '#' + act) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
    addEventListener('scroll', sigue, { passive: true }); alCambiar.push(sigue); sigue();
  }
  if (!J) return;

  /* Ascensor: la cabina baja con la página, abre en cada planta y sube otro empleado */
  var plantas = $$('.planta'), cabina = $('.cabina'), caja = $('.caja b'), pantallas = $$('[data-piso]'), ultima = -1, antes = scrollY, para;
  var ascensor = function () {
    var alto = innerHeight, y = 78 + Math.min(1, scrollY / Math.max(1, H.scrollHeight - alto)) * (alto - 78 - 138 - 14), n = 0;
    cabina.style.transform = 'translateY(' + y + 'px)';
    plantas.forEach(function (p, i) { if (p.getBoundingClientRect().top <= alto * 0.5) n = i; });
    if (n !== ultima) { ultima = n; pantallas.forEach(function (e) { e.textContent = plantas[n].dataset.p; }); caja.style.backgroundPosition = (n * 100 / 7) + '% 0'; $$('.cab nav a, .botonera a').forEach(function (a) { if (a.getAttribute('href') === '#' + plantas[n].id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
    if (scrollY !== antes) { cabina.classList.add('anda'); $('.lcd', cabina).classList.toggle('sube-a', scrollY < antes); antes = scrollY; clearTimeout(para); para = setTimeout(function () { cabina.classList.remove('anda'); }, 230); }
  };
  addEventListener('scroll', ascensor, { passive: true }); addEventListener('resize', ascensor); ascensor();
  var panel = $('.botonera'); $('.planta-b').onclick = function () { panel.showModal(); }; panel.onclick = function (e) { if (e.target === panel || e.target.closest('a,[data-cierra]')) panel.close(); };
  var suben = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { x.target.style.transitionDelay = (Array.prototype.indexOf.call(x.target.parentNode.children, x.target) * 70) + 'ms'; x.target.classList.add('ya'); suben.unobserve(x.target); } }); }, { rootMargin: '0px 0px -6% 0px' }); $$('.sube').forEach(function (e) { suben.observe(e); });
  var sello = $('.sello-dp'); alVer(sello, function (v) { if (v) reinicia(sello, 'va'); else sello.classList.remove('va'); }, '-20% 0px');

  /* Portada: el pasillo. El becario corre hacia ti y la empresa va detrás */
  (function () {
    var cv = $('#horda'), g = cv.getContext('2d'), caja = cv.parentNode, atlas = imagen('horda.webp'), yo = imagen('corre-becario.webp'), armas = imagen('armas.webp'), jefeI = imagen('jefe-ceo.webp'), muebles = imagen('pared.webp');
    /* Muebles de pared, ya renderizados desde esta misma cámara a 18 distancias: lado, ancho, fondo, fila del atlas, celda cerca (w, h), celda lejos (w, h) y recorte */
    var MUEBLES = [[-1,1.44,0.53,0,235,368,95,149,0.1768,0.2229,0.629,0.9309],[-1,0.83,0.61,370,147,228,59,92,0.3114,0.377,0.5944,0.8155],[-1,1.43,0.94,600,255,239,103,97,0.2345,0.3979,0.7252,0.8578],[-1,2.02,0.82,841,329,268,133,108,0.0902,0.4729,0.7232,0.9886],[1,1.1,0.94,1111,232,338,94,137,0.3075,0.2325,0.754,0.8828],[1,0.44,0.5,1451,117,223,47,90,0.4518,0.3941,0.6771,0.8232],[1,0.98,0.54,1676,181,332,73,134,0.3998,0.2325,0.7482,0.8713]], VENTANA = 3.8;
    var W = 0, A = 0, F = 0, cx = 0, hz = 0, CAM = 2.35, L = 3, ALTO = 4.3, recorrido = 0, t = 0, gente = [], tiros = [], hojas = [], cerrados = 0, miX = 0, quiero = 0, dispara = 1, previo = 0, viva = false, jefe = null, pista = $('.pista'), cont = $('#tickets');
    var azar = function (a, b) { return a + Math.random() * (b - a); }, px = function (x, z) { return cx + x * F / z; }, py = function (y, z) { return hz + (CAM - y) * F / z; };
    var medir = function () { var r = caja.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = r.width; A = r.height; cv.width = Math.round(W * k); cv.height = Math.round(A * k); g.setTransform(k, 0, 0, k, 0, 0); cx = W / 2; hz = A * 0.3; F = Math.min(W * (W < A * 0.8 ? 1.4 : 1.05), A * 0.95); };
    /* La horda corre en abanico y nunca llega a la pared: cada uno tiene su sitio, los de detrás ocupan el hueco del que cae */
    var FILAS = [3, 4, 5, 4, 5, 4, 3], SITIOS = [], libres = [];
    FILAS.forEach(function (n, f) { for (var i = 0; i < n; i++) { var x = (i - (n - 1) / 2) * 0.78; SITIOS.push({ x: x, z: 5.9 + f * 1.08 + x * x * 0.42, f: f }); } });
    var ultimos = [], nuevo = function (s, z) { var t; do t = Math.random() < 0.55 ? (Math.random() * 3) | 0 : 3 + ((Math.random() * 7) | 0); while (ultimos.indexOf(t) >= 0); ultimos.push(t); if (ultimos.length > 4) ultimos.shift(); return { s: s, x: SITIOS[s].x, z: z || azar(20, 27), t: t, f: azar(0, 12), v: azar(2.6, 3.6), b: azar(0, 6), k: 0 }; };
    SITIOS.forEach(function (s, i) { gente.push(nuevo(i, s.z + azar(0, 3))); });
    var avanza = function (h) { for (;;) { var f = SITIOS[h].f + 1, m = null; gente.forEach(function (e) { if (!e.k && SITIOS[e.s].f === f && (!m || Math.abs(SITIOS[e.s].x - SITIOS[h].x) < Math.abs(SITIOS[m.s].x - SITIOS[h].x))) m = e; }); if (!m) break; var q = m.s; m.s = h; h = q; } libres.push(h); };
    /* Entre puerta y ventana hay un hueco de pared: ahí van los muebles, quietos con la pared */
    var enPared = function () { var l = [], v = Math.floor(recorrido / 5), r = recorrido % 5; for (var k = 0; k < 7; k++) for (var s = -1; s <= 1; s += 2) { var z = k * 5 + r + (s < 0 ? 0.15 : 1.55), n = (((k - v) % 12) + 12) % 12; if (z < 3.5 || z > 27) continue; n = s < 0 ? [0, 1, 3, -1, 2, 1][n % 6] : [4, 1, 5, 6, -1, 5][n % 6]; if (n === 1 && s > 0) n = 5; if (n >= 0) l.push({ m: MUEBLES[n], z: z }); } return l; };
    var mueble = function (e) {
      var m = e.m, l = m[0], z = e.z, i = Math.max(0, Math.min(17, Math.round(Math.log(z / 3.6) / Math.log(1.125)))), c = i < 9, w = c ? m[4] : m[6], h = c ? m[5] : m[7], k = VENTANA * F / z, x = px(l * (L - 0.45), z) - k / 2, y = py(1.05, z) - k / 2, a = z - m[1] / 2 - 0.1, b = z + m[1] / 2 + 0.1, d = L - m[2] - 0.14;
      poli('rgba(10,30,55,.3)', [px(l * L, a), py(0, a), px(l * d, a), py(0, a), px(l * d, b), py(0, b), px(l * L, b), py(0, b)]);
      if (muebles.complete && muebles.width) g.drawImage(muebles, c ? i * (m[4] + 2) : 9 * (m[4] + 2) + (i - 9) * (m[6] + 2), m[3], w, h, x + m[8] * k, y + m[9] * k, (m[10] - m[8]) * k, (m[11] - m[9]) * k);
    };
    var poli = function (c, p) { g.fillStyle = c; g.beginPath(); for (var i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill(); };
    var pasillo = function () {
      var z0 = 1.15, z1 = 30, i, z, a, b, s, fin = [px(-L, z1), py(ALTO, z1), px(L, z1), py(0, z1)];
      g.fillStyle = '#f0d9a2'; g.fillRect(0, 0, W, A);
      poli('#fbf1da', [px(-L, z0), py(ALTO, z0), px(L, z0), py(ALTO, z0), px(L, z1), py(ALTO, z1), px(-L, z1), py(ALTO, z1)]);
      poli('#2f78b8', [px(-L, z0), py(0, z0), px(L, z0), py(0, z0), px(L, z1), py(0, z1), px(-L, z1), py(0, z1)]);
      for (i = 0; i < 15; i++) { a = i * 2 + recorrido % 4 - 2.4; if (((i % 2) + 2) % 2) continue; a = Math.max(z0, a); b = Math.max(z0, i * 2 + 2 + recorrido % 4 - 2.4); if (b > a) poli('#296ca8', [px(-L, a), py(0, a), px(L, a), py(0, a), px(L, b), py(0, b), px(-L, b), py(0, b)]); }
      g.strokeStyle = '#245f95'; g.lineWidth = 2; for (i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(px(i * L / 2, z0), py(0, z0)); g.lineTo(px(i * L / 2, z1), py(0, z1)); g.stroke(); }
      for (s = -1; s <= 1; s += 2) {
        poli('#d9713c', [px(s * L, z0), py(1.15, z0), px(s * L, z1), py(1.15, z1), px(s * L, z1), py(0, z1), px(s * L, z0), py(0, z0)]);
        for (i = 6; i >= 0; i--) { z = i * 5 + recorrido % 5 - 3.4 + (s > 0 ? 1.4 : 0); a = Math.max(z0, z); b = Math.max(z0, z + 2.1); if (b > a) { if ((i + Math.floor(recorrido / 5) * -1) % 2) poli('#8fd0ea', [px(s * L, a), py(3.3, a), px(s * L, b), py(3.3, b), px(s * L, b), py(1.6, b), px(s * L, a), py(1.6, a)]); else { poli('#14161a', [px(s * L, a), py(3.12, a), px(s * L, b), py(3.12, b), px(s * L, b), py(0, b), px(s * L, a), py(0, a)]); poli('#3f8f80', [px(s * L, a + 0.12), py(3, a + 0.12), px(s * L, b - 0.12 > a + 0.12 ? b - 0.12 : a + 0.13), py(3, b), px(s * L, b - 0.12 > a + 0.12 ? b - 0.12 : a + 0.13), py(0, b), px(s * L, a + 0.12), py(0, a + 0.12)]); } } }
        g.strokeStyle = '#14161a'; g.lineWidth = 3; g.beginPath(); g.moveTo(px(s * L, z0), py(0, z0)); g.lineTo(px(s * L, z1), py(0, z1)); g.moveTo(px(s * L, z0), py(ALTO, z0)); g.lineTo(px(s * L, z1), py(ALTO, z1)); g.stroke();
      }
      for (i = 7; i >= 0; i--) { a = Math.max(z0, i * 4 + recorrido % 4 - 3); b = Math.max(z0, a + 1.7); if (i * 4 + recorrido % 4 - 3 + 1.7 > z0) poli('#fff', [px(-0.8, a), py(ALTO, a), px(0.8, a), py(ALTO, a), px(0.8, b), py(ALTO, b), px(-0.8, b), py(ALTO, b)]); }
      g.fillStyle = '#e8b04a'; g.fillRect(fin[0], fin[1], fin[2] - fin[0], fin[3] - fin[1]); g.strokeRect(fin[0], fin[1], fin[2] - fin[0], fin[3] - fin[1]);
    };
    var sombra = function (x, z, r) { g.fillStyle = 'rgba(10,30,55,.3)'; g.beginPath(); g.ellipse(px(x, z), py(0, z), r * F / z, r * 0.3 * F / z, 0, 0, 7); g.fill(); };
    var pinta = function () {
      pasillo(); var cola = gente.concat(enPared()); if (jefe) cola.push(jefe); cola.sort(function (a, b) { return b.z - a.z; });
      cola.forEach(function (e) {
        if (e.m) { mueble(e); return; }
        var esJ = e === jefe, h = (esJ ? 3.1 : e.t === 3 || e.t === 6 || e.t === 8 ? 1.95 : 2.2) * F / e.z, w = esJ ? h * jefeI.width / Math.max(1, jefeI.height) : h * 0.8, y = py(e.y || 0, e.z) + h * 0.08, x = px(e.x, e.z);
        if (!e.k || e.y > 0) sombra(e.x, e.z, esJ ? 0.8 : 0.5); g.save(); g.translate(x, y - h * 0.5);
        if (e.k) g.rotate(e.r); else if (esJ) g.rotate(Math.sin(t * 9) * 0.05); if (e.golpe > 0) g.scale(1.12, 0.92);
        if (esJ) { if (jefeI.complete) g.drawImage(jefeI, -w / 2, -h / 2 - Math.abs(Math.sin(t * 9)) * h * 0.04, w, h); } else if (atlas.complete) g.drawImage(atlas, ((e.f | 0) % 12) * 160, e.t * 200, 160, 200, -w / 2, -h / 2, w, h);
        g.restore();
      });
      if (yo.complete) { var z = 4.4, h = 2.35 * F / z, w = h * 360 / 440, f = ((t * 17) | 0) % 12; sombra(miX, z, 0.55); g.drawImage(yo, (f % 6) * 360, ((f / 6) | 0) * 440, 360, 440, px(miX, z) - w / 2, py(0, z) - h * 0.88, w, h); }
      tiros.forEach(function (q) { var m = 0.95 * F / q.z; g.save(); g.translate(px(q.x, q.z), py(q.y, q.z)); g.rotate(q.r); if (armas.complete) g.drawImage(armas, q.a * 224, 0, 224, 224, -m / 2, -m / 2, m, m); g.restore(); });
      hojas.forEach(function (h) { var m = 0.32 * F / h.z; g.save(); g.translate(px(h.x, h.z), py(h.y, h.z)); g.rotate(h.r); g.scale(1, Math.cos(h.r * 2.3)); g.fillStyle = h.c; g.fillRect(-m / 2, -m * 0.65, m, m * 1.3); g.strokeStyle = '#14161a'; g.lineWidth = 1.5; g.strokeRect(-m / 2, -m * 0.65, m, m * 1.3); g.restore(); });
    };
    var lanza = function (e) { if (!e || e.k || e.marca > 1) return; if (e !== jefe) e.marca = (e.marca || 0) + 1; tiros.push({ x: miX, y: 1.5, z: 4.4, r: 0, a: [0, 1, 2, 3, 5][(Math.random() * 5) | 0], o: e, s: 0 }); };
    var papel = function (e, n) { for (var i = 0; i < n; i++) hojas.push({ x: e.x, y: 1.3, z: e.z, vx: azar(-2.4, 2.4), vy: azar(2.5, 6), r: azar(0, 6), vr: azar(-7, 7), c: ['#fff', '#ffe27a', '#fff', '#ff9d8c'][i % 4] }); };
    var cae = function (e) { if (e.s >= 0) avanza(e.s); e.k = 1; e.y = 0.1; e.vy = azar(5, 8); e.vx = azar(-1.6, 1.6); e.r = 0; e.vr = azar(-9, 9); papel(e, W < 420 ? 4 : 6); cerrados++; cont.textContent = ('00' + cerrados).slice(-Math.max(3, String(cerrados).length)); };
    var paso = function (dt) {
      t += dt; recorrido += dt * 5.2; miX += (quiero - miX) * Math.min(1, dt * 5); if (!raton) quiero = Math.sin(t * 0.75) * 1.15;
      gente.forEach(function (e) { e.f += dt * 16; if (e.k) { e.vy -= 17 * dt; e.y += e.vy * dt; e.x = Math.max(-1.9, Math.min(1.9, e.x + e.vx * dt)); e.r += e.vr * dt; e.z += 4 * dt; } else { var s = SITIOS[e.s], q = s.z + Math.sin(t * 1.3 + e.b) * 0.14; e.z += Math.max(-e.v * dt, Math.min(1.4 * dt, q - e.z)); e.x += (Math.max(-1.62, Math.min(1.62, s.x + miX * 0.22 + Math.sin(t * 1.7 + e.b) * 0.05)) - e.x) * Math.min(1, dt * 2.6); } });
      gente = gente.filter(function (e) { if (!e.k || e.y > 0) return true; papel(e, 3); return false; }); while (libres.length) gente.push(nuevo(libres.pop()));
      if (!jefe && cerrados && cerrados % 30 === 0) { jefe = { x: 0, z: 26, vida: 8, golpe: 0, ultimo: cerrados }; cerrados++; } if (jefe) { jefe.golpe -= dt; if (!jefe.k) { jefe.z += (7.4 - jefe.z) * dt * 0.6; jefe.x = Math.sin(t * 0.9) * 0.8; } else { jefe.vy -= 17 * dt; jefe.y += jefe.vy * dt; jefe.r += 6 * dt; if (jefe.y < 0) { papel(jefe, 14); jefe = null; } } }
      dispara -= dt; if (dispara < 0) { dispara = 0.62; var c = jefe && !jefe.k && jefe.z < 12 && Math.random() < 0.4 ? jefe : gente.filter(function (e) { return !e.k && !e.marca && e.z < 14; }).sort(function (a, b) { return a.z - b.z; })[0]; lanza(c); }
      tiros = tiros.filter(function (q) { var o = q.o; q.s += dt * 3.1; q.r += dt * 16; var k = Math.min(1, q.s); q.x += (o.x - q.x) * k * 0.45; q.z += (o.z - q.z) * k * 0.45; q.y = 1.4 + Math.sin(k * 3.1) * 0.9; if (k < 1) return true; if (o === jefe && !o.k) { o.vida--; o.golpe = 0.1; papel(o, 3); if (o.vida <= 0) { cae(o); papel(o, 16); } } else if (!o.k) cae(o); return false; });
      hojas = hojas.filter(function (h) { h.vy -= 9 * dt; h.x = Math.max(-2.8, Math.min(2.8, h.x + h.vx * dt)); h.y += h.vy * dt; h.r += h.vr * dt; h.z += dt * 2.5; return h.y > 0; });
    };
    var raton = false, toca = function (e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, mejor = null, d = 1e9;
      gente.concat(jefe || []).forEach(function (o) { if (o.k) return; var h = 2.2 * F / o.z, q = Math.hypot(px(o.x, o.z) - x, (py(0, o.z) - h / 2 - y) * 0.7); if (q < d) { d = q; mejor = o; } });
      if (mejor) { mejor.marca = 0; lanza(mejor); } pista.classList.add('fuera'); if (calma) { if (mejor && mejor !== jefe) { cae(mejor); gente.splice(gente.indexOf(mejor), 1); tiros = []; hojas = []; while (libres.length) { var u = libres.pop(); gente.push(nuevo(u, SITIOS[u].z)); } } pinta(); }
    };
    caja.addEventListener('pointerdown', toca); caja.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; raton = true; var r = cv.getBoundingClientRect(); quiero = Math.max(-1.3, Math.min(1.3, (e.clientX - r.left - W / 2) / F * 4.4)); }); caja.addEventListener('pointerleave', function () { raton = false; });
    var bucle = function (ms) { if (!viva) return; var dt = Math.min(0.05, (ms - previo) / 1000 || 0); previo = ms; paso(dt); pinta(); requestAnimationFrame(bucle); };
    medir(); addEventListener('resize', function () { medir(); pinta(); });
    if (calma) { [atlas, yo, armas, muebles].forEach(function (i) { i.onload = pinta; }); pinta(); return; }
    alVer(cv, function (v) { if (v && !viva) { viva = true; previo = performance.now(); requestAnimationFrame(bucle); } else if (!v) viva = false; });
  })();

  /* Cómo se juega: tres clips reales dentro del móvil */
  (function () {
    var v = $('#clip'), pasos = $$('.paso'), i = 0, vueltas = 0, manual = false, visto = false, movil = $('.movil');
    var pon = function (n, mueve) { i = n; vueltas = 0; marca(pasos, pasos[n]); var f = 'recursos/clip-' + pasos[n].dataset.clip + '-' + H.lang; v.poster = f + '.jpg'; if (visto) { v.src = f + '.mp4'; if (!calma) v.play().catch(function () {}); else v.controls = true; } $$('.paso i').forEach(function (b) { b.style.transform = 'scaleX(0)'; }); if (mueve && innerWidth <= 860) movil.scrollIntoView({ block: 'center', behavior: calma ? 'auto' : 'smooth' }); };
    pasos.forEach(function (p, n) { p.onclick = function () { manual = true; pon(n, true); }; });
    v.onended = function () { vueltas++; if (vueltas < 2 || manual) v.play().catch(function () {}); else pon((i + 1) % 3); };
    v.ontimeupdate = function () { if (v.duration) $('i', pasos[i]).style.transform = 'scaleX(' + (manual ? v.currentTime / v.duration : (vueltas + v.currentTime / v.duration) / 2) + ')'; };
    alVer(movil, function (x) { if (x && !visto) { visto = true; pon(i); } else if (visto && !calma) { if (x) v.play().catch(function () {}); else v.pause(); } }, '200px'); alCambiar.push(function () { pon(i); }); pon(0);
    if (!calma) $('#turno').addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = movil.getBoundingClientRect(); movil.style.setProperty('--ry', Math.max(-16, Math.min(16, (e.clientX - r.left - r.width / 2) / 34)) + 'deg'); movil.style.setProperty('--rx', Math.max(-9, Math.min(9, -(e.clientY - r.top - r.height / 2) / 50)) + 'deg'); });
  })();

  /* Mapas: cambiar de cámara */
  (function () {
    var sec = $('#mapas'), v = $('#camara'), b = $$('.canales button'), nieve = $('.nieve'), jefe = $('.jefe'), act = 0, visto = false;
    var pon = function (n) { act = n; var m = J.mapas[n]; marca(b, b[n]); sec.style.setProperty('--fondo', m.c); v.poster = 'recursos/mapa-' + m.id + '.jpg'; v.setAttribute('aria-label', m.n[es()]); if (visto && !calma) { v.src = 'recursos/mapa-' + m.id + '.mp4'; v.play().catch(function () {}); } $('.sello', sec).textContent = 'CAM ' + (n + 1); $('.mapa', sec).innerHTML = m.h; $('img', jefe).src = 'recursos/jefe-' + m.jefe + '.webp'; reinicia(jefe, 'entra'); reinicia(nieve, 'va'); };
    nieve.addEventListener('animationend', function () { nieve.classList.remove('va'); });
    b.forEach(function (x, n) { x.onclick = function () { pon(n); if (innerWidth <= 860) $('.monitor').scrollIntoView({ block: 'center', behavior: calma ? 'auto' : 'smooth' }); }; });
    sec.style.setProperty('--fondo', J.mapas[0].c); alVer(v, function (x) { if (x && !visto) { visto = true; if (!calma) { v.src = 'recursos/mapa-' + J.mapas[act].id + '.mp4'; v.play().catch(function () {}); } } else if (visto && !calma) { if (x) v.play().catch(function () {}); else v.pause(); } }, '200px');
  })();

  /* Plantilla: modelo giratorio y credencial */
  (function () {
    var cv = $('#giro'), g = cv.getContext('2d'), foto = $('.foto'), rr = $('.rrhh'), b = $$('.lista button'), cred = $('.credencial'), hojas = {}, act = 0, a = 1, viva = false, agarra = null, prev = 0, vel = 0, espera = 0;
    var pinta = function () { var i = hojas[act]; if (!i || !i.complete || !i.width) return; var f = ((Math.floor(a) % 36) + 36) % 36; g.clearRect(0, 0, 340, 460); g.drawImage(i, (f % 6) * 340, ((f / 6) | 0) * 460, 340, 460, 0, 0, 340, 460); };
    var pide = function (n) { if (!hojas[n]) { hojas[n] = imagen('giro-' + J.gente[n].id + '.webp'); hojas[n].onload = function () { if (n === act) pinta(); }; } };
    var pon = function (n) { act = n; pide(n); marca(b, b[n]); rr.style.setProperty('--c', J.gente[n].c); cv.setAttribute('aria-label', J.gente[n].n[es()]); cred.innerHTML = J.gente[n].h; reinicia(cred, 'mece'); if (!calma) vel = 46; else a = 1; pinta(); };
    b.forEach(function (x, n) { x.onclick = function () { pon(n); if (innerWidth <= 860) foto.scrollIntoView({ block: 'center', behavior: calma ? 'auto' : 'smooth' }); }; x.onpointerenter = function () { pide(n); }; });
    foto.addEventListener('pointerdown', function (e) { agarra = [e.clientX, a]; vel = 0; foto.setPointerCapture(e.pointerId); }); foto.addEventListener('pointermove', function (e) { if (agarra) { a = agarra[1] - (e.clientX - agarra[0]) / 11; pinta(); } });
    ['pointerup', 'pointercancel'].forEach(function (n) { foto.addEventListener(n, function () { agarra = null; espera = 1.6; }); });
    var bucle = function (ms) { if (!viva) return; var dt = Math.min(0.05, (ms - prev) / 1000 || 0); prev = ms; if (!agarra) { espera -= dt; vel += ((espera > 0 ? 0 : 5) - vel) * Math.min(1, dt * 3.4); a += vel * dt; pinta(); } requestAnimationFrame(bucle); };
    alVer(foto, function (v) { if (v) { pide(act); if (!viva && !calma) { viva = true; prev = performance.now(); requestAnimationFrame(bucle); } } else viva = false; }, '300px');
  })();

  /* Almacén: la cinta transportadora no para hasta que tocas algo */
  (function () {
    var cinta = $('.cinta'), ul = $('ul', cinta), et = $('.etiqueta'), vivo = false, quieto = false, hasta = 0, x = 0, prev = 0, n = J.armas.length;
    $$('li', ul).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $('button', c).tabIndex = -1; $('button', c).setAttribute('aria-pressed', 'false'); ul.appendChild(c); });
    var b = $$('button', ul), mitad = function () { return b[n].parentNode.offsetLeft - b[0].parentNode.offsetLeft; }, av = function () { ul.parentNode.style.setProperty('--av', (-ul.scrollLeft % 42) + 'px'); };
    b.forEach(function (x) { x.onclick = function () { var i = +x.dataset.a, a = J.armas[i], s = $('.arma', et); b.forEach(function (o) { o.setAttribute('aria-pressed', +o.dataset.a === i); }); s.style.setProperty('--x', i % 7); s.style.setProperty('--y', (i / 7) | 0); $('h3', et).innerHTML = '<span lang="es"></span><span lang="en"></span>'; $('p', et).innerHTML = '<span lang="es"></span><span lang="en"></span>'; [0, 1].forEach(function (l) { $('h3', et).children[l].textContent = a.n[l]; $('p', et).children[l].textContent = a.d[l]; }); reinicia(et, 'pega'); hasta = performance.now() + 5000; }; });
    ul.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') quieto = true; }); ul.addEventListener('pointerleave', function () { quieto = false; x = ul.scrollLeft; }); ul.addEventListener('focusin', function () { hasta = performance.now() + 5000; }); ['touchstart', 'touchmove', 'wheel'].forEach(function (e) { ul.addEventListener(e, function () { hasta = performance.now() + 3500; }, { passive: true }); });
    ul.addEventListener('scroll', av, { passive: true });
    var bucle = function (ms) { if (!vivo) return; var dt = Math.min(0.05, (ms - prev) / 1000 || 0); prev = ms; if (!quieto && ms > hasta) { x += dt * 58; if (x >= mitad()) x -= mitad(); ul.scrollLeft = x; } else x = ul.scrollLeft; requestAnimationFrame(bucle); };
    if (!calma) alVer(cinta, function (v) { if (v && !vivo) { vivo = true; prev = performance.now(); x = ul.scrollLeft; requestAnimationFrame(bucle); } else if (!v) vivo = false; });
  })();

  /* Archivo: cajones */
  $$('.cajon > button').forEach(function (b) { b.onclick = function () { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); }; });
})();

/* simulador.js — desenho e controles. A conta fica em tornozelo.js; os textos, em textos.js. */
(function () {
  'use strict';
  var T = window.Tornozelo, G = T.G, Q = new URLSearchParams(location.search), GR = Math.PI / 180;
  var lang = TEXTOS[Q.get('lang')] ? Q.get('lang') : 'pt', X = TEXTOS[lang], $ = function (i) { return document.getElementById(i); };
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  document.title = X.nome + ' · ' + X.simulador;
  document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = X[e.getAttribute('data-t')]; });
  $('guia').textContent = X.guia; $('guia').href = '../guia/' + (lang === 'pt' ? '' : lang + '/');
  if (Q.get('limpo') === '1') document.body.classList.add('limpo');

  var CAM = { iso: [-0.62, 0.20], frente: [0, 0.10], lado: [-Math.PI / 2, 0.04] };
  var S = { serial: Q.get('modo') === 'serial', a: +(Q.get('a') || 0), b: +(Q.get('b') || 0), cam: (CAM[Q.get('vista')] || CAM.iso).slice(), alvo: null, venceu: false, anim: null };
  var RAMPA = { ponta: -12 * GR, lado: 9 * GR }, reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var semFrase = Q.get('frase') === '0';

  /* ---------- estado do pé ---------- */
  function pe() {
    if (S.serial) return { ponta: S.a * GR, lado: S.b * GR };
    return T.pePara(S.a * GR, S.b * GR) || { ponta: 0, lado: 0 };
  }

  /* ---------- 3D simples: câmera, faces planas, pinta de trás para a frente ---------- */
  var cv = $('c'), cx = cv.getContext('2d'), W, H, esc, faces;
  function proj(p) { /* câmera olha para o robô de frente (x+) e gira em volta do eixo z */
    var c = Math.cos(S.cam[0]), s = Math.sin(S.cam[0]), ce = Math.cos(S.cam[1]), se = Math.sin(S.cam[1]);
    var x = p[0] * c - p[1] * s, y = p[0] * s + p[1] * c, z = p[2] - 0.165;
    var f = x * ce + z * se, u = z * ce - x * se, k = 1.6 / (1.6 - f);
    return [W / 2 + y * esc * k, H * CY - u * esc * k, f];
  }
  var CY = 0.53;
  function face(ps, cor, borda) {
    var q = ps.map(proj), d = 0; q.forEach(function (v) { d += v[2]; });
    var a = ps[0], b = ps[1], c = ps[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(n[0], n[1], n[2]) || 1;
    var luz = 0.55 + 0.45 * Math.abs((n[0] * 0.55 + n[1] * 0.35 + n[2] * 0.76) / L);
    faces.push({ q: q, d: d / q.length, cor: 'rgb(' + cor.map(function (k) { return Math.round(k * luz); }) + ')', borda: borda });
  }
  function prisma(base, topo, cor) {
    var n = base.length, i; face(base, cor); face(topo, cor);
    for (i = 0; i < n; i++) face([base[i], base[(i + 1) % n], topo[(i + 1) % n], topo[i]], cor);
  }
  function caixa(x0, x1, y0, y1, z0, z1, cor, m) {
    m = m || function (p) { return p; };
    var b = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]].map(m), t = [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]].map(m);
    prisma(b, t, cor);
  }
  function cilindroY(x, z, r, y0, y1, cor, m) {
    m = m || function (p) { return p; };
    var a = [], b = [], i, t; for (i = 0; i < 24; i++) { t = i / 24 * 2 * Math.PI; a.push(m([x + r * Math.cos(t), y0, z + r * Math.sin(t)])); b.push(m([x + r * Math.cos(t), y1, z + r * Math.sin(t)])); }
    prisma(a, b, cor);
  }
  function cilindroX(y, z, r, x0, x1, cor, m) {
    cilindroY(y, z, r, x0, x1, cor, function (p) { var q = [p[1], p[0], p[2]]; return m ? m(q) : q; });
  }
  var traços;
  function linha(a, b, cor, larg) { traços.push({ a: a, b: b, cor: cor, l: larg }); }
  var CA = '#5eead4', CB = '#6C67BD', RA = [70, 190, 172], RB = [226, 184, 30], METAL = [176, 182, 194], ESCURO = [58, 62, 74], SOLA = [112, 120, 140];

  function desenha() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    esc = Math.min(H / 0.68, W / 0.42); faces = []; traços = [];
    var p = pe(), m = function (v) { return T.gira(v, p.ponta, p.lado); };

    if (S.alvo) { /* rampa: plano com a inclinação pedida, logo abaixo da sola */
      var n = function (v) { return T.gira(v, S.alvo.ponta, S.alvo.lado); };
      caixa(-0.10, 0.19, -0.105, 0.105, -0.083, -0.070, S.venceu ? [60, 200, 120] : [232, 140, 40], n);
    }
    /* canela e joelho */
    caixa(-0.020, 0.012, -0.017, 0.017, 0.040, 0.385, METAL);
    caixa(-0.012, 0.012, 0.027, 0.033, -0.010, 0.046, METAL); caixa(-0.012, 0.012, -0.033, -0.027, -0.010, 0.046, METAL); caixa(-0.020, 0.012, -0.033, 0.033, 0.040, 0.050, METAL);
    caixa(-0.045, 0.045, -0.050, 0.050, 0.372, 0.425, ESCURO);
    /* pé */
    var perfil = [[-0.075, -0.062], [0.165, -0.062], [0.165, -0.050], [0.075, -0.028], [-0.075, -0.028]];
    prisma(perfil.map(function (q) { return m([q[0], -0.047, q[1]]); }), perfil.map(function (q) { return m([q[0], 0.047, q[1]]); }), SOLA);
    [-1, 1].forEach(function (s) { face([[-0.05, s * 0.0475, -0.049], [0.10, s * 0.0475, -0.049], [0.10, s * 0.0475, -0.044], [-0.05, s * 0.0475, -0.044]].map(m), [250, 160, 40]); });
    caixa(-0.022, 0.022, -0.012, 0.012, -0.030, 0.004, METAL, m);
    /* junta universal */
    if (S.serial) {
      cilindroY(0, 0.012, 0.034, -0.040, 0.040, RA);                       /* motor da ponta, no tornozelo */
      cilindroX(0, -0.012, 0.024, -0.075, -0.030, RB, m);                   /* motor do lado, no pé */
    } else {
      cilindroY(0, 0.006, 0.013, -0.026, 0.026, ESCURO);
      cilindroX(0, 0, 0.009, -0.026, 0.026, METAL, m);
      [[1, S.a, RA, CA], [-1, S.b, RB, CB]].forEach(function (k) {
        var s = k[0], ang = k[1] * GR, a = T.pontaManivela(s, ang), b = m(T.presoNoPe(s)), eixo = [0, s * G.lado, G.altMotor];
        cilindroY(0, G.altMotor, 0.032, s * 0.019, s * 0.043, k[2]);
        caixa(G.frente - 0.008, G.frente + 0.008, s * G.lado - 0.006, s * G.lado + 0.006, -0.030, G.zPe, METAL, m);
        linha(eixo, a, '#e8eaf0', 7); linha(a, b, k[3], 6);
      });
    }
    faces.sort(function (u, v) { return u.d - v.d; }).forEach(function (f) {
      cx.beginPath(); f.q.forEach(function (q, i) { cx[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); cx.closePath();
      cx.fillStyle = f.cor; cx.strokeStyle = f.cor; cx.lineWidth = 0.8; cx.fill(); cx.stroke();
    });
    var u = esc / 1000; cx.lineCap = 'round';
    traços.forEach(function (t) {
      var a = proj(t.a), b = proj(t.b);
      cx.strokeStyle = 'rgba(5,10,20,.55)'; cx.lineWidth = (t.l + 4) * u; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
      cx.strokeStyle = t.cor; cx.lineWidth = t.l * u; cx.stroke();
      [a, b].forEach(function (q) { cx.fillStyle = t.cor; cx.beginPath(); cx.arc(q[0], q[1], 7 * u, 0, 7); cx.fill(); cx.fillStyle = '#0c1322'; cx.beginPath(); cx.arc(q[0], q[1], 3 * u, 0, 7); cx.fill(); });
    });
    rotulos(u, m);
    cv.setAttribute('aria-label', $('frase').textContent);
  }
  function seta(x, y, dir, cor, u) {
    var h = 46 * u; cx.strokeStyle = cor; cx.fillStyle = cor; cx.lineWidth = 6 * u; cx.beginPath(); cx.moveTo(x, y - dir * h / 2); cx.lineTo(x, y + dir * h / 2); cx.stroke();
    cx.beginPath(); cx.moveTo(x - 13 * u, y + dir * h / 2); cx.lineTo(x + 13 * u, y + dir * h / 2); cx.lineTo(x, y + dir * (h / 2 + 20 * u)); cx.fill();
  }
  function rotulos(u, m) {
    if (Q.get('rotulo') === '0') return;
    var tam = Math.max(13, 23 * u); cx.font = '800 ' + tam + 'px Sora, sans-serif'; cx.textBaseline = 'middle';
    function txt(p, t, cor, dx, dy) { var q = proj(p), w = cx.measureText(t).width; var x = q[0] + dx * u; if (dx < 0) x -= w; x = Math.max(6, Math.min(W - w - 6, x)); var y = q[1] + (dy || 0) * u;
      cx.lineWidth = tam / 4; cx.strokeStyle = 'rgba(5,10,20,.85)'; cx.lineJoin = 'round'; cx.strokeText(t, x, y); cx.fillStyle = cor; cx.fillText(t, x, y); }
    var vira = Math.cos(S.cam[0]) < -0.01 ? -1 : 1;
    if (S.serial) { txt([0, 0.04, 0.012], X.motorPonta, CA, 40, -28); txt(m([-0.05, 0, -0.012]), X.motorLado, CB, -70, 10); return; }
    txt([0, 0.05, G.altMotor], X.motor + ' A', CA, 34 * vira, -34); txt([0, -0.05, G.altMotor], X.motor + ' B', CB, -34 * vira, -34);
    [[1, S.a, CA], [-1, S.b, CB]].forEach(function (k) { if (Math.abs(k[1]) < 3) return; var q = proj([0.05, k[0] * G.lado, 0.17]); seta(q[0] + k[0] * vira * 38 * u, q[1], k[1] > 0 ? 1 : -1, k[2], u); });
  }

  /* ---------- textos e painéis ---------- */
  function n1(v) { var t = Math.abs(v) < 0.05 ? '0' : v.toFixed(1); return lang === 'en' ? t : t.replace('.', ','); }
  function fraseDe() {
    if (S.alvo) return S.venceu ? X.fVenceu : X.fAlvo;
    if (S.serial) return X.fSerial;
    var a0 = Math.abs(S.a) < 0.5, b0 = Math.abs(S.b) < 0.5;
    if (a0 && b0) return X.fParado;
    if (a0 || b0) return X.fUm;
    if (S.a * S.b > 0 && Math.abs(S.a - S.b) <= 3) return S.a > 0 ? X.fEmpurra : X.fPuxa;
    if (S.a * S.b < 0 && Math.abs(S.a + S.b) <= 6) return X.fOposto;
    return X.fMistura;
  }
  function barra(nome, v, max, txt, cor) { return '<div class="barra"><span>' + nome + '</span><span><i style="width:' + Math.max(1, v / max * 100).toFixed(1) + '%;background:' + cor + '"></i></span><b>' + txt + '</b></div>'; }
  function pinta() {
    var p = pe(), P = p.ponta / GR, L = p.lado / GR;
    if (S.alvo) { var d = Math.max(Math.abs(p.ponta - S.alvo.ponta), Math.abs(p.lado - S.alvo.lado)) / GR; S.venceu = d < 1.5; $('alvo').textContent = S.venceu ? X.alvoOk : X.alvoFalta.replace('{p}', n1(Math.abs(p.ponta - S.alvo.ponta) / GR)).replace('{l}', n1(Math.abs(p.lado - S.alvo.lado) / GR)); }
    else $('alvo').textContent = X.alvoIdle;
    $('sa').value = S.a; $('sb').value = S.b; $('oa').textContent = Math.round(S.a) + '°'; $('ob').textContent = Math.round(S.b) + '°';
    $('la').textContent = S.serial ? X.motorPonta : X.motor + ' A'; $('lb').textContent = S.serial ? X.motorLado : X.motor + ' B';
    $('vp').textContent = n1(Math.abs(P)) + '°'; $('tp').textContent = Math.abs(P) < 0.05 ? X.reto : P > 0 ? X.desce : X.sobe;
    $('vl').textContent = n1(Math.abs(L)) + '°'; $('tl').textContent = Math.abs(L) < 0.05 ? X.reto : L > 0 ? X.paraA : X.paraB;
    $('mP').setAttribute('aria-pressed', !S.serial); $('mS').setAttribute('aria-pressed', S.serial);
    var is = T.inerciaMotores(1, true), ip = T.inerciaMotores(1, false);
    $('peso').innerHTML = barra(X.paralelo, ip, is, Math.round(ip / is * 100) + '%', S.serial ? '#4b5563' : '#5eead4') + barra(X.serial, is, is, '100%', S.serial ? '#6C67BD' : '#4b5563');
    var e = S.serial ? [1, 0] : T.esforco(p.ponta, p.lado, 1, 0), s = Math.abs(e[0]) + Math.abs(e[1]);
    $('forca').innerHTML = barra(S.serial ? X.motorPonta : X.motor + ' A', Math.abs(e[0]) / s, 1, Math.round(Math.abs(e[0]) / s * 100) + '%', CA) + barra(S.serial ? X.motorLado : X.motor + ' B', Math.abs(e[1]) / s, 1, Math.round(Math.abs(e[1]) / s * 100) + '%', CB);
    $('notaForca').textContent = S.serial ? X.forcaS : X.forcaP;
    $('frase').textContent = semFrase ? '' : fraseDe();
    desenha();
  }

  /* ---------- controles ---------- */
  function vai(a, b, ms) {
    cancelAnimationFrame(S.anim); if (reduz) { S.a = a; S.b = b; return pinta(); }
    var a0 = S.a, b0 = S.b, t0 = performance.now(); ms = ms || 700;
    (function passo(t) { var k = Math.min(1, Math.max(0, (t - t0) / ms)); k = k * k * (3 - 2 * k); S.a = a0 + (a - a0) * k; S.b = b0 + (b - b0) * k; pinta(); if (k < 1) S.anim = requestAnimationFrame(passo); })(t0);
  }
  function resolve(alvo) { if (S.serial) return [alvo.ponta / GR, alvo.lado / GR]; return T.motoresPara(alvo.ponta, alvo.lado).map(function (v) { return v / GR; }); }
  $('sa').oninput = function () { cancelAnimationFrame(S.anim); S.a = +this.value; pinta(); };
  $('sb').oninput = function () { cancelAnimationFrame(S.anim); S.b = +this.value; pinta(); };
  function modo(s) { S.serial = s; atalhos(); vai(0, 0, 1); }
  $('mP').onclick = function () { modo(false); }; $('mS').onclick = function () { modo(true); };
  function atalhos() {
    var l = S.serial ? [[X.sPonta, 20, 0], [X.sLado, 0, 20], [X.bZera, 0, 0]] : [[X.bEmp, 25, 25], [X.bPux, -25, -25], [X.bOpo, 25, -25], [X.bZera, 0, 0]];
    $('atalhos').innerHTML = ''; l.forEach(function (k) { var b = document.createElement('button'); b.textContent = k[0]; b.onclick = function () { S.alvo = null; S.venceu = false; vai(k[1], k[2]); }; $('atalhos').appendChild(b); });
  }
  $('desafio').onclick = function () { S.alvo = RAMPA; S.venceu = false; vai(0, 0); };
  $('resolve').onclick = function () { S.alvo = RAMPA; var m = resolve(RAMPA); vai(m[0], m[1], 1100); };
  $('vistas').onclick = function (e) { var v = e.target.getAttribute('data-v'); if (v) { S.cam = CAM[v].slice(); pinta(); } };
  var arr = null; cv.onpointerdown = function (e) { arr = [e.clientX, e.clientY, S.cam[0], S.cam[1]]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = function (e) { if (!arr) return; S.cam = [arr[2] + (e.clientX - arr[0]) / 160, Math.max(-0.1, Math.min(0.9, arr[3] + (e.clientY - arr[1]) / 220))]; pinta(); };
  cv.onpointerup = cv.onpointercancel = function () { arr = null; };

  /* ---------- demonstração: ?demo=ponta|lado|mistura|rampa|serial ; quadro(t) desenha o segundo t (gravação de tela) ---------- */
  function onda(t, per) { return Math.sin(t / per * 2 * Math.PI); }
  var DEMO = {
    ponta: function (t) { S.a = S.b = 27 * onda(t, 4); },
    lado: function (t) { S.a = 27 * onda(t, 4); S.b = -S.a; },
    mistura: function (t) { S.a = 26 * onda(t, 4); S.b = 26 * onda(t + 1.1, 5.2); },
    serial: function (t) { S.serial = true; var c = t % 8; S.a = c < 4 ? 20 * onda(c, 4) : 0; S.b = c < 4 ? 0 : 20 * onda(c, 4); },
    rampa: function (t) { S.alvo = RAMPA; var m = resolve(RAMPA), k = Math.max(0, Math.min(1, (t - 3.2) / 1.2)); k = k * k * (3 - 2 * k);
      var ea = t < 3.2 ? 22 * onda(t, 3.2) : 0, eb = t < 3.2 ? 18 * onda(t + 0.8, 2.6) * Math.min(1, (3.2 - t)) : 0; S.a = ea + m[0] * k; S.b = eb + m[1] * k; }
  };
  window.quadro = function (t) { DEMO[Q.get('demo') || 'ponta'](t); pinta(); };
  atalhos(); if (Q.get('desafio')) S.alvo = RAMPA; if (Q.get('desafio') === '2') { var m0 = resolve(RAMPA); S.a = m0[0]; S.b = m0[1]; }
  pinta(); addEventListener('resize', pinta); if (document.fonts) document.fonts.ready.then(pinta);
  if (DEMO[Q.get('demo')] && !reduz && Q.get('pausa') !== '1') { var z = performance.now(); (function g(t) { window.quadro((t - z) / 1000); S.anim = requestAnimationFrame(g); })(z); }
})();

/* tornozelo.js — a conta do tornozelo paralelo (modelo simplificado, ARCKHÉ AI).
 *
 * Eixos: x = para a frente (ponta do pé), y = para o lado do motor A, z = para cima. Origem = junta do tornozelo.
 * Medidas em metros, ângulos em radianos. As medidas são de EXEMPLO, não são de nenhum robô real.
 *
 * Cada motor gira uma manivela; a manivela puxa ou empurra uma haste rígida; a haste mexe o pé.
 * O pé está preso numa junta universal passiva: só gira para a frente/trás (ponta) e para os lados (lado).
 *   motor > 0  = empurra a haste para baixo
 *   ponta > 0  = a ponta do pé desce
 *   lado  > 0  = o lado do motor A desce
 */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f();
  else raiz.Tornozelo = f();
})(this, function () {
  'use strict';
  var G = { canela: 0.40, altMotor: 0.32, manivela: 0.040, frente: 0.055, lado: 0.050, zPe: 0.010 };
  G.haste = Math.hypot(G.frente - G.manivela, G.altMotor - G.zPe);
  var MAX_MOTOR = 30 * Math.PI / 180;

  /* ponto do pé (coordenadas do pé reto) depois de girar: primeiro o lado, depois a ponta */
  function gira(p, ponta, lado) {
    var cl = Math.cos(lado), sl = Math.sin(lado), cp = Math.cos(ponta), sp = Math.sin(ponta);
    var y = p[1] * cl + p[2] * sl, z = -p[1] * sl + p[2] * cl;
    return [p[0] * cp + z * sp, y, -p[0] * sp + z * cp];
  }
  function presoNoPe(s) { return [G.frente, s * G.lado, G.zPe]; }
  function pontaManivela(s, ang) {
    return [G.manivela * Math.cos(ang), s * G.lado, G.altMotor - G.manivela * Math.sin(ang)];
  }

  /* pé -> motores (a conta direta): devolve [A, B], ou null se a haste não alcança */
  function motoresPara(ponta, lado) {
    var r = [1, -1].map(function (s) {
      var b = gira(presoNoPe(s), ponta, lado);
      var x = b[0], y = b[1] - s * G.lado, z = b[2] - G.altMotor, R = Math.hypot(x, z);
      var k = (G.manivela * G.manivela + x * x + y * y + z * z - G.haste * G.haste) / (2 * G.manivela * R);
      return Math.abs(k) > 1 ? NaN : -Math.atan2(z, x) - Math.acos(k);
    });
    return r.some(isNaN) ? null : r;
  }

  /* quanto cada motor gira quando o pé gira um pouquinho */
  function jacobiana(ponta, lado) {
    var h = 1e-5, p1 = motoresPara(ponta + h, lado), p0 = motoresPara(ponta - h, lado),
      l1 = motoresPara(ponta, lado + h), l0 = motoresPara(ponta, lado - h);
    if (!p1 || !p0 || !l1 || !l0) return null;
    return [[(p1[0] - p0[0]) / (2 * h), (l1[0] - l0[0]) / (2 * h)], [(p1[1] - p0[1]) / (2 * h), (l1[1] - l0[1]) / (2 * h)]];
  }

  /* motores -> pé (a conta difícil): não tem fórmula pronta, o programa chuta e corrige até acertar (Newton) */
  function pePara(a, b) {
    var p = 0, l = 0, i, m, J, ea, eb, det;
    for (i = 0; i < 30; i++) {
      m = motoresPara(p, l); J = m && jacobiana(p, l);
      if (!J) return null;
      ea = a - m[0]; eb = b - m[1];
      if (Math.abs(ea) + Math.abs(eb) < 1e-10) return { ponta: p, lado: l, voltas: i };
      det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
      if (Math.abs(det) < 1e-9) return null;
      p += (J[1][1] * ea - J[0][1] * eb) / det;
      l += (-J[1][0] * ea + J[0][0] * eb) / det;
    }
    return null;
  }

  /* quanta força (torque) cada motor faz para segurar uma carga no pé */
  function esforco(ponta, lado, cargaPonta, cargaLado) {
    var J = jacobiana(ponta, lado); if (!J) return null;
    var det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    return [(J[1][1] * cargaPonta - J[1][0] * cargaLado) / det, (-J[0][1] * cargaPonta + J[0][0] * cargaLado) / det];
  }

  /* inércia só dos dois motores em volta do joelho (massa x distância ao quadrado) */
  function inerciaMotores(massa, serial) {
    var d = serial ? G.canela : G.canela - G.altMotor;
    return 2 * massa * d * d;
  }

  return { G: G, MAX_MOTOR: MAX_MOTOR, gira: gira, presoNoPe: presoNoPe, pontaManivela: pontaManivela,
    motoresPara: motoresPara, pePara: pePara, jacobiana: jacobiana, esforco: esforco, inerciaMotores: inerciaMotores };
});

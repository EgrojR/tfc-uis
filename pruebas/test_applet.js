// Verificación numérica del núcleo matemático del applet.
//   node pruebas/test_applet.js
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../index.html", "utf8");

function slice(desde, hasta) {
  const i = src.indexOf(desde), j = src.indexOf(hasta);
  if (i < 0 || j < 0 || j < i) throw new Error("marcador no encontrado: " + desde);
  let trozo = src.slice(i, j);
  const k = trozo.lastIndexOf("/* ===");          // no cortar dentro de un comentario
  if (k >= 0) trozo = trozo.slice(0, k);
  return trozo;
}
// Secciones 1 (analizador), 2 (núcleo numérico) y 3 (asignación individual).
const nucleo = slice("const FUNCS = {", "   4. ESTADO Y CONTROLES");
const N = new Function('"use strict";\n' + nucleo +
  "\nreturn {compilar,evalNum,simpsonAdapt,leerVertices,poligonal,integral,raices," +
  "areasConSigno,acumulada,cociente,movimiento,asignar,BANCO_P,BANCO_F,BANCO_M};")();
const { compilar, evalNum, leerVertices, poligonal, integral, raices, areasConSigno,
        acumulada, cociente, movimiento, asignar, BANCO_P, BANCO_F, BANCO_M } = N;

let fallos = 0, total = 0;
function ok(nombre, obtenido, esperado, tol) {
  tol = tol === undefined ? 1e-9 : tol;
  const bien = Math.abs(obtenido - esperado) <= tol;
  total++; if (!bien) fallos++;
  console.log((bien ? "  ok  " : "FALLA ") + nombre + "   obtenido=" + obtenido + "  esperado=" + esperado);
}
function cierto(nombre, cond) {
  total++; if (!cond) fallos++;
  console.log((cond ? "  ok  " : "FALLA ") + nombre);
}
const t0 = Date.now();

console.log("\n--- 1. Analizador de expresiones ---");
ok("t^2 en 3", compilar("t^2")(3), 9);
ok("2t en 3 (producto implícito)", compilar("2t")(3), 6);
ok("-t^2 en 2 (precedencia)", compilar("-t^2")(2), -4);
ok("2^3^2 (asociatividad derecha)", compilar("2^3^2")(0), 512);
ok("12sen(pi t/6) en 3", compilar("12sen(pi t/6)")(3), 12);
ok("t^2-5t+4 en 2.5", compilar("t^2-5t+4")(2.5), -2.25);
ok("la variable también puede ser x", compilar("x^2-5x+4")(2.5), -2.25);
ok("0,8(t-1)(t-3,5) con coma decimal", compilar("0,8(t-1)(t-3,5)")(2), -1.2);
ok("t²−5t+4 con signos tipográficos", compilar("t²−5t+4")(1), 0);
ok("(t-1)(t-4) en 0", compilar("(t-1)(t-4)")(0), 4);
ok("exp(-t^2) en 0", compilar("exp(-t^2)")(0), 1);
ok("evalNum('2pi')", evalNum("2pi"), 2 * Math.PI);
ok("evalNum('0,5')", evalNum("0,5"), 0.5);
try { compilar("t^^2"); cierto("detecta sintaxis inválida", false); }
catch (e) { cierto("detecta sintaxis inválida: " + e.message, true); }
try { compilar("2y"); cierto("detecta símbolo desconocido", false); }
catch (e) { cierto("detecta símbolo desconocido: " + e.message, true); }

console.log("\n--- 2. Integrales (Segundo Teorema Fundamental como referencia) ---");
ok("∫_0^5 (t^2-5t+4) dt = -5/6", integral(compilar("t^2-5t+4"), 0, 5), -5 / 6, 1e-11);
ok("∫_5^0 cambia el signo", integral(compilar("t^2-5t+4"), 5, 0), 5 / 6, 1e-11);
ok("∫_0^pi sen t dt = 2", integral(compilar("sen(t)"), 0, Math.PI), 2, 1e-10);
ok("∫_0^1 exp(-t^2) dt", integral(compilar("exp(-t^2)"), 0, 1), 0.7468241328124271, 1e-10);
ok("∫_0^6 (6t^2-42t+60) dt = 36 (cúbica exacta)", integral(compilar("6t^2-42t+60"), 0, 6), 36, 1e-10);
ok("∫_0^18 12sen(pi t/6) dt = 144/pi", integral(compilar("12sen(pi t/6)"), 0, 18), 144 / Math.PI, 1e-9);
ok("∫_0^4 sqrt(t) dt = 16/3", integral(compilar("sqrt(t)"), 0, 4), 16 / 3, 1e-7);
ok("∫_a^a = 0", integral(compilar("t"), 2, 2), 0);

console.log("\n--- 3. Gráfica poligonal: ejemplo de las notas de clase ---");
{
  const P = poligonal(leerVertices("(0,2) (1,2) (2,4) (3,0) (5,-2) (6,-2) (7,0)"));
  const g = x => integral(P.f, 0, x, P.cortes);
  ok("f(1.5) = 3", P.f(1.5), 3);
  ok("f(4) = -1", P.f(4), -1);
  cierto("f no está definida fuera de [0,7]", Number.isNaN(P.f(7.5)) && Number.isNaN(P.f(-0.1)));
  ok("g(1) = 2", g(1), 2, 1e-12);
  ok("g(2) = 5", g(2), 5, 1e-12);
  ok("g(3) = 7", g(3), 7, 1e-12);
  ok("g(4) = 6.5", g(4), 6.5, 1e-12);
  ok("g(5) = 5", g(5), 5, 1e-12);
  ok("g(6) = 3", g(6), 3, 1e-12);
  ok("g(7) = 2", g(7), 2, 1e-12);
  const r = raices(P.f, 0, 7);
  cierto("f cambia de signo solo en t = 3", r.length === 1 && Math.abs(r[0] - 3) < 1e-9);
  try { leerVertices("(0,1) (0,2)"); cierto("rechaza abscisas repetidas", false); }
  catch (e) { cierto("rechaza abscisas que no crecen", true); }
}

console.log("\n--- 4. Cambios de signo ---");
{
  const r = raices(compilar("t^2-5t+4"), 0, 5);
  cierto("t^2-5t+4 en [0,5]: raíces 1 y 4", r.length === 2 && Math.abs(r[0] - 1) < 1e-9 && Math.abs(r[1] - 4) < 1e-9);
  const r2 = raices(compilar("(t-2)^2"), 0, 5);
  cierto("(t-2)^2 toca el eje sin cambiar de signo: ninguna", r2.length === 0);
  const r3 = raices(compilar("12sen(pi t/6)"), 0, 18);
  cierto("12sen(pi t/6) en [0,18]: cambia de signo en 6 y 12", r3.length === 2 && Math.abs(r3[0] - 6) < 1e-8 && Math.abs(r3[1] - 12) < 1e-8);
  const r4 = raices(compilar("2sen(pi t/2)"), -1, 5);
  cierto("2sen(pi t/2) en [-1,5]: 0, 2 y 4", r4.length === 3 && Math.abs(r4[0]) < 1e-8 && Math.abs(r4[1] - 2) < 1e-8 && Math.abs(r4[2] - 4) < 1e-8);
}

console.log("\n--- 5. Movimiento: ejercicio R-41 de las notas, v = t^2-5t+4, s(0) = 1 ---");
{
  const M = movimiento(compilar("t^2-5t+4"), 1, 5);
  ok("desplazamiento = -5/6", M.despl, -5 / 6, 1e-10);
  ok("posición final s(5) = 1/6", M.s, 1 / 6, 1e-10);
  ok("avance = 11/3", M.avance, 11 / 3, 1e-10);
  ok("retroceso = 9/2", M.retro, 9 / 2, 1e-10);
  ok("distancia = 49/6", M.dist, 49 / 6, 1e-10);
  cierto("tres tramos: +, -, +", M.tramos.length === 3 && M.tramos[0].I > 0 && M.tramos[1].I < 0 && M.tramos[2].I > 0);
  const M2 = movimiento(compilar("t^2-5t+4"), 1, 2.5);
  ok("s(2.5) = 1 + 11/6 - (integral de 1 a 2.5)", M2.s, 1 + (2.5 ** 3 / 3 - 2.5 * 2.5 ** 2 + 4 * 2.5), 1e-10);
}

console.log("\n--- 6. Banco de movimiento: desplazamiento y distancia exactos ---");
{
  const esperado = [[8, 24], [20, 28], [9, 11], [36, 90], [32, 34], [7, 71], [-20, 28], [-9, 11]];
  BANCO_M.forEach((b, i) => {
    const M = movimiento(compilar(b.v), evalNum(b.s0), evalNum(b.T));
    ok("M" + i + " " + b.v + ": desplazamiento", M.despl, esperado[i][0], 1e-9);
    ok("M" + i + " " + b.v + ": distancia", M.dist, esperado[i][1], 1e-9);
    cierto("M" + i + ": dos cambios de sentido dentro de (0,T)", M.raices.length === 2);
  });
}

console.log("\n--- 7. Banco de gráficas poligonales: g(0), g(2), g(4), g(6), g(8) ---");
{
  const esperado = [[0, 4, 4, 0, 0], [0, -4, -4, 0, 0], [0, 0, 4, 4, 0], [0, 4, 1, -2, 2],
                    [0, -4, -1, 2, -2], [0, 3, 0, -3, 0], [0, 0, 3, 0, -4], [0, 2.5, -0.5, -0.5, 3.5]];
  const ceros = [[3, 7], [3, 7], [1, 5], [2, 6], [2, 6], [2, 6], [1, 4], [2, 5]];
  BANCO_P.forEach((txt, i) => {
    const P = poligonal(leerVertices(txt));
    [0, 2, 4, 6, 8].forEach((x, k) => ok("P" + i + ": g(" + x + ")", integral(P.f, 0, x, P.cortes), esperado[i][k], 1e-12));
    const r = raices(P.f, 0, 8);
    cierto("P" + i + ": f cambia de signo en " + ceros[i].join(" y "),
      r.length === 2 && Math.abs(r[0] - ceros[i][0]) < 1e-9 && Math.abs(r[1] - ceros[i][1]) < 1e-9);
  });
}

console.log("\n--- 8. Cociente incremental (Primer Teorema Fundamental) ---");
{
  // cociente exacto en x0 como función de h, para cada función del banco
  const exacto = [h => 3 + h, h => 12 + 6 * h + h * h, h => 2 - h, h => 3 + 2 * h + h * h / 3,
                  h => 3 - h * h, h => 2 + h + h * h / 3, h => 1 - h / 2];
  BANCO_F.forEach((b, i) => {
    const f = compilar(b.f), x0 = evalNum(b.x0);
    [1, 0.5, 0.1, 0.01, 0.001].forEach(h =>
      ok("F" + i + " " + b.f + ": cociente con h = " + h, cociente(f, x0, h), exacto[i](h), 1e-9));
    ok("F" + i + ": el cociente tiende a f(x0)", cociente(f, x0, 1e-6), f(x0), 1e-5);
    ok("F" + i + ": F(a) = 0", integral(f, evalNum(b.a), evalNum(b.a)), 0);
  });
}

console.log("\n--- 9. Malla de la función de acumulación ---");
{
  const f = compilar("t^2-5t+4"), xs = [];
  for (let i = 0; i <= 50; i++) xs.push(5 * i / 50);
  const F = acumulada(f, 2, xs);
  const Fe = x => (x ** 3 / 3 - 2.5 * x * x + 4 * x) - (8 / 3 - 10 + 8);
  let peor = 0; xs.forEach((x, i) => { peor = Math.max(peor, Math.abs(F[i] - Fe(x))); });
  ok("F en la malla coincide con la antiderivada (a = 2)", peor, 0, 1e-10);
  const A = areasConSigno(f, 0, 5);
  ok("áreas con signo: neto = pos - neg", A.neto, A.pos - A.neg, 1e-14);
}

console.log("\n--- 10. Regla de asignación ---");
{
  const k = asignar("2253767");
  cierto("índices dentro de los bancos", k.iP >= 0 && k.iP < BANCO_P.length && k.iF >= 0 && k.iF < BANCO_F.length && k.iM >= 0 && k.iM < BANCO_M.length);
  const c = 2253767;
  cierto("regla aritmética: (c div 17) mod 8, (c div 62) mod 7, (c div 29) mod 8",
    k.iP === Math.floor(c / 17) % 8 && k.iF === Math.floor(c / 62) % 7 && k.iM === Math.floor(c / 29) % 8);
  cierto("bancos: 8 gráficas, 7 funciones, 8 velocidades", BANCO_P.length === 8 && BANCO_F.length === 7 && BANCO_M.length === 8);
  const ruta = __dirname + "/asignacion.json";
  if (fs.existsSync(ruta)) {
    const ref = JSON.parse(fs.readFileSync(ruta, "utf8"));
    let iguales = 0;
    Object.keys(ref).forEach(cod => {
      const js = asignar(cod);
      if (["iP", "iF", "iM"].every(q => js[q] === ref[cod][q])) iguales++; else { fallos++; console.log("FALLA código " + cod, js, ref[cod]); }
    });
    total++;
    console.log("  ok   " + iguales + " de " + Object.keys(ref).length + " códigos coinciden con la clave del taller");
  } else {
    console.log("  --   asignacion.json no está presente (solo existe en el equipo del");
    console.log("       profesor, porque contiene códigos): comparación omitida.");
  }
}

const ms = Date.now() - t0;
cierto("todas las pruebas corren en menos de 3 s (" + ms + " ms)", ms < 3000);
console.log("\n=====================================");
console.log(fallos === 0 ? "TODAS LAS PRUEBAS PASARON (" + total + ")" : fallos + " PRUEBA(S) FALLARON de " + total);
process.exit(fallos ? 1 : 0);

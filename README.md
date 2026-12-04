# El Teorema Fundamental del Cálculo: acumulación y movimiento — applet para Cálculo II (UIS)

Applet interactivo para estudiar el **Teorema Fundamental del Cálculo** desde
dos lecturas: la **función de acumulación** `F(x) = ∫ₐˣ f(t) dt` y el
**movimiento rectilíneo** (velocidad, posición, desplazamiento y distancia
recorrida). Material de apoyo del curso Cálculo II (20253), curso de
fortalecimiento, grupo CF1, Escuela de Matemáticas, Universidad Industrial de
Santander. Es la base del **Taller 2** del curso.

**Página publicada:** https://egrojr.github.io/tfc-uis/

Es una sola página HTML, sin librerías externas ni servidor: una vez cargada
funciona sin conexión y no envía nada a ninguna parte. Se adapta a la pantalla
del teléfono.

---

## Qué hace

| Pestaña | Contenido |
|---|---|
| **Acumulación** | Se da `f` con una fórmula o con los vértices de una gráfica poligonal, se fija el límite inferior `a` y se mueve el extremo `x`. Arriba se ve el área con signo que se acumula (lo que queda sobre el eje suma, lo que queda bajo el eje resta); abajo, la gráfica de `F`. Muestra `f(x)`, `F(x)`, las áreas sobre y bajo el eje, el cociente incremental `[F(x+h) − F(x)]/h`, la franja de `x` a `x + h`, la recta secante y la recta tangente a `F`. |
| **Movimiento** | Se dan la velocidad `v(t)`, el tiempo final `T` y la posición inicial `s(0)`. Anima la partícula sobre la recta y muestra las áreas bajo la gráfica de `v`, la gráfica de `s(t)`, la de la distancia recorrida, el desplazamiento, la distancia, el avance, el retroceso y la tabla de tramos entre cambios de sentido. |
| **Mi asignación** | Con el código estudiantil genera los datos individuales de los tres ejercicios del Taller 2 y los carga en las otras pestañas con un clic. Recuerda el código y las etapas terminadas en el navegador. |
| **Guía teórica** | Función de acumulación, Primer y Segundo Teorema Fundamental, movimiento rectilíneo, sintaxis de las funciones y cómo se calculan los números. |

### Qué se quiere que se vea

- **Primer Teorema Fundamental** (`F′ = f`): el cociente incremental de `F` es
  el valor promedio de `f` en la franja de `x` a `x + h`. Con los botones
  `h = 1, 0.5, 0.1, 0.01, 0.001` la recta secante se convierte en la tangente y
  el cociente tiende a `f(x)`.
- **Lectura de la gráfica de `f`**: `F` crece donde `f > 0`, decrece donde
  `f < 0`, tiene extremos locales donde `f` cambia de signo y es cóncava hacia
  arriba donde `f` crece.
- **Segundo Teorema Fundamental** (la integral de una razón de cambio es el
  cambio neto): `∫ v dt = s(b) − s(a)` es el desplazamiento; la distancia
  recorrida es `∫ |v| dt`, y es mayor que el valor absoluto del desplazamiento
  cuando la partícula cambia de sentido.

### Sintaxis de las funciones

Operadores `+ - * / ^`, paréntesis y multiplicación implícita (`2t`, `3sen(t)`,
`t(t+1)`). La variable se puede escribir `t` o `x`. Constantes `pi`, `e`.
Funciones: `sin`/`sen`, `cos`, `tan`/`tg`, `cot`, `sec`, `csc`,
`asin`/`arcsen`, `acos`/`arccos`, `atan`/`arctan`, `sinh`/`senh`, `cosh`, `tanh`, `exp`,
`ln`, `log10`, `sqrt`, `abs`, `sign`, `floor`, `ceil`. Se acepta la coma
decimal (`0,5`). Los campos numéricos también aceptan expresiones (`pi/2`,
`sqrt(2)`). Una gráfica poligonal se da con sus vértices, en orden creciente de
abscisas: `(0,2) (1,2) (2,4) (3,0)`.

### Cómo se calculan los números

Las integrales se calculan con cuadratura adaptativa de Simpson (tolerancia
`1e-12`), partiendo el intervalo en los vértices de las gráficas poligonales;
los cambios de signo se localizan por barrido y bisección. Para polinomios de
grado menor o igual que tres y para gráficas poligonales el resultado coincide
con el exacto hasta la precisión mostrada. Son valores numéricos de referencia:
sirven para comparar, **no sustituyen el razonamiento escrito**.

---

## La asignación individual del Taller 2

La pestaña **Mi asignación** aplica una fórmula aritmética sobre el código
estudiantil `c` (no usa una lista de nombres):

| Ejercicio | Dato | Índice en el banco |
|---|---|---|
| 1. Acumular una gráfica (etapas 1 y 2) | gráfica poligonal en `[0, 8]` | `⌊c/17⌋ mod 8` |
| 2. Derivada de la función de acumulación (etapa 3) | `f`, límite inferior `a` y punto `x₀` | `⌊c/62⌋ mod 7` |
| 3. Movimiento rectilíneo (etapas 4 y 5) | `v(t)`, `T` y `s(0)` | `⌊c/29⌋ mod 8` |

Los bancos (`BANCO_P`, `BANCO_F`, `BANCO_M`) y la función `asignar` están en la
sección 3 del script de `index.html`. El código y las etapas marcadas se
guardan solo en el navegador del estudiante (`localStorage`); la página no
recibe ni envía datos.

---

## Publicarlo en GitHub Pages

1. En el repositorio, vaya a **Settings** → **Pages**.
2. En **Build and deployment → Source** elija **Deploy from a branch**; en
   **Branch** elija `main` y la carpeta `/ (root)`. Pulse **Save**.
3. Espere entre uno y dos minutos: la página queda en
   `https://TU-USUARIO.github.io/tfc-uis/`.

### Actualizar el applet más adelante

Web: abra `index.html` en GitHub → icono del lápiz → edite → **Commit changes**.
Terminal: `git add . && git commit -m "..." && git push`. En ambos casos la
página publicada se actualiza sola en un par de minutos (puede hacer falta
recargar con `Ctrl`+`F5` para saltarse la caché del navegador).

---

## El código QR

`qr/qr-applet.png` y `qr/qr-applet.svg` llevan a la página publicada. Para
regenerarlos con otra URL:

```bash
pip install segno
python3 qr/generar_qr.py https://TU-USUARIO.github.io/tfc-uis/
```

---

## Pruebas

`pruebas/test_applet.js` extrae el analizador de expresiones, el núcleo
numérico y la regla de asignación de `index.html` y los contrasta con valores
exactos: el ejemplo «la función acumulada a partir de una gráfica» de las notas
de clase, el ejercicio R-41 de movimiento rectilíneo, integrales con
antiderivada conocida, los cambios de signo, el cociente incremental, los tres
bancos de ejercicios del taller y la regla de asignación.

```bash
node pruebas/test_applet.js
```

---

## Créditos y licencia

Prof. Jorge A. Rojas G. — Escuela de Matemáticas, Universidad Industrial de
Santander. Teoría tomada de las notas de clase de Cálculo II del curso
(capítulo «Antiderivadas y la integral definida», sección «Relación entre
integración y derivación: Teorema Fundamental del Cálculo») y de R. T. Smith,
R. B. Minton y Z. A. T. Rafhi, *Cálculo. Trascendentes tempranas*, 5.ª ed.,
McGraw-Hill, 2018 (sección 4.5). Diseño del applet y verificación numérica con
asistencia del modelo Claude (Anthropic).

Código bajo licencia MIT (véase `LICENSE`).

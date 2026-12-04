const fs = require("fs");
const path = require("path");

const TABLAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const EMOJIS_TABLA = ["🍎", "⭐", "🌸", "🎈", "🍪", "🐠", "🍇", "🐶", "☀️", "🚀"];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function crearEjercicioOperacion(op, base, factor, indiceGlobal) {
  const emoji = EMOJIS_TABLA[(base - 1) % EMOJIS_TABLA.length];

  if (op === "suma") {
    const resultado = base + factor;
    return {
      id: `op-suma-${base}-${factor}-${indiceGlobal}`,
      operacion: "suma",
      tabla: base,
      expresion: `${base} + ${factor} = ${resultado}`,
      lecturaVoz: `${base} más ${factor} es igual a ${resultado}.`,
      resultado,
      emoji,
      pista: `Si tienes ${base} y sumas ${factor}, obtienes ${resultado}.`
    };
  }

  if (op === "resta") {
    const minuendo = base + factor;
    const resultado = factor;
    return {
      id: `op-resta-${base}-${factor}-${indiceGlobal}`,
      operacion: "resta",
      tabla: base,
      expresion: `${minuendo} - ${base} = ${resultado}`,
      lecturaVoz: `${minuendo} menos ${base} es igual a ${resultado}.`,
      resultado,
      emoji,
      pista: `Si a ${minuendo} le quitas ${base}, te quedan ${resultado}.`
    };
  }

  if (op === "multiplicacion") {
    const resultado = base * factor;
    return {
      id: `op-mult-${base}-${factor}-${indiceGlobal}`,
      operacion: "multiplicacion",
      tabla: base,
      expresion: `${base} × ${factor} = ${resultado}`,
      lecturaVoz: `${base} por ${factor} es igual a ${resultado}.`,
      resultado,
      emoji,
      pista: `${factor} veces el número ${base} da como resultado ${resultado}.`
    };
  }

  const dividendo = base * factor;
  const resultado = factor;
  return {
    id: `op-div-${base}-${factor}-${indiceGlobal}`,
    operacion: "division",
    tabla: base,
    expresion: `${dividendo} ÷ ${base} = ${resultado}`,
    lecturaVoz: `${dividendo} entre ${base} es igual a ${resultado}.`,
    resultado,
    emoji,
    pista: `Si repartes ${dividendo} en grupos de ${base}, obtienes ${resultado}.`
  };
}

function generarPorOperacion(op, totalPorOperacion) {
  const lista = [];
  const porTabla = totalPorOperacion / TABLAS.length; // 120 por tabla

  for (const base of TABLAS) {
    // Primero incluimos las 10 filas base (factor 1..10)
    for (let f = 1; f <= 10; f++) {
      lista.push(crearEjercicioOperacion(op, base, f, lista.length + 1));
    }

    // Completamos hasta 120 por tabla con factores variados (1..25)
    while (lista.filter((item) => item.tabla === base).length < porTabla) {
      const factor = randInt(1, 25);
      lista.push(crearEjercicioOperacion(op, base, factor, lista.length + 1));
    }
  }

  return lista;
}

const suma = generarPorOperacion("suma", 1200);
const resta = generarPorOperacion("resta", 1200);
const multiplicacion = generarPorOperacion("multiplicacion", 1200);
const division = generarPorOperacion("division", 1200);

const payload = {
  modulo: "operaciones",
  version: 1,
  preguntas: [...suma, ...resta, ...multiplicacion, ...division],
  porOperacion: {
    suma,
    resta,
    multiplicacion,
    division
  }
};

const salida = path.join(__dirname, "..", "banco-preguntas", "operaciones.json");
fs.writeFileSync(salida, JSON.stringify(payload, null, 2), "utf8");
console.log(`Generadas operaciones -> suma: ${suma.length}, resta: ${resta.length}, multiplicacion: ${multiplicacion.length}, division: ${division.length}`);
const fs = require("fs");
const path = require("path");

function obtenerNivel(indice) {
  const mod = indice % 3;
  if (mod === 0) return "basico";
  if (mod === 1) return "intermedio";
  return "avanzado";
}

function obtenerColor(nivel) {
  if (nivel === "basico") return "#42A5F5";
  if (nivel === "intermedio") return "#8E24AA";
  return "#E65100";
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function mezclar(lista) {
  const res = [...lista];
  for (let i = res.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [res[i], res[j]] = [res[j], res[i]];
  }
  return res;
}

function escalaNivel(nivel) {
  if (nivel === "basico") return 1;
  if (nivel === "intermedio") return 3;
  return 6;
}

function generarErrores(cantidad) {
  const lista = [];
  const vistos = new Set();
  let guard = 0;

  while (lista.length < cantidad && guard < cantidad * 50) {
    guard++;
    const idx = lista.length;
    const dificultad = obtenerNivel(idx);
    const escala = escalaNivel(dificultad);
    const tipo = idx % 3;

    const a = randInt(3, 12) * escala;
    const b = randInt(2, 10);
    const c = randInt(2, 8);

    let operacion = "";
    let pasos = [];
    let pasosCorrectos = [];
    let textoError = "";
    let resultado = 0;
    let explicacion = "";
    let pistaError = "";
    let voz = "";

    if (tipo === 0) {
      operacion = `${a} + ${b} × ${c}`;
      const errado = (a + b) * c;
      resultado = a + b * c;
      pasos = [
        `1) ${a} + ${b} = ${a + b}`,
        `2) ${a + b} × ${c} = ${errado}`
      ];
      pasosCorrectos = [
        `1) ${b} × ${c} = ${b * c}`,
        `2) ${a} + ${b * c} = ${resultado}`
      ];
      textoError = "Sumó antes de realizar la multiplicación";
      explicacion = `El error fue sumar primero. Debemos multiplicar ${b} × ${c} = ${b * c} y luego sumar ${a} + ${b * c} = ${resultado}.`;
      pistaError = "Recuerda: la multiplicación se resuelve antes que la suma.";
      voz = `¡Correcto! Primero multiplicamos ${b} por ${c} y después sumamos ${a}.`;
    } else if (tipo === 1) {
      operacion = `(${a} + ${b}) × ${c}`;
      const errado = a + b * c;
      resultado = (a + b) * c;
      pasos = [
        `1) ${b} × ${c} = ${b * c}`,
        `2) ${a} + ${b * c} = ${errado}`
      ];
      pasosCorrectos = [
        `1) ${a} + ${b} = ${a + b}`,
        `2) ${a + b} × ${c} = ${resultado}`
      ];
      textoError = "No resolvió primero el paréntesis";
      explicacion = `Primero resolvemos el paréntesis: ${a} + ${b} = ${a + b}. Luego multiplicamos ${a + b} × ${c} = ${resultado}.`;
      pistaError = "Recuerda: primero se resuelve lo que está dentro del paréntesis.";
      voz = "¡Muy bien! Primero debemos resolver el paréntesis y después multiplicar.";
    } else {
      const divisor = c;
      const dividendo = b * divisor;
      const inicio = a * 2;
      operacion = `${inicio} - ${dividendo} ÷ ${divisor}`;
      const errado = (inicio - dividendo) / divisor;
      resultado = inicio - dividendo / divisor;
      pasos = [
        `1) ${inicio} - ${dividendo} = ${inicio - dividendo}`,
        `2) ${inicio - dividendo} ÷ ${divisor} = ${errado}`
      ];
      pasosCorrectos = [
        `1) ${dividendo} ÷ ${divisor} = ${b}`,
        `2) ${inicio} - ${b} = ${resultado}`
      ];
      textoError = "Restó antes de realizar la división";
      explicacion = `Primero dividimos ${dividendo} ÷ ${divisor} = ${b}. Después restamos ${inicio} - ${b} = ${resultado}.`;
      pistaError = "Recuerda: la división se resuelve antes que la resta.";
      voz = "¡Excelente! Primero dividimos y después realizamos la resta.";
    }

    const clave = `${dificultad}|${operacion}|${textoError}`;
    if (vistos.has(clave)) continue;
    vistos.add(clave);

    const idNum = idx + 1;
    lista.push({
      id: `err-gen-${idNum}`,
      dificultad,
      operacion,
      pasos,
      pasosCorrectos,
      opciones: mezclar([
        { id: `err-gen-${idNum}-a`, texto: textoError, esCorrecta: true },
        { id: `err-gen-${idNum}-b`, texto: "Realizó correctamente el orden de las operaciones", esCorrecta: false }
      ]),
      explicacion,
      pistaError,
      resultado,
      voz,
      color: obtenerColor(dificultad)
    });
  }

  return lista;
}

function generarCompletar(cantidad) {
  const lista = [];
  const vistos = new Set();
  let guard = 0;

  while (lista.length < cantidad && guard < cantidad * 50) {
    guard++;
    const idx = lista.length;
    const dificultad = obtenerNivel(idx);
    const escala = escalaNivel(dificultad);
    const tipo = idx % 5;

    const a = randInt(3, 12) * escala;
    const b = randInt(2, 8);
    const c = randInt(2, 7);

    let expresion = "";
    let respuesta = 0;
    let pista = "";

    if (tipo === 0) {
      respuesta = a;
      expresion = `___ + ${b} × ${c} = ${a + b * c}`;
      pista = `Primero multiplica ${b} × ${c} = ${b * c}. Luego resta ese total para hallar el número que falta.`;
    } else if (tipo === 1) {
      respuesta = c;
      expresion = `(${a} + ${b}) × ___ = ${(a + b) * c}`;
      pista = `Resuelve primero el paréntesis: ${a} + ${b} = ${a + b}. Después divide el resultado entre ${a + b}.`;
    } else if (tipo === 2) {
      respuesta = b * c;
      expresion = `${a * 3} - ___ ÷ ${b} = ${a * 3 - c}`;
      pista = `La división debe dar ${c}. Piensa qué número dividido entre ${b} resulta ${c}.`;
    } else if (tipo === 3) {
      respuesta = c;
      expresion = `${a} × ___ + ${b} = ${a * c + b}`;
      pista = `Primero resta ${b} al resultado final y luego divide entre ${a}.`;
    } else {
      respuesta = a * b;
      expresion = `___ ÷ ${b} + ${c} = ${a + c}`;
      pista = `Primero resta ${c} al resultado y después multiplica por ${b}.`;
    }

    if (vistos.has(expresion) || respuesta <= 0) continue;
    vistos.add(expresion);

    lista.push({
      id: `comp-gen-${idx + 1}`,
      dificultad,
      expresion,
      pistaError: pista,
      voz: "Observa la operación y descubre qué número falta.",
      respuesta,
      color: obtenerColor(dificultad)
    });
  }

  return lista;
}

function generarProblemasPaso(cantidad) {
  const nombres = [
    "Zori", "Lucía", "Mateo", "Camila", "Lucas", "Sofía",
    "Diego", "Valeria", "Sebastián", "Renata", "Joaquín", "Daniela"
  ];
  const objetos = ["lápices", "colores", "cuadernos", "canicas", "stickers"];
  const lista = [];
  const vistos = new Set();
  let guard = 0;

  while (lista.length < cantidad && guard < cantidad * 50) {
    guard++;
    const idx = lista.length;
    const dificultad = obtenerNivel(idx);
    const escala = escalaNivel(dificultad);
    const tipo = idx % 3;
    const nombre = nombres[randInt(0, nombres.length - 1)];

    let enunciado = "";
    let respuesta = 0;
    let pista = "";
    let pasos = [];

    if (tipo === 0) {
      const cajas = randInt(2, 8);
      const cant = randInt(3, 9) * escala;
      const total = cajas * cant;
      const regalados = randInt(1, Math.max(2, Math.min(20, total - 2)));
      respuesta = total - regalados;
      const obj = objetos[randInt(0, objetos.length - 1)];

      enunciado = `${nombre} tiene ${cajas} cajas con ${cant} ${obj} en cada una. Si regala ${regalados} ${obj}, ¿cuántos le quedan?`;
      pista = `Primero calcula el total multiplicando ${cajas} × ${cant}. Después resta los ${regalados} que regaló.`;
      pasos = [
        { titulo: "Paso 1: Calculamos el total", operacion: `${cajas} × ${cant} = ${total}`, explicacion: `Multiplicamos ${cajas} cajas por ${cant} ${obj}.`, voz: `${cajas} por ${cant} es igual a ${total}.` },
        { titulo: "Paso 2: Calculamos lo que queda", operacion: `${total} - ${regalados} = ${respuesta}`, explicacion: `Restamos los ${regalados} ${obj} regalados.`, voz: `${total} menos ${regalados} es igual a ${respuesta}.` }
      ];
    } else if (tipo === 1) {
      const inicial = randInt(10, 40) * escala;
      const recibido = randInt(5, 25) * escala;
      const suma = inicial + recibido;
      const gastado = randInt(2, Math.max(3, Math.min(30, suma - 2)));
      respuesta = suma - gastado;

      enunciado = `${nombre} tenía ${inicial} soles ahorrados. Recibió ${recibido} soles y después gastó ${gastado} soles. ¿Cuánto dinero le queda?`;
      pista = "Suma primero el dinero que tenía y el que recibió. Después resta lo que gastó.";
      pasos = [
        { titulo: "Paso 1: Sumamos el dinero", operacion: `${inicial} + ${recibido} = ${suma}`, explicacion: "Sumamos los ahorros iniciales con el dinero recibido.", voz: `${inicial} más ${recibido} es igual a ${suma}.` },
        { titulo: "Paso 2: Restamos lo gastado", operacion: `${suma} - ${gastado} = ${respuesta}`, explicacion: "Restamos el dinero gastado para hallar el saldo.", voz: `${suma} menos ${gastado} es igual a ${respuesta}.` }
      ];
    } else {
      const ayer = randInt(5, 20) * escala;
      const hoy = randInt(5, 20) * escala;
      const leidas = ayer + hoy;
      const total = leidas + randInt(8, 35) * escala;
      respuesta = total - leidas;

      enunciado = `${nombre} tiene un libro de ${total} páginas. Ayer leyó ${ayer} páginas y hoy leyó ${hoy}. ¿Cuántas páginas le faltan leer?`;
      pista = "Suma las páginas leídas ayer y hoy, y luego réstalas al total de páginas.";
      pasos = [
        { titulo: "Paso 1: Sumamos las páginas leídas", operacion: `${ayer} + ${hoy} = ${leidas}`, explicacion: "Sumamos las páginas leídas ayer y hoy.", voz: `${ayer} más ${hoy} es igual a ${leidas}.` },
        { titulo: "Paso 2: Calculamos las páginas restantes", operacion: `${total} - ${leidas} = ${respuesta}`, explicacion: "Restamos las páginas leídas al total del libro.", voz: `${total} menos ${leidas} es igual a ${respuesta}.` }
      ];
    }

    if (vistos.has(enunciado) || respuesta <= 0) continue;
    vistos.add(enunciado);

    lista.push({
      id: `prob-gen-${idx + 1}`,
      dificultad,
      enunciado,
      pistaError: pista,
      respuesta,
      color: obtenerColor(dificultad),
      pasos
    });
  }

  return lista;
}

function generarRetosZori(cantidad) {
  const lista = [];
  const vistos = new Set();
  let guard = 0;

  while (lista.length < cantidad && guard < cantidad * 50) {
    guard++;
    const idx = lista.length;
    const dificultad = obtenerNivel(idx);
    const escala = escalaNivel(dificultad);
    const tipo = idx % 3;

    const a = randInt(2, 10) * escala;
    const b = randInt(2, 8);
    const c = randInt(2, 8);

    let enunciado = "";
    let respuesta = 0;
    let pista = "";

    if (tipo === 0) {
      enunciado = `${a} × ${b} + ${c}`;
      respuesta = a * b + c;
      pista = `Primero multiplica ${a} × ${b} y después suma ${c}.`;
    } else if (tipo === 1) {
      const resta = randInt(1, 8);
      enunciado = `(${a} + ${b}) × ${c} - ${resta}`;
      respuesta = (a + b) * c - resta;
      pista = `Resuelve primero el paréntesis, luego multiplica y finalmente resta ${resta}.`;
    } else {
      const divisor = randInt(2, 6);
      const dividendo = divisor * randInt(2, 8);
      enunciado = `${a * 2} × ${b} - ${dividendo} ÷ ${divisor}`;
      respuesta = a * 2 * b - dividendo / divisor;
      pista = "Primero realiza la multiplicación y la división; al final resta los resultados.";
    }

    if (vistos.has(enunciado) || respuesta <= 0) continue;
    vistos.add(enunciado);

    lista.push({
      id: `rz-gen-${idx + 1}`,
      dificultad,
      enunciado,
      pistaError: pista,
      voz: "¡Resuelve el reto de Zori y demuestra tus habilidades matemáticas!",
      respuesta,
      color: obtenerColor(dificultad)
    });
  }

  return lista;
}

const error = generarErrores(1200);
const completar = generarCompletar(1200);
const problemas = generarProblemasPaso(1200);
const reto_zori = generarRetosZori(1200);

const payload = {
  modulo: "desafios",
  version: 1,
  preguntas: [...error, ...completar, ...problemas, ...reto_zori],
  categorias: {
    error,
    completar,
    problemas,
    reto_zori
  }
};

const salida = path.join(__dirname, "..", "banco-preguntas", "desafios.json");
fs.writeFileSync(salida, JSON.stringify(payload, null, 2), "utf8");
console.log(`Generados desafios -> error: ${error.length}, completar: ${completar.length}, problemas: ${problemas.length}, reto_zori: ${reto_zori.length}`);
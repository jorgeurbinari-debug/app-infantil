const fs = require("fs");
const path = require("path");

const COLORES = [
  "#5C6BC0", "#26A69A", "#FF7043", "#AB47BC", "#1E88E5",
  "#E53935", "#00897B", "#8E24AA", "#FB8C00", "#3949AB",
  "#00ACC1", "#D81B60", "#42A5F5", "#66BB6A", "#7E57C2"
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function generarCombinadas(cantidad) {
  const lista = [];
  const vistos = new Set();
  let intentos = 0;

  while (lista.length < cantidad && intentos < cantidad * 50) {
    intentos++;
    const idx = lista.length + 1;
    const color = COLORES[idx % COLORES.length];
    const tipoPlantilla = idx % 8;

    let titulo = "Operación combinada";
    let enunciado = "";
    let vozPregunta = "";
    let pistaError = "";
    let respuesta = 0;
    let pasos = [];

    if (tipoPlantilla === 0) {
      // a + b * c
      const a = randInt(4, 45);
      const b = randInt(2, 12);
      const c = randInt(2, 12);
      const prod = b * c;
      respuesta = a + prod;
      enunciado = `${a} + ${b} × ${c}`;
      vozPregunta = `¿Cuánto es ${a} más ${b} por ${c}? ¡Vamos, tú puedes!`;
      pistaError = "La respuesta no es correcta. Recuerda que primero se resuelve la multiplicación y luego la suma. ¡Inténtalo de nuevo!";
      pasos = [
        { titulo: "Paso 1: Multiplicamos", operacion: `${b} × ${c} = ${prod}`, explicacion: "Primero resolvemos la multiplicación.", voz: `Primero multiplicamos ${b} por ${c}. El resultado es ${prod}.` },
        { titulo: "Paso 2: Sumamos", operacion: `${a} + ${prod} = ${respuesta}`, explicacion: `Ahora sumamos ${a} más ${prod}.`, voz: `Ahora sumamos ${a} más ${prod}. El resultado es ${respuesta}.` }
      ];
    } else if (tipoPlantilla === 1) {
      // (a - b) * c
      titulo = "Operación con paréntesis";
      const b = randInt(2, 20);
      const diff = randInt(2, 15);
      const a = b + diff;
      const c = randInt(2, 10);
      respuesta = diff * c;
      enunciado = `(${a} - ${b}) × ${c}`;
      vozPregunta = `¿Cuánto es ${a} menos ${b} entre paréntesis, por ${c}? ¡Concéntrate!`;
      pistaError = "La respuesta no es correcta. Cuando hay paréntesis, primero resuelve lo que está dentro de ellos. ¡Tú puedes!";
      pasos = [
        { titulo: "Paso 1: Resolvemos el paréntesis", operacion: `${a} - ${b} = ${diff}`, explicacion: "Primero resolvemos la resta dentro del paréntesis.", voz: `Primero restamos ${a} menos ${b}. El resultado es ${diff}.` },
        { titulo: "Paso 2: Multiplicamos", operacion: `${diff} × ${c} = ${respuesta}`, explicacion: `Multiplicamos el resultado por ${c}.`, voz: `Ahora multiplicamos ${diff} por ${c}. El resultado es ${respuesta}.` }
      ];
    } else if (tipoPlantilla === 2) {
      // a - (b / c)
      const c = randInt(2, 12);
      const coc = randInt(2, 15);
      const b = c * coc;
      const a = coc + randInt(5, 50);
      respuesta = a - coc;
      enunciado = `${a} - ${b} ÷ ${c}`;
      vozPregunta = `¿Cuánto es ${a} menos ${b} entre ${c}? ¡Tú lo sabes!`;
      pistaError = "La respuesta no es correcta. Recuerda que la división tiene prioridad antes que la resta. ¡Inténtalo de nuevo!";
      pasos = [
        { titulo: "Paso 1: Dividimos", operacion: `${b} ÷ ${c} = ${coc}`, explicacion: "La división se resuelve antes que la resta.", voz: `Primero dividimos ${b} entre ${c}. El resultado es ${coc}.` },
        { titulo: "Paso 2: Restamos", operacion: `${a} - ${coc} = ${respuesta}`, explicacion: `Ahora restamos ${coc} a ${a}.`, voz: `${a} menos ${coc} es ${respuesta}.` }
      ];
    } else if (tipoPlantilla === 3) {
      // (a + b) / c
      titulo = "Operación con paréntesis";
      const c = randInt(2, 12);
      const coc = randInt(3, 18);
      const suma = c * coc;
      const a = randInt(2, suma - 2);
      const b = suma - a;
      respuesta = coc;
      enunciado = `(${a} + ${b}) ÷ ${c}`;
      vozPregunta = `¿Cuánto es ${a} más ${b} entre paréntesis, dividido entre ${c}? ¡Vamos!`;
      pistaError = "La respuesta no es correcta. Empieza resolviendo primero la suma dentro del paréntesis. ¡Tú lo logras!";
      pasos = [
        { titulo: "Paso 1: Resolvemos el paréntesis", operacion: `${a} + ${b} = ${suma}`, explicacion: "Primero sumamos los números dentro del paréntesis.", voz: `${a} más ${b} es ${suma}.` },
        { titulo: "Paso 2: Dividimos", operacion: `${suma} ÷ ${c} = ${respuesta}`, explicacion: `Dividimos ${suma} entre ${c}.`, voz: `${suma} dividido entre ${c} es ${respuesta}.` }
      ];
    } else if (tipoPlantilla === 4) {
      // a * b + c
      const a = randInt(2, 12);
      const b = randInt(2, 12);
      const c = randInt(3, 45);
      const prod = a * b;
      respuesta = prod + c;
      enunciado = `${a} × ${b} + ${c}`;
      vozPregunta = `¿Cuánto es ${a} por ${b} más ${c}? ¡Demuestra lo que sabes!`;
      pistaError = "La respuesta no es correcta. Haz primero la multiplicación y después suma. ¡Inténtalo otra vez!";
      pasos = [
        { titulo: "Paso 1: Multiplicamos", operacion: `${a} × ${b} = ${prod}`, explicacion: "Primero hacemos la multiplicación.", voz: `${a} por ${b} es ${prod}.` },
        { titulo: "Paso 2: Sumamos", operacion: `${prod} + ${c} = ${respuesta}`, explicacion: `Después sumamos ${c} al resultado.`, voz: `${prod} más ${c} es ${respuesta}.` }
      ];
    } else if (tipoPlantilla === 5) {
      // a - b * c
      const b = randInt(2, 11);
      const c = randInt(2, 11);
      const prod = b * c;
      const a = prod + randInt(4, 45);
      respuesta = a - prod;
      enunciado = `${a} - ${b} × ${c}`;
      vozPregunta = `¿Cuánto es ${a} menos ${b} por ${c}? ¡A calcular!`;
      pistaError = "La respuesta no es correcta. Primero tiene prioridad la multiplicación antes que la resta. ¡Tú puedes!";
      pasos = [
        { titulo: "Paso 1: Multiplicamos", operacion: `${b} × ${c} = ${prod}`, explicacion: "Primero hacemos la multiplicación.", voz: `${b} por ${c} es ${prod}.` },
        { titulo: "Paso 2: Restamos", operacion: `${a} - ${prod} = ${respuesta}`, explicacion: `Ahora restamos ${prod} a ${a}.`, voz: `${a} menos ${prod} es ${respuesta}.` }
      ];
    } else if (tipoPlantilla === 6) {
      // a / b + c * d
      const b = randInt(2, 10);
      const coc = randInt(2, 12);
      const a = b * coc;
      const c = randInt(2, 10);
      const d = randInt(2, 10);
      const prod = c * d;
      respuesta = coc + prod;
      enunciado = `${a} ÷ ${b} + ${c} × ${d}`;
      vozPregunta = `¿Cuánto es ${a} entre ${b} más ${c} por ${d}? ¡Piénsalo bien!`;
      pistaError = "La respuesta no es correcta. Primero resuelve la división y la multiplicación, y al final sumas. ¡Vamos!";
      pasos = [
        { titulo: "Paso 1: Dividimos", operacion: `${a} ÷ ${b} = ${coc}`, explicacion: "Primero resolvemos la división.", voz: `${a} dividido entre ${b} es ${coc}.` },
        { titulo: "Paso 2: Multiplicamos", operacion: `${c} × ${d} = ${prod}`, explicacion: "También resolvemos la multiplicación.", voz: `${c} por ${d} es ${prod}.` },
        { titulo: "Paso 3: Sumamos", operacion: `${coc} + ${prod} = ${respuesta}`, explicacion: "Finalmente sumamos ambos resultados.", voz: `${coc} más ${prod} es ${respuesta}.` }
      ];
    } else {
      // (a + b) * c - d
      titulo = "Operación con paréntesis";
      const a = randInt(3, 18);
      const b = randInt(2, 15);
      const suma = a + b;
      const c = randInt(2, 6);
      const prod = suma * c;
      const d = randInt(2, Math.max(3, prod - 3));
      respuesta = prod - d;
      enunciado = `(${a} + ${b}) × ${c} - ${d}`;
      vozPregunta = `¿Cuánto es ${a} más ${b} entre paréntesis, por ${c}, menos ${d}? ¡Dale!`;
      pistaError = "La respuesta no es correcta. Primero haz lo del paréntesis, luego multiplica y al final resta. ¡Tú lo tienes!";
      pasos = [
        { titulo: "Paso 1: Resolvemos el paréntesis", operacion: `${a} + ${b} = ${suma}`, explicacion: "Primero sumamos dentro del paréntesis.", voz: `${a} más ${b} es ${suma}.` },
        { titulo: "Paso 2: Multiplicamos", operacion: `${suma} × ${c} = ${prod}`, explicacion: `Multiplicamos ${suma} por ${c}.`, voz: `${suma} por ${c} es ${prod}.` },
        { titulo: "Paso 3: Restamos", operacion: `${prod} - ${d} = ${respuesta}`, explicacion: `Finalmente restamos ${d}.`, voz: `${prod} menos ${d} es ${respuesta}.` }
      ];
    }

    if (!vistos.has(enunciado) && respuesta > 0) {
      vistos.add(enunciado);
      lista.push({
        id: `comb-gen-${idx}`,
        tipo: "combinada",
        titulo,
        enunciado,
        vozPregunta,
        pistaError,
        respuesta,
        color,
        pasos
      });
    }
  }
  return lista;
}

function generarProblemas(cantidad) {
  const nombres = [
    "Zori", "Camila", "Lucas", "Mateo", "Sofía", "Diego", "Valeria",
    "Sebastián", "Lucía", "Joaquín", "Renata", "Gabriel", "Daniela", "Thiago"
  ];
  const lista = [];
  const vistos = new Set();
  let intentos = 0;

  while (lista.length < cantidad && intentos < cantidad * 50) {
    intentos++;
    const idx = lista.length + 1;
    const color = COLORES[(idx + 4) % COLORES.length];
    const nombre = pick(nombres);
    const plantilla = idx % 8;

    let enunciado = "";
    let pistaError = "";
    let respuesta = 0;
    let pasos = [];

    if (plantilla === 0) {
      // Cajas con objetos y regala
      const cajas = randInt(3, 12);
      const porCaja = randInt(4, 12);
      const total = cajas * porCaja;
      const regala = randInt(2, Math.min(25, total - 2));
      respuesta = total - regala;
      const obj = pick(["lápices", "colores", "borradores", "stickers", "canicas"]);
      enunciado = `${nombre} compró ${cajas} cajas con ${porCaja} ${obj} cada una y regaló ${regala}. ¿Cuántos ${obj} le quedan?`;
      pistaError = `La respuesta no es correcta. Primero multiplica cajas por cantidad y luego resta los ${obj} que regaló. ¡Inténtalo!`;
      pasos = [
        { titulo: "Paso 1: Multiplicamos", operacion: `${cajas} × ${porCaja} = ${total}`, explicacion: `Calculamos el total de ${obj} en las ${cajas} cajas.`, voz: `${cajas} cajas con ${porCaja} ${obj} son ${total}.` },
        { titulo: "Paso 2: Restamos", operacion: `${total} - ${regala} = ${respuesta}`, explicacion: `Quitamos los ${regala} ${obj} que regaló ${nombre}.`, voz: `${total} menos ${regala} es ${respuesta}.` }
      ];
    } else if (plantilla === 1) {
      // Biblioteca / colección suma
      const iniciales = randInt(15, 85);
      const nuevos = randInt(5, 45);
      respuesta = iniciales + nuevos;
      const lugar = pick(["en una biblioteca", "en el aula", "en una estantería", "en un club de lectura"]);
      enunciado = `Hay ${iniciales} libros ${lugar} y llegan ${nuevos} libros más. ¿Cuántos libros hay ahora?`;
      pistaError = "La respuesta no es correcta. Si llegan más libros, debes sumar al total inicial. ¡Tú puedes!";
      pasos = [
        { titulo: "Paso 1: Sumamos", operacion: `${iniciales} + ${nuevos} = ${respuesta}`, explicacion: `Agregamos los ${nuevos} libros nuevos a los ${iniciales} que ya había.`, voz: `${iniciales} más ${nuevos} es ${respuesta} libros.` }
      ];
    } else if (plantilla === 2) {
      // Rondas y puntos
      const rondas = randInt(3, 12);
      const puntos = randInt(4, 15);
      respuesta = rondas * puntos;
      enunciado = `${nombre} juega ${rondas} rondas y en cada una gana ${puntos} puntos. ¿Cuántos puntos suma en total?`;
      pistaError = "La respuesta no es correcta. Cuando repites la misma cantidad varias rondas, usa la multiplicación. ¡Vamos!";
      pasos = [
        { titulo: "Paso 1: Multiplicamos", operacion: `${rondas} × ${puntos} = ${respuesta}`, explicacion: `Multiplicamos las ${rondas} rondas por ${puntos} puntos.`, voz: `${rondas} por ${puntos} es ${respuesta} puntos.` }
      ];
    } else if (plantilla === 3) {
      // Paquetes y pierde/usa
      const paquetes = randInt(3, 11);
      const porPaquete = randInt(5, 12);
      const total = paquetes * porPaquete;
      const usados = randInt(3, Math.min(24, total - 3));
      respuesta = total - usados;
      enunciado = `${nombre} tiene ${paquetes} paquetes de ${porPaquete} figuritas y cambia ${usados} con sus amigos. ¿Cuántas figuritas le quedan?`;
      pistaError = "La respuesta no es correcta. Primero calcula cuántas figuritas tenía en total y luego resta las que cambió. ¡Inténtalo!";
      pasos = [
        { titulo: "Paso 1: Multiplicamos", operacion: `${paquetes} × ${porPaquete} = ${total}`, explicacion: "Calculamos el total de figuritas en los paquetes.", voz: `${paquetes} paquetes de ${porPaquete} son ${total} figuritas.` },
        { titulo: "Paso 2: Restamos", operacion: `${total} - ${usados} = ${respuesta}`, explicacion: "Restamos las figuritas que cambió.", voz: `${total} menos ${usados} es ${respuesta} figuritas.` }
      ];
    } else if (plantilla === 4) {
      // Ahorro en soles: suma y gasto
      const ahorro = randInt(15, 70);
      const recibe = randInt(8, 40);
      const total = ahorro + recibe;
      const gasta = randInt(5, Math.min(35, total - 4));
      respuesta = total - gasta;
      enunciado = `${nombre} ahorró ${ahorro} soles, recibió ${recibe} soles más y luego gastó ${gasta} soles. ¿Cuántos soles le quedan?`;
      pistaError = "La respuesta no es correcta. Suma primero el dinero que reunió y luego resta lo que gastó. ¡Tú puedes!";
      pasos = [
        { titulo: "Paso 1: Sumamos", operacion: `${ahorro} + ${recibe} = ${total}`, explicacion: "Juntamos sus ahorros con el dinero que recibió.", voz: `${ahorro} más ${recibe} son ${total} soles.` },
        { titulo: "Paso 2: Restamos", operacion: `${total} - ${gasta} = ${respuesta}`, explicacion: "Quitamos los soles que gastó.", voz: `${total} menos ${gasta} son ${respuesta} soles.` }
      ];
    } else if (plantilla === 5) {
      // Reparto en partes iguales (división)
      const amigos = randInt(3, 12);
      const cadaUno = randInt(3, 15);
      const total = amigos * cadaUno;
      respuesta = cadaUno;
      const dulce = pick(["caramelos", "galletas", "chocolates", "mandarinas", "globos"]);
      enunciado = `Una bolsa tiene ${total} ${dulce} y se reparten en partes iguales entre ${amigos} amigos. ¿Cuántos ${dulce} recibe cada uno?`;
      pistaError = "La respuesta no es correcta. Repartir en partes iguales corresponde a la división. ¡Piénsalo y vuelve a intentar!";
      pasos = [
        { titulo: "Paso 1: Dividimos", operacion: `${total} ÷ ${amigos} = ${respuesta}`, explicacion: `Repartimos los ${total} ${dulce} entre ${amigos} amigos.`, voz: `${total} dividido entre ${amigos} es ${respuesta} para cada amigo.` }
      ];
    } else if (plantilla === 6) {
      // Corrales/bandejas + nuevos
      const grupos = randInt(3, 11);
      const porGrupo = randInt(4, 12);
      const base = grupos * porGrupo;
      const extra = randInt(3, 25);
      respuesta = base + extra;
      enunciado = `En una granja hay ${grupos} corrales con ${porGrupo} gallinas cada uno y traen ${extra} gallinas más. ¿Cuántas gallinas hay en total?`;
      pistaError = "La respuesta no es correcta. Multiplica primero los corrales por las gallinas y luego suma las nuevas. ¡Inténtalo!";
      pasos = [
        { titulo: "Paso 1: Multiplicamos", operacion: `${grupos} × ${porGrupo} = ${base}`, explicacion: "Calculamos las gallinas que había en los corrales.", voz: `${grupos} por ${porGrupo} es ${base} gallinas.` },
        { titulo: "Paso 2: Sumamos", operacion: `${base} + ${extra} = ${respuesta}`, explicacion: "Agregamos las gallinas nuevas.", voz: `${base} más ${extra} es ${respuesta} gallinas.` }
      ];
    } else {
      // Páginas leídas en 2 días
      const dia1 = randInt(8, 30);
      const dia2 = randInt(8, 30);
      const leidas = dia1 + dia2;
      const total = leidas + randInt(10, 60);
      respuesta = total - leidas;
      enunciado = `${nombre} tenía ${total} páginas por leer. Leyó ${dia1} ayer y ${dia2} hoy. ¿Cuántas páginas le faltan por leer?`;
      pistaError = "La respuesta no es correcta. Suma primero lo que ya leyó y luego réstalo del total de páginas. ¡Vamos!";
      pasos = [
        { titulo: "Paso 1: Sumamos", operacion: `${dia1} + ${dia2} = ${leidas}`, explicacion: "Calculamos cuántas páginas leyó entre ayer y hoy.", voz: `${dia1} más ${dia2} es ${leidas} páginas.` },
        { titulo: "Paso 2: Restamos", operacion: `${total} - ${leidas} = ${respuesta}`, explicacion: "Quitamos las páginas leídas del total.", voz: `${total} menos ${leidas} es ${respuesta} páginas por leer.` }
      ];
    }

    if (!vistos.has(enunciado) && respuesta > 0) {
      vistos.add(enunciado);
      lista.push({
        id: `prob-gen-${idx}`,
        tipo: "problema",
        titulo: "Problema corto",
        enunciado,
        vozPregunta: `${enunciado} ¡Vamos, tú puedes!`,
        pistaError,
        respuesta,
        color,
        pasos
      });
    }
  }
  return lista;
}

const combinadas = generarCombinadas(1200);
const problemas = generarProblemas(1200);
const payload = {
  modulo: "combinadas",
  version: 2,
  preguntas: [...combinadas, ...problemas]
};

const salida = path.join(__dirname, "..", "banco-preguntas", "combinadas.json");
fs.writeFileSync(salida, JSON.stringify(payload, null, 2), "utf8");
console.log(`Generadas ${combinadas.length} combinadas + ${problemas.length} problemas = ${payload.preguntas.length} total en ${salida}`);
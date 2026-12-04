const fs = require("fs");
const path = require("path");

const COLORES = [
  "#5C6BC0", "#26A69A", "#FF7043", "#AB47BC", "#1E88E5",
  "#E53935", "#00897B", "#8E24AA", "#FB8C00", "#3949AB",
  "#00ACC1", "#D81B60", "#43A047", "#F57C00", "#7E57C2"
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function barajar(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function construirOpciones(correcta, distractores) {
  const unicos = Array.from(new Set(distractores.filter((d) => d && d !== correcta)));
  const elegidos = unicos.slice(0, 3);
  while (elegidos.length < 3) {
    elegidos.push(`Opción ${elegidos.length + 1}`);
  }
  return barajar([correcta, ...elegidos]);
}

const HECHOS_BASE = [
  // Naturaleza y Animales
  {
    nivel: "basico",
    categoria: "Animales",
    pregunta: "¿Qué animal es conocido como el rey de la selva?",
    correcta: "El león",
    distractores: ["El pingüino", "El delfín", "El camello"],
    explicacion: "El león destaca por su melena y su fuerza en la sabana.",
    pista: "Tiene una gran melena alrededor de su cabeza y ruge fuerte."
  },
  {
    nivel: "basico",
    categoria: "Animales",
    pregunta: "¿Cuál de estos animales puede volar?",
    correcta: "El águila",
    distractores: ["La tortuga", "El elefante", "El caballo"],
    explicacion: "El águila tiene alas fuertes y plumas adaptadas para volar alto.",
    pista: "Es un ave con alas y pico."
  },
  {
    nivel: "basico",
    categoria: "Naturaleza",
    pregunta: "¿Qué astro nos da luz y calor durante el día?",
    correcta: "El Sol",
    distractores: ["La Luna", "Un cometa", "Marte"],
    explicacion: "El Sol es la estrella más cercana a la Tierra y nos ilumina de día.",
    pista: "Brilla en el cielo cuando es de día y nos da calor."
  },
  {
    nivel: "basico",
    categoria: "Naturaleza",
    pregunta: "¿De qué color suelen ser las hojas sanas de la mayoría de las plantas?",
    correcta: "Verde",
    distractores: ["Azul", "Morado", "Negro"],
    explicacion: "Las hojas contienen clorofila, un pigmento que les da su color verde.",
    pista: "Es el mismo color del pasto fresco."
  },
  {
    nivel: "basico",
    categoria: "Cuerpo Humano",
    pregunta: "¿Con qué sentido percibimos los colores y las formas?",
    correcta: "La vista",
    distractores: ["El oído", "El gusto", "El olfato"],
    explicacion: "Gracias a los ojos y al sentido de la vista vemos colores, tamaños y formas.",
    pista: "Usamos los ojos para este sentido."
  },
  {
    nivel: "basico",
    categoria: "Cuerpo Humano",
    pregunta: "¿Cuántos dedos suele tener una mano humana?",
    correcta: "5 dedos",
    distractores: ["3 dedos", "8 dedos", "10 dedos"],
    explicacion: "Cada mano tiene normalmente cinco dedos, incluyendo el pulgar.",
    pista: "Cuenta los dedos de una sola mano."
  },

  // Intermedio
  {
    nivel: "intermedio",
    categoria: "Espacio",
    pregunta: "¿Cuál es el planeta más cercano al Sol?",
    correcta: "Mercurio",
    distractores: ["Júpiter", "Neptuno", "Saturno"],
    explicacion: "Mercurio es el primer planeta del sistema solar y el más próximo al Sol.",
    pista: "Es el primero en el orden de los planetas desde el Sol."
  },
  {
    nivel: "intermedio",
    categoria: "Geografía",
    pregunta: "¿Cómo se llama la capa de agua que cubre gran parte de la Tierra?",
    correcta: "Océanos y mares",
    distractores: ["Cordilleras", "Desiertos", "Glaciares secos"],
    explicacion: "Alrededor del 70% de la superficie terrestre está cubierto por agua, principalmente océanos.",
    pista: "Es donde viven las ballenas, los peces y las olas."
  },
  {
    nivel: "intermedio",
    categoria: "Ciencia",
    pregunta: "¿En qué estado está el agua cuando se congela en forma de hielo?",
    correcta: "Sólido",
    distractores: ["Gaseoso", "Vapor", "Plasma"],
    explicacion: "Al bajar mucho la temperatura, el agua líquida pasa a estado sólido como hielo.",
    pista: "Tiene forma firme y dura, como un cubo de hielo."
  },
  {
    nivel: "intermedio",
    categoria: "Historia y Arte",
    pregunta: "¿Qué instrumento musical tiene teclas blancas y negras?",
    correcta: "El piano",
    distractores: ["La flauta", "El tambor", "El triángulo"],
    explicacion: "El piano posee un teclado con notas blancas y negras que suenan al presionarlas.",
    pista: "Se toca presionando teclas con las manos."
  },
  {
    nivel: "intermedio",
    categoria: "Cuerpo Humano",
    pregunta: "¿Qué órgano bombea la sangre por todo el cuerpo?",
    correcta: "El corazón",
    distractores: ["El estómago", "La nariz", "La rodilla"],
    explicacion: "El corazón late continuamente para impulsar la sangre por los vasos sanguíneos.",
    pista: "Siente sus latidos en el pecho cuando corres."
  },
  {
    nivel: "intermedio",
    categoria: "Geografía",
    pregunta: "¿Qué punto cardinal queda exactamente opuesto al norte?",
    correcta: "El sur",
    distractores: ["El este", "El noreste", "El sureste"],
    explicacion: "Norte y sur son puntos cardinales opuestos en la brújula y los mapas.",
    pista: "Si miras al norte, queda justo detrás de ti."
  },

  // Avanzado
  {
    nivel: "avanzado",
    categoria: "Ciencia",
    pregunta: "¿Qué proceso usan las plantas para fabricar su alimento usando la luz solar?",
    correcta: "Fotosíntesis",
    distractores: ["Evaporación", "Digestión", "Fusión"],
    explicacion: "Mediante la fotosíntesis, las plantas transforman luz, agua y dióxido de carbono en energía.",
    pista: "La palabra empieza con 'foto', que se relaciona con la luz."
  },
  {
    nivel: "avanzado",
    categoria: "Espacio",
    pregunta: "¿Cómo se llama nuestra galaxia?",
    correcta: "Vía Láctea",
    distractores: ["Andrómeda", "Orión", "Casiopea"],
    explicacion: "El sistema solar y la Tierra forman parte de la galaxia llamada Vía Láctea.",
    pista: "Su nombre incluye la palabra 'Láctea'."
  },
  {
    nivel: "avanzado",
    categoria: "Geografía",
    pregunta: "¿Cuál es el océano más grande de la Tierra?",
    correcta: "Océano Pacífico",
    distractores: ["Océano Índico", "Océano Ártico", "Mar Mediterráneo"],
    explicacion: "El océano Pacífico es el más extenso y profundo de todos los océanos del planeta.",
    pista: "Su nombre significa 'pacífico' o tranquilo."
  },
  {
    nivel: "avanzado",
    categoria: "Historia y Cultura",
    pregunta: "¿Qué civilización andina construyó Machu Picchu en el Perú?",
    correcta: "La civilización inca",
    distractores: ["La civilización egipcia", "La civilización vikinga", "La civilización griega"],
    explicacion: "Machu Picchu fue construida en el siglo XV por los incas en los Andes peruanos.",
    pista: "Es una gran cultura originaria de los Andes de Sudamérica."
  },
  {
    nivel: "avanzado",
    categoria: "Cuerpo Humano",
    pregunta: "¿Cómo se llama el tejido o estructura que protege al cerebro?",
    correcta: "El cráneo",
    distractores: ["La tibia", "La clavícula", "El fémur"],
    explicacion: "El cráneo es el conjunto de huesos de la cabeza que protege el cerebro.",
    pista: "Es la estructura ósea de la cabeza."
  },
  {
    nivel: "avanzado",
    categoria: "Ciencia",
    pregunta: "¿A qué temperatura aproximada hierve el agua pura a nivel del mar?",
    correcta: "100 °C",
    distractores: ["0 °C", "20 °C", "50 °C"],
    explicacion: "A presión atmosférica normal a nivel del mar, el agua pura hierve cerca de los 100 grados Celsius.",
    pista: "Es el triple dígito clásico de ebullición en Celsius."
  }
];

const VARIANTES_PREGUNTA = [
  (p) => p,
  (p) => `Reto de saber: ${p}`,
  (p) => `¡A ver si lo sabes! ${p}`,
  (p) => `Pregunta de cultura: ${p}`
];

function generarPorNivel(nivel, cantidad) {
  const baseNivel = HECHOS_BASE.filter((h) => h.nivel === nivel);
  const items = [];
  const vistas = new Set();
  let guard = 0;

  while (items.length < cantidad && guard < cantidad * 40) {
    guard++;
    const hecho = baseNivel[guard % baseNivel.length];
    const varianteFn = VARIANTES_PREGUNTA[randInt(0, VARIANTES_PREGUNTA.length - 1)];
    const sufijo = guard > baseNivel.length * VARIANTES_PREGUNTA.length ? ` (Ronda ${Math.ceil(guard / (baseNivel.length * VARIANTES_PREGUNTA.length))})` : "";
    const preguntaTexto = `${varianteFn(hecho.pregunta)}${sufijo}`;

    if (vistas.has(preguntaTexto)) continue;
    vistas.add(preguntaTexto);

    const idx = items.length + 1;
    items.push({
      id: `cult-${nivel}-${idx}`,
      categoria: hecho.categoria,
      nivel,
      pregunta: preguntaTexto,
      opciones: construirOpciones(hecho.correcta, hecho.distractores),
      respuestaCorrecta: hecho.correcta,
      explicacion: hecho.explicacion,
      pista: hecho.pista,
      color: COLORES[idx % COLORES.length]
    });
  }

  return items;
}

const preguntas = [
  ...generarPorNivel("basico", 400),
  ...generarPorNivel("intermedio", 400),
  ...generarPorNivel("avanzado", 400)
];

const payload = {
  modulo: "cultura",
  version: 1,
  preguntas
};

const salida = path.join(__dirname, "..", "banco-preguntas", "cultura.json");
fs.writeFileSync(salida, JSON.stringify(payload, null, 2), "utf8");
console.log(`Generadas ${preguntas.length} preguntas de cultura en ${salida}`);
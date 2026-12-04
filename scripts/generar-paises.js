const fs = require("fs");
const path = require("path");

const PAISES_BASE = [
  { pais: "Perú", capital: "Lima", idioma: "Español", moneda: "Sol" },
  { pais: "Argentina", capital: "Buenos Aires", idioma: "Español", moneda: "Peso argentino" },
  { pais: "Chile", capital: "Santiago", idioma: "Español", moneda: "Peso chileno" },
  { pais: "Colombia", capital: "Bogotá", idioma: "Español", moneda: "Peso colombiano" },
  { pais: "Brasil", capital: "Brasilia", idioma: "Portugués", moneda: "Real brasileño" },
  { pais: "México", capital: "Ciudad de México", idioma: "Español", moneda: "Peso mexicano" },
  { pais: "Ecuador", capital: "Quito", idioma: "Español", moneda: "Dólar estadounidense" },
  { pais: "Bolivia", capital: "Sucre", idioma: "Español", moneda: "Boliviano" },
  { pais: "Uruguay", capital: "Montevideo", idioma: "Español", moneda: "Peso uruguayo" },
  { pais: "Paraguay", capital: "Asunción", idioma: "Español", moneda: "Guaraní" },
  { pais: "España", capital: "Madrid", idioma: "Español", moneda: "Euro" },
  { pais: "Francia", capital: "París", idioma: "Francés", moneda: "Euro" },
  { pais: "Italia", capital: "Roma", idioma: "Italiano", moneda: "Euro" },
  { pais: "Alemania", capital: "Berlín", idioma: "Alemán", moneda: "Euro" },
  { pais: "Portugal", capital: "Lisboa", idioma: "Portugués", moneda: "Euro" },
  { pais: "Reino Unido", capital: "Londres", idioma: "Inglés", moneda: "Libra esterlina" },
  { pais: "Estados Unidos", capital: "Washington D. C.", idioma: "Inglés", moneda: "Dólar estadounidense" },
  { pais: "Canadá", capital: "Ottawa", idioma: "Inglés y francés", moneda: "Dólar canadiense" },
  { pais: "Japón", capital: "Tokio", idioma: "Japonés", moneda: "Yen" },
  { pais: "China", capital: "Pekín", idioma: "Chino mandarín", moneda: "Yuan" },
  { pais: "Corea del Sur", capital: "Seúl", idioma: "Coreano", moneda: "Won surcoreano" },
  { pais: "India", capital: "Nueva Delhi", idioma: "Hindi e inglés", moneda: "Rupia india" },
  { pais: "Australia", capital: "Canberra", idioma: "Inglés", moneda: "Dólar australiano" },
  { pais: "Egipto", capital: "El Cairo", idioma: "Árabe", moneda: "Libra egipcia" },
  { pais: "Sudáfrica", capital: "Pretoria", idioma: "Inglés y afrikáans", moneda: "Rand" },
  { pais: "Rusia", capital: "Moscú", idioma: "Ruso", moneda: "Rublo ruso" },
  { pais: "Suiza", capital: "Berna", idioma: "Alemán, francés e italiano", moneda: "Franco suizo" },
  { pais: "Noruega", capital: "Oslo", idioma: "Noruego", moneda: "Corona noruega" },
  { pais: "Suecia", capital: "Estocolmo", idioma: "Sueco", moneda: "Corona sueca" },
  { pais: "Grecia", capital: "Atenas", idioma: "Griego", moneda: "Euro" }
];

function barajar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function construirOpciones(correcta, poolValores) {
  const unicos = Array.from(new Set(poolValores.filter((v) => v && v !== correcta)));
  const distractores = [];
  while (distractores.length < 3 && unicos.length > 0) {
    const idx = Math.floor(Math.random() * unicos.length);
    distractores.push(unicos.splice(idx, 1)[0]);
  }
  while (distractores.length < 3) {
    distractores.push(`Alternativa ${distractores.length + 1}`);
  }
  return barajar([correcta, ...distractores]);
}

function construirRonda(nivel, item, varianteIdx) {
  if (nivel === "basico") {
    if (varianteIdx % 2 === 0) {
      return {
        paisItem: item,
        nivel,
        pregunta: `¿Cuál es la capital de ${item.pais}?`,
        opciones: construirOpciones(item.capital, PAISES_BASE.map((p) => p.capital)),
        respuestaCorrecta: item.capital,
        pista: `Piensa en la ciudad principal donde funciona el gobierno de ${item.pais}.`,
        explicacion: `La capital de ${item.pais} es ${item.capital}.`
      };
    }
    return {
      paisItem: item,
      nivel,
      pregunta: `¿A qué país pertenece la capital "${item.capital}"?`,
      opciones: construirOpciones(item.pais, PAISES_BASE.map((p) => p.pais)),
      respuestaCorrecta: item.pais,
      pista: `${item.capital} es la capital de un país del mundo. ¡Busca cuál es!`,
      explicacion: `${item.capital} es la capital de ${item.pais}.`
    };
  }

  if (nivel === "intermedio") {
    const modo = varianteIdx % 3;
    if (modo === 0) {
      return {
        paisItem: item,
        nivel,
        pregunta: `En ${item.pais} (capital: ${item.capital}), ¿cuál es su idioma principal?`,
        opciones: construirOpciones(item.idioma, PAISES_BASE.map((p) => p.idioma)),
        respuestaCorrecta: item.idioma,
        pista: `Observa la región de ${item.pais} y su capital, ${item.capital}.`,
        explicacion: `En ${item.pais} (capital ${item.capital}) se habla ${item.idioma}.`
      };
    }
    if (modo === 1) {
      return {
        paisItem: item,
        nivel,
        pregunta: `País: ${item.pais} • Idioma: ${item.idioma}. ¿Cuál es su capital?`,
        opciones: construirOpciones(item.capital, PAISES_BASE.map((p) => p.capital)),
        respuestaCorrecta: item.capital,
        pista: `El país es ${item.pais} y su idioma es ${item.idioma}.`,
        explicacion: `La capital de ${item.pais} es ${item.capital} y su idioma es ${item.idioma}.`
      };
    }
    return {
      paisItem: item,
      nivel,
      pregunta: `Capital: ${item.capital} • Idioma: ${item.idioma}. ¿De qué país hablamos?`,
      opciones: construirOpciones(item.pais, PAISES_BASE.map((p) => p.pais)),
      respuestaCorrecta: item.pais,
      pista: `Su capital es ${item.capital} y su idioma es ${item.idioma}.`,
      explicacion: `Es ${item.pais}, cuya capital es ${item.capital} y habla ${item.idioma}.`
    };
  }

  const modoAv = varianteIdx % 4;
  if (modoAv === 0) {
    return {
      paisItem: item,
      nivel,
      pregunta: `${item.pais} (Capital: ${item.capital} • Idioma: ${item.idioma}). ¿Cuál es su moneda?`,
      opciones: construirOpciones(item.moneda, PAISES_BASE.map((p) => p.moneda)),
      respuestaCorrecta: item.moneda,
      pista: `Piensa en la moneda oficial usada en ${item.pais}.`,
      explicacion: `${item.pais} (capital ${item.capital}, idioma ${item.idioma}) usa ${item.moneda}.`
    };
  }
  if (modoAv === 1) {
    return {
      paisItem: item,
      nivel,
      pregunta: `${item.pais} (Capital: ${item.capital} • Moneda: ${item.moneda}). ¿Cuál es su idioma?`,
      opciones: construirOpciones(item.idioma, PAISES_BASE.map((p) => p.idioma)),
      respuestaCorrecta: item.idioma,
      pista: `El país es ${item.pais} y su moneda es ${item.moneda}.`,
      explicacion: `En ${item.pais} se habla ${item.idioma}, su capital es ${item.capital} y su moneda es ${item.moneda}.`
    };
  }
  if (modoAv === 2) {
    return {
      paisItem: item,
      nivel,
      pregunta: `${item.pais} (Idioma: ${item.idioma} • Moneda: ${item.moneda}). ¿Cuál es su capital?`,
      opciones: construirOpciones(item.capital, PAISES_BASE.map((p) => p.capital)),
      respuestaCorrecta: item.capital,
      pista: `El país es ${item.pais} y su moneda es ${item.moneda}.`,
      explicacion: `La capital de ${item.pais} es ${item.capital}; habla ${item.idioma} y su moneda es ${item.moneda}.`
    };
  }
  return {
    paisItem: item,
    nivel,
    pregunta: `Capital: ${item.capital} • Idioma: ${item.idioma} • Moneda: ${item.moneda}. ¿Qué país es?`,
    opciones: construirOpciones(item.pais, PAISES_BASE.map((p) => p.pais)),
    respuestaCorrecta: item.pais,
    pista: `Su moneda es ${item.moneda} y su capital es ${item.capital}.`,
    explicacion: `Es ${item.pais}: capital ${item.capital}, idioma ${item.idioma} y moneda ${item.moneda}.`
  };
}

function generarNivel(nivel, cantidad) {
  const lista = [];
  for (let i = 0; i < cantidad; i++) {
    const item = PAISES_BASE[i % PAISES_BASE.length];
    const ronda = construirRonda(nivel, item, i);
    lista.push({
      id: `pais-${nivel}-${i + 1}`,
      ...ronda
    });
  }
  return lista;
}

const basico = generarNivel("basico", 1200);
const intermedio = generarNivel("intermedio", 1200);
const avanzado = generarNivel("avanzado", 1200);

const payload = {
  modulo: "paises",
  version: 1,
  preguntas: [...basico, ...intermedio, ...avanzado],
  porNivel: {
    basico,
    intermedio,
    avanzado
  }
};

const salida = path.join(__dirname, "..", "banco-preguntas", "paises.json");
fs.writeFileSync(salida, JSON.stringify(payload, null, 2), "utf8");
console.log(`Generadas rondas de paises -> basico: ${basico.length}, intermedio: ${intermedio.length}, avanzado: ${avanzado.length}`);
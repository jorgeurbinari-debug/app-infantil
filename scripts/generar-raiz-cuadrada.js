const fs = require("fs");
const path = require("path");

const EMOJIS = ["⭐", "🍎", "🌸", "🎈", "🍪", "🐠", "🍇", "🐶", "☀️", "🚀"];
const COLORES = ["#FF7043", "#FFA726", "#66BB6A", "#42A5F5", "#26A69A", "#5C6BC0", "#AB47BC", "#EC407A", "#EF5350", "#00897B"];

function crearRaizItem(raiz, nivel, idx) {
  const cuadrado = raiz * raiz;
  const emoji = EMOJIS[(raiz - 1) % EMOJIS.length];
  const color = COLORES[(raiz - 1) % COLORES.length];

  return {
    id: `raiz-${nivel}-${idx + 1}`,
    nivel,
    raiz,
    cuadrado,
    expresion: `√${cuadrado} = ${raiz}`,
    multiplicacion: `${raiz} × ${raiz} = ${cuadrado}`,
    lecturaVoz: `La raíz cuadrada de ${cuadrado} es ${raiz}, porque ${raiz} por ${raiz} es ${cuadrado}.`,
    pista: `${raiz} por ${raiz} da ${cuadrado}. Busca qué número multiplicado por sí mismo da ${cuadrado}.`,
    emoji,
    color
  };
}

function generarPorNivel(nivel, maxRaiz, cantidad) {
  const lista = [];
  for (let i = 0; i < cantidad; i++) {
    // Aseguramos que los primeros ítems cubran toda la base del nivel y el resto rote sin sesgo
    const raiz = i < maxRaiz ? i + 1 : ((i * 7) % maxRaiz) + 1;
    lista.push(crearRaizItem(raiz, nivel, i));
  }
  return lista;
}

const basico = generarPorNivel("basico", 10, 1200);
const intermedio = generarPorNivel("intermedio", 20, 1200);
const avanzado = generarPorNivel("avanzado", 30, 1200);

const payload = {
  modulo: "raiz-cuadrada",
  version: 1,
  preguntas: [...basico, ...intermedio, ...avanzado],
  porNivel: {
    basico,
    intermedio,
    avanzado
  }
};

const salida = path.join(__dirname, "..", "banco-preguntas", "raiz-cuadrada.json");
fs.writeFileSync(salida, JSON.stringify(payload, null, 2), "utf8");
console.log(`Generadas raices cuadradas -> basico: ${basico.length}, intermedio: ${intermedio.length}, avanzado: ${avanzado.length}`);
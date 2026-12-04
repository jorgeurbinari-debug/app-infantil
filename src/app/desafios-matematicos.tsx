import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ======================================================
// 1. TIPOS
// ======================================================

type TipoDesafio = 'error' | 'completar' | 'problemas' | 'reto_zori';
type Nivel = 'basico' | 'intermedio' | 'avanzado';
type Dificultad = 'todos' | Nivel;

interface PasoProblema {
  titulo: string;
  operacion: string;
  explicacion: string;
  voz: string;
}

interface RetoError {
  id: string;
  dificultad: Nivel;
  operacion: string;
  pasos: string[];
  pasosCorrectos: string[];
  opciones: {
    id: string;
    texto: string;
    esCorrecta: boolean;
  }[];
  explicacion: string;
  pistaError: string;
  resultado: number;
  voz: string;
  color: string;
}

interface RetoCompletar {
  id: string;
  dificultad: Nivel;
  expresion: string;
  pistaError: string;
  voz: string;
  respuesta: number;
  color: string;
}

interface RetoProblemaPaso {
  id: string;
  dificultad: Nivel;
  enunciado: string;
  pistaError: string;
  respuesta: number;
  color: string;
  pasos: PasoProblema[];
}

interface RetoZoriVariado {
  id: string;
  dificultad: Nivel;
  enunciado: string;
  pistaError: string;
  voz: string;
  respuesta: number;
  color: string;
}

interface OpcionNum {
  id: string;
  valor: number;
  color: string;
  esCorrecta: boolean;
}

// Tiempos (en ms) para pasar al siguiente reto tras acertar,
// ajustados al ritmo de lectura y explicación de cada desafío.
const TIEMPOS_SIGUIENTE_RETO: Record<TipoDesafio, number> = {
  error: 10000,
  completar: 5000,
  problemas: 11500,
  reto_zori: 6500,
};

// ======================================================
// 2. BANCO DE EJERCICIOS - 200 DESAFÍOS
// ======================================================

// Distribución por categoría:
// Básico: 17 | Medio: 17 | Avanzado: 16
// Total: 50 ejercicios por categoría (200 en total).

// Determina la dificultad según la posición.
function obtenerNivel(indice: number): Nivel {
  if (indice < 17) return 'basico';
  if (indice < 34) return 'intermedio';
  return 'avanzado';
}

function obtenerColor(nivel: Nivel): string {
  switch (nivel) {
    case 'basico':
      return '#42A5F5';
    case 'intermedio':
      return '#8E24AA';
    case 'avanzado':
      return '#E65100';
  }
}

// Convierte una expresión matemática escrita a texto hablado, para que
// la voz lea "12 por 3 más 4" en vez de los símbolos.
function expresionHabla(texto: string): string {
  return texto
    .replace(/_{2,}/g, ' ')
    .replace(/×/g, ' por ')
    .replace(/÷/g, ' entre ')
    .replace(/\+/g, ' más ')
    .replace(/-/g, ' menos ')
    .replace(/=/g, ' es igual a ')
    .replace(/\(/g, ', ')
    .replace(/\)/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
}

// Mezcla una copia de la lista (Fisher-Yates). Se usa antes de crear
// los bancos para que la opción correcta no quede siempre primero.
function mezclar<T>(lista: T[]): T[] {
  const resultado = [...lista];

  for (let i = resultado.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [resultado[i], resultado[j]] = [
      resultado[j],
      resultado[i],
    ];
  }

  return resultado;
}

// ------------------------------------------------------
// 2.1 ENCUENTRA EL ERROR - 50 EJERCICIOS
// ------------------------------------------------------

function crearRetoError(indice: number): RetoError {
  const dificultad = obtenerNivel(indice);

  const escala =
    dificultad === 'basico' ? 1 :
    dificultad === 'intermedio' ? 3 : 6;

  const tipo = indice % 3;

  const a = (4 + (indice % 7)) * escala;
  const b = 2 + (indice % 6);
  const c = 2 + (indice % 4);

  let operacion = '';
  let pasos: string[] = [];
  let pasosCorrectos: string[] = [];
  let textoError = '';
  let resultado = 0;
  let explicacion = '';
  let pistaError = '';
  let voz = '';

  if (tipo === 0) {
    // Error: sumar antes de multiplicar.

    operacion = `${a} + ${b} × ${c}`;

    const resultadoIncorrecto = (a + b) * c;
    resultado = a + b * c;

    pasos = [
      `1) ${a} + ${b} = ${a + b}`,
      `2) ${a + b} × ${c} = ${resultadoIncorrecto}`,
    ];

    pasosCorrectos = [
      `1) ${b} × ${c} = ${b * c}`,
      `2) ${a} + ${b * c} = ${resultado}`,
    ];

    textoError = 'Sumó antes de realizar la multiplicación';

    explicacion =
      `El error fue sumar primero. Debemos multiplicar ${b} × ${c} = ${b * c}. ` +
      `Después sumamos ${a} + ${b * c} = ${resultado}.`;

    pistaError =
      'Recuerda: la multiplicación se resuelve antes que la suma.';

    voz =
      `¡Correcto! Primero multiplicamos ${b} por ${c} y después sumamos ${a}.`;

  } else if (tipo === 1) {
    // Error: no resolver primero el paréntesis.

    operacion = `(${a} + ${b}) × ${c}`;

    const resultadoIncorrecto = a + b * c;
    resultado = (a + b) * c;

    pasos = [
      `1) ${b} × ${c} = ${b * c}`,
      `2) ${a} + ${b * c} = ${resultadoIncorrecto}`,
    ];

    pasosCorrectos = [
      `1) ${a} + ${b} = ${a + b}`,
      `2) ${a + b} × ${c} = ${resultado}`,
    ];

    textoError = 'No resolvió primero el paréntesis';

    explicacion =
      `Primero resolvemos el paréntesis: ${a} + ${b} = ${a + b}. ` +
      `Después multiplicamos ${a + b} × ${c} = ${resultado}.`;

    pistaError =
      'Recuerda: primero se resuelve lo que está dentro del paréntesis.';

    voz =
      `¡Muy bien! Primero debemos resolver el paréntesis y después multiplicar.`;

  } else {
    // Error: restar antes de dividir.

    const divisor = c;
    const dividendo = b * divisor;

    operacion = `${a * 2} - ${dividendo} ÷ ${divisor}`;

    const inicio = a * 2;
    const resultadoIncorrecto = (inicio - dividendo) / divisor;
    resultado = inicio - dividendo / divisor;

    pasos = [
      `1) ${inicio} - ${dividendo} = ${inicio - dividendo}`,
      `2) ${inicio - dividendo} ÷ ${divisor} = ${resultadoIncorrecto}`,
    ];

    pasosCorrectos = [
      `1) ${dividendo} ÷ ${divisor} = ${b}`,
      `2) ${inicio} - ${b} = ${resultado}`,
    ];

    textoError = 'Restó antes de realizar la división';

    explicacion =
      `Primero dividimos ${dividendo} ÷ ${divisor} = ${b}. ` +
      `Después restamos ${inicio} - ${b} = ${resultado}.`;

    pistaError =
      'Recuerda: la división se resuelve antes que la resta.';

    voz =
      `¡Excelente! Primero dividimos y después realizamos la resta.`;
  }

  return {
    id: `err-${indice + 1}`,
    dificultad,
    operacion,
    pasos,
    pasosCorrectos,
    opciones: mezclar([
      {
        id: `err-${indice + 1}-a`,
        texto: textoError,
        esCorrecta: true,
      },
      {
        id: `err-${indice + 1}-b`,
        texto: 'Realizó correctamente el orden de las operaciones',
        esCorrecta: false,
      },
    ]),
    explicacion,
    pistaError,
    resultado,
    voz,
    color: obtenerColor(dificultad),
  };
}

const RETOS_ERROR: RetoError[] = Array.from(
  { length: 50 },
  (_, indice) => crearRetoError(indice)
);

// ------------------------------------------------------
// 2.2 COMPLETA EL NÚMERO - 50 EJERCICIOS
// ------------------------------------------------------

function crearRetoCompletar(indice: number): RetoCompletar {
  const dificultad = obtenerNivel(indice);

  const escala =
    dificultad === 'basico' ? 1 :
    dificultad === 'intermedio' ? 3 : 6;

  const tipo = indice % 5;

  const a = (4 + (indice % 8)) * escala;
  const b = 2 + (indice % 5);
  const c = 2 + (indice % 4);

  let expresion = '';
  let respuesta = 0;
  let pista = '';

  if (tipo === 0) {
    // Número faltante al inicio de una suma.

    respuesta = a;
    expresion = `___ + ${b} × ${c} = ${a + b * c}`;

    pista =
      `Primero multiplica ${b} × ${c} = ${b * c}. ` +
      `Después resta ese resultado al total para descubrir el número que falta.`;

  } else if (tipo === 1) {
    // Número faltante en una multiplicación.

    respuesta = c;
    expresion = `(${a} + ${b}) × ___ = ${(a + b) * c}`;

    pista =
      `Resuelve primero el paréntesis: ${a} + ${b} = ${a + b}. ` +
      `Después divide el resultado final entre ${a + b}.`;

  } else if (tipo === 2) {
    // Número faltante en una división.

    respuesta = b * c;
    expresion = `${a * 3} - ___ ÷ ${b} = ${a * 3 - c}`;

    pista =
      `La división debe dar ${c}. ` +
      `Piensa qué número dividido entre ${b} da como resultado ${c}.`;

  } else if (tipo === 3) {
    // Número faltante en una multiplicación y suma.

    respuesta = c;
    expresion = `${a} × ___ + ${b} = ${a * c + b}`;

    pista =
      `Primero resta ${b} al resultado final. ` +
      `Después divide entre ${a} para encontrar el número faltante.`;

  } else {
    // Número faltante al inicio de una división.

    respuesta = a * b;
    expresion = `___ ÷ ${b} + ${c} = ${a + c}`;

    pista =
      `Primero resta ${c} al resultado. ` +
      `Después multiplica por ${b} para encontrar el número que falta.`;
  }

  return {
    id: `comp-${indice + 1}`,
    dificultad,
    expresion,
    pistaError: pista,
    voz: 'Observa la operación y descubre qué número falta.',
    respuesta,
    color: obtenerColor(dificultad),
  };
}

const RETOS_COMPLETAR: RetoCompletar[] = Array.from(
  { length: 50 },
  (_, indice) => crearRetoCompletar(indice)
);

// ------------------------------------------------------
// 2.3 PROBLEMAS MATEMÁTICOS - 50 EJERCICIOS
// ------------------------------------------------------

function crearProblema(indice: number): RetoProblemaPaso {
  const dificultad = obtenerNivel(indice);

  const escala =
    dificultad === 'basico' ? 1 :
    dificultad === 'intermedio' ? 3 : 6;

  const tipo = indice % 3;

  let enunciado = '';
  let respuesta = 0;
  let pista = '';
  let pasos: PasoProblema[] = [];

  if (tipo === 0) {
    // Problema de cajas y objetos.

    const cajas = 2 + (indice % 6);
    const cantidad = (3 + (indice % 5)) * escala;
    const regalados = 1 + (indice % 5);

    const total = cajas * cantidad;
    respuesta = total - regalados;

    enunciado =
      `Zori tiene ${cajas} cajas con ${cantidad} lápices en cada una. ` +
      `Si regala ${regalados} lápices, ¿cuántos le quedan?`;

    pista =
      'Primero calcula el total de lápices multiplicando las cajas por su contenido. Después resta los que regaló.';

    pasos = [
      {
        titulo: 'Paso 1: Calculamos el total',
        operacion: `${cajas} × ${cantidad} = ${total}`,
        explicacion:
          `Multiplicamos las ${cajas} cajas por los ${cantidad} lápices de cada caja.`,
        voz:
          `${cajas} por ${cantidad} es igual a ${total}.`,
      },
      {
        titulo: 'Paso 2: Calculamos lo que queda',
        operacion: `${total} - ${regalados} = ${respuesta}`,
        explicacion:
          `Restamos los ${regalados} lápices que regaló.`,
        voz:
          `${total} menos ${regalados} es igual a ${respuesta}.`,
      },
    ];

  } else if (tipo === 1) {
    // Problema de dinero.

    const inicial = (15 + (indice % 10) * 5) * escala;
    const recibido = (5 + (indice % 5) * 5) * escala;
    const gastado = (3 + (indice % 4) * 2) * escala;

    respuesta = inicial + recibido - gastado;

    enunciado =
      `Lucía tenía ${inicial} soles ahorrados. ` +
      `Recibió ${recibido} soles y después gastó ${gastado} soles. ` +
      `¿Cuánto dinero le queda?`;

    pista =
      'Suma primero el dinero que tenía y el que recibió. Después resta lo que gastó.';

    pasos = [
      {
        titulo: 'Paso 1: Sumamos el dinero',
        operacion: `${inicial} + ${recibido} = ${inicial + recibido}`,
        explicacion:
          'Sumamos el dinero que tenía con el dinero que recibió.',
        voz:
          `${inicial} más ${recibido} es igual a ${inicial + recibido}.`,
      },
      {
        titulo: 'Paso 2: Restamos lo gastado',
        operacion: `${inicial + recibido} - ${gastado} = ${respuesta}`,
        explicacion:
          'Restamos el dinero que gastó para conocer cuánto le queda.',
        voz:
          `${inicial + recibido} menos ${gastado} es igual a ${respuesta}.`,
      },
    ];

  } else {
    // Problema de lectura y páginas.

    const total = (30 + (indice % 8) * 10) * escala;
    const ayer = (5 + (indice % 5) * 2) * escala;
    const hoy = (3 + (indice % 4) * 2) * escala;

    respuesta = total - ayer - hoy;

    enunciado =
      `Mateo tiene un libro de ${total} páginas. ` +
      `Ayer leyó ${ayer} páginas y hoy leyó ${hoy}. ` +
      `¿Cuántas páginas le faltan leer?`;

    pista =
      'Suma las páginas que leyó ayer y hoy. Después resta ese resultado al total de páginas.';

    pasos = [
      {
        titulo: 'Paso 1: Sumamos las páginas leídas',
        operacion: `${ayer} + ${hoy} = ${ayer + hoy}`,
        explicacion:
          'Sumamos las páginas que leyó ayer y las que leyó hoy.',
        voz:
          `${ayer} más ${hoy} es igual a ${ayer + hoy}.`,
      },
      {
        titulo: 'Paso 2: Calculamos las páginas restantes',
        operacion: `${total} - ${ayer + hoy} = ${respuesta}`,
        explicacion:
          'Restamos las páginas leídas al total del libro.',
        voz:
          `${total} menos ${ayer + hoy} es igual a ${respuesta}.`,
      },
    ];
  }

  return {
    id: `prob-p${indice + 1}`,
    dificultad,
    enunciado,
    pistaError: pista,
    respuesta,
    color: obtenerColor(dificultad),
    pasos,
  };
}

const PROBLEMAS_PASO: RetoProblemaPaso[] = Array.from(
  { length: 50 },
  (_, indice) => crearProblema(indice)
);

// ------------------------------------------------------
// 2.4 RETO DE ZORI - 50 EJERCICIOS
// ------------------------------------------------------

function crearRetoZori(indice: number): RetoZoriVariado {
  const dificultad = obtenerNivel(indice);

  const escala =
    dificultad === 'basico' ? 1 :
    dificultad === 'intermedio' ? 3 : 6;

  const tipo = indice % 3;

  const a = (3 + (indice % 8)) * escala;
  const b = 2 + (indice % 6);
  const c = 2 + (indice % 5);

  let enunciado = '';
  let respuesta = 0;
  let pista = '';

  if (tipo === 0) {
    // Multiplicación y suma.

    enunciado = `${a} × ${b} + ${c}`;
    respuesta = a * b + c;

    pista =
      `Primero multiplica ${a} × ${b}. ` +
      `Después suma ${c}.`;

  } else if (tipo === 1) {
    // Paréntesis, multiplicación y resta.

    const resta = 2 + (indice % 5);

    enunciado = `(${a} + ${b}) × ${c} - ${resta}`;
    respuesta = (a + b) * c - resta;

    pista =
      `Resuelve primero el paréntesis. ` +
      `Después multiplica y finalmente resta ${resta}.`;

  } else {
    // Multiplicación, división y resta.

    const divisor = 2 + (indice % 4);
    const dividendo = divisor * (2 + (indice % 5));

    enunciado = `${a * 2} × ${b} - ${dividendo} ÷ ${divisor}`;
    respuesta = a * 2 * b - dividendo / divisor;

    pista =
      'Primero realiza la multiplicación y la división. ' +
      'Finalmente resta los resultados.';
  }

  return {
    id: `rz-${indice + 1}`,
    dificultad,
    enunciado,
    pistaError: pista,
    voz: '¡Resuelve el reto de Zori y demuestra tus habilidades matemáticas!',
    respuesta,
    color: obtenerColor(dificultad),
  };
}

const RETOS_ZORI: RetoZoriVariado[] = Array.from(
  { length: 50 },
  (_, indice) => crearRetoZori(indice)
);

// ======================================================
// 3. GENERADOR DE OPCIONES
// ======================================================

const COLORES_OPCIONES = [
  '#FF7043',
  '#42A5F5',
  '#66BB6A',
  '#AB47BC',
];

// Radio de distractores según la dificultad: a mayor nivel, números
// más parecidos entre sí para que el desafío no sea trivial.
function radioSegunNivel(dificultad: Nivel): number {
  switch (dificultad) {
    case 'basico':
      return 5;
    case 'intermedio':
      return 12;
    case 'avanzado':
      return 25;
  }
}

function crearCuatroOpcionesNumericas(
  respuesta: number,
  minimo = 0,
  radio = 5
): number[] {
  const opciones = new Set<number>([respuesta]);

  let seguridad = 0;

  while (opciones.size < 4 && seguridad < 200) {
    seguridad++;

    const diferencia =
      Math.floor(Math.random() * (radio * 2 + 1)) - radio;

    const candidato = respuesta + diferencia;

    if (
      candidato >= minimo &&
      candidato !== respuesta
    ) {
      opciones.add(candidato);
    }
  }

  let relleno = minimo;

  while (opciones.size < 4) {
    if (relleno !== respuesta) {
      opciones.add(relleno);
    }

    relleno++;
  }

  return mezclar(Array.from(opciones));
}

function construirOpciones(
  idPrefix: string,
  respuesta: number,
  radio = 5
): OpcionNum[] {
  return crearCuatroOpcionesNumericas(respuesta, 0, radio).map(
    (valor, indice) => ({
      id: `${idPrefix}-${valor}-${indice}`,
      valor,
      color:
        COLORES_OPCIONES[
          indice % COLORES_OPCIONES.length
        ],
      esCorrecta: valor === respuesta,
    })
  );
}

// ======================================================
// 4. FILTRO Y SELECCIÓN DE EJERCICIOS
// ======================================================

function filtrarDificultad<T extends { dificultad: Nivel }>(
  lista: T[],
  dificultad: Dificultad
): T[] {
  if (dificultad === 'todos') {
    return lista;
  }

  return lista.filter(
    item => item.dificultad === dificultad
  );
}

function seleccionarEjercicio<T extends { id: string }>(
  lista: T[],
  anterior: string | null
): T {
  if (lista.length === 0) {
    throw new Error('No hay ejercicios disponibles.');
  }

  const disponibles =
    lista.length > 1
      ? lista.filter(item => item.id !== anterior)
      : lista;

  return disponibles[
    Math.floor(Math.random() * disponibles.length)
  ];
}

// ======================================================
// 5. COMPONENTE PRINCIPAL
// ======================================================

export default function DesafiosMatematicosScreen() {
  const router = useRouter();

  const bloqueoRef = useRef(false);

  // Temporizador del paso automático al siguiente reto tras acertar.
  const temporizadorSiguiente = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Guarda el tipo del último desafío resuelto para aplicar su tiempo exacto.
  const tipoAciertoRef = useRef<TipoDesafio | null>(null);

  const ejerciciosAnteriores = useRef<
    Record<TipoDesafio, string | null>
  >({
    error: null,
    completar: null,
    problemas: null,
    reto_zori: null,
  });

  // IMPORTANTE: inicia sin ningún desafío seleccionado.
  const [desafioActivo, setDesafioActivo] =
    useState<TipoDesafio | null>(null);

  const [dificultad, setDificultad] =
    useState<Dificultad>('todos');

  // Progreso
  const [estrellas, setEstrellas] = useState(0);
  const [completados, setCompletados] = useState(0);
  const [aciertos, setAciertos] = useState(0);
  const [intentos, setIntentos] = useState(0);

  // Ejercicios actuales
  const [errorActual, setErrorActual] =
    useState<RetoError>(RETOS_ERROR[0]);

  const [completarActual, setCompletarActual] =
    useState<RetoCompletar>(RETOS_COMPLETAR[0]);

  const [problemaActual, setProblemaActual] =
    useState<RetoProblemaPaso>(PROBLEMAS_PASO[0]);

  const [retoZoriActual, setRetoZoriActual] =
    useState<RetoZoriVariado>(RETOS_ZORI[0]);

  // Respuestas
  const [opciones, setOpciones] = useState<OpcionNum[]>([]);

  const [pasoProblemaIdx, setPasoProblemaIdx] =
    useState(0);

  // Control de aprendizaje
  const [solucionVisible, setSolucionVisible] =
    useState(false);

  const [bloqueado, setBloqueado] =
    useState(false);

  const [mensajeZorro, setMensajeZorro] = useState(
    '¡Hola! Soy Zori. Primero elige tu nivel y después selecciona uno de los cuatro desafíos matemáticos. ¡Vamos a aprender juntos!'
  );

  const [celebracion, setCelebracion] =
    useState<string | null>(null);

  const [pistaVisible, setPistaVisible] =
    useState(false);

  const [pistaActual, setPistaActual] =
    useState('');

  // ====================================================
  // 6. VOZ DE ZORI
  // ====================================================

  const hablar = (texto: string) => {
    if (!texto.trim()) return;

    Speech.stop();

    Speech.speak(texto, {
      language: 'es-PE',
      rate: 0.88,
      pitch: 1.05,
      volume: 1.0,
      onError: (error) => {
        console.warn('Error de voz de Zori:', error);
      },
    });
  };

  // Bienvenida automática al entrar.
  useEffect(() => {
    const bienvenida =
      '¡Hola! Soy Zori. Bienvenido a los desafíos matemáticos. ' +
      'Primero selecciona tu nivel y después elige uno de los cuatro desafíos. ' +
      '¡Estoy aquí para ayudarte a aprender!';

    const temporizador = setTimeout(() => {
      hablar(bienvenida);
    }, 700);

    return () => {
      clearTimeout(temporizador);
      if (temporizadorSiguiente.current) {
        clearTimeout(temporizadorSiguiente.current);
      }
      Speech.stop();
    };
  }, []);

  // ====================================================
  // 7. CARGAR DESAFÍO
  // ====================================================

  const cargarDesafio = (
    tipo: TipoDesafio,
    dif: Dificultad = dificultad,
    prefijo = ''
  ) => {
    Speech.stop();

    if (temporizadorSiguiente.current) {
      clearTimeout(temporizadorSiguiente.current);
      temporizadorSiguiente.current = null;
    }

    tipoAciertoRef.current = null;
    bloqueoRef.current = false;

    setBloqueado(false);
    setSolucionVisible(false);
    setCelebracion(null);
    setPistaVisible(false);
    setPistaActual('');

    setDesafioActivo(tipo);
    setPasoProblemaIdx(0);

    if (tipo === 'error') {
      const pool = filtrarDificultad(
        RETOS_ERROR,
        dif
      );

      const elegido = seleccionarEjercicio(
        pool,
        ejerciciosAnteriores.current.error
      );

      ejerciciosAnteriores.current.error = elegido.id;
      setErrorActual(elegido);

      const mensaje =
        '¡Vamos a encontrar el error! Observa cuidadosamente la operación. ' +
        'Lee las opciones y descubre qué hizo incorrectamente el estudiante.';

      const contenidoVoz =
        `La operación es: ${expresionHabla(elegido.operacion)}. ` +
        '¿Qué error cometió el estudiante?';

      setMensajeZorro(mensaje);
      hablar(prefijo + mensaje + ' ' + contenidoVoz);
      return;
    }

    if (tipo === 'completar') {
      const pool = filtrarDificultad(
        RETOS_COMPLETAR,
        dif
      );

      const elegido = seleccionarEjercicio(
        pool,
        ejerciciosAnteriores.current.completar
      );

      ejerciciosAnteriores.current.completar = elegido.id;
      setCompletarActual(elegido);

      setOpciones(
        construirOpciones(
          elegido.id,
          elegido.respuesta,
          radioSegunNivel(elegido.dificultad)
        )
      );

      const mensaje =
        '¡Ahora vamos a completar el número! ' +
        'Observa la operación, piensa qué número falta y selecciona tu respuesta.';

      const contenidoVoz =
        `¿Qué número falta? ${expresionHabla(elegido.expresion)}`;

      setMensajeZorro(mensaje);
      hablar(prefijo + mensaje + ' ' + contenidoVoz);
      return;
    }

    if (tipo === 'problemas') {
      const pool = filtrarDificultad(
        PROBLEMAS_PASO,
        dif
      );

      const elegido = seleccionarEjercicio(
        pool,
        ejerciciosAnteriores.current.problemas
      );

      ejerciciosAnteriores.current.problemas = elegido.id;
      setProblemaActual(elegido);

      setOpciones(
        construirOpciones(
          elegido.id,
          elegido.respuesta,
          radioSegunNivel(elegido.dificultad)
        )
      );

      const mensaje =
        '¡Llegó el momento de resolver problemas matemáticos! ' +
        'Lee con atención, identifica los datos y selecciona la respuesta correcta. ' +
        'Después podremos resolverlo paso a paso.';

      setMensajeZorro(mensaje + '\n\n' + elegido.enunciado);
      hablar(prefijo + mensaje + ' ' + elegido.enunciado);
      return;
    }

    const pool = filtrarDificultad(
      RETOS_ZORI,
      dif
    );

    const elegido = seleccionarEjercicio(
      pool,
      ejerciciosAnteriores.current.reto_zori
    );

    ejerciciosAnteriores.current.reto_zori = elegido.id;
    setRetoZoriActual(elegido);

    setOpciones(
      construirOpciones(
        elegido.id,
        elegido.respuesta,
        radioSegunNivel(elegido.dificultad)
      )
    );

    const mensaje =
      '¡Prepárate para el reto de Zori! ' +
      'Resuelve la operación, selecciona tu respuesta y demuestra tus habilidades matemáticas.';

    const contenidoVoz =
      `Reto: ${expresionHabla(elegido.enunciado)}. ¿Cuál es el resultado?`;

    setMensajeZorro(mensaje + '\n\n' + elegido.enunciado);
    hablar(prefijo + mensaje + ' ' + contenidoVoz);
  };

  // ====================================================
  // 8. REGISTRO DE RESPUESTAS
  // ====================================================

  const registrarAcierto = (
    tipo: TipoDesafio,
    mensaje: string
  ) => {
    if (bloqueoRef.current) return;

    bloqueoRef.current = true;
    tipoAciertoRef.current = tipo;

    setBloqueado(true);
    setIntentos(p => p + 1);
    setAciertos(p => p + 1);
    setCompletados(p => p + 1);
    setEstrellas(p => p + 1);

    setSolucionVisible(true);

    setCelebracion(
      '🎉 ¡Bravo! Ganaste una estrella ⭐'
    );

    setMensajeZorro(mensaje);

    hablar(mensaje);

    // Pasar automáticamente al siguiente reto según el tiempo
    // configurado para cada tipo de desafío.
    if (temporizadorSiguiente.current) {
      clearTimeout(temporizadorSiguiente.current);
    }

    const esperaMs = TIEMPOS_SIGUIENTE_RETO[tipo];

    temporizadorSiguiente.current = setTimeout(() => {
      temporizadorSiguiente.current = null;
      const tipoObjetivo = tipoAciertoRef.current ?? desafioActivo;
      if (tipoObjetivo !== null) {
        cargarDesafio(
          tipoObjetivo,
          dificultad,
          '¡Bravo! Ganaste una estrella. ¡Vamos con un nuevo reto! '
        );
      }
    }, esperaMs);
  };

  const registrarFallo = (mensaje: string) => {
    if (bloqueoRef.current) return;

    setIntentos(p => p + 1);

    setCelebracion(null);
    setMensajeZorro(mensaje);

    hablar(mensaje);
  };

  // ====================================================
  // 9. RESPONDER
  // ====================================================

  const responderOpcionNumerica = (
    tipo: TipoDesafio,
    opcion: OpcionNum,
    respuestaCorrecta: number,
    mensajeCorrecto: string,
    pista: string
  ) => {
    if (bloqueoRef.current) return;

    if (opcion.valor === respuestaCorrecta) {
      registrarAcierto(tipo, mensajeCorrecto);
    } else {
      registrarFallo(
        `¡Inténtalo nuevamente! ${pista}`
      );
    }
  };

  const mostrarPista = (pista: string) => {
    if (solucionVisible || bloqueado) return;

    setPistaVisible(true);
    setPistaActual(pista);

    const mensaje =
      '¡Aquí tienes una pista para ayudarte a pensar! ' + pista;

    setMensajeZorro(mensaje);
    hablar(mensaje);
  };

  // ====================================================
  // 10. DATOS DEL EJERCICIO ACTUAL
  // ====================================================

  const pasosProblema =
    problemaActual.pasos[pasoProblemaIdx] ??
    problemaActual.pasos[0];

  // ====================================================
  // 11. INTERFAZ
  // ====================================================

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
      >
        {/* ENCABEZADO */}

        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.volverBtn}
            onPress={() => {
              if (temporizadorSiguiente.current) {
                clearTimeout(temporizadorSiguiente.current);
                temporizadorSiguiente.current = null;
              }
              Speech.stop();
              router.back();
            }}
          >
            <Text style={styles.volverTexto}>
              ← Volver
            </Text>
          </TouchableOpacity>

          <View style={styles.progresoBadge}>
            <Text style={styles.progresoTexto}>
              ⭐ {estrellas} estrellas
            </Text>
          </View>
        </View>

        {/* ZORI */}

        <View style={styles.zorroCard}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={() => hablar(mensajeZorro)}
            accessibilityRole="button"
            accessibilityLabel="Escuchar a Zori"
          >
            <Text style={styles.zorroEmoji}>
              🦊
            </Text>

            <Text style={styles.escucharTag}>
              🔊 Oír
            </Text>
          </TouchableOpacity>

          <View style={styles.globoTexto}>
            <Text style={styles.zorroNombre}>
              Desafíos matemáticos con Zori:
            </Text>

            <Text style={styles.zorroMensaje}>
              {mensajeZorro}
            </Text>
          </View>
        </View>

        {/* CELEBRACIÓN */}

        {celebracion && desafioActivo !== null && (
          <View style={styles.celebracionBanner}>
            <Text style={styles.celebracionTexto}>
              {celebracion}
            </Text>
          </View>
        )}

        {/* NIVELES Y MÉTRICAS */}

        <View style={styles.panelMetricas}>
          <Text style={styles.tituloNiveles}>
            Selecciona tu nivel
          </Text>

          <View style={styles.difRow}>
            {(
              [
                'todos',
                'basico',
                'intermedio',
                'avanzado',
              ] as Dificultad[]
            ).map(dif => {
              const activa = dificultad === dif;

              return (
                <TouchableOpacity
                  key={dif}
                  style={[
                    styles.difBtn,
                    activa && styles.difBtnActiva,
                  ]}
                  onPress={() => {
                    setDificultad(dif);

                    if (desafioActivo !== null) {
                      cargarDesafio(desafioActivo, dif);
                    } else {
                      const nombreNivel =
                        dif === 'todos'
                          ? 'todos'
                          : dif === 'basico'
                          ? 'básico'
                          : dif === 'intermedio'
                          ? 'intermedio'
                          : 'avanzado';

                      const mensaje =
                        `Has seleccionado el nivel ${nombreNivel}. ` +
                        'Ahora elige uno de los cuatro desafíos para comenzar.';

                      setMensajeZorro(mensaje);
                      hablar(mensaje);
                    }
                  }}
                >
                  <Text
                    style={[
                      styles.difTexto,
                      activa && styles.difTextoActiva,
                    ]}
                  >
                    {
                      {
                        todos: 'Todos',
                        basico: 'Básico',
                        intermedio: 'Medio',
                        avanzado: 'Avanzado',
                      }[dif]
                    }
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.metricasTexto}>
            Completados: {completados} • Aciertos: {aciertos} • Intentos: {intentos}
          </Text>
        </View>

        {/* CATEGORÍAS */}

        <Text style={styles.tituloCategorias}>
          ¿Qué desafío quieres realizar?
        </Text>

        <View style={styles.tabsGrid}>
          {(
            [
              {
                id: 'error',
                titulo: '3. Encuentra el error',
              },
              {
                id: 'completar',
                titulo: '4. Completa el número',
              },
              {
                id: 'problemas',
                titulo: '5. Problemas matemáticos',
              },
              {
                id: 'reto_zori',
                titulo: '6. Reto de Zori',
              },
            ] as {
              id: TipoDesafio;
              titulo: string;
            }[]
          ).map(item => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.tabBtn,
                desafioActivo === item.id &&
                  styles.tabBtnActiva,
              ]}
              onPress={() =>
                cargarDesafio(item.id, dificultad)
              }
            >
              <Text
                style={[
                  styles.tabTexto,
                  desafioActivo === item.id &&
                    styles.tabTextoActiva,
                ]}
              >
                {item.titulo}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* MENSAJE INICIAL: SIN EJERCICIO SELECCIONADO */}

        {desafioActivo === null && (
          <View style={styles.retoCard}>
            <Text style={styles.zorroEmoji}>
              🦊
            </Text>

            <Text style={styles.pasosTitulo}>
              ¡Elige tu desafío!
            </Text>

            <Text style={styles.instruccion}>
              Selecciona una de las cuatro actividades para
              comenzar a resolver ejercicios matemáticos con Zori.
            </Text>
          </View>
        )}

        {/* ============================================ */}
        {/* ENCUENTRA EL ERROR */}
        {/* ============================================ */}

        {desafioActivo === 'error' && (
          <View
            style={[
              styles.retoCard,
              { borderColor: errorActual.color },
            ]}
          >
            <Text style={styles.retoTipo}>
              ENCUENTRA EL ERROR
            </Text>

            <Text
              style={[
                styles.expresionGrande,
                { color: errorActual.color },
              ]}
            >
              {errorActual.operacion}
            </Text>

            <Text style={styles.instruccion}>
              Un estudiante resolvió incorrectamente esta operación.
              ¿Dónde está su error?
            </Text>

            {solucionVisible && (
              <View style={styles.solucionBox}>
                <Text style={styles.pasosTitulo}>
                  Procedimiento incorrecto:
                </Text>

                {errorActual.pasos.map((paso, idx) => (
                  <Text
                    key={idx}
                    style={styles.lineaPaso}
                  >
                    {paso}
                  </Text>
                ))}

                <Text style={styles.pasosTitulo}>
                  Procedimiento correcto:
                </Text>

                {errorActual.pasosCorrectos.map((paso, idx) => (
                  <Text
                    key={idx}
                    style={styles.lineaPaso}
                  >
                    {paso}
                  </Text>
                ))}

                <Text style={styles.resultadoFinalEtiqueta}>
                  RESULTADO CORRECTO
                </Text>

                <Text style={styles.resultadoFinalValor}>
                  {errorActual.resultado}
                </Text>

                <Text style={styles.explicacionFinal}>
                  {errorActual.explicacion}
                </Text>
              </View>
            )}

            <View style={styles.listaVertical}>
              {errorActual.opciones.map(op => (
                <TouchableOpacity
                  key={op.id}
                  disabled={bloqueado}
                  style={[
                    styles.opcionTextoBtn,
                    bloqueado && styles.opcionDeshabilitada,
                  ]}
                  onPress={() => {
                    if (bloqueado) return;

                    if (op.esCorrecta) {
                      registrarAcierto(
                        'error',
                        errorActual.explicacion
                      );
                    } else {
                      registrarFallo(
                        `¡Inténtalo nuevamente! ${errorActual.pistaError}`
                      );
                    }
                  }}
                >
                  <Text style={styles.opcionTextoLabel}>
                    {op.texto}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ============================================ */}
        {/* COMPLETA EL NÚMERO */}
        {/* ============================================ */}

        {desafioActivo === 'completar' && (
          <>
            <View
              style={[
                styles.retoCard,
                { borderColor: completarActual.color },
              ]}
            >
              <Text style={styles.retoTipo}>
                COMPLETA EL NÚMERO
              </Text>

              <Text
                style={[
                  styles.expresionGrande,
                  { color: completarActual.color },
                ]}
              >
                {completarActual.expresion}
              </Text>

              <Text style={styles.instruccion}>
                ¿Qué número falta para completar la operación?
              </Text>

              {solucionVisible && (
                <View style={styles.solucionBox}>
                  <Text style={styles.pasosTitulo}>
                    ¡Respuesta correcta!
                  </Text>

                  <Text style={styles.resultadoFinalValor}>
                    {completarActual.respuesta}
                  </Text>

                  <Text style={styles.explicacionFinal}>
                    {completarActual.pistaError}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.opcionesGrid}>
              {opciones.map(op => (
                <TouchableOpacity
                  key={op.id}
                  disabled={bloqueado}
                  style={[
                    styles.opcionCard,
                    { backgroundColor: op.color },
                    bloqueado && styles.opcionDeshabilitada,
                  ]}
                  onPress={() =>
                    responderOpcionNumerica(
                      'completar',
                      op,
                      completarActual.respuesta,
                      `¡Muy bien! El número que faltaba era ${completarActual.respuesta}.`,
                      completarActual.pistaError
                    )
                  }
                >
                  <Text style={styles.opcionTexto}>
                    {op.valor}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* ============================================ */}
        {/* PROBLEMAS MATEMÁTICOS */}
        {/* ============================================ */}

        {desafioActivo === 'problemas' && (
          <View style={styles.pasosCard}>
            <Text style={styles.retoTipo}>
              PROBLEMAS MATEMÁTICOS
            </Text>

            <Text
              style={[
                styles.problemaTexto,
                { color: problemaActual.color },
              ]}
            >
              {problemaActual.enunciado}
            </Text>

            {!solucionVisible ? (
              <>
                <Text style={styles.instruccion}>
                  Lee, piensa y selecciona el resultado correcto.
                </Text>

                <View style={styles.opcionesGrid}>
                  {opciones.map(op => (
                    <TouchableOpacity
                      key={op.id}
                      disabled={bloqueado}
                      style={[
                        styles.opcionCard,
                        { backgroundColor: op.color },
                        bloqueado && styles.opcionDeshabilitada,
                      ]}
                      onPress={() =>
                        responderOpcionNumerica(
                          'problemas',
                          op,
                          problemaActual.respuesta,
                          `¡Excelente! La respuesta es ${problemaActual.respuesta}. Ahora puedes revisar cómo resolverlo.`,
                          problemaActual.pistaError
                        )
                      }
                    >
                      <Text style={styles.opcionTexto}>
                        {op.valor}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            ) : (
              <View style={styles.solucionBox}>
                <Text style={styles.pasosTitulo}>
                  RESOLVEMOS PASO A PASO
                </Text>

                <Text style={styles.contadorPasos}>
                  Paso {pasoProblemaIdx + 1} de {problemaActual.pasos.length}
                </Text>

                <Text style={styles.pasosTitulo}>
                  {pasosProblema.titulo}
                </Text>

                <Text style={styles.pasoOperacion}>
                  {pasosProblema.operacion}
                </Text>

                <Text style={styles.pasoExplicacion}>
                  {pasosProblema.explicacion}
                </Text>

                <TouchableOpacity
                  style={styles.escucharPasoBtn}
                  onPress={() => hablar(pasosProblema.voz)}
                >
                  <Text style={styles.escucharPasoTexto}>
                    🔊 Escuchar este paso
                  </Text>
                </TouchableOpacity>

                <View style={styles.navegacionPasos}>
                  <TouchableOpacity
                    disabled={pasoProblemaIdx === 0}
                    style={[
                      styles.pasoAnteriorBtn,
                      pasoProblemaIdx === 0 &&
                        styles.opcionDeshabilitada,
                    ]}
                    onPress={() => {
                      const nuevoPaso = Math.max(
                        0,
                        pasoProblemaIdx - 1
                      );

                      setPasoProblemaIdx(nuevoPaso);
                      hablar(
                        problemaActual.pasos[nuevoPaso].voz
                      );
                    }}
                  >
                    <Text style={styles.pasoNavTexto}>
                      ← Anterior
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    disabled={
                      pasoProblemaIdx >=
                      problemaActual.pasos.length - 1
                    }
                    style={[
                      styles.pasoSiguienteBtn,
                      pasoProblemaIdx >=
                        problemaActual.pasos.length - 1 &&
                        styles.opcionDeshabilitada,
                    ]}
                    onPress={() => {
                      const nuevoPaso = Math.min(
                        problemaActual.pasos.length - 1,
                        pasoProblemaIdx + 1
                      );

                      setPasoProblemaIdx(nuevoPaso);
                      hablar(
                        problemaActual.pasos[nuevoPaso].voz
                      );
                    }}
                  >
                    <Text style={styles.pasoNavTexto}>
                      Siguiente →
                    </Text>
                  </TouchableOpacity>
                </View>

                {pasoProblemaIdx ===
                  problemaActual.pasos.length - 1 && (
                  <View style={styles.resultadoFinalBox}>
                    <Text style={styles.resultadoFinalEtiqueta}>
                      RESPUESTA FINAL
                    </Text>

                    <Text style={styles.resultadoFinalValor}>
                      {problemaActual.respuesta}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        {/* ============================================ */}
        {/* RETO DE ZORI */}
        {/* ============================================ */}

        {desafioActivo === 'reto_zori' && (
          <>
            <View
              style={[
                styles.retoCard,
                { borderColor: retoZoriActual.color },
              ]}
            >
              <Text style={styles.retoTipo}>
                RETO DE ZORI
              </Text>

              <Text
                style={[
                  styles.expresionGrande,
                  { color: retoZoriActual.color },
                ]}
              >
                {retoZoriActual.enunciado}
              </Text>

              <Text style={styles.instruccion}>
                ¡Resuelve la operación y demuestra cuánto sabes!
              </Text>

              {solucionVisible && (
                <View style={styles.solucionBox}>
                  <Text style={styles.pasosTitulo}>
                    ¡Desafío superado!
                  </Text>

                  <Text style={styles.resultadoFinalValor}>
                    {retoZoriActual.respuesta}
                  </Text>

                  <Text style={styles.explicacionFinal}>
                    {retoZoriActual.pistaError}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.opcionesGrid}>
              {opciones.map(op => (
                <TouchableOpacity
                  key={op.id}
                  disabled={bloqueado}
                  style={[
                    styles.opcionCard,
                    { backgroundColor: op.color },
                    bloqueado && styles.opcionDeshabilitada,
                  ]}
                  onPress={() =>
                    responderOpcionNumerica(
                      'reto_zori',
                      op,
                      retoZoriActual.respuesta,
                      `¡Bravo! ${retoZoriActual.respuesta} es correcto. Ganaste una estrella.`,
                      retoZoriActual.pistaError
                    )
                  }
                >
                  <Text style={styles.opcionTexto}>
                    {op.valor}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* ============================================ */}
        {/* PISTAS */}
        {/* ============================================ */}

        {desafioActivo !== null &&
          !solucionVisible &&
          !bloqueado && (
            <TouchableOpacity
              style={styles.pistaBtn}
              onPress={() => {
                if (desafioActivo === 'error') {
                  mostrarPista(errorActual.pistaError);
                } else if (desafioActivo === 'completar') {
                  mostrarPista(completarActual.pistaError);
                } else if (desafioActivo === 'problemas') {
                  mostrarPista(problemaActual.pistaError);
                } else {
                  mostrarPista(retoZoriActual.pistaError);
                }
              }}
            >
              <Text style={styles.pistaTexto}>
                💡 Necesito una pista
              </Text>
            </TouchableOpacity>
          )}

        {desafioActivo !== null && pistaVisible && (
          <View style={styles.pistaBox}>
            <Text style={styles.pistaContenido}>
              💡 {pistaActual}
            </Text>
          </View>
        )}

        {/* ============================================ */}
        {/* SIGUIENTE DESAFÍO */}
        {/* ============================================ */}

        {desafioActivo !== null && (
          <TouchableOpacity
            style={styles.siguienteBtn}
            onPress={() =>
              cargarDesafio(desafioActivo, dificultad)
            }
          >
            <Text style={styles.siguienteTexto}>
              ↻ Siguiente desafío
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ======================================================
// 12. ESTILOS
// ======================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF9E6',
  },

  scrollContent: {
    padding: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  volverBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFE0B2',
  },

  volverTexto: {
    fontSize: 15,
    fontWeight: '800',
    color: '#E65100',
  },

  progresoBadge: {
    backgroundColor: '#FFF3E0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFB74D',
  },

  progresoTexto: {
    fontSize: 15,
    fontWeight: '800',
    color: '#E65100',
  },

  zorroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 14,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#FFE0B2',
    elevation: 3,
  },

  avatarContainer: {
    width: 68,
    height: 74,
    borderRadius: 20,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  zorroEmoji: {
    fontSize: 36,
  },

  escucharTag: {
    fontSize: 11,
    fontWeight: '800',
    color: '#E65100',
    marginTop: 2,
  },

  globoTexto: {
    flex: 1,
  },

  zorroNombre: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E65100',
    marginBottom: 2,
  },

  zorroMensaje: {
    fontSize: 14,
    fontWeight: '600',
    color: '#37474F',
    lineHeight: 20,
  },

  celebracionBanner: {
    backgroundColor: '#E8F5E9',
    borderColor: '#66BB6A',
    borderWidth: 2,
    borderRadius: 18,
    padding: 12,
    marginBottom: 14,
    alignItems: 'center',
  },

  celebracionTexto: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2E7D32',
    textAlign: 'center',
  },

  panelMetricas: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#FFE0B2',
  },

  tituloNiveles: {
    fontSize: 14,
    fontWeight: '900',
    color: '#E65100',
    textAlign: 'center',
    marginBottom: 10,
  },

  tituloCategorias: {
    fontSize: 16,
    fontWeight: '900',
    color: '#37474F',
    textAlign: 'center',
    marginBottom: 12,
  },

  difRow: {
    flexDirection: 'row',
    gap: 6,
  },

  difBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
  },

  difBtnActiva: {
    backgroundColor: '#5C6BC0',
  },

  difTexto: {
    fontSize: 12,
    fontWeight: '800',
    color: '#546E7A',
  },

  difTextoActiva: {
    color: '#FFFFFF',
  },

  metricasTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#607D8B',
    textAlign: 'center',
    marginTop: 8,
  },

  tabsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
  },

  tabBtn: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFE0B2',
  },

  tabBtnActiva: {
    backgroundColor: '#FF9800',
    borderColor: '#FF9800',
  },

  tabTexto: {
    fontSize: 12,
    fontWeight: '800',
    color: '#263238',
    textAlign: 'center',
  },

  tabTextoActiva: {
    color: '#FFFFFF',
  },

  retoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    borderWidth: 3,
    marginBottom: 18,
    elevation: 3,
  },

  retoTipo: {
    fontSize: 13,
    fontWeight: '800',
    color: '#546E7A',
    textTransform: 'uppercase',
    marginBottom: 12,
    textAlign: 'center',
  },

  expresionGrande: {
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },

  instruccion: {
    fontSize: 14,
    fontWeight: '600',
    color: '#607D8B',
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 21,
  },

  lineaPaso: {
    fontSize: 18,
    fontWeight: '800',
    color: '#37474F',
    marginVertical: 5,
  },

  listaVertical: {
    width: '100%',
    gap: 10,
    marginTop: 18,
  },

  opcionTextoBtn: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FFB74D',
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },

  opcionTextoLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#E65100',
    textAlign: 'center',
  },

  opcionesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },

  opcionCard: {
    width: '48%',
    borderRadius: 22,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },

  opcionTexto: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  opcionDeshabilitada: {
    opacity: 0.45,
  },

  pasosCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
    borderWidth: 2,
    borderColor: '#90CAF9',
    elevation: 3,
  },

  problemaTexto: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 25,
    textAlign: 'center',
    marginBottom: 12,
  },

  solucionBox: {
    width: '100%',
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    padding: 15,
    marginTop: 18,
    alignItems: 'center',
  },

  pasosTitulo: {
    fontSize: 16,
    fontWeight: '900',
    color: '#37474F',
    textAlign: 'center',
    marginVertical: 7,
  },

  explicacionFinal: {
    fontSize: 14,
    lineHeight: 22,
    color: '#2E7D32',
    textAlign: 'center',
    fontWeight: '700',
    marginTop: 10,
  },

  contadorPasos: {
    textAlign: 'center',
    color: '#607D8B',
    fontWeight: '800',
    marginVertical: 10,
  },

  pasoOperacion: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1565C0',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 10,
  },

  pasoExplicacion: {
    fontSize: 15,
    lineHeight: 23,
    color: '#37474F',
    textAlign: 'center',
    marginVertical: 8,
    fontWeight: '600',
  },

  escucharPasoBtn: {
    backgroundColor: '#E3F2FD',
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
    width: '100%',
    alignItems: 'center',
  },

  escucharPasoTexto: {
    color: '#1565C0',
    fontWeight: '800',
    fontSize: 14,
  },

  navegacionPasos: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    width: '100%',
  },

  pasoAnteriorBtn: {
    flex: 1,
    backgroundColor: '#78909C',
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },

  pasoSiguienteBtn: {
    flex: 1.5,
    backgroundColor: '#FF9800',
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },

  pasoNavTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },

  resultadoFinalBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    marginTop: 18,
    width: '100%',
  },

  resultadoFinalEtiqueta: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2E7D32',
    textTransform: 'uppercase',
  },

  resultadoFinalValor: {
    fontSize: 34,
    fontWeight: '900',
    color: '#1B5E20',
    marginVertical: 8,
  },

  pistaBtn: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FFB74D',
    borderWidth: 2,
    padding: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
  },

  pistaTexto: {
    color: '#E65100',
    fontSize: 14,
    fontWeight: '900',
  },

  pistaBox: {
    backgroundColor: '#FFFDE7',
    borderColor: '#FBC02D',
    borderWidth: 2,
    borderRadius: 16,
    padding: 14,
    marginTop: 12,
  },

  pistaContenido: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
    color: '#795548',
    textAlign: 'center',
  },

  siguienteBtn: {
    marginTop: 20,
    backgroundColor: '#FF9800',
    paddingVertical: 15,
    borderRadius: 18,
    alignItems: 'center',
  },

  siguienteTexto: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
});
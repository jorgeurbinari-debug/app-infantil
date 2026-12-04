import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cargarPreguntasModulo } from '../services/bancoPreguntas';

type TipoOperacion = 'suma' | 'resta' | 'multiplicacion' | 'division';

interface FilaOperacion {
  id: string;
  operacion?: TipoOperacion;
  tabla?: number;
  expresion: string;
  lecturaVoz: string;
  resultado: number;
  emoji: string;
  pista: string;
}

interface OpcionOperacion {
  id: string;
  valor: number;
  color: string;
  esCorrecta: boolean;
}

const OPERACIONES_CONFIG: {
  key: TipoOperacion;
  titulo: string;
  signo: string;
  color: string;
  intro: string;
}[] = [
  {
    key: 'suma',
    titulo: 'Suma',
    signo: '+',
    color: '#FF7043',
    intro: 'Empezamos con la suma. Juntamos cantidades paso a paso.',
  },
  {
    key: 'resta',
    titulo: 'Resta',
    signo: '-',
    color: '#42A5F5',
    intro: 'Ahora practicamos la resta. Quitamos cantidades con cuidado.',
  },
  {
    key: 'multiplicacion',
    titulo: 'Multiplicación',
    signo: '×',
    color: '#FFA726',
    intro: 'Pasamos a la multiplicación. Repetimos grupos iguales.',
  },
  {
    key: 'division',
    titulo: 'División',
    signo: '÷',
    color: '#26A69A',
    intro: 'Llegamos a la división. Repartimos en partes iguales.',
  },
];

const TABLAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const EMOJIS_TABLA = ['🍎', '⭐', '🌸', '🎈', '🍪', '🐠', '🍇', '🐶', '☀️', '🚀'];
const COLORES_OPCIONES = ['#FF7043', '#42A5F5', '#66BB6A', '#AB47BC'];

function generarFilasTabla(operacion: TipoOperacion, base: number): FilaOperacion[] {
  const emoji = EMOJIS_TABLA[(base - 1) % EMOJIS_TABLA.length];

  return TABLAS.map((factor) => {
    if (operacion === 'suma') {
      const resultado = base + factor;
      return {
        id: `suma-${base}-${factor}`,
        operacion,
        tabla: base,
        expresion: `${base} + ${factor} = ${resultado}`,
        lecturaVoz: `${base} más ${factor} es igual a ${resultado}.`,
        resultado,
        emoji,
        pista: `Si tienes ${base} y sumas ${factor}, obtienes ${resultado}.`,
      };
    }

    if (operacion === 'resta') {
      const minuendo = base + factor;
      const resultado = factor;
      return {
        id: `resta-${base}-${factor}`,
        operacion,
        tabla: base,
        expresion: `${minuendo} - ${base} = ${resultado}`,
        lecturaVoz: `${minuendo} menos ${base} es igual a ${resultado}.`,
        resultado,
        emoji,
        pista: `Si a ${minuendo} le quitas ${base}, te quedan ${resultado}.`,
      };
    }

    if (operacion === 'multiplicacion') {
      const resultado = base * factor;
      return {
        id: `mult-${base}-${factor}`,
        operacion,
        tabla: base,
        expresion: `${base} × ${factor} = ${resultado}`,
        lecturaVoz: `${base} por ${factor} es igual a ${resultado}.`,
        resultado,
        emoji,
        pista: `${factor} veces el número ${base} da como resultado ${resultado}.`,
      };
    }

    const dividendo = base * factor;
    const resultado = factor;
    return {
      id: `div-${base}-${factor}`,
      operacion,
      tabla: base,
      expresion: `${dividendo} ÷ ${base} = ${resultado}`,
      lecturaVoz: `${dividendo} entre ${base} es igual a ${resultado}.`,
      resultado,
      emoji,
      pista: `Si repartes ${dividendo} en grupos de ${base}, obtienes ${resultado}.`,
    };
  });
}

function esFilaValida(item: unknown): item is FilaOperacion {
  if (!item || typeof item !== 'object') return false;
  const f = item as Partial<FilaOperacion>;
  return (
    typeof f.id === 'string' &&
    typeof f.expresion === 'string' &&
    typeof f.resultado === 'number' &&
    Number.isFinite(f.resultado)
  );
}

function crearCuatroOpcionesNumericas(
  respuestaCorrecta: number,
  minimo = 0,
  radio = 3
): number[] {
  const setOpciones = new Set<number>([respuestaCorrecta]);
  let seguridad = 0;

  while (setOpciones.size < 4 && seguridad < 120) {
    seguridad++;
    const delta = Math.floor(Math.random() * (radio * 2 + 1)) - radio;
    const candidato = Math.max(minimo, respuestaCorrecta + delta);
    if (candidato !== respuestaCorrecta) {
      setOpciones.add(candidato);
    }
  }

  let relleno = minimo;
  while (setOpciones.size < 4) {
    if (relleno !== respuestaCorrecta) {
      setOpciones.add(relleno);
    }
    relleno++;
  }

  return Array.from(setOpciones).sort(() => Math.random() - 0.5);
}

export default function OperacionesScreen() {
  const router = useRouter();
  const [operacionActiva, setOperacionActiva] = useState<TipoOperacion>('suma');
  const [tablaActiva, setTablaActiva] = useState<number>(1);
  const bancoRemotoRef = useRef<FilaOperacion[]>([]);

  const obtenerFilasDisponibles = (
    op: TipoOperacion,
    tabla: number
  ): FilaOperacion[] => {
    const filtradas = bancoRemotoRef.current.filter(
      (item) => item.operacion === op && item.tabla === tabla
    );
    if (filtradas.length >= 10) {
      return filtradas.slice(0, 10);
    }
    return generarFilasTabla(op, tabla);
  };

  const obtenerPoolRetos = (op: TipoOperacion, tabla: number): FilaOperacion[] => {
    const filtradas = bancoRemotoRef.current.filter(
      (item) => item.operacion === op && item.tabla === tabla
    );
    return filtradas.length > 0 ? filtradas : generarFilasTabla(op, tabla);
  };

  const [filas, setFilas] = useState<FilaOperacion[]>(() =>
    generarFilasTabla('suma', 1)
  );

  useEffect(() => {
    setFilas(obtenerFilasDisponibles(operacionActiva, tablaActiva));
  }, [operacionActiva, tablaActiva]);

  const [filaSeleccionada, setFilaSeleccionada] = useState<FilaOperacion>(() =>
    generarFilasTabla('suma', 1)[0]
  );
  const [mensajeZorro, setMensajeZorro] = useState(
    () => generarFilasTabla('suma', 1)[0].pista
  );

  const [estrellas, setEstrellas] = useState<number>(1);
  const [modoJuego, setModoJuego] = useState<boolean>(false);
  const [preguntaReto, setPreguntaReto] = useState<string>('');
  const [respuestaCorrecta, setRespuestaCorrecta] = useState<number>(2);
  const [opciones, setOpciones] = useState<OpcionOperacion[]>([]);
  const [celebracion, setCelebracion] = useState<string | null>(null);
  const [bloqueadoPorAcierto, setBloqueadoPorAcierto] = useState<boolean>(false);

  const siguienteRetoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const configActual = useMemo(
    () => OPERACIONES_CONFIG.find((op) => op.key === operacionActiva) ?? OPERACIONES_CONFIG[0],
    [operacionActiva]
  );

  const limpiarTimeout = () => {
    if (siguienteRetoTimeoutRef.current) {
      clearTimeout(siguienteRetoTimeoutRef.current);
      siguienteRetoTimeoutRef.current = null;
    }
  };

  const hablar = (texto: string) => {
    Speech.stop();
    Speech.speak(texto, {
      language: 'es-ES',
      rate: 0.85,
      pitch: 1.05,
    });
  };

  useEffect(() => {
    let montado = true;
    const inicial = generarFilasTabla('suma', 1)[0];
    hablar(`¡Hola! Empezamos con la Suma, tabla del 1. ${inicial.lecturaVoz}`);

    cargarPreguntasModulo<FilaOperacion>({
      modulo: 'operaciones',
      respaldoLocal: generarFilasTabla('suma', 1),
      onSincronizado: (remotas) => {
        if (!montado) return;
        const validas = remotas.filter(esFilaValida);
        if (validas.length > 0) {
          bancoRemotoRef.current = validas;
          setFilas(obtenerFilasDisponibles(operacionActiva, tablaActiva));
        }
      },
    }).then((iniciales) => {
      if (!montado) return;
      const validas = iniciales.filter(esFilaValida);
      if (validas.length > 0) {
        bancoRemotoRef.current = validas;
        setFilas(obtenerFilasDisponibles(operacionActiva, tablaActiva));
      }
    });

    return () => {
      montado = false;
      limpiarTimeout();
      Speech.stop();
    };
  }, []);

  const seleccionarOperacion = (nuevaOp: TipoOperacion) => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);
    setOperacionActiva(nuevaOp);

    const nuevasFilas = obtenerFilasDisponibles(nuevaOp, tablaActiva);
    setFilas(nuevasFilas);
    setFilaSeleccionada(nuevasFilas[0]);

    const opInfo = OPERACIONES_CONFIG.find((o) => o.key === nuevaOp);
    const msg = `${opInfo?.intro ?? ''} Tabla del ${tablaActiva}. ${nuevasFilas[0].lecturaVoz}`;
    setMensajeZorro(msg);
    hablar(msg);

    if (modoJuego) {
      construirReto(nuevaOp, tablaActiva);
    }
  };

  const seleccionarTabla = (nuevaTabla: number) => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);
    setTablaActiva(nuevaTabla);

    const nuevasFilas = obtenerFilasDisponibles(operacionActiva, nuevaTabla);
    setFilas(nuevasFilas);
    setFilaSeleccionada(nuevasFilas[0]);

    const msg = `Tabla del ${nuevaTabla} de ${configActual.titulo.toLowerCase()}. ${nuevasFilas[0].lecturaVoz}`;
    setMensajeZorro(msg);
    hablar(msg);

    if (modoJuego) {
      construirReto(operacionActiva, nuevaTabla);
    }
  };

  const tocarFila = (fila: FilaOperacion) => {
    setFilaSeleccionada(fila);
    const msg = `${fila.lecturaVoz} ${fila.pista}`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const construirReto = (
    opForzada: TipoOperacion = operacionActiva,
    tablaForzada: number = tablaActiva
  ) => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);

    const poolFilas = obtenerPoolRetos(opForzada, tablaForzada);
    const elegida = poolFilas[Math.floor(Math.random() * poolFilas.length)];

    const sinIgual = elegida.expresion.split('=')[0].trim();
    const signoTexto =
      opForzada === 'suma'
        ? 'más'
        : opForzada === 'resta'
          ? 'menos'
          : opForzada === 'multiplicacion'
            ? 'por'
            : 'entre';

    const partes = sinIgual.split(' ');
    const parte1 = partes[0] ?? '';
    const parte3 = partes[2] ?? '';

    setPreguntaReto(`${sinIgual} = ?`);
    setRespuestaCorrecta(elegida.resultado);

    const valores = crearCuatroOpcionesNumericas(elegida.resultado, 0, 3);
    const todasOpciones = valores.map((val, idx) => ({
      id: `op-${elegida.id}-${val}-${idx}`,
      valor: val,
      color: COLORES_OPCIONES[idx % COLORES_OPCIONES.length],
      esCorrecta: val === elegida.resultado,
    }));

    setOpciones(todasOpciones);

    const msg = `¿Cuánto es ${parte1} ${signoTexto} ${parte3}?`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const iniciarJuego = () => {
    setModoJuego(true);
    construirReto(operacionActiva, tablaActiva);
  };

  const responder = (opcion: OpcionOperacion) => {
    if (bloqueadoPorAcierto) return;

    if (opcion.esCorrecta) {
      setBloqueadoPorAcierto(true);
      setEstrellas((prev) => prev + 1);
      const msg = `¡Bravo, muy bien! Tienes una estrella. La respuesta es ${respuestaCorrecta}. Vamos a pasar al siguiente reto.`;
      setCelebracion('🎉 ¡Bravo, muy bien! Tienes una estrella ⭐');
      setMensajeZorro(msg);
      hablar(msg);

      siguienteRetoTimeoutRef.current = setTimeout(() => {
        construirReto(operacionActiva, tablaActiva);
      }, 8000);
    } else {
      setCelebracion(null);
      const msg = 'Casi, esa no es la respuesta. Volvamos a intentarlo.';
      setMensajeZorro(msg);
      hablar(msg);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.fijoSuperior}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.volverBtn}
            onPress={() => {
              limpiarTimeout();
              Speech.stop();
              router.back();
            }}
          >
            <Text style={styles.volverTexto}>← Inicio</Text>
          </TouchableOpacity>

          <View style={styles.progresoBadge}>
            <Text style={styles.progresoTexto}>⭐ {estrellas} estrellas</Text>
          </View>
        </View>

        <View style={styles.zorroCard}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={() => hablar(mensajeZorro)}
          >
            <Text style={styles.zorroEmoji}>🦊</Text>
            <Text style={styles.escucharTag}>🔊 Oír</Text>
          </TouchableOpacity>
          <View style={styles.globoTexto}>
            <Text style={styles.zorroNombre}>Zori te dice:</Text>
            <Text style={styles.zorroMensaje}>{mensajeZorro}</Text>
          </View>
        </View>

        {celebracion && (
          <View style={styles.celebracionBanner}>
            <Text style={styles.celebracionTexto}>{celebracion}</Text>
          </View>
        )}

        {!modoJuego && (
          <TouchableOpacity
            style={[styles.destacadoFijoCard, { borderColor: configActual.color }]}
            activeOpacity={0.85}
            onPress={() => tocarFila(filaSeleccionada)}
          >
            <View style={styles.destacadoEmojiBox}>
              <Text style={styles.destacadoEmoji}>{filaSeleccionada.emoji}</Text>
              <Text style={styles.destacadoEtiqueta}>
                {configActual.titulo} · Tabla {tablaActiva}
              </Text>
            </View>

            <View style={styles.destacadoInfoBox}>
              <Text style={[styles.destacadoExpresion, { color: configActual.color }]}>
                {filaSeleccionada.expresion}
              </Text>
              <Text style={styles.escucharFilaTexto}>🔊 Toca para escuchar</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!modoJuego ? (
          <>
            <View style={styles.cajitaPrincipal}>
              <Text style={styles.cajitaTitulo}>Aprendiendo tablas con Zori</Text>
              <Text style={styles.cajitaSubtitulo}>
                Orden recomendado: primero Suma, luego Resta, Multiplicación y División
              </Text>

              <View style={styles.tabsRow}>
                {OPERACIONES_CONFIG.map((op) => {
                  const activa = op.key === operacionActiva;
                  return (
                    <TouchableOpacity
                      key={op.key}
                      style={[
                        styles.tabBtn,
                        { backgroundColor: op.color },
                        activa && styles.tabBtnActiva,
                      ]}
                      activeOpacity={0.85}
                      onPress={() => seleccionarOperacion(op.key)}
                    >
                      <Text style={styles.tabSigno}>{op.signo}</Text>
                      <Text style={styles.tabTexto}>{op.titulo}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.subEtiqueta}>Elige la tabla (empieza por el 1):</Text>
              <View style={styles.tablasRow}>
                {TABLAS.map((num) => {
                  const seleccionada = num === tablaActiva;
                  return (
                    <TouchableOpacity
                      key={num}
                      style={[
                        styles.tablaBtn,
                        seleccionada && {
                          backgroundColor: configActual.color,
                          borderColor: '#263238',
                        },
                      ]}
                      activeOpacity={0.85}
                      onPress={() => seleccionarTabla(num)}
                    >
                      <Text
                        style={[
                          styles.tablaBtnTexto,
                          seleccionada && styles.tablaBtnTextoActiva,
                        ]}
                      >
                        {num}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <Text style={styles.seccionTitulo}>
              Tabla del {tablaActiva} ({configActual.titulo})
            </Text>

            <View style={styles.listaFilas}>
              {filas.map((fila) => {
                const esActual = fila.id === filaSeleccionada.id;
                return (
                  <TouchableOpacity
                    key={fila.id}
                    style={[
                      styles.filaCard,
                      esActual && {
                        borderColor: configActual.color,
                        backgroundColor: '#FFF3E0',
                      },
                    ]}
                    activeOpacity={0.85}
                    onPress={() => tocarFila(fila)}
                  >
                    <Text style={styles.filaExpresion}>{fila.expresion}</Text>
                    <Text style={styles.filaEmoji}>{fila.emoji}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.juegoBtn} onPress={iniciarJuego}>
              <Text style={styles.juegoBtnTexto}>
                🎮 ¡Jugar y practicar {configActual.titulo} (Tabla del {tablaActiva})!
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={[styles.retoCard, { borderColor: configActual.color }]}>
              <Text style={styles.retoSubtitulo}>
                Reto de {configActual.titulo} · Tabla del {tablaActiva}
              </Text>
              <Text style={[styles.retoPregunta, { color: configActual.color }]}>
                {preguntaReto}
              </Text>
            </View>

            <View style={styles.opcionesGrid}>
              {opciones.map((op) => (
                <TouchableOpacity
                  key={op.id}
                  style={[styles.opcionCard, { backgroundColor: op.color }]}
                  activeOpacity={0.85}
                  onPress={() => responder(op)}
                >
                  <Text style={styles.opcionTexto}>{op.valor}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.accionesRow}>
              <TouchableOpacity
                style={styles.siguienteBtn}
                onPress={() => construirReto(operacionActiva, tablaActiva)}
              >
                <Text style={styles.siguienteTexto}>↻ Otro reto</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.volverTablaBtn}
                onPress={() => {
                  limpiarTimeout();
                  setBloqueadoPorAcierto(false);
                  setModoJuego(false);
                  setCelebracion(null);
                }}
              >
                <Text style={styles.volverTablaTexto}>← Ver tabla</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9E6' },
  fijoSuperior: { paddingHorizontal: 20, paddingTop: 12 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 40 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  volverBtn: { backgroundColor: '#FFFFFF', paddingVertical: 9, paddingHorizontal: 14, borderRadius: 16, borderWidth: 2, borderColor: '#FFE0B2' },
  volverTexto: { fontSize: 14, fontWeight: '800', color: '#E65100' },
  progresoBadge: { backgroundColor: '#FFF3E0', paddingVertical: 9, paddingHorizontal: 14, borderRadius: 16, borderWidth: 2, borderColor: '#FFB74D' },
  progresoTexto: { fontSize: 14, fontWeight: '800', color: '#E65100' },
  zorroCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 12, marginBottom: 10, borderWidth: 2, borderColor: '#FFE0B2', elevation: 3 },
  avatarContainer: { width: 62, height: 68, borderRadius: 16, backgroundColor: '#FFF3E0', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  zorroEmoji: { fontSize: 32 },
  escucharTag: { fontSize: 11, fontWeight: '800', color: '#E65100', marginTop: 2 },
  globoTexto: { flex: 1, paddingRight: 8 },
  zorroNombre: { fontSize: 12, fontWeight: '700', color: '#E65100', marginBottom: 2 },
  zorroMensaje: { fontSize: 14, fontWeight: '600', color: '#37474F', lineHeight: 19 },
  celebracionBanner: { backgroundColor: '#E8F5E9', borderColor: '#66BB6A', borderWidth: 2, borderRadius: 16, padding: 10, marginBottom: 10, alignItems: 'center' },
  celebracionTexto: { fontSize: 15, fontWeight: '800', color: '#2E7D32', textAlign: 'center' },
  destacadoFijoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 3,
    marginBottom: 6,
    elevation: 3,
  },
  destacadoEmojiBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 12,
    borderRightWidth: 1.5,
    borderRightColor: '#ECEFF1',
  },
  destacadoEmoji: { fontSize: 30 },
  destacadoEtiqueta: { fontSize: 11, fontWeight: '800', color: '#546E7A', marginTop: 2 },
  destacadoInfoBox: { flex: 1, paddingLeft: 12 },
  destacadoExpresion: { fontSize: 26, fontWeight: '900' },
  escucharFilaTexto: { fontSize: 12, fontWeight: '800', color: '#E65100', marginTop: 2 },
  cajitaPrincipal: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, marginTop: 4, marginBottom: 16, borderWidth: 2, borderColor: '#FFE0B2', elevation: 3 },
  cajitaTitulo: { fontSize: 18, fontWeight: '900', color: '#263238' },
  cajitaSubtitulo: { fontSize: 12, fontWeight: '600', color: '#546E7A', marginTop: 2, marginBottom: 12 },
  tabsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginBottom: 14 },
  tabBtn: { flex: 1, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 4, alignItems: 'center', elevation: 2 },
  tabBtnActiva: { borderWidth: 3, borderColor: '#263238', transform: [{ scale: 1.03 }] },
  tabSigno: { fontSize: 20, fontWeight: '900', color: '#FFFFFF' },
  tabTexto: { fontSize: 11, fontWeight: '800', color: '#FFFDE7', marginTop: 2 },
  subEtiqueta: { fontSize: 13, fontWeight: '800', color: '#37474F', marginBottom: 8 },
  tablasRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 },
  tablaBtn: { width: '18%', paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: '#FFFDF7', borderWidth: 2, borderColor: '#FFE0B2' },
  tablaBtnTexto: { fontSize: 15, fontWeight: '800', color: '#37474F' },
  tablaBtnTextoActiva: { color: '#FFFFFF' },
  seccionTitulo: { fontSize: 17, fontWeight: '800', color: '#263238', marginBottom: 10 },
  listaFilas: { gap: 8 },
  filaCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, borderWidth: 2, borderColor: '#ECEFF1', elevation: 1 },
  filaExpresion: { fontSize: 18, fontWeight: '800', color: '#263238' },
  filaEmoji: { fontSize: 24 },
  juegoBtn: { marginTop: 20, backgroundColor: '#2E7D32', paddingVertical: 16, paddingHorizontal: 18, borderRadius: 20, alignItems: 'center', elevation: 4 },
  juegoBtnTexto: { fontSize: 16, fontWeight: '800', color: '#FFFFFF', textAlign: 'center' },
  retoCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 22, alignItems: 'center', borderWidth: 3, marginBottom: 18, elevation: 3 },
  retoSubtitulo: { fontSize: 13, fontWeight: '800', color: '#546E7A', marginBottom: 8 },
  retoPregunta: { fontSize: 36, fontWeight: '900' },
  opcionesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  opcionCard: { width: '48%', borderRadius: 20, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  opcionTexto: { fontSize: 28, fontWeight: '900', color: '#FFFFFF' },
  accionesRow: { flexDirection: 'row', gap: 10, marginTop: 20 },
  siguienteBtn: { flex: 1, backgroundColor: '#FF9800', paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  siguienteTexto: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  volverTablaBtn: { flex: 1, backgroundColor: '#FFFFFF', paddingVertical: 14, borderRadius: 16, alignItems: 'center', borderWidth: 2, borderColor: '#CFD8DC' },
  volverTablaTexto: { color: '#37474F', fontWeight: '800', fontSize: 15 },
});
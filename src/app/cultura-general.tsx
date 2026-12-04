import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    NivelCultura,
    PREGUNTAS_CULTURA_GENERAL,
    PreguntaCultura,
} from '../data/culturaGeneralData';
import { cargarPreguntasModulo } from '../services/bancoPreguntas';

const COLORES_OPCION = ['#FF7043', '#42A5F5', '#66BB6A', '#AB47BC'];

const SIGUIENTE_NIVEL: Record<NivelCultura, NivelCultura | null> = {
  basico: 'intermedio',
  intermedio: 'avanzado',
  avanzado: null,
};

const ETIQUETA_NIVEL: Record<NivelCultura, string> = {
  basico: 'básico',
  intermedio: 'intermedio',
  avanzado: 'avanzado',
};

function estimarMs(texto: string): number {
  return Math.max(3200, texto.trim().length * 105 + 2200);
}

function barajar<T>(lista: T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function esPreguntaValida(item: unknown): item is PreguntaCultura {
  if (!item || typeof item !== 'object') return false;
  const p = item as Partial<PreguntaCultura>;
  const nivelOk = p.nivel === 'basico' || p.nivel === 'intermedio' || p.nivel === 'avanzado';
  return (
    typeof p.id === 'string' &&
    nivelOk &&
    typeof p.pregunta === 'string' &&
    Array.isArray(p.opciones) &&
    p.opciones.length >= 2 &&
    typeof p.respuestaCorrecta === 'string'
  );
}

function normalizarPregunta(item: PreguntaCultura, idx: number): PreguntaCultura {
  return {
    ...item,
    categoria: item.categoria || 'Cultura General',
    explicacion: item.explicacion || `La respuesta correcta es ${item.respuestaCorrecta}.`,
    pista: item.pista || 'Observa bien cada opción antes de elegir.',
    color: item.color || COLORES_OPCION[idx % COLORES_OPCION.length],
  };
}

export default function CulturaGeneralScreen() {
  const router = useRouter();
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sesionRef = useRef(0);
  const bloqueoRef = useRef(false);
  const bancoRef = useRef<PreguntaCultura[]>(PREGUNTAS_CULTURA_GENERAL);

  const estrellaSubidaY = useRef(new Animated.Value(0)).current;
  const estrellaEscala = useRef(new Animated.Value(0.65)).current;
  const estrellaOpacidad = useRef(new Animated.Value(0)).current;

  const colasPorNivelRef = useRef<Record<NivelCultura, PreguntaCultura[]>>({
    basico: [],
    intermedio: [],
    avanzado: [],
  });
  const respondidasEnCicloRef = useRef<Record<NivelCultura, number>>({
    basico: 0,
    intermedio: 0,
    avanzado: 0,
  });

  const [nivel, setNivel] = useState<NivelCultura>('basico');
  const [preguntaActual, setPreguntaActual] = useState<PreguntaCultura>(
    PREGUNTAS_CULTURA_GENERAL[0]
  );

  const [estrellas, setEstrellas] = useState(0);
  const [completados, setCompletados] = useState(0);
  const [aciertos, setAciertos] = useState(0);
  const [intentos, setIntentos] = useState(0);

  const [bloqueado, setBloqueado] = useState(false);
  const [solucionVisible, setSolucionVisible] = useState(false);
  const [pistaVisible, setPistaVisible] = useState(false);
  const [estrellaVisible, setEstrellaVisible] = useState(false);
  const [nivelSugerido, setNivelSugerido] = useState<NivelCultura | null>(null);
  const [mensajeZorro, setMensajeZorro] = useState(
    '¡Hola! Soy Zori. Elige un nivel y respondamos preguntas de Cultura General.'
  );

  const limpiarTodo = () => {
    sesionRef.current += 1;
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  const programarTimer = (fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  const animarEstrellaSubiendo = () => {
    estrellaSubidaY.setValue(40);
    estrellaEscala.setValue(0.65);
    estrellaOpacidad.setValue(1);
    setEstrellaVisible(true);

    Animated.parallel([
      Animated.timing(estrellaSubidaY, {
        toValue: -260,
        duration: 1150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(estrellaEscala, {
          toValue: 1.45,
          duration: 320,
          easing: Easing.out(Easing.back(1.5)),
          useNativeDriver: true,
        }),
        Animated.timing(estrellaEscala, {
          toValue: 0.9,
          duration: 830,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(650),
        Animated.timing(estrellaOpacidad, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setEstrellaVisible(false);
    });
  };

  const decirTexto = (
    texto: string,
    sesionActual: number,
    alTerminar?: () => void
  ) => {
    if (!texto.trim()) {
      alTerminar?.();
      return;
    }

    let terminado = false;
    const finalizar = (): void => {
      if (terminado || sesionRef.current !== sesionActual) return;
      terminado = true;
      alTerminar?.();
    };

    programarTimer(finalizar, estimarMs(texto));

    Speech.speak(texto, {
      language: 'es-PE',
      rate: 0.9,
      pitch: 1.05,
      onDone: () => {
        const id = setTimeout(finalizar, 350);
        timersRef.current.push(id);
      },
      onError: () => {
        finalizar();
      },
    });
  };

  const obtenerSiguienteDeCola = (nivelObjetivo: NivelCultura): PreguntaCultura => {
    if (colasPorNivelRef.current[nivelObjetivo].length === 0) {
      const pool = bancoRef.current.filter((p) => p.nivel === nivelObjetivo);
      const fuente = pool.length > 0 ? pool : bancoRef.current;
      colasPorNivelRef.current[nivelObjetivo] = barajar(fuente);
      respondidasEnCicloRef.current[nivelObjetivo] = 0;
    }

    return colasPorNivelRef.current[nivelObjetivo].pop()!;
  };

  const cargarPregunta = (
    nivelObjetivo: NivelCultura = nivel,
    reiniciarCiclo = false,
    reproducirVoz = true
  ) => {
    limpiarTodo();
    const sesionActual = sesionRef.current;

    if (reiniciarCiclo) {
      colasPorNivelRef.current[nivelObjetivo] = [];
      respondidasEnCicloRef.current[nivelObjetivo] = 0;
    }

    Speech.stop();
    bloqueoRef.current = false;
    setBloqueado(false);
    setSolucionVisible(false);
    setPistaVisible(false);
    setNivelSugerido(null);

    const elegida = obtenerSiguienteDeCola(nivelObjetivo);
    setPreguntaActual(elegida);
    setMensajeZorro(elegida.pregunta);

    if (reproducirVoz) {
      programarTimer(() => {
        if (sesionRef.current !== sesionActual) return;
        decirTexto(elegida.pregunta, sesionActual);
      }, 150);
    }
  };

  const aplicarNuevoBanco = (preguntasCandidatas: unknown[], reproducirVoz: boolean) => {
    const validas = preguntasCandidatas
      .filter(esPreguntaValida)
      .map((item, idx) => normalizarPregunta(item, idx));

    if (validas.length === 0) return;

    bancoRef.current = validas;
    colasPorNivelRef.current = { basico: [], intermedio: [], avanzado: [] };
    respondidasEnCicloRef.current = { basico: 0, intermedio: 0, avanzado: 0 };

    if (!bloqueoRef.current && nivelSugerido === null) {
      cargarPregunta(nivel, true, reproducirVoz);
    }
  };

  useEffect(() => {
    let montado = true;
    cargarPregunta('basico', true, true);

    cargarPreguntasModulo<PreguntaCultura>({
      modulo: 'cultura',
      respaldoLocal: PREGUNTAS_CULTURA_GENERAL,
      onSincronizado: (remotas) => {
        if (!montado) return;
        aplicarNuevoBanco(remotas, false);
      },
    }).then((iniciales) => {
      if (!montado || !Array.isArray(iniciales) || iniciales.length === 0) return;
      aplicarNuevoBanco(iniciales, true);
    });

    return () => {
      montado = false;
      limpiarTodo();
      Speech.stop();
    };
  }, []);

  const confirmarCambioNivel = (aceptar: boolean) => {
    const destino = nivelSugerido;
    setNivelSugerido(null);

    if (aceptar && destino) {
      setNivel(destino);
      cargarPregunta(destino, true);
    } else {
      cargarPregunta(nivel, true);
    }
  };

  const seleccionarOpcion = (opcion: string) => {
    if (bloqueoRef.current || nivelSugerido !== null) return;
    setIntentos((prev) => prev + 1);

    if (opcion === preguntaActual.respuestaCorrecta) {
      limpiarTodo();
      const sesionActual = sesionRef.current;
      Speech.stop();

      bloqueoRef.current = true;
      setBloqueado(true);
      setEstrellas((prev) => prev + 1);
      setCompletados((prev) => prev + 1);
      setAciertos((prev) => prev + 1);
      setSolucionVisible(true);
      animarEstrellaSubiendo();

      const nuevoConteoCiclo = respondidasEnCicloRef.current[nivel] + 1;
      respondidasEnCicloRef.current[nivel] = nuevoConteoCiclo;

      const totalNivel = bancoRef.current.filter((p) => p.nivel === nivel).length;
      const completoElNivel = totalNivel > 0 && nuevoConteoCiclo >= totalNivel;

      const textoRespuesta = `La respuesta es ${preguntaActual.respuestaCorrecta}. ${preguntaActual.explicacion}`;
      setMensajeZorro(textoRespuesta);

      programarTimer(() => {
        if (sesionRef.current !== sesionActual) return;

        decirTexto(textoRespuesta, sesionActual, () => {
          const proximoNivel = SIGUIENTE_NIVEL[nivel];

          if (completoElNivel && proximoNivel) {
            const preguntaCambio = `¡Completaste todo el nivel ${ETIQUETA_NIVEL[nivel]}! ¿Quieres que sigamos intentándolo con el nivel ${ETIQUETA_NIVEL[proximoNivel]}?`;
            setNivelSugerido(proximoNivel);
            setMensajeZorro(preguntaCambio);
            decirTexto(preguntaCambio, sesionActual);
            return;
          }

          if (completoElNivel && !proximoNivel) {
            const mensajeFinal =
              '¡Completaste todas las preguntas del nivel avanzado! Sigamos practicando con un nuevo ciclo.';
            setMensajeZorro(mensajeFinal);
            decirTexto(mensajeFinal, sesionActual, () => {
              programarTimer(() => {
                if (sesionRef.current !== sesionActual) return;
                cargarPregunta(nivel, true);
              }, 400);
            });
            return;
          }

          programarTimer(() => {
            if (sesionRef.current !== sesionActual) return;
            cargarPregunta(nivel, false);
          }, 400);
        });
      }, 150);
    } else {
      const msgError = `¡Casi! Inténtalo de nuevo. Pista: ${preguntaActual.pista}`;
      setMensajeZorro(msgError);
      Speech.stop();
      Speech.speak(msgError, { language: 'es-PE', rate: 0.9, pitch: 1.05 });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.volverBtn}
            onPress={() => {
              limpiarTodo();
              Speech.stop();
              router.back();
            }}
          >
            <Text style={styles.volverTexto}>← Volver</Text>
          </TouchableOpacity>

          <View style={styles.progresoBadge}>
            <Text style={styles.progresoTexto}>⭐ {estrellas} estrellas</Text>
          </View>
        </View>

        <View style={styles.zorroCard}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={() => {
              Speech.stop();
              Speech.speak(mensajeZorro, { language: 'es-PE', rate: 0.9, pitch: 1.05 });
            }}
          >
            <Text style={styles.zorroEmoji}>🦊</Text>
            <Text style={styles.escucharTag}>🔊 Oír</Text>
          </TouchableOpacity>
          <View style={styles.globoTexto}>
            <Text style={styles.zorroNombre}>Zori • Cultura General</Text>
            <Text style={styles.zorroMensaje}>{mensajeZorro}</Text>
          </View>
        </View>

        {nivelSugerido && (
          <View style={styles.sugerenciaBox}>
            <Text style={styles.sugerenciaTexto}>
              ¿Quieres que sigamos intentándolo con el nivel {ETIQUETA_NIVEL[nivelSugerido]} ya que
              logramos completar el nivel {ETIQUETA_NIVEL[nivel]}?
            </Text>
            <View style={styles.sugerenciaBtns}>
              <TouchableOpacity
                style={styles.btnSi}
                onPress={() => confirmarCambioNivel(true)}
              >
                <Text style={styles.btnAccionTexto}>
                  Sí, pasar a {ETIQUETA_NIVEL[nivelSugerido]}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnNo}
                onPress={() => confirmarCambioNivel(false)}
              >
                <Text style={styles.btnAccionTexto}>No, quedarme aquí</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.panelNiveles}>
          <View style={styles.nivelesRow}>
            {(
              [
                { key: 'basico', label: 'Básico' },
                { key: 'intermedio', label: 'Intermedio' },
                { key: 'avanzado', label: 'Avanzado' },
              ] as { key: NivelCultura; label: string }[]
            ).map((item) => {
              const activa = nivel === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.nivelBtn, activa && styles.nivelBtnActiva]}
                  onPress={() => {
                    setNivel(item.key);
                    cargarPregunta(item.key, false);
                  }}
                >
                  <Text style={[styles.nivelTexto, activa && styles.nivelTextoActiva]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.metricasTexto}>
            Completados: {completados} • Aciertos: {aciertos} • Intentos: {intentos}
          </Text>
        </View>

        <View style={[styles.preguntaCard, { borderColor: preguntaActual.color }]}>
          <Text style={styles.categoriaTag}>
            {preguntaActual.categoria} • {preguntaActual.nivel.toUpperCase()}
          </Text>
          <Text style={styles.preguntaTexto}>{preguntaActual.pregunta}</Text>

          {solucionVisible && (
            <View style={styles.solucionBox}>
              <Text style={styles.solucionTitulo}>Respuesta: {preguntaActual.respuestaCorrecta}</Text>
              <Text style={styles.solucionExplicacion}>{preguntaActual.explicacion}</Text>
            </View>
          )}
        </View>

        <View style={styles.opcionesCol}>
          {preguntaActual.opciones.map((op, idx) => (
            <TouchableOpacity
              key={`${preguntaActual.id}-${idx}`}
              disabled={bloqueado || nivelSugerido !== null}
              style={[
                styles.opcionBtn,
                { backgroundColor: COLORES_OPCION[idx % COLORES_OPCION.length] },
                (bloqueado || nivelSugerido !== null) && styles.opcionDeshabilitada,
              ]}
              onPress={() => seleccionarOpcion(op)}
            >
              <Text style={styles.opcionTexto}>{op}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {!solucionVisible && !bloqueado && nivelSugerido === null && (
          <TouchableOpacity
            style={styles.pistaBtn}
            onPress={() => {
              setPistaVisible(true);
              setMensajeZorro(preguntaActual.pista);
              Speech.stop();
              Speech.speak(preguntaActual.pista, { language: 'es-PE', rate: 0.9, pitch: 1.05 });
            }}
          >
            <Text style={styles.pistaTexto}>💡 Necesito una pista</Text>
          </TouchableOpacity>
        )}

        {pistaVisible && (
          <View style={styles.pistaBox}>
            <Text style={styles.pistaContenido}>💡 {preguntaActual.pista}</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.siguienteBtn}
          onPress={() => cargarPregunta(nivel, false)}
        >
          <Text style={styles.siguienteTexto}>↻ Siguiente pregunta</Text>
        </TouchableOpacity>
      </ScrollView>

      {estrellaVisible && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.estrellaVoladora,
            {
              opacity: estrellaOpacidad,
              transform: [
                { translateY: estrellaSubidaY },
                { scale: estrellaEscala },
              ],
            },
          ]}
        >
          <Text style={styles.estrellaVoladoraTexto}>⭐</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9E6' },
  scrollContent: { padding: 20, paddingTop: 20, paddingBottom: 40 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  volverBtn: { backgroundColor: '#FFFFFF', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: '#FFE0B2' },
  volverTexto: { fontSize: 15, fontWeight: '800', color: '#E65100' },
  progresoBadge: { backgroundColor: '#FFF3E0', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: '#FFB74D' },
  progresoTexto: { fontSize: 15, fontWeight: '800', color: '#E65100' },
  zorroCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 24, padding: 14, marginBottom: 14, borderWidth: 2, borderColor: '#FFE0B2', elevation: 3 },
  avatarContainer: { width: 68, height: 74, borderRadius: 20, backgroundColor: '#FFF3E0', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  zorroEmoji: { fontSize: 36 },
  escucharTag: { fontSize: 11, fontWeight: '800', color: '#E65100', marginTop: 2 },
  globoTexto: { flex: 1 },
  zorroNombre: { fontSize: 12, fontWeight: '700', color: '#E65100', marginBottom: 2 },
  zorroMensaje: { fontSize: 14, fontWeight: '600', color: '#37474F', lineHeight: 20 },
  sugerenciaBox: { backgroundColor: '#EDE7F6', borderColor: '#7E57C2', borderWidth: 2, borderRadius: 18, padding: 14, marginBottom: 14 },
  sugerenciaTexto: { fontSize: 14, fontWeight: '800', color: '#311B92', textAlign: 'center', lineHeight: 21, marginBottom: 12 },
  sugerenciaBtns: { flexDirection: 'row', gap: 10 },
  btnSi: { flex: 1, backgroundColor: '#43A047', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 14, alignItems: 'center' },
  btnNo: { flex: 1, backgroundColor: '#78909C', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 14, alignItems: 'center' },
  btnAccionTexto: { color: '#FFFFFF', fontWeight: '800', fontSize: 13, textAlign: 'center' },
  panelNiveles: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 12, marginBottom: 14, borderWidth: 2, borderColor: '#FFE0B2' },
  nivelesRow: { flexDirection: 'row', gap: 8 },
  nivelBtn: { flex: 1, paddingVertical: 9, borderRadius: 12, backgroundColor: '#F5F5F5', alignItems: 'center' },
  nivelBtnActiva: { backgroundColor: '#5C6BC0' },
  nivelTexto: { fontSize: 12, fontWeight: '800', color: '#546E7A' },
  nivelTextoActiva: { color: '#FFFFFF' },
  metricasTexto: { fontSize: 12, fontWeight: '700', color: '#607D8B', textAlign: 'center', marginTop: 8 },
  preguntaCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 3, marginBottom: 16, elevation: 3 },
  categoriaTag: { fontSize: 12, fontWeight: '800', color: '#546E7A', textTransform: 'uppercase', textAlign: 'center', marginBottom: 8 },
  preguntaTexto: { fontSize: 20, fontWeight: '900', color: '#263238', textAlign: 'center', lineHeight: 28 },
  solucionBox: { backgroundColor: '#E8F5E9', borderRadius: 16, padding: 14, marginTop: 16 },
  solucionTitulo: { fontSize: 15, fontWeight: '900', color: '#1B5E20', textAlign: 'center', marginBottom: 6 },
  solucionExplicacion: { fontSize: 14, fontWeight: '700', color: '#2E7D32', textAlign: 'center', lineHeight: 20 },
  opcionesCol: { gap: 10 },
  opcionBtn: { borderRadius: 18, paddingVertical: 15, paddingHorizontal: 16, alignItems: 'center', elevation: 2 },
  opcionTexto: { fontSize: 16, fontWeight: '900', color: '#FFFFFF', textAlign: 'center' },
  opcionDeshabilitada: { opacity: 0.45 },
  pistaBtn: { backgroundColor: '#FFF3E0', borderColor: '#FFB74D', borderWidth: 2, padding: 13, borderRadius: 16, alignItems: 'center', marginTop: 12 },
  pistaTexto: { color: '#E65100', fontSize: 14, fontWeight: '900' },
  pistaBox: { backgroundColor: '#FFFDE7', borderColor: '#FBC02D', borderWidth: 2, borderRadius: 16, padding: 13, marginTop: 10 },
  pistaContenido: { fontSize: 14, lineHeight: 20, fontWeight: '700', color: '#795548', textAlign: 'center' },
  siguienteBtn: { marginTop: 16, backgroundColor: '#FF9800', paddingVertical: 15, borderRadius: 18, alignItems: 'center' },
  siguienteTexto: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
  estrellaVoladora: {
    position: 'absolute',
    alignSelf: 'center',
    top: '46%',
    zIndex: 30,
  },
  estrellaVoladoraTexto: {
    fontSize: 64,
  },
});
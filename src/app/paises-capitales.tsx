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
import { PAISES_DEL_MUNDO, PaisMundo } from '../data/paisesMundoData';
import { cargarPreguntasModulo } from '../services/bancoPreguntas';

type NivelPais = 'basico' | 'intermedio' | 'avanzado';

interface RondaPais {
  id?: string;
  nivel?: NivelPais;
  paisItem: PaisMundo;
  pregunta: string;
  opciones: string[];
  respuestaCorrecta: string;
  pista: string;
  explicacion: string;
}

const COLORES_OPCION = ['#FF7043', '#42A5F5', '#66BB6A', '#AB47BC'];
const MENSAJE_BRAVO = '¡Bravo! Excelente, ganaste una estrella.';
const MENSAJE_SIGUIENTE = 'Pasemos al siguiente nivel.';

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

function construirOpciones(correcta: string, poolValores: string[]): string[] {
  const unicos = Array.from(new Set(poolValores.filter((v) => v && v !== correcta)));
  const distractores: string[] = [];

  while (distractores.length < 3 && unicos.length > 0) {
    const idx = Math.floor(Math.random() * unicos.length);
    distractores.push(unicos.splice(idx, 1)[0]);
  }

  return barajar([correcta, ...distractores]);
}

function generarRondaParaPais(
  nivel: NivelPais,
  item: PaisMundo,
  catalogo: PaisMundo[] = PAISES_DEL_MUNDO
): RondaPais {
  if (nivel === 'basico') {
    const preguntarCapital = Math.random() < 0.5;
    if (preguntarCapital) {
      return {
        paisItem: item,
        nivel,
        pregunta: `¿Cuál es la capital de ${item.pais}?`,
        opciones: construirOpciones(
          item.capital,
          catalogo.map((p) => p.capital)
        ),
        respuestaCorrecta: item.capital,
        pista: `Piensa en la ciudad principal donde funciona el gobierno de ${item.pais}.`,
        explicacion: `La capital de ${item.pais} es ${item.capital}.`,
      };
    }

    return {
      paisItem: item,
      nivel,
      pregunta: `¿A qué país pertenece la capital "${item.capital}"?`,
      opciones: construirOpciones(
        item.pais,
        catalogo.map((p) => p.pais)
      ),
      respuestaCorrecta: item.pais,
      pista: `${item.capital} es la capital de un país del mundo. ¡Busca cuál es!`,
      explicacion: `${item.capital} es la capital de ${item.pais}.`,
    };
  }

  if (nivel === 'intermedio') {
    const modo = Math.floor(Math.random() * 3);
    if (modo === 0) {
      return {
        paisItem: item,
        nivel,
        pregunta: `En ${item.pais} (capital: ${item.capital}), ¿cuál es su idioma principal?`,
        opciones: construirOpciones(
          item.idioma,
          catalogo.map((p) => p.idioma)
        ),
        respuestaCorrecta: item.idioma,
        pista: `Observa la región de ${item.pais} y su capital, ${item.capital}.`,
        explicacion: `En ${item.pais} (capital ${item.capital}) se habla ${item.idioma}.`,
      };
    }
    if (modo === 1) {
      return {
        paisItem: item,
        nivel,
        pregunta: `País: ${item.pais} • Idioma: ${item.idioma}. ¿Cuál es su capital?`,
        opciones: construirOpciones(
          item.capital,
          catalogo.map((p) => p.capital)
        ),
        respuestaCorrecta: item.capital,
        pista: `El país es ${item.pais} y su idioma es ${item.idioma}.`,
        explicacion: `La capital de ${item.pais} es ${item.capital} y su idioma es ${item.idioma}.`,
      };
    }
    return {
      paisItem: item,
      nivel,
      pregunta: `Capital: ${item.capital} • Idioma: ${item.idioma}. ¿De qué país hablamos?`,
      opciones: construirOpciones(
        item.pais,
        catalogo.map((p) => p.pais)
      ),
      respuestaCorrecta: item.pais,
      pista: `Su capital es ${item.capital} y su idioma es ${item.idioma}.`,
      explicacion: `Es ${item.pais}, cuya capital es ${item.capital} y habla ${item.idioma}.`,
    };
  }

  const modoAvanzado = Math.floor(Math.random() * 4);
  if (modoAvanzado === 0) {
    return {
      paisItem: item,
      nivel,
      pregunta: `${item.pais} (Capital: ${item.capital} • Idioma: ${item.idioma}). ¿Cuál es su moneda?`,
      opciones: construirOpciones(
        item.moneda,
        catalogo.map((p) => p.moneda)
      ),
      respuestaCorrecta: item.moneda,
      pista: `Piensa en la moneda oficial usada en ${item.pais}.`,
      explicacion: `${item.pais} (capital ${item.capital}, idioma ${item.idioma}) usa ${item.moneda}.`,
    };
  }
  if (modoAvanzado === 1) {
    return {
      paisItem: item,
      nivel,
      pregunta: `${item.pais} (Capital: ${item.capital} • Moneda: ${item.moneda}). ¿Cuál es su idioma?`,
      opciones: construirOpciones(
        item.idioma,
        catalogo.map((p) => p.idioma)
      ),
      respuestaCorrecta: item.idioma,
      pista: `El país es ${item.pais} y su moneda es ${item.moneda}.`,
      explicacion: `En ${item.pais} se habla ${item.idioma}, su capital es ${item.capital} y su moneda es ${item.moneda}.`,
    };
  }
  if (modoAvanzado === 2) {
    return {
      paisItem: item,
      nivel,
      pregunta: `${item.pais} (Idioma: ${item.idioma} • Moneda: ${item.moneda}). ¿Cuál es su capital?`,
      opciones: construirOpciones(
        item.capital,
        catalogo.map((p) => p.capital)
      ),
      respuestaCorrecta: item.capital,
      pista: `El país es ${item.pais} y su moneda es ${item.moneda}.`,
      explicacion: `La capital de ${item.pais} es ${item.capital}; habla ${item.idioma} y su moneda es ${item.moneda}.`,
    };
  }
  return {
    paisItem: item,
    nivel,
    pregunta: `Capital: ${item.capital} • Idioma: ${item.idioma} • Moneda: ${item.moneda}. ¿Qué país es?`,
    opciones: construirOpciones(
      item.pais,
      catalogo.map((p) => p.pais)
    ),
    respuestaCorrecta: item.pais,
    pista: `Su moneda es ${item.moneda} y su capital es ${item.capital}.`,
    explicacion: `Es ${item.pais}: capital ${item.capital}, idioma ${item.idioma} y moneda ${item.moneda}.`,
  };
}

function esRondaRemotaValida(item: unknown): item is RondaPais {
  if (!item || typeof item !== 'object') return false;
  const r = item as Partial<RondaPais>;
  return (
    typeof r.pregunta === 'string' &&
    Array.isArray(r.opciones) &&
    r.opciones.length >= 2 &&
    typeof r.respuestaCorrecta === 'string' &&
    typeof r.paisItem?.pais === 'string' &&
    typeof r.paisItem?.capital === 'string'
  );
}

export default function PaisesCapitalesScreen() {
  const router = useRouter();
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sesionRef = useRef(0);
  const bloqueoRef = useRef(false);

  const rondasRemotasRef = useRef<RondaPais[]>([]);
  const colaPaisesRef = useRef<PaisMundo[]>([]);
  const paisesVistosEnCicloRef = useRef(0);

  const tomarSiguientePais = (): PaisMundo => {
    if (colaPaisesRef.current.length === 0) {
      colaPaisesRef.current = barajar(PAISES_DEL_MUNDO);
      paisesVistosEnCicloRef.current = 0;
    }
    const pais = colaPaisesRef.current.pop()!;
    setVistosCiclo(paisesVistosEnCicloRef.current);
    return pais;
  };

  const construirSiguienteRonda = (nivelObjetivo: NivelPais): RondaPais => {
    const candidatasNivel = rondasRemotasRef.current.filter(
      (r) => r.nivel === nivelObjetivo
    );
    if (candidatasNivel.length > 0) {
      return candidatasNivel[Math.floor(Math.random() * candidatasNivel.length)];
    }
    const siguientePais = tomarSiguientePais();
    return generarRondaParaPais(nivelObjetivo, siguientePais, PAISES_DEL_MUNDO);
  };

  const [nivel, setNivel] = useState<NivelPais>('basico');
  const [vistosCiclo, setVistosCiclo] = useState(0);
  const [ronda, setRonda] = useState<RondaPais>(() => {
    const inicial = barajar(PAISES_DEL_MUNDO);
    const primero = inicial.pop()!;
    colaPaisesRef.current = inicial;
    return generarRondaParaPais('basico', primero);
  });

  const [estrellas, setEstrellas] = useState(0);
  const [completados, setCompletados] = useState(0);
  const [aciertos, setAciertos] = useState(0);
  const [intentos, setIntentos] = useState(0);

  const [bloqueado, setBloqueado] = useState(false);
  const [solucionVisible, setSolucionVisible] = useState(false);
  const [pistaVisible, setPistaVisible] = useState(false);
  const [celebracion, setCelebracion] = useState<string | null>(null);
  const [mensajeZorro, setMensajeZorro] = useState(ronda.pregunta);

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
        programarTimer(finalizar, 350);
      },
      onError: () => {
        finalizar();
      },
    });
  };

  const cargarRonda = (nivelObjetivo: NivelPais = nivel, prefijo = '') => {
    limpiarTodo();
    const sesionActual = sesionRef.current;

    Speech.stop();
    bloqueoRef.current = false;
    setBloqueado(false);
    setSolucionVisible(false);
    setPistaVisible(false);
    setCelebracion(null);

    const nueva = construirSiguienteRonda(nivelObjetivo);
    setRonda(nueva);
    setMensajeZorro(nueva.pregunta);

    programarTimer(() => {
      if (sesionRef.current !== sesionActual) return;
      decirTexto(`${prefijo}${nueva.pregunta}`, sesionActual);
    }, 150);
  };

  useEffect(() => {
    let montado = true;
    const sesionActual = sesionRef.current;

    programarTimer(() => {
      if (sesionRef.current !== sesionActual) return;
      decirTexto(
        `¡Hola! Soy Zori. Aprendamos sobre los ${PAISES_DEL_MUNDO.length} países del mundo. ${ronda.pregunta}`,
        sesionActual
      );
    }, 300);

    cargarPreguntasModulo<RondaPais>({
      modulo: 'paises',
      respaldoLocal: [],
      onSincronizado: (remotas) => {
        if (!montado) return;
        const validas = remotas.filter(esRondaRemotaValida);
        if (validas.length > 0) {
          rondasRemotasRef.current = validas;
        }
      },
    }).then((iniciales) => {
      if (!montado) return;
      const validas = iniciales.filter(esRondaRemotaValida);
      if (validas.length > 0) {
        rondasRemotasRef.current = validas;
      }
    });

    return () => {
      montado = false;
      limpiarTodo();
      Speech.stop();
    };
  }, []);

  const responder = (opcion: string) => {
    if (bloqueoRef.current) return;
    setIntentos((p) => p + 1);

    if (opcion === ronda.respuestaCorrecta) {
      limpiarTodo();
      const sesionActual = sesionRef.current;
      Speech.stop();

      bloqueoRef.current = true;
      setBloqueado(true);
      setEstrellas((p) => p + 1);
      setCompletados((p) => p + 1);
      setAciertos((p) => p + 1);
      setSolucionVisible(true);

      const nuevoConteo = paisesVistosEnCicloRef.current + 1;
      paisesVistosEnCicloRef.current = nuevoConteo;
      setVistosCiclo(nuevoConteo);

      const completoVuelta = nuevoConteo >= PAISES_DEL_MUNDO.length;
      setMensajeZorro(ronda.explicacion);

      programarTimer(() => {
        if (sesionRef.current !== sesionActual) return;

        decirTexto(ronda.explicacion, sesionActual, () => {
          setCelebracion('🎉 ¡Bravo! Excelente, ganaste una estrella ⭐');
          setMensajeZorro(`${ronda.explicacion}\n\n${MENSAJE_BRAVO}`);

          decirTexto(MENSAJE_BRAVO, sesionActual, () => {
            const cierre = completoVuelta
              ? '¡Completaste todos los países del mundo! Iniciemos una nueva ronda.'
              : MENSAJE_SIGUIENTE;
            setMensajeZorro(`${MENSAJE_BRAVO} ${cierre}`);

            decirTexto(cierre, sesionActual, () => {
              programarTimer(() => {
                if (sesionRef.current !== sesionActual) return;
                cargarRonda(nivel);
              }, 400);
            });
          });
        });
      }, 150);
    } else {
      setCelebracion(null);
      const msgError = `¡Inténtalo de nuevo! ${ronda.pista}`;
      setMensajeZorro(msgError);
      Speech.stop();
      Speech.speak(msgError, { language: 'es-PE', rate: 0.9, pitch: 1.05 });
    }
  };

  const descripcionNivel =
    nivel === 'basico'
      ? 'Básico: País y Capital'
      : nivel === 'intermedio'
      ? 'Intermedio: País, Capital e Idioma'
      : 'Avanzado: País, Capital, Idioma y Moneda';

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
            <Text style={styles.zorroNombre}>
              Zori • Recorrido: {vistosCiclo}/{PAISES_DEL_MUNDO.length} países
            </Text>
            <Text style={styles.zorroMensaje}>{mensajeZorro}</Text>
          </View>
        </View>

        {celebracion && (
          <View style={styles.celebracionBanner}>
            <Text style={styles.celebracionTexto}>{celebracion}</Text>
          </View>
        )}

        <View style={styles.panelNiveles}>
          <View style={styles.nivelesRow}>
            {(
              [
                { key: 'basico', label: 'Básico' },
                { key: 'intermedio', label: 'Intermedio' },
                { key: 'avanzado', label: 'Avanzado' },
              ] as { key: NivelPais; label: string }[]
            ).map((item) => {
              const activa = nivel === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.nivelBtn, activa && styles.nivelBtnActiva]}
                  onPress={() => {
                    setNivel(item.key);
                    cargarRonda(item.key);
                  }}
                >
                  <Text style={[styles.nivelTexto, activa && styles.nivelTextoActiva]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.subNivelTexto}>{descripcionNivel}</Text>
          <Text style={styles.metricasTexto}>
            Completados: {completados} • Aciertos: {aciertos} • Intentos: {intentos}
          </Text>
        </View>

        <View style={styles.preguntaCard}>
          <Text style={styles.categoriaTag}>{descripcionNivel}</Text>
          <Text style={styles.preguntaTexto}>{ronda.pregunta}</Text>

          {solucionVisible && (
            <View style={styles.solucionBox}>
              <Text style={styles.fichaLinea}>🌍 País: {ronda.paisItem.pais}</Text>
              <Text style={styles.fichaLinea}>🏛️ Capital: {ronda.paisItem.capital}</Text>
              {(nivel === 'intermedio' || nivel === 'avanzado') && (
                <Text style={styles.fichaLinea}>🗣️ Idioma: {ronda.paisItem.idioma}</Text>
              )}
              {nivel === 'avanzado' && (
                <Text style={styles.fichaLinea}>🪙 Moneda: {ronda.paisItem.moneda}</Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.opcionesCol}>
          {ronda.opciones.map((op, idx) => (
            <TouchableOpacity
              key={`${ronda.paisItem.pais}-${idx}`}
              disabled={bloqueado}
              style={[
                styles.opcionBtn,
                { backgroundColor: COLORES_OPCION[idx % COLORES_OPCION.length] },
                bloqueado && styles.opcionDeshabilitada,
              ]}
              onPress={() => responder(op)}
            >
              <Text style={styles.opcionTexto}>{op}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {!solucionVisible && !bloqueado && (
          <TouchableOpacity
            style={styles.pistaBtn}
            onPress={() => {
              setPistaVisible(true);
              setMensajeZorro(ronda.pista);
              Speech.stop();
              Speech.speak(ronda.pista, { language: 'es-PE', rate: 0.9, pitch: 1.05 });
            }}
          >
            <Text style={styles.pistaTexto}>💡 Necesito una pista</Text>
          </TouchableOpacity>
        )}

        {pistaVisible && (
          <View style={styles.pistaBox}>
            <Text style={styles.pistaContenido}>💡 {ronda.pista}</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.siguienteBtn}
          onPress={() => cargarRonda(nivel)}
        >
          <Text style={styles.siguienteTexto}>↻ Siguiente país</Text>
        </TouchableOpacity>
      </ScrollView>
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
  celebracionBanner: { backgroundColor: '#E8F5E9', borderColor: '#66BB6A', borderWidth: 2, borderRadius: 18, padding: 12, marginBottom: 14, alignItems: 'center' },
  celebracionTexto: { fontSize: 15, fontWeight: '800', color: '#2E7D32', textAlign: 'center' },
  panelNiveles: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 12, marginBottom: 14, borderWidth: 2, borderColor: '#FFE0B2' },
  nivelesRow: { flexDirection: 'row', gap: 8 },
  nivelBtn: { flex: 1, paddingVertical: 9, borderRadius: 12, backgroundColor: '#F5F5F5', alignItems: 'center' },
  nivelBtnActiva: { backgroundColor: '#26A69A' },
  nivelTexto: { fontSize: 12, fontWeight: '800', color: '#546E7A' },
  nivelTextoActiva: { color: '#FFFFFF' },
  subNivelTexto: { fontSize: 12, fontWeight: '800', color: '#00695C', textAlign: 'center', marginTop: 8 },
  metricasTexto: { fontSize: 12, fontWeight: '700', color: '#607D8B', textAlign: 'center', marginTop: 4 },
  preguntaCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 3, borderColor: '#26A69A', marginBottom: 16, elevation: 3 },
  categoriaTag: { fontSize: 12, fontWeight: '800', color: '#546E7A', textTransform: 'uppercase', textAlign: 'center', marginBottom: 8 },
  preguntaTexto: { fontSize: 19, fontWeight: '900', color: '#263238', textAlign: 'center', lineHeight: 27 },
  solucionBox: { backgroundColor: '#E8F5E9', borderRadius: 16, padding: 14, marginTop: 16, gap: 4 },
  fichaLinea: { fontSize: 14, fontWeight: '800', color: '#1B5E20' },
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
});
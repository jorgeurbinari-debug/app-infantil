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
import { cargarPreguntasModulo } from '../services/bancoPreguntas';

interface RaizItem {
  id?: string;
  nivel?: 'basico' | 'intermedio' | 'avanzado';
  raiz: number;
  cuadrado: number;
  expresion: string;
  multiplicacion: string;
  lecturaVoz: string;
  pista: string;
  emoji: string;
  color: string;
}

interface OpcionRaiz {
  id: string;
  valor: number;
  color: string;
  esCorrecta: boolean;
}

const RAICES_CUADRADAS: RaizItem[] = [
  {
    raiz: 1,
    cuadrado: 1,
    expresion: '√1 = 1',
    multiplicacion: '1 × 1 = 1',
    lecturaVoz: 'La raíz cuadrada de 1 es 1, porque 1 por 1 es 1.',
    pista: '1 por 1 nos da 1. Es un cuadrito solito.',
    emoji: '⭐',
    color: '#FF7043',
  },
  {
    raiz: 2,
    cuadrado: 4,
    expresion: '√4 = 2',
    multiplicacion: '2 × 2 = 4',
    lecturaVoz: 'La raíz cuadrada de 4 es 2, porque 2 por 2 es 4.',
    pista: 'Busca un número que multiplicado por sí mismo dé 4: 2 por 2 es 4.',
    emoji: '🍎',
    color: '#FFA726',
  },
  {
    raiz: 3,
    cuadrado: 9,
    expresion: '√9 = 3',
    multiplicacion: '3 × 3 = 9',
    lecturaVoz: 'La raíz cuadrada de 9 es 3, porque 3 por 3 es 9.',
    pista: '3 filas de 3 forman 9. Por eso la raíz cuadrada de 9 es 3.',
    emoji: '🌸',
    color: '#66BB6A',
  },
  {
    raiz: 4,
    cuadrado: 16,
    expresion: '√16 = 4',
    multiplicacion: '4 × 4 = 16',
    lecturaVoz: 'La raíz cuadrada de 16 es 4, porque 4 por 4 es 16.',
    pista: '4 por 4 es 16. Es como un cuadrado de 4 por 4.',
    emoji: '🎈',
    color: '#42A5F5',
  },
  {
    raiz: 5,
    cuadrado: 25,
    expresion: '√25 = 5',
    multiplicacion: '5 × 5 = 25',
    lecturaVoz: 'La raíz cuadrada de 25 es 5, porque 5 por 5 es 25.',
    pista: '5 grupos de 5 suman 25. Entonces la raíz cuadrada de 25 es 5.',
    emoji: '🍪',
    color: '#26A69A',
  },
  {
    raiz: 6,
    cuadrado: 36,
    expresion: '√36 = 6',
    multiplicacion: '6 × 6 = 36',
    lecturaVoz: 'La raíz cuadrada de 36 es 6, porque 6 por 6 es 36.',
    pista: '6 por 6 da 36. La raíz cuadrada de 36 es 6.',
    emoji: '🐠',
    color: '#5C6BC0',
  },
  {
    raiz: 7,
    cuadrado: 49,
    expresion: '√49 = 7',
    multiplicacion: '7 × 7 = 49',
    lecturaVoz: 'La raíz cuadrada de 49 es 7, porque 7 por 7 es 49.',
    pista: '7 por 7 es 49. Así que la raíz cuadrada de 49 es 7.',
    emoji: '🍇',
    color: '#AB47BC',
  },
  {
    raiz: 8,
    cuadrado: 64,
    expresion: '√64 = 8',
    multiplicacion: '8 × 8 = 64',
    lecturaVoz: 'La raíz cuadrada de 64 es 8, porque 8 por 8 es 64.',
    pista: '8 por 8 da 64. La raíz cuadrada de 64 es 8.',
    emoji: '🐶',
    color: '#EC407A',
  },
  {
    raiz: 9,
    cuadrado: 81,
    expresion: '√81 = 9',
    multiplicacion: '9 × 9 = 81',
    lecturaVoz: 'La raíz cuadrada de 81 es 9, porque 9 por 9 es 81.',
    pista: '9 por 9 es 81. Por eso la raíz cuadrada de 81 es 9.',
    emoji: '☀️',
    color: '#EF5350',
  },
  {
    raiz: 10,
    cuadrado: 100,
    expresion: '√100 = 10',
    multiplicacion: '10 × 10 = 100',
    lecturaVoz: 'La raíz cuadrada de 100 es 10, porque 10 por 10 es 100.',
    pista: '10 por 10 es 100. ¡Llegamos a la raíz cuadrada de 100 que es 10!',
    emoji: '🚀',
    color: '#00897B',
  },
];

const COLORES_OPCIONES = ['#FF7043', '#42A5F5', '#66BB6A', '#AB47BC'];

function esRaizValida(item: unknown): item is RaizItem {
  if (!item || typeof item !== 'object') return false;
  const r = item as Partial<RaizItem>;
  return (
    typeof r.raiz === 'number' &&
    typeof r.cuadrado === 'number' &&
    typeof r.expresion === 'string' &&
    typeof r.lecturaVoz === 'string' &&
    typeof r.pista === 'string'
  );
}

function crearCuatroOpcionesRaiz(
  respuestaCorrecta: number,
  catalogo: RaizItem[] = RAICES_CUADRADAS
): number[] {
  const poolRaices = catalogo.map((r) => r.raiz);
  const respaldo = RAICES_CUADRADAS.map((r) => r.raiz);
  const todasRaices = Array.from(new Set([...poolRaices, ...respaldo]));
  const setOpciones = new Set<number>([respuestaCorrecta]);

  const candidatas = todasRaices
    .filter((v) => v !== respuestaCorrecta)
    .sort(() => Math.random() - 0.5);

  for (const v of candidatas) {
    if (setOpciones.size >= 4) break;
    setOpciones.add(v);
  }

  let extra = 1;
  while (setOpciones.size < 4) {
    if (!setOpciones.has(extra)) setOpciones.add(extra);
    extra++;
  }

  return Array.from(setOpciones).sort(() => Math.random() - 0.5);
}

export default function RaizCuadradaScreen() {
  const router = useRouter();
  const bancoRemotoRef = useRef<RaizItem[]>(RAICES_CUADRADAS);

  const [itemActivo, setItemActivo] = useState<RaizItem>(RAICES_CUADRADAS[0]);
  const [mensajeZorro, setMensajeZorro] = useState(
    `${RAICES_CUADRADAS[0].lecturaVoz} ${RAICES_CUADRADAS[0].pista}`
  );

  const [estrellas, setEstrellas] = useState<number>(1);
  const [modoJuego, setModoJuego] = useState<boolean>(false);
  const [objetivoReto, setObjetivoReto] = useState<RaizItem>(RAICES_CUADRADAS[1]);
  const [opciones, setOpciones] = useState<OpcionRaiz[]>([]);
  const [celebracion, setCelebracion] = useState<string | null>(null);
  const [bloqueadoPorAcierto, setBloqueadoPorAcierto] = useState<boolean>(false);

  const siguienteRetoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    hablar(
      `¡Hola! Vamos a aprender la raíz cuadrada. Buscamos qué número multiplicado por sí mismo da el número de adentro. ${RAICES_CUADRADAS[0].lecturaVoz}`
    );

    cargarPreguntasModulo<RaizItem>({
      modulo: 'raiz-cuadrada',
      respaldoLocal: RAICES_CUADRADAS,
      onSincronizado: (remotas) => {
        if (!montado) return;
        const validas = remotas.filter(esRaizValida);
        if (validas.length > 0) {
          bancoRemotoRef.current = validas;
        }
      },
    }).then((iniciales) => {
      if (!montado) return;
      const validas = iniciales.filter(esRaizValida);
      if (validas.length > 0) {
        bancoRemotoRef.current = validas;
      }
    });

    return () => {
      montado = false;
      limpiarTimeout();
      Speech.stop();
    };
  }, []);

  const seleccionarItem = (item: RaizItem) => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);
    setItemActivo(item);

    const texto = `${item.lecturaVoz} ${item.pista}`;
    setMensajeZorro(texto);
    hablar(texto);
  };

  const construirReto = () => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);

    const catalogo =
      bancoRemotoRef.current.length > 0 ? bancoRemotoRef.current : RAICES_CUADRADAS;
    const elegido = catalogo[Math.floor(Math.random() * catalogo.length)];
    setObjetivoReto(elegido);

    const valores = crearCuatroOpcionesRaiz(elegido.raiz, catalogo);
    const listaOpciones: OpcionRaiz[] = valores.map((val, idx) => ({
      id: `raiz-${elegido.cuadrado}-${val}-${idx}`,
      valor: val,
      color: COLORES_OPCIONES[idx % COLORES_OPCIONES.length],
      esCorrecta: val === elegido.raiz,
    }));

    setOpciones(listaOpciones);

    const msg = `¿Cuál es la raíz cuadrada de ${elegido.cuadrado}?`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const iniciarJuego = () => {
    setModoJuego(true);
    construirReto();
  };

  const responder = (opcion: OpcionRaiz) => {
    if (bloqueadoPorAcierto) return;

    if (opcion.esCorrecta) {
      setBloqueadoPorAcierto(true);
      setEstrellas((prev) => prev + 1);
      const msg = `¡Bravo, muy bien! Tienes una estrella. La raíz cuadrada de ${objetivoReto.cuadrado} es ${objetivoReto.raiz}, porque ${objetivoReto.raiz} por ${objetivoReto.raiz} es ${objetivoReto.cuadrado}. Vamos a pasar al siguiente reto.`;
      setCelebracion('🎉 ¡Bravo, muy bien! Tienes una estrella ⭐');
      setMensajeZorro(msg);
      hablar(msg);

      siguienteRetoTimeoutRef.current = setTimeout(() => {
        construirReto();
      }, 11000);
    } else {
      setCelebracion(null);
      const msg = `Casi, ${opcion.valor} por ${opcion.valor} es ${opcion.valor * opcion.valor}. Volvamos a intentarlo.`;
      setMensajeZorro(msg);
      hablar(msg);
    }
  };

  const filasVisuales = Math.min(Math.max(itemActivo.raiz, 1), 10);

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
            style={[styles.destacadoFijoCard, { borderColor: itemActivo.color }]}
            activeOpacity={0.85}
            onPress={() => seleccionarItem(itemActivo)}
          >
            <View style={styles.destacadoIzquierda}>
              <Text style={styles.destacadoEmoji}>{itemActivo.emoji}</Text>
              <Text style={styles.destacadoEtiqueta}>
                Cuadrado de {itemActivo.raiz}
              </Text>
            </View>

            <View style={styles.destacadoDerecha}>
              <Text style={[styles.destacadoExpresion, { color: itemActivo.color }]}>
                {itemActivo.expresion}
              </Text>
              <Text style={styles.destacadoMultiplicacion}>
                Porque {itemActivo.multiplicacion}
              </Text>
              <Text style={styles.escucharTexto}>🔊 Toca para escuchar</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!modoJuego ? (
          <>
            <View style={styles.cajitaVisual}>
              <Text style={styles.cajitaTitulo}>¿Cómo funciona la raíz cuadrada?</Text>
              <Text style={styles.cajitaSubtitulo}>
                Para {itemActivo.expresion}, armamos {itemActivo.raiz} filas de{' '}
                {itemActivo.raiz} elementos ({itemActivo.multiplicacion}):
              </Text>

              <View style={styles.cuadriculaWrap}>
                {Array.from({ length: filasVisuales }).map((_, filaIdx) => (
                  <View key={filaIdx} style={styles.filaCuadricula}>
                    {Array.from({ length: filasVisuales }).map((__, colIdx) => (
                      <View
                        key={`${filaIdx}-${colIdx}`}
                        style={[
                          styles.celdaCuadricula,
                          { borderColor: itemActivo.color },
                        ]}
                      >
                        <Text style={styles.emojiCelda}>{itemActivo.emoji}</Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            </View>

            <Text style={styles.seccionTitulo}>Elige una raíz cuadrada</Text>

            <View style={styles.listaRaices}>
              {RAICES_CUADRADAS.map((item) => {
                const esActiva = item.raiz === itemActivo.raiz;
                return (
                  <TouchableOpacity
                    key={item.raiz}
                    style={[
                      styles.filaCard,
                      esActiva && {
                        borderColor: item.color,
                        backgroundColor: '#FFF3E0',
                      },
                    ]}
                    activeOpacity={0.85}
                    onPress={() => seleccionarItem(item)}
                  >
                    <View>
                      <Text style={styles.filaExpresion}>{item.expresion}</Text>
                      <Text style={styles.filaSub}>{item.multiplicacion}</Text>
                    </View>
                    <Text style={styles.filaEmoji}>{item.emoji}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.juegoBtn} onPress={iniciarJuego}>
              <Text style={styles.juegoBtnTexto}>
                🎮 ¡Jugar y practicar Raíz Cuadrada con Zori!
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={[styles.retoCard, { borderColor: objetivoReto.color }]}>
              <Text style={styles.retoSubtitulo}>Reto de Raíz Cuadrada</Text>
              <Text style={[styles.retoPregunta, { color: objetivoReto.color }]}>
                √{objetivoReto.cuadrado} = ?
              </Text>
              <Text style={styles.retoPistaVisual}>
                ¿Qué número multiplicado por sí mismo da {objetivoReto.cuadrado}?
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
              <TouchableOpacity style={styles.siguienteBtn} onPress={construirReto}>
                <Text style={styles.siguienteTexto}>↻ Otro reto</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.volverBtnSecundario}
                onPress={() => {
                  limpiarTimeout();
                  setBloqueadoPorAcierto(false);
                  setModoJuego(false);
                  setCelebracion(null);
                }}
              >
                <Text style={styles.volverTextoSecundario}>← Ver ejemplos</Text>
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
  destacadoIzquierda: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 12,
    borderRightWidth: 1.5,
    borderRightColor: '#ECEFF1',
  },
  destacadoEmoji: { fontSize: 28 },
  destacadoEtiqueta: { fontSize: 11, fontWeight: '800', color: '#546E7A', marginTop: 2 },
  destacadoDerecha: { flex: 1, paddingLeft: 12 },
  destacadoExpresion: { fontSize: 26, fontWeight: '900' },
  destacadoMultiplicacion: { fontSize: 13, fontWeight: '700', color: '#37474F', marginTop: 1 },
  escucharTexto: { fontSize: 12, fontWeight: '800', color: '#E65100', marginTop: 3 },
  cajitaVisual: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    marginTop: 4,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FFE0B2',
    elevation: 2,
  },
  cajitaTitulo: { fontSize: 17, fontWeight: '900', color: '#263238' },
  cajitaSubtitulo: { fontSize: 13, fontWeight: '600', color: '#546E7A', marginTop: 3, marginBottom: 12 },
  cuadriculaWrap: { alignItems: 'center', gap: 4 },
  filaCuadricula: { flexDirection: 'row', gap: 4 },
  celdaCuadricula: {
    width: 28,
    height: 28,
    borderRadius: 7,
    borderWidth: 1.5,
    backgroundColor: '#FFFDF7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiCelda: { fontSize: 15 },
  seccionTitulo: { fontSize: 17, fontWeight: '800', color: '#263238', marginBottom: 10 },
  listaRaices: { gap: 8 },
  filaCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#ECEFF1',
    elevation: 1,
  },
  filaExpresion: { fontSize: 19, fontWeight: '900', color: '#263238' },
  filaSub: { fontSize: 12, fontWeight: '700', color: '#546E7A', marginTop: 2 },
  filaEmoji: { fontSize: 26 },
  juegoBtn: {
    marginTop: 20,
    backgroundColor: '#2E7D32',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 20,
    alignItems: 'center',
    elevation: 4,
  },
  juegoBtnTexto: { fontSize: 16, fontWeight: '800', color: '#FFFFFF', textAlign: 'center' },
  retoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    borderWidth: 3,
    marginBottom: 18,
    elevation: 3,
  },
  retoSubtitulo: { fontSize: 13, fontWeight: '800', color: '#546E7A', marginBottom: 8 },
  retoPregunta: { fontSize: 36, fontWeight: '900' },
  retoPistaVisual: { fontSize: 14, fontWeight: '600', color: '#37474F', textAlign: 'center', marginTop: 8 },
  opcionesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  opcionCard: {
    width: '48%',
    borderRadius: 20,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  opcionTexto: { fontSize: 28, fontWeight: '900', color: '#FFFFFF' },
  accionesRow: { flexDirection: 'row', gap: 10, marginTop: 20 },
  siguienteBtn: { flex: 1, backgroundColor: '#FF9800', paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  siguienteTexto: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  volverBtnSecundario: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#CFD8DC',
  },
  volverTextoSecundario: { color: '#37474F', fontWeight: '800', fontSize: 15 },
});
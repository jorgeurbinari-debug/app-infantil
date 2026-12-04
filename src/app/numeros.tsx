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
import Svg, { Defs, LinearGradient, Stop } from 'react-native-svg';

interface NumeroItem {
  valor: number;
  palabra: string;
  objeto: string;
  plural: string;
  emoji: string;
  color: string;
  colorClaro: string;
  colorOscuro: string;
  pista: string;
}

type TipoRetoNumero = 'buscar_numero' | 'contar_objetos';

interface OpcionNumero {
  id: string;
  titulo: string;
  subtitulo?: string;
  color: string;
  colorOscuro: string;
  esCorrecta: boolean;
  numeroRef: NumeroItem;
}

const NUMEROS: NumeroItem[] = [
  {
    valor: 1,
    palabra: 'Uno',
    objeto: 'sol',
    plural: 'soles',
    emoji: '☀️',
    color: '#FF7043',
    colorClaro: '#FFCCBC',
    colorOscuro: '#BF360C',
    pista: 'El número 1 es un solo sol brillante en el cielo.',
  },
  {
    valor: 2,
    palabra: 'Dos',
    objeto: 'perrito',
    plural: 'perritos',
    emoji: '🐶',
    color: '#FFA726',
    colorClaro: '#FFE0B2',
    colorOscuro: '#E65100',
    pista: 'El 2 viene en pareja. Dos perritos.',
  },
  {
    valor: 3,
    palabra: 'Tres',
    objeto: 'manzana',
    plural: 'manzanas',
    emoji: '🍎',
    color: '#66BB6A',
    colorClaro: '#C8E6C9',
    colorOscuro: '#2E7D32',
    pista: 'Contemos hasta 3. Tres ricas manzanas.',
  },
  {
    valor: 4,
    palabra: 'Cuatro',
    objeto: 'estrella',
    plural: 'estrellas',
    emoji: '⭐',
    color: '#26A69A',
    colorClaro: '#B2DFDB',
    colorOscuro: '#00695C',
    pista: 'Cuatro estrellas iluminan la noche.',
  },
  {
    valor: 5,
    palabra: 'Cinco',
    objeto: 'flor',
    plural: 'flores',
    emoji: '🌸',
    color: '#42A5F5',
    colorClaro: '#BBDEFB',
    colorOscuro: '#1565C0',
    pista: 'Cinco flores coloridas en el jardín.',
  },
  {
    valor: 6,
    palabra: 'Seis',
    objeto: 'rana',
    plural: 'ranas',
    emoji: '🐸',
    color: '#5C6BC0',
    colorClaro: '#C5CAE9',
    colorOscuro: '#283593',
    pista: 'Seis ranas listas para saltar. ¡Croac, croac!',
  },
  {
    valor: 7,
    palabra: 'Siete',
    objeto: 'helado',
    plural: 'helados',
    emoji: '🍨',
    color: '#AB47BC',
    colorClaro: '#E1BEE7',
    colorOscuro: '#6A1B9A',
    pista: 'Siete deliciosos helados para compartir.',
  },
  {
    valor: 8,
    palabra: 'Ocho',
    objeto: 'pez',
    plural: 'peces',
    emoji: '🐠',
    color: '#EC407A',
    colorClaro: '#F8BBD0',
    colorOscuro: '#AD1457',
    pista: 'Ocho peces nadando en el agua.',
  },
  {
    valor: 9,
    palabra: 'Nueve',
    objeto: 'globo',
    plural: 'globos',
    emoji: '🎈',
    color: '#EF5350',
    colorClaro: '#FFCDD2',
    colorOscuro: '#B71C1C',
    pista: 'Nueve globos que suben muy alto.',
  },
  {
    valor: 10,
    palabra: 'Diez',
    objeto: 'cohete',
    plural: 'cohetes',
    emoji: '🚀',
    color: '#00897B',
    colorClaro: '#B2DFDB',
    colorOscuro: '#004D40',
    pista: '¡Cuenta regresiva hasta 10 y despegamos!',
  },
];

function mezclarLista<T>(items: T[]): T[] {
  const copia = [...items];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function Numero3DSVG({
  valor,
  colorPrincipal,
  colorClaro,
  colorOscuro,
  tamano = 152,
}: {
  valor: number;
  colorPrincipal: string;
  colorClaro: string;
  colorOscuro: string;
  tamano?: number;
}) {
  const ancho = tamano * 1.1;
  const alto = tamano * 0.88;
  const gradId = `grad-num-${valor}`;

  return (
    <View
      style={{
        width: ancho,
        height: alto,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={ancho} height={alto} viewBox="0 0 140 110" pointerEvents="none">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={colorClaro} stopOpacity="0.85" />
            <Stop offset="45%" stopColor={colorPrincipal} stopOpacity="1" />
            <Stop offset="100%" stopColor={colorOscuro} stopOpacity="0.95" />
          </LinearGradient>
        </Defs>
      </Svg>

      <View style={styles.numeroSobreSvg}>
        <Text
          style={[
            styles.numeroGlifo3D,
            {
              fontSize: tamano * 0.78,
              lineHeight: tamano * 0.84,
              color: colorPrincipal,
              textShadowColor: '#263238',
              textShadowOffset: { width: 2, height: 4 },
              textShadowRadius: 3,
            },
          ]}
        >
          {valor}
        </Text>
      </View>
    </View>
  );
}

export default function NumerosScreen() {
  const router = useRouter();
  const [numeroActivo, setNumeroActivo] = useState<NumeroItem>(NUMEROS[0]);
  const [explorados, setExplorados] = useState<number[]>([1]);
  const [mensajeZorro, setMensajeZorro] = useState(NUMEROS[0].pista);
  const [indiceConteoActivo, setIndiceConteoActivo] = useState<number>(-1);

  const sesionConteoRef = useRef(0);
  const conteoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const siguienteRetoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimoObjetivoPorModoRef = useRef<Record<TipoRetoNumero, number | null>>({
    contar_objetos: null,
    buscar_numero: null,
  });
  const ultimoEmojiRetoRef = useRef<string | null>(null);

  const [modoJuego, setModoJuego] = useState(false);
  const [tipoReto, setTipoReto] = useState<TipoRetoNumero>('contar_objetos');
  const [objetivoNumero, setObjetivoNumero] = useState<NumeroItem>(NUMEROS[2]);
  const [emojiRetoActual, setEmojiRetoActual] = useState<string>(NUMEROS[2].emoji);
  const [consignaTexto, setConsignaTexto] = useState('');
  const [consignaDestacada, setConsignaDestacada] = useState('');
  const [opcionesReto, setOpcionesReto] = useState<OpcionNumero[]>([]);
  const [estrellasExtra, setEstrellasExtra] = useState(0);
  const [celebracion, setCelebracion] = useState<string | null>(null);
  const [bloqueadoPorAcierto, setBloqueadoPorAcierto] = useState(false);

  const limpiarConteoTimeout = () => {
    if (conteoTimeoutRef.current) {
      clearTimeout(conteoTimeoutRef.current);
      conteoTimeoutRef.current = null;
    }
  };

  const limpiarTimeoutSiguienteReto = () => {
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

  const detenerConteo = () => {
    sesionConteoRef.current += 1;
    limpiarConteoTimeout();
    setIndiceConteoActivo(-1);
    Speech.stop();
  };

  const esperarCancelable = (ms: number, idSesion: number): Promise<boolean> =>
    new Promise((resolve) => {
      limpiarConteoTimeout();
      conteoTimeoutRef.current = setTimeout(() => {
        conteoTimeoutRef.current = null;
        resolve(sesionConteoRef.current === idSesion);
      }, ms);
    });

  const realizarConteoAnimado = async (item: NumeroItem) => {
    const idSesion = ++sesionConteoRef.current;
    limpiarConteoTimeout();
    setIndiceConteoActivo(-1);

    const etiqueta = item.valor === 1 ? item.objeto : item.plural;

    if (item.valor === 1) {
      setIndiceConteoActivo(0);
      const msgUno = `Uno. Un ${item.objeto}. ${item.pista}`;
      setMensajeZorro(msgUno);
      hablar(msgUno);
      const sigueUno = await esperarCancelable(2200, idSesion);
      if (!sigueUno) return;
      setIndiceConteoActivo(-1);
      return;
    }

    const presentacion = `Número ${item.valor}, ${item.palabra}.`;
    setMensajeZorro(presentacion);
    hablar(presentacion);
    const siguePresentacion = await esperarCancelable(2000, idSesion);
    if (!siguePresentacion) return;

    const invitarConteo = 'Contemos.';
    setMensajeZorro(`${presentacion} ${invitarConteo}`);
    hablar(invitarConteo);
    const sigueInvitar = await esperarCancelable(1600, idSesion);
    if (!sigueInvitar) return;

    for (let i = 0; i < item.valor; i++) {
      if (sesionConteoRef.current !== idSesion) return;
      const conteoActual = i + 1;
      setIndiceConteoActivo(i);
      setMensajeZorro(`Contando: ${conteoActual} de ${item.valor} ${etiqueta}`);
      Speech.stop();
      Speech.speak(String(conteoActual), {
        language: 'es-ES',
        rate: 0.85,
        pitch: 1.12,
      });
      const siguePaso = await esperarCancelable(1100, idSesion);
      if (!siguePaso) return;
    }

    if (sesionConteoRef.current !== idSesion) return;
    setIndiceConteoActivo(-1);

    const cierre = `${item.valor} ${etiqueta}. ${item.pista}`;
    setMensajeZorro(cierre);
    hablar(cierre);
  };

  useEffect(() => {
    realizarConteoAnimado(NUMEROS[0]);
    return () => {
      sesionConteoRef.current += 1;
      limpiarConteoTimeout();
      limpiarTimeoutSiguienteReto();
      Speech.stop();
    };
  }, []);

  const seleccionarNumero = (item: NumeroItem) => {
    limpiarTimeoutSiguienteReto();
    setCelebracion(null);
    setNumeroActivo(item);

    const nuevaLista = explorados.includes(item.valor)
      ? explorados
      : [...explorados, item.valor];
    setExplorados(nuevaLista);

    realizarConteoAnimado(item);
  };

  const tocarGrupoObjetos = () => {
    limpiarTimeoutSiguienteReto();
    realizarConteoAnimado(numeroActivo);
  };

  const elegirObjetivoSinRepetir = (modo: TipoRetoNumero): NumeroItem => {
    const ultimo = ultimoObjetivoPorModoRef.current[modo];
    const filtrados = ultimo
      ? NUMEROS.filter((n) => n.valor !== ultimo)
      : NUMEROS;
    const elegido = mezclarLista(filtrados)[0];
    ultimoObjetivoPorModoRef.current[modo] = elegido.valor;
    return elegido;
  };

  const elegirEmojiSinRepetir = (objetivo: NumeroItem): string => {
    const candidatosEmojis = NUMEROS.map((n) => n.emoji).filter(
      (em) => em !== ultimoEmojiRetoRef.current
    );
    const elegido = candidatosEmojis.includes(objetivo.emoji)
      ? objetivo.emoji
      : mezclarLista(candidatosEmojis)[0] ?? objetivo.emoji;
    ultimoEmojiRetoRef.current = elegido;
    return elegido;
  };

  const construirReto = (forzarTipo?: TipoRetoNumero) => {
    limpiarTimeoutSiguienteReto();
    detenerConteo();
    setBloqueadoPorAcierto(false);

    const tipos: TipoRetoNumero[] = ['contar_objetos', 'buscar_numero'];
    const elegido = forzarTipo ?? mezclarLista(tipos)[0];
    const objetivo = elegirObjetivoSinRepetir(elegido);
    const emojiElegido = elegirEmojiSinRepetir(objetivo);

    setTipoReto(elegido);
    setObjetivoNumero(objetivo);
    setEmojiRetoActual(emojiElegido);
    setCelebracion(null);

    const otras = mezclarLista(
      NUMEROS.filter((n) => n.valor !== objetivo.valor)
    ).slice(0, 3);

    const opciones = mezclarLista([objetivo, ...otras]).map((n) => ({
      id: `num-${n.valor}`,
      titulo: String(n.valor),
      subtitulo: n.palabra,
      color: n.color,
      colorOscuro: n.colorOscuro,
      esCorrecta: n.valor === objetivo.valor,
      numeroRef: n,
    }));

    setOpcionesReto(opciones);

    if (elegido === 'contar_objetos') {
      setConsignaTexto('Cuenta cuántos hay y toca el número:');
      setConsignaDestacada('¿Cuántos ves?');
      const msg = '¡A contar! Mira los dibujos y toca el número correcto.';
      setMensajeZorro(msg);
      hablar(msg);
    } else {
      setConsignaTexto('Encuentra el número:');
      setConsignaDestacada(`${objetivo.valor} (${objetivo.palabra})`);
      const msg = `Busca el número ${objetivo.valor}, ${objetivo.palabra}.`;
      setMensajeZorro(msg);
      hablar(msg);
    }
  };

  const iniciarJuego = (tipo?: TipoRetoNumero) => {
    setModoJuego(true);
    construirReto(tipo);
  };

  const responderReto = (opcion: OpcionNumero) => {
    if (bloqueadoPorAcierto) return;

    if (opcion.esCorrecta) {
      setBloqueadoPorAcierto(true);
      setEstrellasExtra((prev) => prev + 1);
      const fraseCantidad =
        objetivoNumero.valor === 1
          ? `¡Felicitaciones! Es un ${objetivoNumero.objeto}.`
          : `¡Felicitaciones! Son ${objetivoNumero.valor} ${objetivoNumero.plural}.`;
      const premio = `${fraseCantidad} ¡Bravo, te ganaste una estrella! Vamos a pasar al siguiente reto.`;
      setCelebracion('🎉 ¡Bravo, te ganaste una estrella! ⭐');
      setMensajeZorro(premio);
      hablar(premio);

      siguienteRetoTimeoutRef.current = setTimeout(() => {
        construirReto(tipoReto);
      }, 8000);
    } else {
      setCelebracion(null);
      const ayuda = `Ese es el ${opcion.titulo}. Volvamos a intentarlo.`;
      setMensajeZorro(ayuda);
      hablar(ayuda);
    }
  };

  const totalEstrellas = explorados.length + estrellasExtra;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.volverBtn}
            onPress={() => {
              limpiarTimeoutSiguienteReto();
              detenerConteo();
              router.back();
            }}
          >
            <Text style={styles.volverTexto}>← Inicio</Text>
          </TouchableOpacity>

          <View style={styles.progresoBadge}>
            <Text style={styles.progresoTexto}>⭐ {totalEstrellas} estrellas</Text>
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

        {!modoJuego ? (
          <>
            <View
              style={[
                styles.detalleCard,
                {
                  borderColor: numeroActivo.color,
                  borderBottomColor: numeroActivo.colorOscuro,
                },
              ]}
            >
              <Numero3DSVG
                valor={numeroActivo.valor}
                colorPrincipal={numeroActivo.color}
                colorClaro={numeroActivo.colorClaro}
                colorOscuro={numeroActivo.colorOscuro}
                tamano={152}
              />
              <Text style={styles.numeroPalabra}>{numeroActivo.palabra}</Text>

              <TouchableOpacity
                style={styles.objetosBox}
                onPress={tocarGrupoObjetos}
                activeOpacity={0.82}
              >
                <View style={styles.emojisWrap}>
                  {Array.from({ length: numeroActivo.valor }).map((_, index) => {
                    const estaResaltado = index === indiceConteoActivo;
                    return (
                      <View
                        key={index}
                        style={[
                          styles.emojiContenedor,
                          estaResaltado && [
                            styles.emojiResaltado,
                            { borderColor: numeroActivo.color },
                          ],
                        ]}
                      >
                        <Text style={styles.emojiItem}>{numeroActivo.emoji}</Text>
                      </View>
                    );
                  })}
                </View>
                <Text style={styles.etiquetaConteo}>
                  {numeroActivo.valor}{' '}
                  {numeroActivo.valor === 1 ? numeroActivo.objeto : numeroActivo.plural}
                </Text>
                <Text style={styles.ayudaToque}>
                  👆 Toca los dibujos para contar paso a paso
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.seccionTitulo}>Toca un número (1 al 10)</Text>
            <View style={styles.numerosGrid}>
              {NUMEROS.map((item) => {
                const activa = numeroActivo.valor === item.valor;
                const vista = explorados.includes(item.valor);

                return (
                  <TouchableOpacity
                    key={item.valor}
                    style={[
                      styles.numeroBtn,
                      {
                        backgroundColor: item.color,
                        borderBottomColor: item.colorOscuro,
                      },
                      activa && styles.numeroBtnActivo,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => seleccionarNumero(item)}
                  >
                    <Text
                      style={[
                        styles.numeroBtnTexto,
                        {
                          textShadowColor: item.colorOscuro,
                          textShadowOffset: { width: 0, height: 2 },
                          textShadowRadius: 2,
                        },
                      ]}
                    >
                      {item.valor}
                    </Text>
                    {vista && <Text style={styles.checkMarca}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.juegoBtn}
              activeOpacity={0.82}
              onPress={() => iniciarJuego('contar_objetos')}
            >
              <Text style={styles.juegoBtnTexto}>🎮 ¡Jugar a contar con Zori!</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.retoSecundarioBtn}
              activeOpacity={0.82}
              onPress={() => iniciarJuego('buscar_numero')}
            >
              <Text style={styles.retoSecundarioTexto}>
                🔢 Práctica: Encontrar números
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.retoCard}>
              <Text style={styles.retoSubtitulo}>
                {tipoReto === 'contar_objetos'
                  ? 'Reto: Contar y asociar'
                  : 'Reto: Buscar número'}
              </Text>
              <Text style={styles.retoConsigna}>{consignaTexto}</Text>

              {tipoReto === 'contar_objetos' ? (
                <View style={styles.emojisWrap}>
                  {Array.from({ length: objetivoNumero.valor }).map((_, index) => (
                    <View key={index} style={styles.emojiContenedor}>
                      <Text style={styles.emojiReto}>{emojiRetoActual}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.retoNumeroGrande}>{consignaDestacada}</Text>
              )}
            </View>

            <View style={styles.opcionesGrid}>
              {opcionesReto.map((op) => (
                <TouchableOpacity
                  key={op.id}
                  style={[
                    styles.opcionCard,
                    {
                      backgroundColor: op.color,
                      borderBottomColor: op.colorOscuro,
                    },
                  ]}
                  activeOpacity={0.8}
                  onPress={() => responderReto(op)}
                >
                  <Text
                    style={[
                      styles.opcionNumero,
                      {
                        textShadowColor: op.colorOscuro,
                        textShadowOffset: { width: 0, height: 2 },
                        textShadowRadius: 2,
                      },
                    ]}
                  >
                    {op.titulo}
                  </Text>
                  {op.subtitulo && (
                    <Text style={styles.opcionSubtitulo}>{op.subtitulo}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.accionesJuegoRow}>
              <TouchableOpacity
                style={styles.volverAprenderBtn}
                activeOpacity={0.82}
                onPress={() => {
                  limpiarTimeoutSiguienteReto();
                  setBloqueadoPorAcierto(false);
                  setModoJuego(false);
                  setCelebracion(null);
                  seleccionarNumero(numeroActivo);
                }}
              >
                <Text style={styles.volverAprenderTexto}>← Aprender números</Text>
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
  scrollContent: { padding: 20, paddingTop: 24, paddingBottom: 40 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  volverBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFE0B2',
    borderBottomWidth: 4,
    borderBottomColor: '#E6CCA8',
  },
  volverTexto: { fontSize: 15, fontWeight: '800', color: '#E65100' },
  progresoBadge: {
    backgroundColor: '#FFF3E0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFB74D',
    borderBottomWidth: 4,
    borderBottomColor: '#F57C00',
  },
  progresoTexto: { fontSize: 15, fontWeight: '800', color: '#E65100' },
  zorroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FFE0B2',
    borderBottomWidth: 5,
    borderBottomColor: '#E6CCA8',
    elevation: 3,
  },
  avatarContainer: {
    width: 72,
    height: 78,
    borderRadius: 20,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1.5,
    borderColor: '#FFCC80',
    borderBottomWidth: 4,
    borderBottomColor: '#F5A642',
  },
  zorroEmoji: { fontSize: 38 },
  escucharTag: { fontSize: 11, fontWeight: '800', color: '#E65100', marginTop: 2 },
  globoTexto: { flex: 1, paddingRight: 16 },
  zorroNombre: { fontSize: 13, fontWeight: '700', color: '#E65100', marginBottom: 3 },
  zorroMensaje: { fontSize: 15, fontWeight: '600', color: '#37474F', lineHeight: 21 },
  celebracionBanner: {
    backgroundColor: '#E8F5E9',
    borderColor: '#66BB6A',
    borderWidth: 2,
    borderBottomWidth: 4,
    borderBottomColor: '#2E7D32',
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    alignItems: 'center',
  },
  celebracionTexto: { fontSize: 16, fontWeight: '800', color: '#2E7D32', textAlign: 'center' },
  detalleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    alignItems: 'center',
    borderWidth: 3,
    borderBottomWidth: 7,
    marginBottom: 20,
    elevation: 4,
  },
  numeroSobreSvg: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numeroGlifo3D: {
    fontWeight: '900',
  },
  numeroPalabra: { fontSize: 24, fontWeight: '800', color: '#263238', marginTop: 4, marginBottom: 12 },
  objetosBox: {
    width: '100%',
    backgroundColor: '#FFFDF7',
    borderRadius: 20,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFE0B2',
    borderBottomWidth: 4,
    borderBottomColor: '#E6CCA8',
  },
  emojisWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginVertical: 8 },
  emojiContenedor: {
    padding: 6,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#FFE0B2',
    backgroundColor: '#FFF8EC',
  },
  emojiResaltado: { backgroundColor: '#FFE0B2', transform: [{ scale: 1.18 }] },
  emojiItem: { fontSize: 34 },
  emojiReto: { fontSize: 38 },
  etiquetaConteo: { fontSize: 17, fontWeight: '800', color: '#37474F', marginTop: 6 },
  ayudaToque: { fontSize: 12, fontWeight: '700', color: '#E65100', marginTop: 3 },
  seccionTitulo: { fontSize: 18, fontWeight: '800', color: '#263238', marginBottom: 12 },
  numerosGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  numeroBtn: {
    width: '18%',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
    elevation: 3,
  },
  numeroBtnActivo: { transform: [{ scale: 1.06 }], borderWidth: 3, borderColor: '#263238' },
  numeroBtnTexto: { fontSize: 22, fontWeight: '900', color: '#FFFFFF' },
  checkMarca: { fontSize: 11, fontWeight: '900', color: '#FFFFFF', marginTop: 2 },
  juegoBtn: {
    marginTop: 22,
    backgroundColor: '#2E7D32',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
    borderBottomWidth: 5,
    borderBottomColor: '#1B5E20',
    elevation: 4,
  },
  juegoBtnTexto: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  retoSecundarioBtn: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#81C784',
    borderBottomWidth: 4,
    borderBottomColor: '#4CAF50',
  },
  retoSecundarioTexto: { fontSize: 15, fontWeight: '800', color: '#2E7D32' },
  retoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFE0B2',
    borderBottomWidth: 5,
    borderBottomColor: '#E6CCA8',
    marginBottom: 20,
  },
  retoSubtitulo: { fontSize: 13, fontWeight: '800', color: '#2E7D32', textTransform: 'uppercase', marginBottom: 6 },
  retoConsigna: { fontSize: 18, fontWeight: '700', color: '#263238', textAlign: 'center', marginBottom: 8 },
  retoNumeroGrande: { fontSize: 32, fontWeight: '900', color: '#2E7D32', marginTop: 4 },
  opcionesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  opcionCard: {
    width: '48%',
    borderRadius: 22,
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 5,
    elevation: 3,
  },
  opcionNumero: { fontSize: 34, fontWeight: '900', color: '#FFFFFF' },
  opcionSubtitulo: { fontSize: 14, fontWeight: '700', color: '#FFFDE7', marginTop: 2 },
  accionesJuegoRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
  volverAprenderBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#CFD8DC',
    borderBottomWidth: 4,
    borderBottomColor: '#90A4AE',
  },
  volverAprenderTexto: { color: '#37474F', fontWeight: '800', fontSize: 15 },
});
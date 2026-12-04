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
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

interface VocalItem {
  letra: string;
  minuscula: string;
  ejemplo: string;
  emoji: string;
  color: string;
  colorClaro: string;
  colorOscuro: string;
  pista: string;
}

type TipoReto = 'buscar_vocal' | 'mayus_minus' | 'inicial_palabra';

interface OpcionReto {
  id: string;
  titulo: string;
  subtitulo?: string;
  emoji?: string;
  color: string;
  colorOscuro: string;
  esCorrecta: boolean;
  vocalRef: VocalItem;
}

const VOCALES: VocalItem[] = [
  {
    letra: 'A',
    minuscula: 'a',
    ejemplo: 'Abeja',
    emoji: '🐝',
    color: '#FF7043',
    colorClaro: '#FFCCBC',
    colorOscuro: '#BF360C',
    pista: 'La A mayúscula tiene dos líneas inclinadas y una línea en el medio. La a minúscula es redondita y tiene una colita. A de Abeja.',
  },
  {
    letra: 'E',
    minuscula: 'e',
    ejemplo: 'Estrella',
    emoji: '⭐',
    color: '#FFA726',
    colorClaro: '#FFE0B2',
    colorOscuro: '#E65100',
    pista: 'La E mayúscula tiene una línea alta y tres líneas pequeñas. La e minúscula es redondita y tiene una rayita en el medio. E de Estrella.',
  },
  {
    letra: 'I',
    minuscula: 'i',
    ejemplo: 'Iguana',
    emoji: '🦎',
    color: '#26A69A',
    colorClaro: '#B2DFDB',
    colorOscuro: '#00695C',
    pista: 'La I mayúscula es una línea alta, y la i minúscula tiene un puntito arriba. I de Iguana.',
  },
  {
    letra: 'O',
    minuscula: 'o',
    ejemplo: 'Oso',
    emoji: '🐻',
    color: '#42A5F5',
    colorClaro: '#BBDEFB',
    colorOscuro: '#1565C0',
    pista: 'La O mayúscula es redondita y grande. La o minúscula también es redondita, pero más pequeña. O de Oso.',
  },
  {
    letra: 'U',
    minuscula: 'u',
    ejemplo: 'Uva',
    emoji: '🍇',
    color: '#AB47BC',
    colorClaro: '#E1BEE7',
    colorOscuro: '#6A1B9A',
    pista: 'La U mayúscula tiene forma de una sonrisa grande. La u minúscula es como una sonrisa pequeñita. U de Uva.',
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

function BloqueVocal3D({
  caracter,
  colorPrincipal,
  colorClaro,
  colorOscuro,
  tamano = 88,
}: {
  caracter: string;
  colorPrincipal: string;
  colorClaro: string;
  colorOscuro: string;
  tamano?: number;
}) {
  const ancho = tamano * 1.18;
  const alto = tamano * 1.06;
  const gradId = `grad-voc-${caracter}-${tamano}`;

  return (
    <View
      style={{
        width: ancho,
        height: alto,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={ancho} height={alto} viewBox="0 0 100 96" pointerEvents="none">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={colorClaro} stopOpacity="0.65" />
            <Stop offset="45%" stopColor={colorPrincipal} stopOpacity="1" />
            <Stop offset="100%" stopColor={colorOscuro} stopOpacity="0.92" />
          </LinearGradient>
        </Defs>
        <Rect
          x="6"
          y="9"
          width="88"
          height="80"
          rx="18"
          fill={colorOscuro}
          stroke="#263238"
          strokeWidth="2.5"
        />
        <Rect
          x="6"
          y="5"
          width="88"
          height="76"
          rx="18"
          fill={`url(#${gradId})`}
          stroke="#263238"
          strokeWidth="2.5"
        />
      </Svg>

      <Text
        style={[
          styles.vocalGlifo3D,
          {
            fontSize: tamano * 0.62,
            lineHeight: tamano * 0.68,
            textShadowColor: '#263238',
            textShadowOffset: { width: 1.5, height: 2.5 },
            textShadowRadius: 2,
          },
        ]}
      >
        {caracter}
      </Text>
    </View>
  );
}

export default function VocalesScreen() {
  const router = useRouter();
  const [vocalActiva, setVocalActiva] = useState<VocalItem>(VOCALES[0]);
  const [exploradas, setExploradas] = useState<string[]>(['A']);
  const [focoLetra, setFocoLetra] = useState<'mayuscula' | 'minuscula' | 'ejemplo'>('mayuscula');
  const [mensajeZorro, setMensajeZorro] = useState(VOCALES[0].pista);

  const siguienteRetoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimaVocalPorModoRef = useRef<Record<TipoReto, string | null>>({
    buscar_vocal: null,
    mayus_minus: null,
    inicial_palabra: null,
  });

  const [modoJuego, setModoJuego] = useState(false);
  const [tipoReto, setTipoReto] = useState<TipoReto>('buscar_vocal');
  const [consignaTexto, setConsignaTexto] = useState('');
  const [consignaResaltada, setConsignaResaltada] = useState('');
  const [opcionesReto, setOpcionesReto] = useState<OpcionReto[]>([]);
  const [estrellasExtra, setEstrellasExtra] = useState(0);
  const [celebracion, setCelebracion] = useState<string | null>(null);
  const [bloqueadoPorAcierto, setBloqueadoPorAcierto] = useState(false);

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
      rate: 0.86,
      pitch: 1.05,
    });
  };

  useEffect(() => {
    hablar(`¡Hola! Esta es la vocal ${VOCALES[0].letra}. ${VOCALES[0].pista}`);
    return () => {
      limpiarTimeoutSiguienteReto();
      Speech.stop();
    };
  }, []);

  const seleccionarVocal = (item: VocalItem) => {
    limpiarTimeoutSiguienteReto();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);
    setFocoLetra('mayuscula');
    setVocalActiva(item);

    const nuevaLista = exploradas.includes(item.letra)
      ? exploradas
      : [...exploradas, item.letra];
    setExploradas(nuevaLista);

    const texto = `Vocal ${item.letra}. ${item.pista}`;
    setMensajeZorro(texto);
    hablar(texto);
  };

  const tocarMayuscula = () => {
    setFocoLetra('mayuscula');
    const msg = `Esta es la ${vocalActiva.letra} mayúscula.`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const tocarMinuscula = () => {
    setFocoLetra('minuscula');
    const msg = `Esta es la ${vocalActiva.minuscula} minúscula.`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const tocarEjemplo = () => {
    setFocoLetra('ejemplo');
    const msg = `${vocalActiva.letra} de ${vocalActiva.ejemplo}.`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const elegirVocalSinRepetir = (modo: TipoReto): VocalItem => {
    const ultima = ultimaVocalPorModoRef.current[modo];
    const filtradas = ultima
      ? VOCALES.filter((v) => v.letra !== ultima)
      : VOCALES;
    const elegida = mezclarLista(filtradas)[0];
    ultimaVocalPorModoRef.current[modo] = elegida.letra;
    return elegida;
  };

  const construirReto = (forzarTipo?: TipoReto) => {
    limpiarTimeoutSiguienteReto();
    setBloqueadoPorAcierto(false);

    const tipos: TipoReto[] = ['buscar_vocal', 'mayus_minus', 'inicial_palabra'];
    const elegidoTipo = forzarTipo ?? mezclarLista(tipos)[0];
    const objetivo = elegirVocalSinRepetir(elegidoTipo);

    setTipoReto(elegidoTipo);
    setCelebracion(null);

    if (elegidoTipo === 'buscar_vocal') {
      const mezcladas = mezclarLista(VOCALES);
      setConsignaTexto('Encuentra la vocal:');
      setConsignaResaltada(`${objetivo.letra} / ${objetivo.minuscula}`);

      const opciones: OpcionReto[] = mezcladas.map((v) => ({
        id: `vocal-${v.letra}`,
        titulo: v.letra,
        subtitulo: v.minuscula,
        color: v.color,
        colorOscuro: v.colorOscuro,
        esCorrecta: v.letra === objetivo.letra,
        vocalRef: v,
      }));
      setOpcionesReto(opciones);

      const msg = `¡A jugar! Busca la vocal ${objetivo.letra}.`;
      setMensajeZorro(msg);
      hablar(msg);
      return;
    }

    if (elegidoTipo === 'mayus_minus') {
      const pedirMayuscula = Math.random() > 0.5;
      setConsignaTexto(
        pedirMayuscula ? 'Toca la letra MAYÚSCULA:' : 'Toca la letra minúscula:'
      );
      setConsignaResaltada(
        pedirMayuscula ? `${objetivo.letra} mayúscula` : `${objetivo.minuscula} minúscula`
      );

      const otras = mezclarLista(
        VOCALES.filter((v) => v.letra !== objetivo.letra)
      ).slice(0, 3);

      const correctaCard: OpcionReto = {
        id: `mm-ok-${objetivo.letra}`,
        titulo: pedirMayuscula ? objetivo.letra : objetivo.minuscula,
        subtitulo: pedirMayuscula ? 'Mayúscula' : 'Minúscula',
        color: objetivo.color,
        colorOscuro: objetivo.colorOscuro,
        esCorrecta: true,
        vocalRef: objetivo,
      };

      const distractoras: OpcionReto[] = otras.map((v, idx) => {
        const usarMismaCaja = idx === 0 ? !pedirMayuscula : Math.random() > 0.5;
        const baseVocal = idx === 0 ? objetivo : v;
        return {
          id: `mm-no-${baseVocal.letra}-${idx}`,
          titulo: usarMismaCaja ? baseVocal.letra : baseVocal.minuscula,
          subtitulo: usarMismaCaja ? 'Mayúscula' : 'Minúscula',
          color: baseVocal.color,
          colorOscuro: baseVocal.colorOscuro,
          esCorrecta: false,
          vocalRef: baseVocal,
        };
      });

      setOpcionesReto(mezclarLista([correctaCard, ...distractoras]));

      const msg = pedirMayuscula
        ? `Fíjate bien. Toca la ${objetivo.letra} mayúscula.`
        : `Fíjate bien. Toca la ${objetivo.minuscula} minúscula.`;
      setMensajeZorro(msg);
      hablar(msg);
      return;
    }

    setConsignaTexto('¿Qué empieza con la vocal:');
    setConsignaResaltada(`${objetivo.letra} (${objetivo.minuscula})?`);

    const otras = mezclarLista(
      VOCALES.filter((v) => v.letra !== objetivo.letra)
    ).slice(0, 3);

    const pool = mezclarLista([objetivo, ...otras]);
    setOpcionesReto(
      pool.map((v) => ({
        id: `pal-${v.letra}`,
        titulo: v.ejemplo,
        subtitulo: `Empieza con ${v.letra}`,
        emoji: v.emoji,
        color: v.color,
        colorOscuro: v.colorOscuro,
        esCorrecta: v.letra === objetivo.letra,
        vocalRef: v,
      }))
    );

    const msg = `¿Cuál empieza con la vocal ${objetivo.letra}?`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const iniciarJuego = (tipo?: TipoReto) => {
    setModoJuego(true);
    construirReto(tipo);
  };

  const responderOpcion = (opcion: OpcionReto) => {
    if (bloqueadoPorAcierto) return;

    if (opcion.esCorrecta) {
      setBloqueadoPorAcierto(true);
      setEstrellasExtra((prev) => prev + 1);
      const premioVoz = `¡Bravo, te ganaste una estrella! ${opcion.vocalRef.letra} de ${opcion.vocalRef.ejemplo}. Vamos a pasar al siguiente reto.`;
      setCelebracion('🎉 ¡Bravo, te ganaste una estrella! ⭐');
      setMensajeZorro(premioVoz);
      hablar(premioVoz);

      siguienteRetoTimeoutRef.current = setTimeout(() => {
        construirReto(tipoReto);
      }, 6500);
    } else {
      setCelebracion(null);
      let pistaError = `Casi. Esa es la vocal ${opcion.vocalRef.letra}. Volvamos a intentarlo.`;

      if (tipoReto === 'mayus_minus') {
        const esMinuscula = opcion.titulo === opcion.vocalRef.minuscula;
        pistaError = esMinuscula
          ? `Casi. Esa es la ${opcion.vocalRef.minuscula} minúscula. Volvamos a intentarlo.`
          : `Casi. Esa es la ${opcion.vocalRef.letra} mayúscula. Volvamos a intentarlo.`;
      } else if (tipoReto === 'inicial_palabra') {
        pistaError = `Casi. ${opcion.titulo} empieza con ${opcion.vocalRef.letra}. Volvamos a intentarlo.`;
      }

      setMensajeZorro(pistaError);
      hablar(pistaError);
    }
  };

  const totalEstrellas = exploradas.length + estrellasExtra;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.volverBtn}
          activeOpacity={0.82}
          onPress={() => {
            limpiarTimeoutSiguienteReto();
            Speech.stop();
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
          activeOpacity={0.82}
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
          <View style={[styles.detalleCardFija, { borderColor: vocalActiva.color }]}>
            <View style={styles.letrasInteractivasRow}>
              <TouchableOpacity
                style={[
                  styles.letraCaja,
                  focoLetra === 'mayuscula' && {
                    backgroundColor: '#FFF3E0',
                    borderColor: vocalActiva.color,
                  },
                ]}
                activeOpacity={0.82}
                onPress={tocarMayuscula}
              >
                <BloqueVocal3D
                  caracter={vocalActiva.letra}
                  colorPrincipal={vocalActiva.color}
                  colorClaro={vocalActiva.colorClaro}
                  colorOscuro={vocalActiva.colorOscuro}
                  tamano={88}
                />
                <Text style={styles.etiquetaTipo}>Mayúscula</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.letraCaja,
                  focoLetra === 'minuscula' && {
                    backgroundColor: '#FFF3E0',
                    borderColor: vocalActiva.color,
                  },
                ]}
                activeOpacity={0.82}
                onPress={tocarMinuscula}
              >
                <BloqueVocal3D
                  caracter={vocalActiva.minuscula}
                  colorPrincipal={vocalActiva.color}
                  colorClaro={vocalActiva.colorClaro}
                  colorOscuro={vocalActiva.colorOscuro}
                  tamano={88}
                />
                <Text style={styles.etiquetaTipo}>Minúscula</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.ejemploBoxFijo}
              activeOpacity={0.82}
              onPress={tocarEjemplo}
            >
              <Text style={styles.detalleEmojiFijo}>{vocalActiva.emoji}</Text>
              <View style={styles.ejemploTextoCol}>
                <Text style={styles.detallePalabraFijo}>
                  {vocalActiva.letra} de {vocalActiva.ejemplo}
                </Text>
                <Text style={styles.ayudaToqueFijo}>
                  Toca aquí para escuchar la palabra
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollInferiorContent}>
            <Text style={styles.seccionTitulo}>Explora las vocales</Text>
            <View style={styles.vocalesRow}>
              {VOCALES.map((item) => {
                const seleccionada = vocalActiva.letra === item.letra;
                const vista = exploradas.includes(item.letra);

                return (
                  <TouchableOpacity
                    key={item.letra}
                    style={[
                      styles.vocalBtn,
                      {
                        backgroundColor: item.color,
                        borderBottomColor: item.colorOscuro,
                      },
                      seleccionada && styles.vocalBtnActiva,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => seleccionarVocal(item)}
                  >
                    <Text
                      style={[
                        styles.vocalBtnTexto,
                        {
                          textShadowColor: item.colorOscuro,
                          textShadowOffset: { width: 0, height: 2 },
                          textShadowRadius: 2,
                        },
                      ]}
                    >
                      {item.letra}
                    </Text>
                    <Text style={styles.vocalBtnMinuscula}>{item.minuscula}</Text>
                    {vista && <Text style={styles.checkMarca}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.juegoBtn}
              activeOpacity={0.82}
              onPress={() => iniciarJuego()}
            >
              <Text style={styles.juegoBtnTexto}>🎮 ¡Jugar con Zori! (Retos variados)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.retoSecundarioBtn}
              activeOpacity={0.82}
              onPress={() => iniciarJuego('mayus_minus')}
            >
              <Text style={styles.retoSecundarioTexto}>
                Aa Práctica: Mayúscula vs. Minúscula
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollInferiorContent}>
          <View style={styles.retoCard}>
            <Text style={styles.retoSubtitulo}>
              {tipoReto === 'buscar_vocal' && 'Reto: Buscar vocal'}
              {tipoReto === 'mayus_minus' && 'Reto: Mayúscula o minúscula'}
              {tipoReto === 'inicial_palabra' && 'Reto: Sonido inicial'}
            </Text>
            <Text style={styles.retoConsigna}>{consignaTexto}</Text>
            <Text style={styles.retoLetra}>{consignaResaltada}</Text>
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
                  tipoReto === 'buscar_vocal' && styles.opcionCompacta,
                ]}
                activeOpacity={0.8}
                onPress={() => responderOpcion(op)}
              >
                {op.emoji && <Text style={styles.opcionEmoji}>{op.emoji}</Text>}
                <Text
                  style={[
                    styles.opcionTitulo,
                    tipoReto === 'buscar_vocal' && styles.opcionTituloCompacto,
                    tipoReto === 'inicial_palabra' && styles.opcionTituloPalabra,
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
                seleccionarVocal(vocalActiva);
              }}
            >
              <Text style={styles.volverAprenderTexto}>← Aprender vocales</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9E6' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 14,
    marginBottom: 10,
  },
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
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#FFE0B2',
    borderBottomWidth: 5,
    borderBottomColor: '#E6CCA8',
    elevation: 3,
  },
  avatarContainer: {
    width: 64,
    height: 70,
    borderRadius: 18,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: '#FFCC80',
    borderBottomWidth: 4,
    borderBottomColor: '#F5A642',
  },
  zorroEmoji: { fontSize: 34 },
  escucharTag: { fontSize: 10, fontWeight: '800', color: '#E65100', marginTop: 2 },
  globoTexto: { flex: 1, paddingRight: 10 },
  zorroNombre: { fontSize: 12, fontWeight: '700', color: '#E65100', marginBottom: 2 },
  zorroMensaje: { fontSize: 14, fontWeight: '600', color: '#37474F', lineHeight: 19 },
  celebracionBanner: {
    backgroundColor: '#E8F5E9',
    borderColor: '#66BB6A',
    borderWidth: 2,
    borderBottomWidth: 4,
    borderBottomColor: '#2E7D32',
    borderRadius: 18,
    padding: 10,
    marginHorizontal: 20,
    marginBottom: 10,
    alignItems: 'center',
  },
  celebracionTexto: { fontSize: 15, fontWeight: '800', color: '#2E7D32', textAlign: 'center' },
  detalleCardFija: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 10,
    borderWidth: 3,
    borderBottomWidth: 6,
    elevation: 4,
  },
  letrasInteractivasRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 8,
    width: '100%',
  },
  letraCaja: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#ECEFF1',
    backgroundColor: '#FAFAFA',
  },
  vocalGlifo3D: {
    position: 'absolute',
    fontWeight: '900',
    color: '#FFFFFF',
  },
  etiquetaTipo: { fontSize: 13, fontWeight: '800', color: '#546E7A', marginTop: 3 },
  ejemploBoxFijo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFDF7',
    borderRadius: 16,
    padding: 10,
    borderWidth: 1.5,
    borderColor: '#FFE0B2',
    borderBottomWidth: 3,
    borderBottomColor: '#E6CCA8',
  },
  detalleEmojiFijo: { fontSize: 34 },
  ejemploTextoCol: { flex: 1 },
  detallePalabraFijo: { fontSize: 17, fontWeight: '800', color: '#263238' },
  ayudaToqueFijo: { fontSize: 11, color: '#78909C', marginTop: 2 },
  scrollInferiorContent: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 40 },
  seccionTitulo: { fontSize: 18, fontWeight: '800', color: '#263238', marginBottom: 12 },
  vocalesRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  vocalBtn: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
    elevation: 3,
  },
  vocalBtnActiva: { transform: [{ scale: 1.06 }], borderWidth: 3, borderColor: '#263238' },
  vocalBtnTexto: { fontSize: 24, fontWeight: '900', color: '#FFFFFF' },
  vocalBtnMinuscula: { fontSize: 16, fontWeight: '700', color: '#FFFDE7', marginTop: 2 },
  checkMarca: { fontSize: 12, fontWeight: '900', color: '#FFFFFF', marginTop: 4 },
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
    borderColor: '#FFB74D',
    borderBottomWidth: 4,
    borderBottomColor: '#F57C00',
  },
  retoSecundarioTexto: { fontSize: 15, fontWeight: '800', color: '#E65100' },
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
  retoSubtitulo: { fontSize: 13, fontWeight: '800', color: '#E65100', textTransform: 'uppercase', marginBottom: 6 },
  retoConsigna: { fontSize: 19, fontWeight: '700', color: '#263238', textAlign: 'center' },
  retoLetra: { fontSize: 26, fontWeight: '900', color: '#FF7043', marginTop: 4 },
  opcionesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  opcionCard: {
    width: '48%',
    minHeight: 112,
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 5,
    elevation: 3,
  },
  opcionCompacta: {
    width: '18%',
    minHeight: 82,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  opcionEmoji: { fontSize: 34, marginBottom: 4 },
  opcionTitulo: {
    fontSize: 44,
    lineHeight: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  opcionTituloCompacto: {
    fontSize: 30,
    lineHeight: 34,
  },
  opcionTituloPalabra: {
    fontSize: 22,
    lineHeight: 26,
  },
  opcionSubtitulo: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFDE7',
    marginTop: 2,
    textAlign: 'center',
  },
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
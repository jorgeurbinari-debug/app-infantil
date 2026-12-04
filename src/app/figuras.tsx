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
import Svg, {
    Circle,
    Defs,
    Ellipse,
    LinearGradient,
    Polygon,
    RadialGradient,
    Stop,
} from 'react-native-svg';

type TipoFigura =
  | 'circulo'
  | 'cuadrado'
  | 'rectangulo'
  | 'triangulo'
  | 'rombo'
  | 'pentagono'
  | 'octagono'
  | 'ovalo';

interface FiguraItem {
  tipo: TipoFigura;
  nombre: string;
  ladosTexto: string;
  lados: number;
  ejemplo: string;
  emoji: string;
  color: string;
  colorClaro: string;
  colorOscuro: string;
  pista: string;
  audioEjemplo: string;
}

type TipoRetoFigura = 'buscar_figura' | 'contar_lados';

interface OpcionFigura {
  id: string;
  titulo: string;
  subtitulo?: string;
  figuraTipo?: TipoFigura;
  color: string;
  colorClaro: string;
  colorOscuro: string;
  esCorrecta: boolean;
  figuraRef: FiguraItem;
}

const FIGURAS: FiguraItem[] = [
  {
    tipo: 'circulo',
    nombre: 'Círculo',
    ladosTexto: '0 lados (redondo)',
    lados: 0,
    ejemplo: 'Sol y rueda',
    emoji: '☀️',
    color: '#FF7043',
    colorClaro: '#FFCCBC',
    colorOscuro: '#D84315',
    pista: 'El círculo es redondito y no tiene esquinas ni lados rectos. Como una rueda.',
    audioEjemplo: 'Un ejemplo de círculo es el sol y una rueda.',
  },
  {
    tipo: 'cuadrado',
    nombre: 'Cuadrado',
    ladosTexto: '4 lados iguales',
    lados: 4,
    ejemplo: 'Ventana y dado',
    emoji: '🎲',
    color: '#42A5F5',
    colorClaro: '#BBDEFB',
    colorOscuro: '#1976D2',
    pista: 'El cuadrado tiene 4 lados iguales y 4 esquinas. Como una cajita.',
    audioEjemplo: 'Un ejemplo de cuadrado es una ventana o un dado.',
  },
  {
    tipo: 'rectangulo',
    nombre: 'Rectángulo',
    ladosTexto: '4 lados (2 largos y 2 cortos)',
    lados: 4,
    ejemplo: 'Puerta y pizarra',
    emoji: '🚪',
    color: '#26A69A',
    colorClaro: '#B2DFDB',
    colorOscuro: '#00796B',
    pista: 'El rectángulo tiene 4 lados: dos largos y dos más cortitos.',
    audioEjemplo: 'Un ejemplo de rectángulo es una puerta o una pizarra.',
  },
  {
    tipo: 'triangulo',
    nombre: 'Triángulo',
    ladosTexto: '3 lados',
    lados: 3,
    ejemplo: 'Porción de pizza y montaña',
    emoji: '🔺',
    color: '#FFA726',
    colorClaro: '#FFE0B2',
    colorOscuro: '#F57C00',
    pista: 'El triángulo tiene 3 lados y 3 puntas. Como una montañita.',
    audioEjemplo: 'Un ejemplo de triángulo es una porción de pizza o una montaña.',
  },
  {
    tipo: 'rombo',
    nombre: 'Rombo',
    ladosTexto: '4 lados inclinados',
    lados: 4,
    ejemplo: 'Cometa',
    emoji: '🪁',
    color: '#AB47BC',
    colorClaro: '#E1BEE7',
    colorOscuro: '#7B1FA2',
    pista: 'El rombo parece un cuadrado girado o una cometa volando en el cielo.',
    audioEjemplo: 'Un ejemplo de rombo es una cometa.',
  },
  {
    tipo: 'pentagono',
    nombre: 'Pentágono',
    ladosTexto: '5 lados',
    lados: 5,
    ejemplo: 'Estrella de 5 puntas y señal',
    emoji: '⭐',
    color: '#EC407A',
    colorClaro: '#F8BBD0',
    colorOscuro: '#C2185B',
    pista: 'El pentágono tiene 5 lados. Penta significa cinco, como una estrella de cinco puntas y una señal.',
    audioEjemplo: 'El pentágono tiene 5 lados, como una estrella de cinco puntas o una señal.',
  },
  {
    tipo: 'octagono',
    nombre: 'Octágono',
    ladosTexto: '8 lados',
    lados: 8,
    ejemplo: 'Señal de PARE',
    emoji: '🛑',
    color: '#EF5350',
    colorClaro: '#FFCDD2',
    colorOscuro: '#C62828',
    pista: 'El octágono tiene 8 lados. Como la señal roja de PARE en la calle.',
    audioEjemplo: 'Un ejemplo de octágono es la señal de PARE.',
  },
  {
    tipo: 'ovalo',
    nombre: 'Óvalo',
    ladosTexto: 'Curvo y alargado',
    lados: 0,
    ejemplo: 'Huevo y espejo',
    emoji: '🥚',
    color: '#5C6BC0',
    colorClaro: '#C5CAE9',
    colorOscuro: '#303F9F',
    pista: 'El óvalo es como un círculo estiradito. Como un huevito.',
    audioEjemplo: 'Un ejemplo de óvalo es un huevo o un espejo.',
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

function FormaGeometricaVisual({
  tipo,
  color,
  colorClaro = '#FFFFFF',
  colorOscuro = '#37474F',
  tamano = 114,
}: {
  tipo: TipoFigura;
  color: string;
  colorClaro?: string;
  colorOscuro?: string;
  tamano?: number;
}) {
  const ancho = tamano * 1.15;
  const alto = tamano * 1.06;
  const gradId = `grad-suave-${tipo}-${tamano}`;
  const esferaId = `esf-suave-${tipo}-${tamano}`;

  return (
    <View style={{ width: ancho, height: alto, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={ancho} height={alto} viewBox="0 0 140 130">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={colorClaro} stopOpacity="0.45" />
            <Stop offset="35%" stopColor={color} stopOpacity="1" />
            <Stop offset="100%" stopColor={colorOscuro} stopOpacity="0.88" />
          </LinearGradient>
          <RadialGradient id={esferaId} cx="38%" cy="32%" r="65%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <Stop offset="30%" stopColor={colorClaro} stopOpacity="0.7" />
            <Stop offset="75%" stopColor={color} stopOpacity="1" />
            <Stop offset="100%" stopColor={colorOscuro} stopOpacity="0.88" />
          </RadialGradient>
        </Defs>

        {tipo === 'circulo' && (
          <Circle
            cx="70"
            cy="65"
            r="50"
            fill={`url(#${esferaId})`}
            stroke="#263238"
            strokeWidth="3"
          />
        )}

        {tipo === 'ovalo' && (
          <Ellipse
            cx="70"
            cy="65"
            rx="58"
            ry="38"
            fill={`url(#${esferaId})`}
            stroke="#263238"
            strokeWidth="3"
          />
        )}

        {tipo === 'cuadrado' && (
          <Polygon
            points="24,19 116,19 116,111 24,111"
            fill={`url(#${gradId})`}
            stroke="#263238"
            strokeWidth="3"
            strokeLinejoin="miter"
          />
        )}

        {tipo === 'rectangulo' && (
          <Polygon
            points="14,28 126,28 126,102 14,102"
            fill={`url(#${gradId})`}
            stroke="#263238"
            strokeWidth="3"
            strokeLinejoin="miter"
          />
        )}

        {tipo === 'triangulo' && (
          <Polygon
            points="70,14 18,112 122,112"
            fill={`url(#${gradId})`}
            stroke="#263238"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}

        {tipo === 'rombo' && (
          <Polygon
            points="70,12 122,65 70,118 18,65"
            fill={`url(#${gradId})`}
            stroke="#263238"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}

        {tipo === 'pentagono' && (
          <Polygon
            points="70,12 120,48 101,112 39,112 20,48"
            fill={`url(#${gradId})`}
            stroke="#263238"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}

        {tipo === 'octagono' && (
          <Polygon
            points="46,14 94,14 118,38 118,92 94,116 46,116 22,92 22,38"
            fill={`url(#${gradId})`}
            stroke="#263238"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}
      </Svg>
    </View>
  );
}

export default function FigurasScreen() {
  const router = useRouter();
  const [figuraActiva, setFiguraActiva] = useState<FiguraItem>(FIGURAS[0]);
  const [exploradas, setExploradas] = useState<TipoFigura[]>(['circulo']);
  const [mensajeZorro, setMensajeZorro] = useState(FIGURAS[0].pista);

  const [modoJuego, setModoJuego] = useState(false);
  const [tipoReto, setTipoReto] = useState<TipoRetoFigura>('buscar_figura');
  const [objetivoFigura, setObjetivoFigura] = useState<FiguraItem>(FIGURAS[1]);
  const [consignaTexto, setConsignaTexto] = useState('');
  const [consignaDestacada, setConsignaDestacada] = useState('');
  const [opcionesReto, setOpcionesReto] = useState<OpcionFigura[]>([]);
  const [estrellasExtra, setEstrellasExtra] = useState(0);
  const [celebracion, setCelebracion] = useState<string | null>(null);
  const [bloqueadoPorAcierto, setBloqueadoPorAcierto] = useState(false);

  const siguienteRetoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimaFiguraPorModoRef = useRef<Record<TipoRetoFigura, TipoFigura | null>>({
    buscar_figura: null,
    contar_lados: null,
  });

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
    hablar(`¡Hola! Esta figura es un ${FIGURAS[0].nombre}. ${FIGURAS[0].pista}`);
    return () => {
      limpiarTimeout();
      Speech.stop();
    };
  }, []);

  const seleccionarFigura = (item: FiguraItem) => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);
    setFiguraActiva(item);

    const nuevaLista = exploradas.includes(item.tipo)
      ? exploradas
      : [...exploradas, item.tipo];
    setExploradas(nuevaLista);

    const texto = `${item.nombre}. ${item.pista}`;
    setMensajeZorro(texto);
    hablar(texto);
  };

  const reproducirEjemplo = (item: FiguraItem) => {
    limpiarTimeout();
    setFiguraActiva(item);
    const texto = `${item.audioEjemplo} ${item.pista}`;
    setMensajeZorro(texto);
    hablar(texto);
  };

  const elegirObjetivoSinRepetir = (
    candidatas: FiguraItem[],
    modo: TipoRetoFigura
  ): FiguraItem => {
    const ultimaTipo = ultimaFiguraPorModoRef.current[modo];
    const filtradas =
      candidatas.length > 1 && ultimaTipo
        ? candidatas.filter((f) => f.tipo !== ultimaTipo)
        : candidatas;

    const mezcladas = mezclarLista(filtradas);
    const elegido = mezcladas[0];
    ultimaFiguraPorModoRef.current[modo] = elegido.tipo;
    return elegido;
  };

  const construirReto = (forzarTipo?: TipoRetoFigura) => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);

    const tipos: TipoRetoFigura[] = ['buscar_figura', 'contar_lados'];
    const elegido = forzarTipo ?? mezclarLista(tipos)[0];

    const candidatas =
      elegido === 'contar_lados'
        ? FIGURAS.filter((f) => f.lados > 0)
        : FIGURAS;

    const objetivo = elegirObjetivoSinRepetir(candidatas, elegido);

    setTipoReto(elegido);
    setObjetivoFigura(objetivo);
    setCelebracion(null);

    if (elegido === 'buscar_figura') {
      const otras = mezclarLista(FIGURAS.filter((f) => f.tipo !== objetivo.tipo)).slice(0, 3);

      const opciones = mezclarLista([objetivo, ...otras]).map((f) => ({
        id: `fig-${f.tipo}`,
        titulo: f.nombre,
        figuraTipo: f.tipo,
        color: f.color,
        colorClaro: f.colorClaro,
        colorOscuro: f.colorOscuro,
        esCorrecta: f.tipo === objetivo.tipo,
        figuraRef: f,
      }));

      setOpcionesReto(opciones);
      setConsignaTexto('Toca la figura que se llama:');
      setConsignaDestacada(objetivo.nombre);

      const msg = `¡A jugar! Busca el ${objetivo.nombre}.`;
      setMensajeZorro(msg);
      hablar(msg);
      return;
    }

    const otrasConLados = mezclarLista(
      FIGURAS.filter((f) => f.lados > 0 && f.lados !== objetivo.lados)
    );
    const ladosUnicos: number[] = [];
    for (const f of otrasConLados) {
      if (!ladosUnicos.includes(f.lados) && ladosUnicos.length < 3) {
        ladosUnicos.push(f.lados);
      }
    }

    const todosLados = mezclarLista([objetivo.lados, ...ladosUnicos]);

    const opcionesLados: OpcionFigura[] = todosLados.map((cant, idx) => {
      const ref = FIGURAS.find((f) => f.lados === cant) ?? objetivo;
      return {
        id: `lados-${cant}-${idx}`,
        titulo: `${cant} lados`,
        subtitulo: cant === 3 ? 'Triángulo' : cant === 5 ? 'Pentágono' : cant === 8 ? 'Octágono' : undefined,
        color: ref.color,
        colorClaro: ref.colorClaro,
        colorOscuro: ref.colorOscuro,
        esCorrecta: cant === objetivo.lados,
        figuraRef: objetivo,
      };
    });

    setOpcionesReto(opcionesLados);
    setConsignaTexto('¿Cuántos lados tiene esta figura?');
    setConsignaDestacada(objetivo.nombre);

    const msg = `Mira el ${objetivo.nombre}. ¿Cuántos lados tiene?`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const iniciarJuego = (tipo?: TipoRetoFigura) => {
    setModoJuego(true);
    construirReto(tipo);
  };

  const responderReto = (opcion: OpcionFigura) => {
    if (bloqueadoPorAcierto) return;

    if (opcion.esCorrecta) {
      setBloqueadoPorAcierto(true);
      setEstrellasExtra((prev) => prev + 1);
      const premio = `¡Bravo, muy bien! Tienes una estrella. ${objetivoFigura.nombre} tiene ${objetivoFigura.ladosTexto}. Vamos a pasar al siguiente reto.`;
      setCelebracion('🎉 ¡Bravo, muy bien! Tienes una estrella ⭐');
      setMensajeZorro(premio);
      hablar(premio);

      siguienteRetoTimeoutRef.current = setTimeout(() => {
        construirReto(tipoReto);
      }, 9000);
    } else {
      setCelebracion(null);
      const ayuda = `Casi, esa no es la respuesta correcta. ¡Inténtalo de nuevo!`;
      setMensajeZorro(ayuda);
      hablar(ayuda);
    }
  };

  const totalEstrellas = exploradas.length + estrellasExtra;

  return (
    <SafeAreaView style={styles.container}>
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
          <View style={[styles.detalleCardFija, { borderColor: figuraActiva.color }]}>
            <View style={styles.detalleFilaSuperior}>
              <TouchableOpacity
                style={styles.figuraShowcaseFija}
                activeOpacity={0.85}
                onPress={() => seleccionarFigura(figuraActiva)}
              >
                <FormaGeometricaVisual
                  tipo={figuraActiva.tipo}
                  color={figuraActiva.color}
                  colorClaro={figuraActiva.colorClaro}
                  colorOscuro={figuraActiva.colorOscuro}
                  tamano={96}
                />
              </TouchableOpacity>

              <View style={styles.infoFiguraFija}>
                <Text style={[styles.detalleNombreFija, { color: figuraActiva.color }]}>
                  {figuraActiva.nombre}
                </Text>
                <Text style={styles.detalleLadosFija}>{figuraActiva.ladosTexto}</Text>

                <TouchableOpacity
                  style={styles.ejemploBoxFijo}
                  activeOpacity={0.85}
                  onPress={() => reproducirEjemplo(figuraActiva)}
                >
                  <Text style={styles.detalleEmojiFijo}>{figuraActiva.emoji}</Text>
                  <View style={styles.ejemploTextoCol}>
                    <Text style={styles.detalleEjemploFijo}>
                      Ejemplo: {figuraActiva.ejemplo}
                    </Text>
                    <Text style={styles.ayudaToqueFijo}>
                      Toca para escuchar ejemplo
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.scrollInferiorContent}>
            <Text style={styles.seccionTitulo}>Explora las figuras geométricas</Text>
            <View style={styles.figurasGrid}>
              {FIGURAS.map((item) => {
                const activa = figuraActiva.tipo === item.tipo;
                const vista = exploradas.includes(item.tipo);

                return (
                  <TouchableOpacity
                    key={item.tipo}
                    style={[
                      styles.figuraBtn,
                      activa && {
                        borderColor: item.color,
                        backgroundColor: '#FFF3E0',
                      },
                    ]}
                    activeOpacity={0.85}
                    onPress={() => seleccionarFigura(item)}
                  >
                    <View style={styles.miniFiguraBox}>
                      <FormaGeometricaVisual
                        tipo={item.tipo}
                        color={item.color}
                        colorClaro={item.colorClaro}
                        colorOscuro={item.colorOscuro}
                        tamano={50}
                      />
                    </View>
                    <Text style={styles.figuraBtnTexto}>{item.nombre}</Text>
                    {vista && <Text style={styles.checkMarca}>✓ Vista</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.juegoBtn}
              onPress={() => iniciarJuego('buscar_figura')}
            >
              <Text style={styles.juegoBtnTexto}>🎮 ¡Jugar a encontrar figuras!</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.retoSecundarioBtn}
              onPress={() => iniciarJuego('contar_lados')}
            >
              <Text style={styles.retoSecundarioTexto}>
                📐 Práctica: ¿Cuántos lados tiene?
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollInferiorContent}>
          <View style={styles.retoCard}>
            <Text style={styles.retoSubtitulo}>
              {tipoReto === 'buscar_figura'
                ? 'Reto: Reconocer figura'
                : 'Reto: Contar lados'}
            </Text>
            <Text style={styles.retoConsigna}>{consignaTexto}</Text>

            {tipoReto === 'buscar_figura' ? (
              <Text style={[styles.retoNombreDestacado, { color: objetivoFigura.color }]}>
                {consignaDestacada}
              </Text>
            ) : (
              <View style={styles.retoFiguraVisualBox}>
                <FormaGeometricaVisual
                  tipo={objetivoFigura.tipo}
                  color={objetivoFigura.color}
                  colorClaro={objetivoFigura.colorClaro}
                  colorOscuro={objetivoFigura.colorOscuro}
                  tamano={104}
                />
                <Text style={styles.retoFiguraNombre}>{objetivoFigura.nombre}</Text>
              </View>
            )}
          </View>

          <View style={styles.opcionesGrid}>
            {opcionesReto.map((op) => (
              <TouchableOpacity
                key={op.id}
                style={[styles.opcionCard, { borderColor: op.color }]}
                activeOpacity={0.85}
                onPress={() => responderReto(op)}
              >
                {op.figuraTipo && (
                  <View style={styles.opcionFiguraBox}>
                    <FormaGeometricaVisual
                      tipo={op.figuraTipo}
                      color={op.color}
                      colorClaro={op.colorClaro}
                      colorOscuro={op.colorOscuro}
                      tamano={60}
                    />
                  </View>
                )}
                <Text style={[styles.opcionTitulo, { color: op.color }]}>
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
              onPress={() => {
                limpiarTimeout();
                setBloqueadoPorAcierto(false);
                setModoJuego(false);
                setCelebracion(null);
                seleccionarFigura(figuraActiva);
              }}
            >
              <Text style={styles.volverAprenderTexto}>← Aprender figuras</Text>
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
  volverBtn: { backgroundColor: '#FFFFFF', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: '#FFE0B2' },
  volverTexto: { fontSize: 15, fontWeight: '800', color: '#E65100' },
  progresoBadge: { backgroundColor: '#FFF3E0', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: '#FFB74D' },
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
    elevation: 3,
  },
  avatarContainer: { width: 64, height: 70, borderRadius: 18, backgroundColor: '#FFF3E0', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  zorroEmoji: { fontSize: 34 },
  escucharTag: { fontSize: 10, fontWeight: '800', color: '#E65100', marginTop: 2 },
  globoTexto: { flex: 1, paddingRight: 10 },
  zorroNombre: { fontSize: 12, fontWeight: '700', color: '#E65100', marginBottom: 2 },
  zorroMensaje: { fontSize: 14, fontWeight: '600', color: '#37474F', lineHeight: 19 },
  celebracionBanner: {
    backgroundColor: '#E8F5E9',
    borderColor: '#66BB6A',
    borderWidth: 2,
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
    padding: 14,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 3,
    elevation: 4,
  },
  detalleFilaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  figuraShowcaseFija: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoFiguraFija: {
    flex: 1,
  },
  detalleNombreFija: { fontSize: 24, fontWeight: '900' },
  detalleLadosFija: { fontSize: 13, fontWeight: '700', color: '#546E7A', marginTop: 2 },
  ejemploBoxFijo: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFDF7',
    borderRadius: 14,
    padding: 8,
    borderWidth: 1.5,
    borderColor: '#FFE0B2',
  },
  detalleEmojiFijo: { fontSize: 26 },
  ejemploTextoCol: { flex: 1 },
  detalleEjemploFijo: { fontSize: 13, fontWeight: '800', color: '#263238' },
  ayudaToqueFijo: { fontSize: 11, color: '#78909C', marginTop: 1 },
  scrollInferiorContent: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 40 },
  seccionTitulo: { fontSize: 18, fontWeight: '800', color: '#263238', marginBottom: 12 },
  figurasGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  figuraBtn: { width: '48%', backgroundColor: '#FFFFFF', borderRadius: 20, paddingVertical: 14, paddingHorizontal: 10, alignItems: 'center', borderWidth: 2, borderColor: '#ECEFF1', elevation: 2 },
  miniFiguraBox: { height: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  figuraBtnTexto: { fontSize: 16, fontWeight: '800', color: '#263238' },
  checkMarca: { fontSize: 11, fontWeight: '800', color: '#2E7D32', marginTop: 2 },
  juegoBtn: { marginTop: 22, backgroundColor: '#2E7D32', paddingVertical: 16, paddingHorizontal: 20, borderRadius: 20, alignItems: 'center', elevation: 4 },
  juegoBtnTexto: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  retoSecundarioBtn: { marginTop: 10, backgroundColor: '#FFFFFF', paddingVertical: 13, paddingHorizontal: 18, borderRadius: 18, alignItems: 'center', borderWidth: 2, borderColor: '#81C784' },
  retoSecundarioTexto: { fontSize: 15, fontWeight: '800', color: '#2E7D32' },
  retoCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, alignItems: 'center', borderWidth: 2, borderColor: '#FFE0B2', marginBottom: 20 },
  retoSubtitulo: { fontSize: 13, fontWeight: '800', color: '#2E7D32', textTransform: 'uppercase', marginBottom: 6 },
  retoConsigna: { fontSize: 18, fontWeight: '700', color: '#263238', textAlign: 'center' },
  retoNombreDestacado: { fontSize: 30, fontWeight: '900', marginTop: 8 },
  retoFiguraVisualBox: { marginTop: 12, alignItems: 'center', gap: 8 },
  retoFiguraNombre: { fontSize: 16, fontWeight: '800', color: '#37474F' },
  opcionesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  opcionCard: { width: '48%', backgroundColor: '#FFFFFF', borderRadius: 22, paddingVertical: 16, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, elevation: 3 },
  opcionFiguraBox: { height: 66, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  opcionTitulo: { fontSize: 20, fontWeight: '900', textAlign: 'center' },
  opcionSubtitulo: { fontSize: 12, fontWeight: '700', color: '#546E7A', marginTop: 2 },
  accionesJuegoRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
  volverAprenderBtn: { flex: 1, backgroundColor: '#FFFFFF', paddingVertical: 14, borderRadius: 16, alignItems: 'center', borderWidth: 2, borderColor: '#CFD8DC' },
  volverAprenderTexto: { color: '#37474F', fontWeight: '800', fontSize: 15 },
});
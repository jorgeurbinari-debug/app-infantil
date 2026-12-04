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

interface LetraItem {
  letra: string;
  minuscula: string;
  ejemplo: string;
  emoji: string;
  color: string;
  colorClaro: string;
  colorOscuro: string;
  pista: string;
}

type TipoRetoAbc = 'buscar_letra' | 'mayus_minus' | 'inicial_palabra';

interface OpcionRetoAbc {
  id: string;
  titulo: string;
  subtitulo?: string;
  emoji?: string;
  color: string;
  colorOscuro: string;
  esCorrecta: boolean;
  letraRef: LetraItem;
}

const ABECEDARIO: LetraItem[] = [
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
    letra: 'B',
    minuscula: 'b',
    ejemplo: 'Ballena',
    emoji: '🐋',
    color: '#FFA726',
    colorClaro: '#FFE0B2',
    colorOscuro: '#E65100',
    pista: 'La B mayúscula tiene un palito y dos barriguitas. La b minúscula tiene un palito alto y una barriguita abajo. B de Ballena.',
  },
  {
    letra: 'C',
    minuscula: 'c',
    ejemplo: 'Casa',
    emoji: '🏠',
    color: '#26A69A',
    colorClaro: '#B2DFDB',
    colorOscuro: '#00695C',
    pista: 'La C mayúscula es como una media luna abierta. La c minúscula es igual, pero más pequeña. C de Casa.',
  },
  {
    letra: 'D',
    minuscula: 'd',
    ejemplo: 'Delfín',
    emoji: '🐬',
    color: '#42A5F5',
    colorClaro: '#BBDEFB',
    colorOscuro: '#1565C0',
    pista: 'La D mayúscula tiene un palito y una curva grande. La d minúscula tiene una barriguita y un palito alto. D de Delfín.',
  },
  {
    letra: 'E',
    minuscula: 'e',
    ejemplo: 'Elefante',
    emoji: '🐘',
    color: '#AB47BC',
    colorClaro: '#E1BEE7',
    colorOscuro: '#6A1B9A',
    pista: 'La E mayúscula tiene una línea alta y tres rayitas. La e minúscula es redondita con un lazo en el centro. E de Elefante.',
  },
  {
    letra: 'F',
    minuscula: 'f',
    ejemplo: 'Foca',
    emoji: '🦭',
    color: '#EC407A',
    colorClaro: '#F8BBD0',
    colorOscuro: '#AD1457',
    pista: 'La F mayúscula tiene un palito y dos rayitas hacia la derecha. La f minúscula es curva arriba y cruza al medio. F de Foca.',
  },
  {
    letra: 'G',
    minuscula: 'g',
    ejemplo: 'Gato',
    emoji: '🐱',
    color: '#5C6BC0',
    colorClaro: '#C5CAE9',
    colorOscuro: '#283593',
    pista: 'La G mayúscula es como una C con una rayita adentro. La g minúscula es redondita y baja con una colita. G de Gato.',
  },
  {
    letra: 'H',
    minuscula: 'h',
    ejemplo: 'Helado',
    emoji: '🍨',
    color: '#00897B',
    colorClaro: '#B2DFDB',
    colorOscuro: '#004D40',
    pista: 'La H mayúscula tiene dos palitos y un puente al medio. La h minúscula tiene un palito alto y un arquito. H de Helado.',
  },
  {
    letra: 'I',
    minuscula: 'i',
    ejemplo: 'Iguana',
    emoji: '🦎',
    color: '#EF5350',
    colorClaro: '#FFCDD2',
    colorOscuro: '#B71C1C',
    pista: 'La I mayúscula es una línea recta, y la i minúscula tiene un puntito arriba. I de Iguana.',
  },
  {
    letra: 'J',
    minuscula: 'j',
    ejemplo: 'Jirafa',
    emoji: '🦒',
    color: '#8D6E63',
    colorClaro: '#D7CCC8',
    colorOscuro: '#4E342E',
    pista: 'La J mayúscula baja y gira como un bastón. La j minúscula baja con curva y lleva un puntito arriba. J de Jirafa.',
  },
  {
    letra: 'K',
    minuscula: 'k',
    ejemplo: 'Koala',
    emoji: '🐨',
    color: '#FF8A65',
    colorClaro: '#FFCCBC',
    colorOscuro: '#D84315',
    pista: 'La K mayúscula tiene un palito y dos brazos que salen del centro. La k minúscula es parecida, pero más pequeña. K de Koala.',
  },
  {
    letra: 'L',
    minuscula: 'l',
    ejemplo: 'León',
    emoji: '🦁',
    color: '#FFB300',
    colorClaro: '#FFE082',
    colorOscuro: '#FF6F00',
    pista: 'La L mayúscula baja y dobla a la derecha. La l minúscula es un palito largo y derechito. L de León.',
  },
  {
    letra: 'LL',
    minuscula: 'll',
    ejemplo: 'Llave',
    emoji: '🔑',
    color: '#26C6DA',
    colorClaro: '#B2EBF2',
    colorOscuro: '#00838F',
    pista: 'La doble L junta dos eles. En mayúscula son dos L grandes, y en minúscula son dos palitos juntos. LL de Llave.',
  },
  {
    letra: 'M',
    minuscula: 'm',
    ejemplo: 'Mariposa',
    emoji: '🦋',
    color: '#7E57C2',
    colorClaro: '#D1C4E9',
    colorOscuro: '#4527A0',
    pista: 'La M mayúscula tiene como dos montañas. La m minúscula tiene dos arquitos juntos. M de Mariposa.',
  },
  {
    letra: 'N',
    minuscula: 'n',
    ejemplo: 'Nube',
    emoji: '☁️',
    color: '#29B6F6',
    colorClaro: '#B3E5FC',
    colorOscuro: '#0277BD',
    pista: 'La N mayúscula sube, baja y sube. La n minúscula tiene un solo arquito. N de Nube.',
  },
  {
    letra: 'Ñ',
    minuscula: 'ñ',
    ejemplo: 'Ñandú',
    emoji: '🐦',
    color: '#EC407A',
    colorClaro: '#F8BBD0',
    colorOscuro: '#AD1457',
    pista: 'La Ñ es como la N, pero lleva una ondita arriba llamada virgulilla. Ñ de Ñandú.',
  },
  {
    letra: 'O',
    minuscula: 'o',
    ejemplo: 'Oso',
    emoji: '🐻',
    color: '#66BB6A',
    colorClaro: '#C8E6C9',
    colorOscuro: '#2E7D32',
    pista: 'La O mayúscula es redondita y grande. La o minúscula también es redondita, pero más pequeña. O de Oso.',
  },
  {
    letra: 'P',
    minuscula: 'p',
    ejemplo: 'Perro',
    emoji: '🐶',
    color: '#FF7043',
    colorClaro: '#FFCCBC',
    colorOscuro: '#BF360C',
    pista: 'La P mayúscula tiene un palito y una cabecita arriba. La p minúscula tiene un palito que baja y una bolita. P de Perro.',
  },
  {
    letra: 'Q',
    minuscula: 'q',
    ejemplo: 'Queso',
    emoji: '🧀',
    color: '#FFA726',
    colorClaro: '#FFE0B2',
    colorOscuro: '#E65100',
    pista: 'La Q mayúscula es un círculo grande con una colita abajo. La q minúscula tiene bolita y un palito que baja. Q de Queso.',
  },
  {
    letra: 'R',
    minuscula: 'r',
    ejemplo: 'Ratón',
    emoji: '🐭',
    color: '#42A5F5',
    colorClaro: '#BBDEFB',
    colorOscuro: '#1565C0',
    pista: 'La R mayúscula tiene cabecita y una patita inclinada. La r minúscula tiene un palito y un ganchito arriba. R de Ratón.',
  },
  {
    letra: 'S',
    minuscula: 's',
    ejemplo: 'Sol',
    emoji: '☀️',
    color: '#AB47BC',
    colorClaro: '#E1BEE7',
    colorOscuro: '#6A1B9A',
    pista: 'La S mayúscula culebrea como un caminito. La s minúscula tiene la misma forma, más pequeña. S de Sol.',
  },
  {
    letra: 'T',
    minuscula: 't',
    ejemplo: 'Tortuga',
    emoji: '🐢',
    color: '#26A69A',
    colorClaro: '#B2DFDB',
    colorOscuro: '#00695C',
    pista: 'La T mayúscula tiene un techo arriba y un palito al centro. La t minúscula es un palito con un cruce. T de Tortuga.',
  },
  {
    letra: 'U',
    minuscula: 'u',
    ejemplo: 'Uva',
    emoji: '🍇',
    color: '#5C6BC0',
    colorClaro: '#C5CAE9',
    colorOscuro: '#283593',
    pista: 'La U mayúscula tiene forma de curva abierta arriba. La u minúscula es una curvita pequeña con colita. U de Uva.',
  },
  {
    letra: 'V',
    minuscula: 'v',
    ejemplo: 'Vaca',
    emoji: '🐄',
    color: '#8D6E63',
    colorClaro: '#D7CCC8',
    colorOscuro: '#4E342E',
    pista: 'La V mayúscula baja en punta y sube. La v minúscula es igual, pero más chiquita. V de Vaca.',
  },
  {
    letra: 'W',
    minuscula: 'w',
    ejemplo: 'Waffle',
    emoji: '🧇',
    color: '#EF5350',
    colorClaro: '#FFCDD2',
    colorOscuro: '#B71C1C',
    pista: 'La W mayúscula parece dos V juntas. La w minúscula tiene la misma forma, más pequeña. W de Waffle.',
  },
  {
    letra: 'X',
    minuscula: 'x',
    ejemplo: 'Xilófono',
    emoji: '🎼',
    color: '#00897B',
    colorClaro: '#B2DFDB',
    colorOscuro: '#004D40',
    pista: 'La X mayúscula cruza dos líneas formando una equis. La x minúscula es igual, pero pequeña. X de Xilófono.',
  },
  {
    letra: 'Y',
    minuscula: 'y',
    ejemplo: 'Yate',
    emoji: '🛥️',
    color: '#FFA726',
    colorClaro: '#FFE0B2',
    colorOscuro: '#E65100',
    pista: 'La Y mayúscula tiene dos bracitos arriba y un palito abajo. La y minúscula baja con curva. Y de Yate.',
  },
  {
    letra: 'Z',
    minuscula: 'z',
    ejemplo: 'Zorro',
    emoji: '🦊',
    color: '#FF7043',
    colorClaro: '#FFCCBC',
    colorOscuro: '#BF360C',
    pista: 'La Z mayúscula va arriba, baja inclinada y va abajo. La z minúscula es igual, pero pequeña. Z de Zorro, como yo.',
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

function BloqueLetra3D({
  caracter,
  colorPrincipal,
  colorClaro,
  colorOscuro,
  tamano = 86,
}: {
  caracter: string;
  colorPrincipal: string;
  colorClaro: string;
  colorOscuro: string;
  tamano?: number;
}) {
  const esDoble = caracter.length > 1;
  const ancho = tamano * (esDoble ? 1.38 : 1.18);
  const alto = tamano * 1.06;
  const gradId = `grad-abc-${caracter}-${tamano}`;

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
          styles.letraGlifo3D,
          {
            fontSize: esDoble ? tamano * 0.48 : tamano * 0.62,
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

export default function AbecedarioScreen() {
  const router = useRouter();
  const [letraActiva, setLetraActiva] = useState<LetraItem>(ABECEDARIO[0]);
  const [exploradas, setExploradas] = useState<string[]>(['A']);
  const [focoLetra, setFocoLetra] = useState<'mayuscula' | 'minuscula' | 'ejemplo'>('mayuscula');
  const [mensajeZorro, setMensajeZorro] = useState(ABECEDARIO[0].pista);

  const siguienteRetoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimaLetraPorModoRef = useRef<Record<TipoRetoAbc, string | null>>({
    buscar_letra: null,
    mayus_minus: null,
    inicial_palabra: null,
  });

  const [modoJuego, setModoJuego] = useState(false);
  const [tipoReto, setTipoReto] = useState<TipoRetoAbc>('buscar_letra');
  const [consignaTexto, setConsignaTexto] = useState('');
  const [consignaResaltada, setConsignaResaltada] = useState('');
  const [opcionesReto, setOpcionesReto] = useState<OpcionRetoAbc[]>([]);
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
      rate: 0.85,
      pitch: 1.05,
    });
  };

  useEffect(() => {
    hablar(`¡Hola! Esta es la letra ${ABECEDARIO[0].letra}. ${ABECEDARIO[0].pista}`);
    return () => {
      limpiarTimeoutSiguienteReto();
      Speech.stop();
    };
  }, []);

  const seleccionarLetra = (item: LetraItem) => {
    limpiarTimeoutSiguienteReto();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);
    setFocoLetra('mayuscula');
    setLetraActiva(item);

    const nuevaLista = exploradas.includes(item.letra)
      ? exploradas
      : [...exploradas, item.letra];
    setExploradas(nuevaLista);

    const texto = `Letra ${item.letra}. ${item.pista}`;
    setMensajeZorro(texto);
    hablar(texto);
  };

  const tocarMayuscula = () => {
    setFocoLetra('mayuscula');
    const msg = `Esta es la ${letraActiva.letra} mayúscula.`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const tocarMinuscula = () => {
    setFocoLetra('minuscula');
    const msg = `Esta es la ${letraActiva.minuscula} minúscula.`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const tocarEjemplo = () => {
    setFocoLetra('ejemplo');
    const msg = `${letraActiva.letra} de ${letraActiva.ejemplo}.`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const elegirLetraSinRepetir = (modo: TipoRetoAbc): LetraItem => {
    const ultima = ultimaLetraPorModoRef.current[modo];
    const filtradas = ultima
      ? ABECEDARIO.filter((l) => l.letra !== ultima)
      : ABECEDARIO;
    const elegida = mezclarLista(filtradas)[0];
    ultimaLetraPorModoRef.current[modo] = elegida.letra;
    return elegida;
  };

  const construirReto = (forzarTipo?: TipoRetoAbc) => {
    limpiarTimeoutSiguienteReto();
    setBloqueadoPorAcierto(false);

    const tipos: TipoRetoAbc[] = ['buscar_letra', 'mayus_minus', 'inicial_palabra'];
    const elegidoTipo = forzarTipo ?? mezclarLista(tipos)[0];
    const objetivo = elegirLetraSinRepetir(elegidoTipo);

    setTipoReto(elegidoTipo);
    setCelebracion(null);

    if (elegidoTipo === 'buscar_letra') {
      const otras = mezclarLista(
        ABECEDARIO.filter((l) => l.letra !== objetivo.letra)
      ).slice(0, 3);
      const mezcladas = mezclarLista([objetivo, ...otras]);

      setConsignaTexto('Encuentra la letra:');
      setConsignaResaltada(`${objetivo.letra} / ${objetivo.minuscula}`);

      const opciones: OpcionRetoAbc[] = mezcladas.map((l) => ({
        id: `abc-${l.letra}`,
        titulo: l.letra,
        subtitulo: l.minuscula,
        color: l.color,
        colorOscuro: l.colorOscuro,
        esCorrecta: l.letra === objetivo.letra,
        letraRef: l,
      }));
      setOpcionesReto(opciones);

      const msg = `¡A jugar! Busca la letra ${objetivo.letra}.`;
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
        ABECEDARIO.filter((l) => l.letra !== objetivo.letra)
      ).slice(0, 3);

      const correctaCard: OpcionRetoAbc = {
        id: `mm-ok-${objetivo.letra}`,
        titulo: pedirMayuscula ? objetivo.letra : objetivo.minuscula,
        subtitulo: pedirMayuscula ? 'Mayúscula' : 'Minúscula',
        color: objetivo.color,
        colorOscuro: objetivo.colorOscuro,
        esCorrecta: true,
        letraRef: objetivo,
      };

      const distractoras: OpcionRetoAbc[] = otras.map((l, idx) => {
        const usarMismaCaja = idx === 0 ? !pedirMayuscula : Math.random() > 0.5;
        const baseLetra = idx === 0 ? objetivo : l;
        return {
          id: `mm-no-${baseLetra.letra}-${idx}`,
          titulo: usarMismaCaja ? baseLetra.letra : baseLetra.minuscula,
          subtitulo: usarMismaCaja ? 'Mayúscula' : 'Minúscula',
          color: baseLetra.color,
          colorOscuro: baseLetra.colorOscuro,
          esCorrecta: false,
          letraRef: baseLetra,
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

    setConsignaTexto('¿Qué empieza con la letra:');
    setConsignaResaltada(`${objetivo.letra} (${objetivo.minuscula})?`);

    const otras = mezclarLista(
      ABECEDARIO.filter((l) => l.letra !== objetivo.letra)
    ).slice(0, 3);

    const pool = mezclarLista([objetivo, ...otras]);
    setOpcionesReto(
      pool.map((l) => ({
        id: `pal-${l.letra}`,
        titulo: l.ejemplo,
        subtitulo: `Empieza con ${l.letra}`,
        emoji: l.emoji,
        color: l.color,
        colorOscuro: l.colorOscuro,
        esCorrecta: l.letra === objetivo.letra,
        letraRef: l,
      }))
    );

    const msg = `¿Cuál empieza con la letra ${objetivo.letra}?`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const iniciarJuego = (tipo?: TipoRetoAbc) => {
    setModoJuego(true);
    construirReto(tipo);
  };

  const responderOpcion = (opcion: OpcionRetoAbc) => {
    if (bloqueadoPorAcierto) return;

    if (opcion.esCorrecta) {
      setBloqueadoPorAcierto(true);
      setEstrellasExtra((prev) => prev + 1);
      const premioVoz = `¡Bravo, te ganaste una estrella! ${opcion.letraRef.letra} de ${opcion.letraRef.ejemplo}. Vamos a pasar al siguiente reto.`;
      setCelebracion('🎉 ¡Bravo, te ganaste una estrella! ⭐');
      setMensajeZorro(premioVoz);
      hablar(premioVoz);

      siguienteRetoTimeoutRef.current = setTimeout(() => {
        construirReto(tipoReto);
      }, 6500);
    } else {
      setCelebracion(null);
      let pistaError = `Casi. Esa es la letra ${opcion.letraRef.letra}. Volvamos a intentarlo.`;

      if (tipoReto === 'mayus_minus') {
        const esMinuscula = opcion.titulo === opcion.letraRef.minuscula;
        pistaError = esMinuscula
          ? `Casi. Esa es la ${opcion.letraRef.minuscula} minúscula. Volvamos a intentarlo.`
          : `Casi. Esa es la ${opcion.letraRef.letra} mayúscula. Volvamos a intentarlo.`;
      } else if (tipoReto === 'inicial_palabra') {
        pistaError = `Casi. ${opcion.titulo} empieza con ${opcion.letraRef.letra}. Volvamos a intentarlo.`;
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
          <View style={[styles.detalleCardFija, { borderColor: letraActiva.color }]}>
            <View style={styles.letrasInteractivasRow}>
              <TouchableOpacity
                style={[
                  styles.letraCaja,
                  focoLetra === 'mayuscula' && {
                    backgroundColor: '#FFF3E0',
                    borderColor: letraActiva.color,
                  },
                ]}
                activeOpacity={0.82}
                onPress={tocarMayuscula}
              >
                <BloqueLetra3D
                  caracter={letraActiva.letra}
                  colorPrincipal={letraActiva.color}
                  colorClaro={letraActiva.colorClaro}
                  colorOscuro={letraActiva.colorOscuro}
                  tamano={86}
                />
                <Text style={styles.etiquetaTipo}>Mayúscula</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.letraCaja,
                  focoLetra === 'minuscula' && {
                    backgroundColor: '#FFF3E0',
                    borderColor: letraActiva.color,
                  },
                ]}
                activeOpacity={0.82}
                onPress={tocarMinuscula}
              >
                <BloqueLetra3D
                  caracter={letraActiva.minuscula}
                  colorPrincipal={letraActiva.color}
                  colorClaro={letraActiva.colorClaro}
                  colorOscuro={letraActiva.colorOscuro}
                  tamano={86}
                />
                <Text style={styles.etiquetaTipo}>Minúscula</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.ejemploBoxFijo}
              activeOpacity={0.82}
              onPress={tocarEjemplo}
            >
              <Text style={styles.detalleEmojiFijo}>{letraActiva.emoji}</Text>
              <View style={styles.ejemploTextoCol}>
                <Text style={styles.detallePalabraFijo}>
                  {letraActiva.letra} de {letraActiva.ejemplo}
                </Text>
                <Text style={styles.ayudaToqueFijo}>
                  Toca aquí para escuchar la palabra
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollInferiorContent}>
            <Text style={styles.seccionTitulo}>
              Explora el abecedario (incluye LL y Ñ)
            </Text>
            <View style={styles.letrasGrid}>
              {ABECEDARIO.map((item) => {
                const seleccionada = letraActiva.letra === item.letra;
                const vista = exploradas.includes(item.letra);

                return (
                  <TouchableOpacity
                    key={item.letra}
                    style={[
                      styles.letraBtn,
                      {
                        backgroundColor: item.color,
                        borderBottomColor: item.colorOscuro,
                      },
                      seleccionada && styles.letraBtnActiva,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => seleccionarLetra(item)}
                  >
                    <Text
                      style={[
                        styles.letraBtnTexto,
                        {
                          textShadowColor: item.colorOscuro,
                          textShadowOffset: { width: 0, height: 2 },
                          textShadowRadius: 2,
                        },
                      ]}
                    >
                      {item.letra}
                    </Text>
                    <Text style={styles.letraBtnMinuscula}>{item.minuscula}</Text>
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
              <Text style={styles.juegoBtnTexto}>
                🎮 ¡Jugar con Zori! (Retos del abecedario)
              </Text>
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
              {tipoReto === 'buscar_letra' && 'Reto: Buscar letra'}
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
                  tipoReto === 'buscar_letra' && styles.opcionCompacta,
                ]}
                activeOpacity={0.8}
                onPress={() => responderOpcion(op)}
              >
                {op.emoji && <Text style={styles.opcionEmoji}>{op.emoji}</Text>}
                <Text
                  style={[
                    styles.opcionTitulo,
                    tipoReto === 'buscar_letra' && styles.opcionTituloCompacto,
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
                seleccionarLetra(letraActiva);
              }}
            >
              <Text style={styles.volverAprenderTexto}>← Aprender abecedario</Text>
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
  letraGlifo3D: {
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
  letrasGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  letraBtn: {
    width: '18%',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderBottomWidth: 4,
    elevation: 3,
  },
  letraBtnActiva: { transform: [{ scale: 1.06 }], borderWidth: 3, borderColor: '#263238' },
  letraBtnTexto: { fontSize: 20, fontWeight: '900', color: '#FFFFFF' },
  letraBtnMinuscula: { fontSize: 14, fontWeight: '700', color: '#FFFDE7', marginTop: 1 },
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
    width: '23%',
    minHeight: 84,
    paddingVertical: 10,
    paddingHorizontal: 6,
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
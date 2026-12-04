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

type CategoriaSimbolo = 'operadores' | 'comparacion' | 'agrupacion' | 'puntuacion';

interface SimboloItem {
  id: string;
  simbolo: string;
  nombre: string;
  categoria: CategoriaSimbolo;
  categoriaEtiqueta: string;
  ejemplo: string;
  lecturaVoz: string;
  pista: string;
  color: string;
}

interface OpcionSimbolo {
  id: string;
  titulo: string;
  subtitulo?: string;
  color: string;
  esCorrecta: boolean;
}

const SIMBOLOS: SimboloItem[] = [
  {
    id: 'sim-mas',
    simbolo: '+',
    nombre: 'Signo más',
    categoria: 'operadores',
    categoriaEtiqueta: 'Operadores',
    ejemplo: '2 + 3 = 5',
    lecturaVoz: 'Signo más. Sirve para juntar o sumar cantidades.',
    pista: 'Dos rayitas cruzadas. Cuando ves +, juntamos cosas.',
    color: '#FF7043',
  },
  {
    id: 'sim-menos',
    simbolo: '-',
    nombre: 'Signo menos',
    categoria: 'operadores',
    categoriaEtiqueta: 'Operadores',
    ejemplo: '5 - 2 = 3',
    lecturaVoz: 'Signo menos. Sirve para quitar o restar.',
    pista: 'Una rayita horizontal. Cuando ves -, quitamos o restamos.',
    color: '#42A5F5',
  },
  {
    id: 'sim-por',
    simbolo: '×',
    nombre: 'Signo por',
    categoria: 'operadores',
    categoriaEtiqueta: 'Operadores',
    ejemplo: '3 × 4 = 12',
    lecturaVoz: 'Signo por. Sirve para multiplicar grupos iguales.',
    pista: 'Como una equis inclinada. Ayuda a sumar grupos iguales más rápido.',
    color: '#FFA726',
  },
  {
    id: 'sim-entre',
    simbolo: '÷',
    nombre: 'Signo entre',
    categoria: 'operadores',
    categoriaEtiqueta: 'Operadores',
    ejemplo: '12 ÷ 3 = 4',
    lecturaVoz: 'Signo entre o división. Sirve para repartir en partes iguales.',
    pista: 'Una rayita con un puntito arriba y otro abajo. Reparte en partes iguales.',
    color: '#26A69A',
  },
  {
    id: 'sim-igual',
    simbolo: '=',
    nombre: 'Signo igual',
    categoria: 'comparacion',
    categoriaEtiqueta: 'Comparación',
    ejemplo: '2 + 2 = 4',
    lecturaVoz: 'Signo igual. Indica que ambos lados valen lo mismo.',
    pista: 'Dos rayitas paralelas. Significa que vale exactamente lo mismo.',
    color: '#66BB6A',
  },
  {
    id: 'sim-mayor',
    simbolo: '>',
    nombre: 'Mayor que',
    categoria: 'comparacion',
    categoriaEtiqueta: 'Comparación',
    ejemplo: '8 > 5',
    lecturaVoz: 'Mayor que. La abertura grande mira al número más grande.',
    pista: 'Como la boca abierta de un cocodrilo que siempre quiere comerse al mayor.',
    color: '#5C6BC0',
  },
  {
    id: 'sim-menor',
    simbolo: '<',
    nombre: 'Menor que',
    categoria: 'comparacion',
    categoriaEtiqueta: 'Comparación',
    ejemplo: '3 < 7',
    lecturaVoz: 'Menor que. La puntita señala al número más pequeño.',
    pista: 'La puntita apunta hacia el número menor.',
    color: '#AB47BC',
  },
  {
    id: 'sim-mayor-igual',
    simbolo: '≥',
    nombre: 'Mayor o igual que',
    categoria: 'comparacion',
    categoriaEtiqueta: 'Comparación',
    ejemplo: 'x ≥ 5',
    lecturaVoz: 'Mayor o igual que. Significa más grande o igual a ese valor.',
    pista: 'Es el símbolo mayor que acompañado de una rayita debajo que significa igual.',
    color: '#3949AB',
  },
  {
    id: 'sim-menor-igual',
    simbolo: '≤',
    nombre: 'Menor o igual que',
    categoria: 'comparacion',
    categoriaEtiqueta: 'Comparación',
    ejemplo: 'x ≤ 10',
    lecturaVoz: 'Menor o igual que. Significa más pequeño o igual a ese valor.',
    pista: 'Es el símbolo menor que acompañado de una rayita debajo que significa igual.',
    color: '#8E24AA',
  },
  {
    id: 'sim-parentesis',
    simbolo: '( )',
    nombre: 'Paréntesis',
    categoria: 'agrupacion',
    categoriaEtiqueta: 'Agrupación',
    ejemplo: '(2 + 3) × 2',
    lecturaVoz: 'Paréntesis. Sirven para agrupar y resolver primero lo que está adentro.',
    pista: 'Son como dos curbitas que abrazan una operación para hacerla primero.',
    color: '#00897B',
  },
  {
    id: 'sim-corchetes',
    simbolo: '[ ]',
    nombre: 'Corchetes',
    categoria: 'agrupacion',
    categoriaEtiqueta: 'Agrupación',
    ejemplo: '[10 - (2 + 1)] × 2',
    lecturaVoz: 'Corchetes. Agrupan operaciones más grandes que contienen paréntesis.',
    pista: 'Tienen esquinas rectas y abrazan expresiones que ya tienen paréntesis.',
    color: '#00ACC1',
  },
  {
    id: 'sim-llaves',
    simbolo: '{ }',
    nombre: 'Llaves',
    categoria: 'agrupacion',
    categoriaEtiqueta: 'Agrupación',
    ejemplo: '{1, 2, 3}',
    lecturaVoz: 'Llaves. Sirven para agrupar conjuntos o bloques mayores.',
    pista: 'Tienen una pequeña punta al centro y se usan para agrupar elementos o conjuntos.',
    color: '#1E88E5',
  },
  {
    id: 'sim-punto',
    simbolo: '.',
    nombre: 'Punto',
    categoria: 'puntuacion',
    categoriaEtiqueta: 'Puntuación',
    ejemplo: 'Hoy saldrá el sol.',
    lecturaVoz: 'Punto. Marca una pausa larga o el final de una oración.',
    pista: 'Es un puntito pequeño que indica que terminó la idea o la oración.',
    color: '#EC407A',
  },
  {
    id: 'sim-coma',
    simbolo: ',',
    nombre: 'Coma',
    categoria: 'puntuacion',
    categoriaEtiqueta: 'Puntuación',
    ejemplo: 'Manzana, pera y uva',
    lecturaVoz: 'Coma. Indica una pausa corta al leer o separar elementos.',
    pista: 'Tiene una colita que baja y nos invita a hacer una pausa cortita al leer.',
    color: '#EF5350',
  },
  {
    id: 'sim-punto-coma',
    simbolo: ';',
    nombre: 'Punto y coma',
    categoria: 'puntuacion',
    categoriaEtiqueta: 'Puntuación',
    ejemplo: 'Estudia mucho; lograrás tu meta.',
    lecturaVoz: 'Punto y coma. Marca una pausa intermedia entre dos ideas relacionadas.',
    pista: 'Une un punto arriba y una coma abajo para separar ideas conectadas.',
    color: '#D81B60',
  },
];

const CATEGORIAS_ORDEN: { key: CategoriaSimbolo; titulo: string; color: string }[] = [
  { key: 'operadores', titulo: 'Operadores', color: '#FF7043' },
  { key: 'comparacion', titulo: 'Comparación', color: '#5C6BC0' },
  { key: 'agrupacion', titulo: 'Agrupación', color: '#00897B' },
  { key: 'puntuacion', titulo: 'Puntuación', color: '#EC407A' },
];

export default function SimbolosScreen() {
  const router = useRouter();
  const [simboloActivo, setSimboloActivo] = useState<SimboloItem>(SIMBOLOS[0]);
  const [mensajeZorro, setMensajeZorro] = useState(
    `${SIMBOLOS[0].lecturaVoz} ${SIMBOLOS[0].pista}`
  );

  const [estrellas, setEstrellas] = useState<number>(1);
  const [modoJuego, setModoJuego] = useState<boolean>(false);
  const [objetivoReto, setObjetivoReto] = useState<SimboloItem>(SIMBOLOS[0]);
  const [opciones, setOpciones] = useState<OpcionSimbolo[]>([]);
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
    hablar(`¡Hola! Conozcamos los símbolos. ${SIMBOLOS[0].lecturaVoz}`);
    return () => {
      limpiarTimeout();
      Speech.stop();
    };
  }, []);

  const seleccionarSimbolo = (item: SimboloItem) => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);
    setSimboloActivo(item);

    const texto = `${item.lecturaVoz} ${item.pista}`;
    setMensajeZorro(texto);
    hablar(texto);
  };

  const construirReto = () => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);

    const elegido = SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];
    setObjetivoReto(elegido);

    const otras = SIMBOLOS.filter((s) => s.id !== elegido.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const mezcladas = [elegido, ...otras].sort(() => Math.random() - 0.5);
    setOpciones(
      mezcladas.map((s) => ({
        id: `op-${elegido.id}-${s.id}`,
        titulo: s.simbolo,
        subtitulo: s.nombre,
        color: s.color,
        esCorrecta: s.id === elegido.id,
      }))
    );

    const msg = `¿Cuál es el símbolo: ${elegido.nombre}?`;
    setMensajeZorro(msg);
    hablar(msg);
  };

  const iniciarJuego = () => {
    setModoJuego(true);
    construirReto();
  };

  const responder = (opcion: OpcionSimbolo) => {
    if (bloqueadoPorAcierto) return;

    if (opcion.esCorrecta) {
      setBloqueadoPorAcierto(true);
      setEstrellas((prev) => prev + 1);
      const msg = `¡Bravo, muy bien! Tienes una estrella. Ese es el ${objetivoReto.nombre}. Vamos a pasar al siguiente reto.`;
      setCelebracion('🎉 ¡Bravo, muy bien! Tienes una estrella ⭐');
      setMensajeZorro(msg);
      hablar(msg);

      siguienteRetoTimeoutRef.current = setTimeout(() => {
        construirReto();
      }, 6500);
    } else {
      setCelebracion(null);
      const msg = `Casi, ese es ${opcion.subtitulo ?? opcion.titulo}. Volvamos a intentarlo.`;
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
            style={[styles.destacadoFijoCard, { borderColor: simboloActivo.color }]}
            activeOpacity={0.85}
            onPress={() => seleccionarSimbolo(simboloActivo)}
          >
            <View style={styles.destacadoIzquierda}>
              <Text style={[styles.destacadoSimbolo, { color: simboloActivo.color }]}>
                {simboloActivo.simbolo}
              </Text>
              <Text style={styles.destacadoCategoria}>
                {simboloActivo.categoriaEtiqueta}
              </Text>
            </View>

            <View style={styles.destacadoDerecha}>
              <Text style={styles.destacadoNombre}>{simboloActivo.nombre}</Text>
              <Text style={styles.destacadoEjemplo}>Ejemplo: {simboloActivo.ejemplo}</Text>
              <Text style={styles.escucharTexto}>🔊 Toca para escuchar</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!modoJuego ? (
          <>
            {CATEGORIAS_ORDEN.map((cat) => {
              const itemsCat = SIMBOLOS.filter((s) => s.categoria === cat.key);
              return (
                <View key={cat.key} style={styles.grupoBloque}>
                  <Text style={[styles.grupoTitulo, { color: cat.color }]}>
                    {cat.titulo}
                  </Text>
                  <View style={styles.gridSimbolos}>
                    {itemsCat.map((item) => {
                      const esActivo = item.id === simboloActivo.id;
                      return (
                        <TouchableOpacity
                          key={item.id}
                          style={[
                            styles.simboloCard,
                            esActivo && {
                              borderColor: item.color,
                              backgroundColor: '#FFF3E0',
                            },
                          ]}
                          activeOpacity={0.85}
                          onPress={() => seleccionarSimbolo(item)}
                        >
                          <Text style={[styles.simboloGlifo, { color: item.color }]}>
                            {item.simbolo}
                          </Text>
                          <Text style={styles.simboloNombre} numberOfLines={2}>
                            {item.nombre}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            })}

            <TouchableOpacity style={styles.juegoBtn} onPress={iniciarJuego}>
              <Text style={styles.juegoBtnTexto}>
                🎮 ¡Jugar y practicar Símbolos con Zori!
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={[styles.retoCard, { borderColor: objetivoReto.color }]}>
              <Text style={styles.retoSubtitulo}>
                Reto de Símbolos · {objetivoReto.categoriaEtiqueta}
              </Text>
              <Text style={[styles.retoNombre, { color: objetivoReto.color }]}>
                {objetivoReto.nombre}
              </Text>
              <Text style={styles.retoPista}>{objetivoReto.pista}</Text>
            </View>

            <View style={styles.opcionesGrid}>
              {opciones.map((op) => (
                <TouchableOpacity
                  key={op.id}
                  style={[styles.opcionCard, { backgroundColor: op.color }]}
                  activeOpacity={0.85}
                  onPress={() => responder(op)}
                >
                  <Text style={styles.opcionSimbolo}>{op.titulo}</Text>
                  {op.subtitulo && (
                    <Text style={styles.opcionSubtitulo}>{op.subtitulo}</Text>
                  )}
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
                <Text style={styles.volverTextoSecundario}>← Ver símbolos</Text>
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
    paddingRight: 14,
    borderRightWidth: 1.5,
    borderRightColor: '#ECEFF1',
    minWidth: 82,
  },
  destacadoSimbolo: { fontSize: 34, fontWeight: '900' },
  destacadoCategoria: { fontSize: 11, fontWeight: '800', color: '#546E7A', marginTop: 2 },
  destacadoDerecha: { flex: 1, paddingLeft: 12 },
  destacadoNombre: { fontSize: 18, fontWeight: '900', color: '#263238' },
  destacadoEjemplo: { fontSize: 13, fontWeight: '700', color: '#37474F', marginTop: 1 },
  escucharTexto: { fontSize: 12, fontWeight: '800', color: '#E65100', marginTop: 3 },
  grupoBloque: { marginTop: 10, marginBottom: 8 },
  grupoTitulo: { fontSize: 16, fontWeight: '900', marginBottom: 8 },
  gridSimbolos: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  simboloCard: {
    width: '31%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ECEFF1',
    elevation: 2,
  },
  simboloGlifo: { fontSize: 28, fontWeight: '900' },
  simboloNombre: { fontSize: 12, fontWeight: '800', color: '#263238', textAlign: 'center', marginTop: 4 },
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
    padding: 20,
    alignItems: 'center',
    borderWidth: 3,
    marginBottom: 18,
    elevation: 3,
  },
  retoSubtitulo: { fontSize: 12, fontWeight: '800', color: '#546E7A', marginBottom: 6 },
  retoNombre: { fontSize: 28, fontWeight: '900', textAlign: 'center' },
  retoPista: { fontSize: 14, fontWeight: '600', color: '#37474F', textAlign: 'center', marginTop: 8 },
  opcionesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  opcionCard: {
    width: '48%',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  opcionSimbolo: { fontSize: 32, fontWeight: '900', color: '#FFFFFF' },
  opcionSubtitulo: { fontSize: 12, fontWeight: '700', color: '#FFFDE7', marginTop: 4, textAlign: 'center' },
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
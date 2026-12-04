import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type NivelEducativo = 'inicial_1_3' | 'inicial_3_5' | 'primaria_6_mas';

interface ModuloItem {
  id: string;
  titulo: string;
  subtitulo: string;
  emoji: string;
  color: string;
  ruta: string;
  niveles: NivelEducativo[];
}

const MODULOS: ModuloItem[] = [
  {
    id: 'vocales',
    titulo: 'Las Vocales',
    subtitulo: 'A, E, I, O, U y sonidos',
    emoji: '🔤',
    color: '#FF7043',
    ruta: '/vocales',
    niveles: ['inicial_1_3', 'inicial_3_5', 'primaria_6_mas'],
  },
  {
    id: 'abecedario',
    titulo: 'El Abecedario',
    subtitulo: '28 letras: A–Z, LL y Ñ',
    emoji: '🅰️',
    color: '#FFA726',
    ruta: '/abecedario',
    niveles: ['inicial_3_5', 'primaria_6_mas'],
  },
  {
    id: 'numeros',
    titulo: 'Los Números',
    subtitulo: 'Conteo del 1 al 10',
    emoji: '🔢',
    color: '#66BB6A',
    ruta: '/numeros',
    niveles: ['inicial_1_3', 'inicial_3_5', 'primaria_6_mas'],
  },
  {
    id: 'figuras',
    titulo: 'Figuras Geométricas',
    subtitulo: 'Círculo, cuadrado, triángulo y más',
    emoji: '🔺',
    color: '#42A5F5',
    ruta: '/figuras',
    niveles: ['inicial_3_5', 'primaria_6_mas'],
  },
  {
    id: 'simbolos',
    titulo: 'Los Símbolos',
    subtitulo: 'Signos +, -, ×, ÷, =, > y <',
    emoji: '➕',
    color: '#AB47BC',
    ruta: '/simbolos',
    niveles: ['primaria_6_mas'],
  },
  {
    id: 'operaciones',
    titulo: 'Operaciones Básicas',
    subtitulo: 'Tablas de sumar, restar, multiplicar y dividir',
    emoji: '🧮',
    color: '#26A69A',
    ruta: '/operaciones',
    niveles: ['primaria_6_mas'],
  },
  {
    id: 'raiz-cuadrada',
    titulo: 'Raíz Cuadrada',
    subtitulo: 'Números cuadrados y retos',
    emoji: '√',
    color: '#5C6BC0',
    ruta: '/raiz-cuadrada',
    niveles: ['primaria_6_mas'],
  },
  {
    id: 'combinadas',
    titulo: 'Operaciones Combinadas',
    subtitulo: 'Retos con paréntesis y problemas cortos',
    emoji: '🧠',
    color: '#EC407A',
    ruta: '/combinadas',
    niveles: ['primaria_6_mas'],
  },
  {
    id: 'desafios-matematicos',
    titulo: 'Desafíos matemáticos',
    subtitulo: 'Error, completa, problemas y retos con Zori',
    emoji: '🧩',
    color: '#FF9800',
    ruta: '/desafios-matematicos',
    niveles: ['primaria_6_mas'],
  },
  {
    id: 'cultura-general',
    titulo: 'Cultura General',
    subtitulo: '400 preguntas en básico, intermedio y avanzado',
    emoji: '🌍',
    color: '#8E24AA',
    ruta: '/cultura-general',
    niveles: ['primaria_6_mas'],
  },
  {
    id: 'paises-capitales',
    titulo: 'Países y Capitales',
    subtitulo: 'País, capital, idioma y moneda del mundo',
    emoji: '🗺️',
    color: '#26A69A',
    ruta: '/paises-capitales',
    niveles: ['primaria_6_mas'],
  },
];

const NIVELES_INFO: {
  key: NivelEducativo;
  etiqueta: string;
  descripcion: string;
}[] = [
  {
    key: 'inicial_1_3',
    etiqueta: '1 a 3 años',
    descripcion: 'Vocales y conteo básico con apoyo visual y voz',
  },
  {
    key: 'inicial_3_5',
    etiqueta: '3 a 5 años',
    descripcion: 'Abecedario, números y figuras geométricas',
  },
  {
    key: 'primaria_6_mas',
    etiqueta: '6+ años',
    descripcion: 'Símbolos, tablas, raíz cuadrada, combinadas y desafíos',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const [nombreNino, setNombreNino] = useState<string>('');
  const [edadNino, setEdadNino] = useState<string>('');
  const [nivel, setNivel] = useState<NivelEducativo>('inicial_3_5');
  const [nivelPendiente, setNivelPendiente] = useState<NivelEducativo | null>(null);
  const [encuestaCompletada, setEncuestaCompletada] = useState<boolean>(false);

  const [modalAdultoVisible, setModalAdultoVisible] = useState<boolean>(false);
  const [respuestaAdulto, setRespuestaAdulto] = useState<string>('');
  const [errorAdulto, setErrorAdulto] = useState<string>('');

  const hablar = (texto: string) => {
    Speech.stop();
    Speech.speak(texto, {
      language: 'es-ES',
      rate: 0.85,
      pitch: 1.05,
    });
  };

  useEffect(() => {
    hablar('¡Hola! Soy Zori, tu amigo zorrito. ¿Listos para aprender y jugar?');
    return () => {
      Speech.stop();
    };
  }, []);

  const calcularNivelPorEdad = (edadNum: number): NivelEducativo => {
    if (edadNum <= 3) return 'inicial_1_3';
    if (edadNum <= 5) return 'inicial_3_5';
    return 'primaria_6_mas';
  };

  const guardarEncuestaInicial = () => {
    const edadNum = parseInt(edadNino, 10);
    const nivelDetectado = !isNaN(edadNum) && edadNum > 0
      ? calcularNivelPorEdad(edadNum)
      : nivel;

    setNivel(nivelDetectado);
    setEncuestaCompletada(true);

    const saludo = nombreNino.trim()
      ? `¡Qué alegría conocerte, ${nombreNino.trim()}! Soy Zori. Elijamos un juego para empezar.`
      : '¡Qué alegría saludarte! Soy Zori. Elijamos un juego para empezar.';
    hablar(saludo);
  };

  const solicitarCambioNivel = (nuevoNivel: NivelEducativo) => {
    if (nuevoNivel === nivel) return;
    setNivelPendiente(nuevoNivel);
    setRespuestaAdulto('');
    setErrorAdulto('');
    setModalAdultoVisible(true);
  };

  const validarAccesoAdulto = () => {
    if (respuestaAdulto.trim() === '12') {
      if (nivelPendiente) {
        setNivel(nivelPendiente);
      }
      setNivelPendiente(null);
      setModalAdultoVisible(false);
      setRespuestaAdulto('');
      setErrorAdulto('');
      hablar('Nivel actualizado. ¡Seguimos aprendiendo!');
    } else {
      setErrorAdulto('Respuesta incorrecta. Pide ayuda a un adulto (7 + 5).');
    }
  };

  const cerrarModalAdulto = () => {
    setNivelPendiente(null);
    setRespuestaAdulto('');
    setErrorAdulto('');
    setModalAdultoVisible(false);
  };

  const abrirModulo = (ruta: string) => {
    Speech.stop();
    router.push(ruta as never);
  };

  const modulosDisponibles = MODULOS.filter((m) => m.niveles.includes(nivel));
  const nivelActualInfo =
    NIVELES_INFO.find((n) => n.key === nivel) ?? NIVELES_INFO[1];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerCard}>
          <TouchableOpacity
            style={styles.zorroBox}
            onPress={() =>
              hablar(
                nombreNino.trim()
                  ? `¡Hola ${nombreNino.trim()}! Soy Zori, vamos a jugar y aprender.`
                  : '¡Hola! Soy Zori, tu amigo zorrito. Toca un botón para empezar.'
              )
            }
          >
            <Text style={styles.zorroEmoji}>🦊</Text>
            <Text style={styles.oirTag}>🔊 Oír</Text>
          </TouchableOpacity>

          <View style={styles.headerTextoBox}>
            <Text style={styles.appTitulo}>Zori Aprende</Text>
            <Text style={styles.appSubtitulo}>
              {nombreNino.trim()
                ? `¡Hola, ${nombreNino.trim()}! (${nivelActualInfo.etiqueta})`
                : `Aprende jugando (${nivelActualInfo.etiqueta})`}
            </Text>
          </View>
        </View>

        {!encuestaCompletada && (
          <View style={styles.encuestaCard}>
            <Text style={styles.encuestaTitulo}>¡Cuéntanos sobre el peque!</Text>
            <Text style={styles.encuestaSubtitulo}>
              Opcional: sirve para adaptar el nivel inicial.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre del niño o niña (opcional)"
              placeholderTextColor="#90A4AE"
              value={nombreNino}
              onChangeText={setNombreNino}
            />

            <TextInput
              style={styles.input}
              placeholder="Edad en años (ej. 4)"
              placeholderTextColor="#90A4AE"
              keyboardType="number-pad"
              value={edadNino}
              onChangeText={setEdadNino}
            />

            <TouchableOpacity
              style={styles.guardarBtn}
              onPress={guardarEncuestaInicial}
            >
              <Text style={styles.guardarBtnTexto}>Comenzar con Zori →</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.nivelCard}>
          <View style={styles.nivelHeaderRow}>
            <Text style={styles.nivelTitulo}>Nivel de aprendizaje</Text>
            <Text style={styles.nivelCandado}>🔒 Adultos</Text>
          </View>
          <Text style={styles.nivelDescripcion}>{nivelActualInfo.descripcion}</Text>

          <View style={styles.nivelesRow}>
            {NIVELES_INFO.map((item) => {
              const activo = item.key === nivel;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.nivelBtn,
                    activo && styles.nivelBtnActivo,
                  ]}
                  onPress={() => solicitarCambioNivel(item.key)}
                >
                  <Text
                    style={[
                      styles.nivelBtnTexto,
                      activo && styles.nivelBtnTextoActivo,
                    ]}
                  >
                    {item.etiqueta}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Text style={styles.seccionTitulo}>Elige qué aprender hoy</Text>

        <View style={styles.modulosGrid}>
          {modulosDisponibles.map((mod) => (
            <TouchableOpacity
              key={mod.id}
              style={[styles.moduloCard, { borderColor: mod.color }]}
              activeOpacity={0.85}
              onPress={() => abrirModulo(mod.ruta)}
            >
              <View style={[styles.iconoCirculo, { backgroundColor: mod.color }]}>
                <Text style={styles.moduloEmoji}>{mod.emoji}</Text>
              </View>
              <Text style={styles.moduloTitulo}>{mod.titulo}</Text>
              <Text style={styles.moduloSubtitulo}>{mod.subtitulo}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={modalAdultoVisible}
        transparent
        animationType="fade"
        onRequestClose={cerrarModalAdulto}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>Verificación para adultos</Text>
            <Text style={styles.modalPregunta}>
              Para cambiar de nivel, resuelve: ¿Cuánto es 7 + 5?
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Escribe el resultado"
              placeholderTextColor="#90A4AE"
              keyboardType="number-pad"
              value={respuestaAdulto}
              onChangeText={setRespuestaAdulto}
            />

            {errorAdulto ? (
              <Text style={styles.errorTexto}>{errorAdulto}</Text>
            ) : null}

            <View style={styles.modalBotonesRow}>
              <TouchableOpacity
                style={styles.cancelarBtn}
                onPress={cerrarModalAdulto}
              >
                <Text style={styles.cancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmarBtn}
                onPress={validarAccesoAdulto}
              >
                <Text style={styles.confirmarTexto}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9E6' },
  scrollContent: { padding: 20, paddingTop: 20, paddingBottom: 40 },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FFE0B2',
    elevation: 3,
  },
  zorroBox: {
    width: 72,
    height: 78,
    borderRadius: 20,
    backgroundColor: '#FFF3E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  zorroEmoji: { fontSize: 38 },
  oirTag: { fontSize: 11, fontWeight: '800', color: '#E65100', marginTop: 2 },
  headerTextoBox: { flex: 1 },
  appTitulo: { fontSize: 24, fontWeight: '900', color: '#E65100' },
  appSubtitulo: { fontSize: 14, fontWeight: '700', color: '#37474F', marginTop: 2 },
  encuestaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FFB74D',
    elevation: 2,
  },
  encuestaTitulo: { fontSize: 18, fontWeight: '900', color: '#263238' },
  encuestaSubtitulo: { fontSize: 13, fontWeight: '600', color: '#546E7A', marginTop: 2, marginBottom: 12 },
  input: {
    backgroundColor: '#FFFDF7',
    borderWidth: 1.5,
    borderColor: '#FFE0B2',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: '#263238',
    marginBottom: 10,
  },
  guardarBtn: {
    backgroundColor: '#2E7D32',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  guardarBtnTexto: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  nivelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginBottom: 18,
    borderWidth: 2,
    borderColor: '#FFE0B2',
    elevation: 2,
  },
  nivelHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nivelTitulo: { fontSize: 16, fontWeight: '900', color: '#263238' },
  nivelCandado: { fontSize: 12, fontWeight: '800', color: '#E65100' },
  nivelDescripcion: { fontSize: 12, fontWeight: '600', color: '#546E7A', marginTop: 3, marginBottom: 12 },
  nivelesRow: { flexDirection: 'row', gap: 8 },
  nivelBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 14,
    backgroundColor: '#FFFDF7',
    borderWidth: 2,
    borderColor: '#FFE0B2',
    alignItems: 'center',
  },
  nivelBtnActivo: { backgroundColor: '#FF7043', borderColor: '#E65100' },
  nivelBtnTexto: { fontSize: 13, fontWeight: '800', color: '#37474F' },
  nivelBtnTextoActivo: { color: '#FFFFFF' },
  seccionTitulo: { fontSize: 18, fontWeight: '900', color: '#263238', marginBottom: 12 },
  modulosGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  moduloCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 2.5,
    elevation: 3,
  },
  iconoCirculo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  moduloEmoji: { fontSize: 24, color: '#FFFFFF', fontWeight: '900' },
  moduloTitulo: { fontSize: 16, fontWeight: '900', color: '#263238' },
  moduloSubtitulo: { fontSize: 12, fontWeight: '600', color: '#546E7A', marginTop: 4, lineHeight: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    elevation: 6,
  },
  modalTitulo: { fontSize: 19, fontWeight: '900', color: '#263238' },
  modalPregunta: { fontSize: 15, fontWeight: '600', color: '#37474F', marginTop: 8, marginBottom: 14 },
  modalInput: {
    borderWidth: 2,
    borderColor: '#CFD8DC',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 16,
    color: '#263238',
  },
  errorTexto: { color: '#D32F2F', fontSize: 13, fontWeight: '700', marginTop: 8 },
  modalBotonesRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  cancelarBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#CFD8DC',
    alignItems: 'center',
  },
  cancelarTexto: { fontSize: 15, fontWeight: '800', color: '#546E7A' },
  confirmarBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: '#2E7D32',
    alignItems: 'center',
  },
  confirmarTexto: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
});
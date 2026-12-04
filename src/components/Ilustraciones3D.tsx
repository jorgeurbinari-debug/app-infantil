import { StyleSheet, Text, View } from 'react-native';
import Svg, {
    Circle,
    Defs,
    Ellipse,
    LinearGradient,
    Polygon,
    RadialGradient,
    Rect,
    Stop
} from 'react-native-svg';

export type TipoFigura3D =
  | 'circulo'
  | 'cuadrado'
  | 'rectangulo'
  | 'triangulo'
  | 'rombo'
  | 'pentagono'
  | 'octagono'
  | 'ovalo';

interface PropsNumero3D {
  valor: string | number;
  colorPrincipal?: string;
  colorOscuro?: string;
  colorClaro?: string;
  tamano?: number;
  conCarita?: boolean;
}

export function Numero3DSVG({
  valor,
  colorPrincipal = '#FF7043',
  colorOscuro = '#BF360C',
  colorClaro = '#FFCCBC',
  tamano = 120,
  conCarita = true,
}: PropsNumero3D) {
  const ancho = tamano * 1.1;
  const alto = tamano * 1.15;

  return (
    <View style={{ width: ancho, height: alto, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={ancho} height={alto} viewBox="0 0 140 145">
        <Defs>
          <LinearGradient id="gradNum" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={colorClaro} />
            <Stop offset="35%" stopColor={colorPrincipal} />
            <Stop offset="100%" stopColor={colorOscuro} />
          </LinearGradient>
        </Defs>

        {/* Sombra en el suelo */}
        <Ellipse cx="72" cy="134" rx="44" ry="8" fill="rgba(38,50,56,0.18)" />

        {/* Base tipo bloque debajo del número */}
        <Rect
          x="26"
          y="108"
          width="88"
          height="18"
          rx="8"
          fill={colorOscuro}
          stroke="#263238"
          strokeWidth="3"
        />
        <Rect
          x="30"
          y="110"
          width="80"
          height="6"
          rx="3"
          fill={colorClaro}
          opacity={0.55}
        />
      </Svg>

      {/* Número con relieve y contorno */}
      <View style={[styles.textoSuperpuesto, { top: alto * 0.14 }]}>
        <Text
          style={[
            styles.numeroGlifo,
            {
              fontSize: tamano * 0.62,
              lineHeight: tamano * 0.7,
              color: colorPrincipal,
              textShadowColor: '#263238',
              textShadowOffset: { width: 2, height: 3 },
              textShadowRadius: 2,
            },
          ]}
        >
          {valor}
        </Text>

        {conCarita && (
          <View style={styles.caritaFila}>
            <View style={styles.ojo}>
              <View style={styles.pupila} />
            </View>
            <View style={styles.sonrisa} />
            <View style={styles.ojo}>
              <View style={styles.pupila} />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

interface PropsLetra3D {
  letra: string;
  colorPrincipal?: string;
  colorOscuro?: string;
  colorClaro?: string;
  tamano?: number;
}

export function Letra3DSVG({
  letra,
  colorPrincipal = '#42A5F5',
  colorOscuro = '#1565C0',
  colorClaro = '#BBDEFB',
  tamano = 116,
}: PropsLetra3D) {
  const ancho = tamano * 1.05;
  const alto = tamano * 1.12;

  return (
    <View style={{ width: ancho, height: alto, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={ancho} height={alto} viewBox="0 0 130 138">
        <Defs>
          <LinearGradient id="gradBloqueLetra" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={colorClaro} />
            <Stop offset="45%" stopColor={colorPrincipal} />
            <Stop offset="100%" stopColor={colorOscuro} />
          </LinearGradient>
        </Defs>

        {/* Sombra */}
        <Ellipse cx="65" cy="128" rx="42" ry="7" fill="rgba(38,50,56,0.16)" />

        {/* Ficha / bloque 3D */}
        <Rect
          x="16"
          y="14"
          width="98"
          height="104"
          rx="22"
          fill={colorOscuro}
          stroke="#263238"
          strokeWidth="3"
        />
        <Rect
          x="16"
          y="10"
          width="98"
          height="98"
          rx="22"
          fill="url(#gradBloqueLetra)"
          stroke="#263238"
          strokeWidth="3"
        />
        {/* Brillo superior */}
        <Rect
          x="26"
          y="16"
          width="78"
          height="14"
          rx="7"
          fill="#FFFFFF"
          opacity={0.35}
        />
      </Svg>

      <View style={[styles.textoSuperpuesto, { top: alto * 0.22 }]}>
        <Text
          style={[
            styles.letraGlifo,
            {
              fontSize: tamano * 0.52,
              lineHeight: tamano * 0.58,
              color: '#FFFFFF',
              textShadowColor: colorOscuro,
              textShadowOffset: { width: 0, height: 3 },
              textShadowRadius: 3,
            },
          ]}
        >
          {letra}
        </Text>
      </View>
    </View>
  );
}

interface PropsFigura3D {
  tipo: TipoFigura3D;
  colorPrincipal?: string;
  colorOscuro?: string;
  colorClaro?: string;
  tamano?: number;
  conRepisa?: boolean;
}

export function Figura3DSVG({
  tipo,
  colorPrincipal = '#26A69A',
  colorOscuro = '#00695C',
  colorClaro = '#B2DFDB',
  tamano = 112,
  conRepisa = true,
}: PropsFigura3D) {
  const ancho = tamano * 1.15;
  const alto = conRepisa ? tamano * 1.25 : tamano * 1.05;

  return (
    <View style={{ width: ancho, height: alto, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={ancho} height={alto} viewBox="0 0 140 150">
        <Defs>
          <LinearGradient id="gradFigura" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={colorClaro} />
            <Stop offset="50%" stopColor={colorPrincipal} />
            <Stop offset="100%" stopColor={colorOscuro} />
          </LinearGradient>
          <RadialGradient id="gradEsfera" cx="35%" cy="30%" r="65%">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="35%" stopColor={colorClaro} />
            <Stop offset="75%" stopColor={colorPrincipal} />
            <Stop offset="100%" stopColor={colorOscuro} />
          </RadialGradient>
        </Defs>

        {tipo === 'circulo' && (
          <Circle
            cx="70"
            cy="58"
            r="38"
            fill="url(#gradEsfera)"
            stroke="#263238"
            strokeWidth="3"
          />
        )}

        {tipo === 'ovalo' && (
          <Ellipse
            cx="70"
            cy="58"
            rx="46"
            ry="32"
            fill="url(#gradEsfera)"
            stroke="#263238"
            strokeWidth="3"
          />
        )}

        {tipo === 'cuadrado' && (
          <>
            <Rect
              x="34"
              y="22"
              width="72"
              height="72"
              rx="10"
              fill="url(#gradFigura)"
              stroke="#263238"
              strokeWidth="3"
            />
            <Polygon
              points="34,22 46,14 114,14 106,22"
              fill={colorClaro}
              stroke="#263238"
              strokeWidth="2.5"
            />
            <Polygon
              points="106,22 114,14 114,86 106,94"
              fill={colorOscuro}
              stroke="#263238"
              strokeWidth="2.5"
            />
          </>
        )}

        {tipo === 'rectangulo' && (
          <>
            <Rect
              x="22"
              y="30"
              width="92"
              height="56"
              rx="10"
              fill="url(#gradFigura)"
              stroke="#263238"
              strokeWidth="3"
            />
            <Polygon
              points="114,30 124,22 124,78 114,86"
              fill={colorOscuro}
              stroke="#263238"
              strokeWidth="2.5"
            />
          </>
        )}

        {tipo === 'triangulo' && (
          <>
            <Polygon
              points="66,18 24,94 108,94"
              fill="url(#gradFigura)"
              stroke="#263238"
              strokeWidth="3"
            />
            <Polygon
              points="66,18 108,94 122,86 76,18"
              fill={colorOscuro}
              stroke="#263238"
              strokeWidth="2.5"
            />
          </>
        )}

        {tipo === 'rombo' && (
          <Polygon
            points="70,14 114,58 70,102 26,58"
            fill="url(#gradFigura)"
            stroke="#263238"
            strokeWidth="3"
          />
        )}

        {tipo === 'pentagono' && (
          <Polygon
            points="70,14 114,46 97,98 43,98 26,46"
            fill="url(#gradFigura)"
            stroke="#263238"
            strokeWidth="3"
          />
        )}

        {tipo === 'octagono' && (
          <Polygon
            points="48,16 92,16 114,38 114,80 92,102 48,102 26,80 26,38"
            fill="url(#gradFigura)"
            stroke="#263238"
            strokeWidth="3"
          />
        )}

        {conRepisa && (
          <>
            <Rect
              x="16"
              y="108"
              width="108"
              height="16"
              rx="6"
              fill="#FFFFFF"
              stroke="#263238"
              strokeWidth="2.5"
            />
            <Polygon
              points="16,124 124,124 116,136 24,136"
              fill="#CFD8DC"
              stroke="#263238"
              strokeWidth="2"
            />
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  textoSuperpuesto: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numeroGlifo: {
    fontWeight: '900',
  },
  letraGlifo: {
    fontWeight: '900',
  },
  caritaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
    backgroundColor: 'rgba(255,255,255,0.88)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  ojo: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#263238',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupila: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FFFFFF',
  },
  sonrisa: {
    width: 10,
    height: 5,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    borderBottomWidth: 2,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: '#D84315',
  },
});
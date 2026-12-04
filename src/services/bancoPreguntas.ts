import AsyncStorage from "@react-native-async-storage/async-storage";

export type ModuloBanco =
  | "combinadas"
  | "cultura"
  | "desafios"
  | "operaciones"
  | "paises"
  | "raiz-cuadrada";

export interface RespuestaBanco<T = unknown> {
  modulo: string;
  version: number;
  preguntas: T[];
}

const RAW_BASE_URL =
  "https://raw.githubusercontent.com/jorgeurbinari-debug/app-infantil/master/banco-preguntas";

const CACHE_PREFIX = "@app_infantil_banco_v1_";

export function obtenerUrlModulo(modulo: ModuloBanco): string {
  return `${RAW_BASE_URL}/${modulo}.json`;
}

function obtenerClaveCache(modulo: ModuloBanco): string {
  return `${CACHE_PREFIX}${modulo}`;
}

export async function leerCacheModulo<T>(modulo: ModuloBanco): Promise<T[] | null> {
  try {
    const raw = await AsyncStorage.getItem(obtenerClaveCache(modulo));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { preguntas?: T[] };
    if (!Array.isArray(parsed?.preguntas) || parsed.preguntas.length === 0) {
      return null;
    }
    return parsed.preguntas;
  } catch {
    return null;
  }
}

export async function guardarCacheModulo<T>(modulo: ModuloBanco, preguntas: T[]): Promise<void> {
  try {
    await AsyncStorage.setItem(
      obtenerClaveCache(modulo),
      JSON.stringify({ actualizadoEn: Date.now(), preguntas })
    );
  } catch {
    // Evita interrumpir el flujo si el almacenamiento local rechaza la escritura
  }
}

export async function sincronizarModuloDesdeGitHub<T>(modulo: ModuloBanco): Promise<T[] | null> {
  const url = `${obtenerUrlModulo(modulo)}?t=${Date.now()}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      return null;
    }
    const data = (await response.json()) as RespuestaBanco<T>;
    if (!Array.isArray(data?.preguntas) || data.preguntas.length === 0) {
      return null;
    }
    await guardarCacheModulo(modulo, data.preguntas);
    return data.preguntas;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Carga preguntas priorizando:
 * 1) Caché local guardada en AsyncStorage (para apertura rápida y modo offline)
 * 2) Respaldo local en código si aún no hay caché
 * Además, sincroniza en segundo plano con GitHub y avisa si llegan preguntas nuevas.
 */
export async function cargarPreguntasModulo<T>(params: {
  modulo: ModuloBanco;
  respaldoLocal: T[];
  onSincronizado?: (preguntasNuevas: T[]) => void;
}): Promise<T[]> {
  const { modulo, respaldoLocal, onSincronizado } = params;

  const cache = await leerCacheModulo<T>(modulo);
  const iniciales = cache && cache.length > 0 ? cache : respaldoLocal;

  sincronizarModuloDesdeGitHub<T>(modulo).then((remotas) => {
    if (remotas && remotas.length > 0 && onSincronizado) {
      onSincronizado(remotas);
    }
  });

  return iniciales;
}
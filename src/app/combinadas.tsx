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

type ModoRetoAvanzado = 'combinada' | 'problema';
type ModoResolucion = 'seleccion' | 'guiado' | 'libre';

interface PasoResolucion {
  titulo: string;
  operacion: string;
  explicacion: string;
  voz: string;
}

interface RetoAvanzadoItem {
  id: string;
  tipo: ModoRetoAvanzado;
  titulo: string;
  enunciado: string;
  vozPregunta: string;
  pistaError: string;
  respuesta: number;
  color: string;
  pasos: PasoResolucion[];
}

interface OpcionAvanzada {
  id: string;
  valor: number;
  color: string;
  esCorrecta: boolean;
}

const RETOS_AVANZADOS: RetoAvanzadoItem[] = [
  {
    id: 'comb-1',
    tipo: 'combinada',
    titulo: 'Operación combinada',
    enunciado: '10 + 4 × 2',
    vozPregunta: '¿Cuánto es 10 más 4 por 2? ¡Vamos, tú puedes!',
    pistaError:
      'La respuesta no es correcta. Recuerda que como prioridad primero van la multiplicación y la división, y luego la suma o resta. ¡Inténtalo de nuevo!',
    respuesta: 18,
    color: '#5C6BC0',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '4 × 2 = 8', explicacion: 'Primero resolvemos la multiplicación.', voz: 'Primero multiplicamos cuatro por dos. El resultado es ocho.' },
      { titulo: 'Paso 2: Sumamos', operacion: '10 + 8 = 18', explicacion: 'Ahora sumamos diez más ocho.', voz: 'Ahora sumamos diez más ocho. El resultado es dieciocho.' },
    ],
  },
  {
    id: 'comb-2',
    tipo: 'combinada',
    titulo: 'Operación con paréntesis',
    enunciado: '(12 - 4) × 3',
    vozPregunta: '¿Cuánto es 12 menos 4 entre paréntesis, por 3? ¡Concéntrate y hazlo!',
    pistaError:
      'La respuesta no es correcta. Cuando hay paréntesis, primero resuelve lo que está dentro de ellos y luego continúa. ¡Tú puedes!',
    respuesta: 24,
    color: '#26A69A',
    pasos: [
      { titulo: 'Paso 1: Resolvemos el paréntesis', operacion: '12 - 4 = 8', explicacion: 'Primero resolvemos lo que está dentro del paréntesis.', voz: 'Primero restamos doce menos cuatro. El resultado es ocho.' },
      { titulo: 'Paso 2: Multiplicamos', operacion: '8 × 3 = 24', explicacion: 'Multiplicamos el resultado por tres.', voz: 'Ahora multiplicamos ocho por tres. El resultado es veinticuatro.' },
    ],
  },
  {
    id: 'comb-3',
    tipo: 'combinada',
    titulo: 'Operación combinada',
    enunciado: '30 - 18 ÷ 3',
    vozPregunta: '¿Cuánto es 30 menos 18 entre 3? ¡Tú lo sabes!',
    pistaError:
      'La respuesta no es correcta. Recuerda que la división tiene prioridad antes que la resta. ¡Volvamos a intentarlo!',
    respuesta: 24,
    color: '#FF7043',
    pasos: [
      { titulo: 'Paso 1: Dividimos', operacion: '18 ÷ 3 = 6', explicacion: 'La división se resuelve antes que la resta.', voz: 'Primero dividimos dieciocho entre tres. El resultado es seis.' },
      { titulo: 'Paso 2: Restamos', operacion: '30 - 6 = 24', explicacion: 'Ahora restamos seis a treinta.', voz: 'Treinta menos seis es veinticuatro.' },
    ],
  },
  {
    id: 'comb-4',
    tipo: 'combinada',
    titulo: 'Operación con paréntesis',
    enunciado: '(6 + 9) ÷ 3',
    vozPregunta: '¿Cuánto es 6 más 9 entre paréntesis, dividido entre 3? ¡Vamos!',
    pistaError:
      'La respuesta no es correcta. Empieza resolviendo primero la operación dentro del paréntesis. ¡Vamos, tú lo logras!',
    respuesta: 5,
    color: '#AB47BC',
    pasos: [
      { titulo: 'Paso 1: Resolvemos el paréntesis', operacion: '6 + 9 = 15', explicacion: 'Primero sumamos los números dentro del paréntesis.', voz: 'Seis más nueve es quince.' },
      { titulo: 'Paso 2: Dividimos', operacion: '15 ÷ 3 = 5', explicacion: 'Dividimos quince entre tres.', voz: 'Quince dividido entre tres es cinco.' },
    ],
  },
  {
    id: 'comb-5',
    tipo: 'combinada',
    titulo: 'Operación combinada',
    enunciado: '8 × 4 + 15',
    vozPregunta: '¿Cuánto es 8 por 4 más 15? ¡Demuestra lo que sabes!',
    pistaError:
      'La respuesta no es correcta. Recuerda hacer primero la multiplicación y después sumar. ¡Inténtalo de nuevo!',
    respuesta: 47,
    color: '#1E88E5',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '8 × 4 = 32', explicacion: 'Primero hacemos la multiplicación.', voz: 'Ocho por cuatro es treinta y dos.' },
      { titulo: 'Paso 2: Sumamos', operacion: '32 + 15 = 47', explicacion: 'Después sumamos quince al resultado.', voz: 'Treinta y dos más quince es cuarenta y siete.' },
    ],
  },
  {
    id: 'comb-6',
    tipo: 'combinada',
    titulo: 'Operación combinada',
    enunciado: '50 - 6 × 5',
    vozPregunta: '¿Cuánto es 50 menos 6 por 5? ¡A calcular!',
    pistaError:
      'La respuesta no es correcta. Recuerda que primero tiene prioridad la multiplicación antes que la resta. ¡Tú puedes!',
    respuesta: 20,
    color: '#E53935',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '6 × 5 = 30', explicacion: 'Primero hacemos la multiplicación.', voz: 'Seis por cinco es treinta.' },
      { titulo: 'Paso 2: Restamos', operacion: '50 - 30 = 20', explicacion: 'Ahora restamos treinta a cincuenta.', voz: 'Cincuenta menos treinta es veinte.' },
    ],
  },
  {
    id: 'comb-7',
    tipo: 'combinada',
    titulo: 'Operación con paréntesis',
    enunciado: '20 + (9 × 2) - 6',
    vozPregunta: '¿Cuánto es 20 más 9 por 2 entre paréntesis, menos 6? ¡Vamos, tú puedes!',
    pistaError:
      'La respuesta no es correcta. Resuelve primero el paréntesis y luego opera de izquierda a derecha. ¡Sigue intentándolo!',
    respuesta: 32,
    color: '#00897B',
    pasos: [
      { titulo: 'Paso 1: Resolvemos el paréntesis', operacion: '9 × 2 = 18', explicacion: 'Primero resolvemos la multiplicación que está dentro del paréntesis.', voz: 'Nueve por dos es dieciocho.' },
      { titulo: 'Paso 2: Sumamos', operacion: '20 + 18 = 38', explicacion: 'Sumamos veinte más dieciocho.', voz: 'Veinte más dieciocho es treinta y ocho.' },
      { titulo: 'Paso 3: Restamos', operacion: '38 - 6 = 32', explicacion: 'Finalmente restamos seis.', voz: 'Treinta y ocho menos seis es treinta y dos.' },
    ],
  },
  {
    id: 'comb-8',
    tipo: 'combinada',
    titulo: 'Operación combinada',
    enunciado: '36 ÷ 4 + 7 × 2',
    vozPregunta: '¿Cuánto es 36 entre 4 más 7 por 2? ¡Piénsalo bien!',
    pistaError:
      'La respuesta no es correcta. Recuerda que primero van la división y la multiplicación, y al final sumas. ¡Vamos!',
    respuesta: 23,
    color: '#8E24AA',
    pasos: [
      { titulo: 'Paso 1: Dividimos', operacion: '36 ÷ 4 = 9', explicacion: 'Primero resolvemos la división.', voz: 'Treinta y seis dividido entre cuatro es nueve.' },
      { titulo: 'Paso 2: Multiplicamos', operacion: '7 × 2 = 14', explicacion: 'También resolvemos la multiplicación.', voz: 'Siete por dos es catorce.' },
      { titulo: 'Paso 3: Sumamos', operacion: '9 + 14 = 23', explicacion: 'Finalmente sumamos los dos resultados.', voz: 'Nueve más catorce es veintitrés.' },
    ],
  },
  {
    id: 'comb-9',
    tipo: 'combinada',
    titulo: 'Operación con paréntesis',
    enunciado: '(15 + 5) × 2 - 10',
    vozPregunta: '¿Cuánto es 15 más 5 entre paréntesis, por 2, menos 10? ¡Dale!',
    pistaError:
      'La respuesta no es correcta. Primero haz lo del paréntesis, luego multiplica y al final resta. ¡Tú lo tienes!',
    respuesta: 30,
    color: '#FB8C00',
    pasos: [
      { titulo: 'Paso 1: Resolvemos el paréntesis', operacion: '15 + 5 = 20', explicacion: 'Primero sumamos dentro del paréntesis.', voz: 'Quince más cinco es veinte.' },
      { titulo: 'Paso 2: Multiplicamos', operacion: '20 × 2 = 40', explicacion: 'Multiplicamos veinte por dos.', voz: 'Veinte por dos es cuarenta.' },
      { titulo: 'Paso 3: Restamos', operacion: '40 - 10 = 30', explicacion: 'Finalmente restamos diez.', voz: 'Cuarenta menos diez es treinta.' },
    ],
  },
  {
    id: 'comb-10',
    tipo: 'combinada',
    titulo: 'Operación combinada',
    enunciado: '45 ÷ 9 + 16',
    vozPregunta: '¿Cuánto es 45 entre 9 más 16? ¡Tú puedes!',
    pistaError:
      'La respuesta no es correcta. Recuerda que la división tiene prioridad antes que la suma. ¡Inténtalo otra vez!',
    respuesta: 21,
    color: '#3949AB',
    pasos: [
      { titulo: 'Paso 1: Dividimos', operacion: '45 ÷ 9 = 5', explicacion: 'Primero hacemos la división.', voz: 'Cuarenta y cinco dividido entre nueve es cinco.' },
      { titulo: 'Paso 2: Sumamos', operacion: '5 + 16 = 21', explicacion: 'Después sumamos dieciséis.', voz: 'Cinco más dieciséis es veintiuno.' },
    ],
  },
  {
    id: 'comb-11',
    tipo: 'combinada',
    titulo: 'Operación combinada',
    enunciado: '7 × 6 - 24 ÷ 4',
    vozPregunta: '¿Cuánto es 7 por 6 menos 24 entre 4? ¡Concéntrate!',
    pistaError:
      'La respuesta no es correcta. Recuerda que primero se resuelven la multiplicación y la división, y luego se resta. ¡Vamos!',
    respuesta: 36,
    color: '#00ACC1',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '7 × 6 = 42', explicacion: 'Primero hacemos la multiplicación.', voz: 'Siete por seis es cuarenta y dos.' },
      { titulo: 'Paso 2: Dividimos', operacion: '24 ÷ 4 = 6', explicacion: 'Ahora resolvemos la división.', voz: 'Veinticuatro dividido entre cuatro es seis.' },
      { titulo: 'Paso 3: Restamos', operacion: '42 - 6 = 36', explicacion: 'Finalmente restamos los resultados.', voz: 'Cuarenta y dos menos seis es treinta y seis.' },
    ],
  },
  {
    id: 'comb-12',
    tipo: 'combinada',
    titulo: 'Operación con paréntesis',
    enunciado: '(40 - 16) ÷ 6 + 9',
    vozPregunta: '¿Cuánto es 40 menos 16 entre paréntesis, dividido entre 6, más 9? ¡Tú puedes!',
    pistaError:
      'La respuesta no es correcta. Primero el paréntesis, luego la división y al final la suma. ¡Inténtalo de nuevo!',
    respuesta: 13,
    color: '#D81B60',
    pasos: [
      { titulo: 'Paso 1: Resolvemos el paréntesis', operacion: '40 - 16 = 24', explicacion: 'Primero restamos dentro del paréntesis.', voz: 'Cuarenta menos dieciséis es veinticuatro.' },
      { titulo: 'Paso 2: Dividimos', operacion: '24 ÷ 6 = 4', explicacion: 'Dividimos veinticuatro entre seis.', voz: 'Veinticuatro dividido entre seis es cuatro.' },
      { titulo: 'Paso 3: Sumamos', operacion: '4 + 9 = 13', explicacion: 'Finalmente sumamos nueve.', voz: 'Cuatro más nueve es trece.' },
    ],
  },
  {
    id: 'prob-1',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'Zori compró 4 cajas con 6 lápices cada una y regaló 5. ¿Cuántos lápices le quedan?',
    vozPregunta: 'Zori compró 4 cajas con 6 lápices cada una y regaló 5. ¿Cuántos lápices le quedan? ¡Vamos, tú puedes!',
    pistaError:
      'La respuesta no es correcta. Primero calcula el total de lápices multiplicando cajas por cantidad, y luego resta los que regaló. ¡Inténtalo!',
    respuesta: 19,
    color: '#42A5F5',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '4 × 6 = 24', explicacion: 'Calculamos el total de lápices en las cuatro cajas.', voz: 'Cuatro cajas con seis lápices son veinticuatro lápices.' },
      { titulo: 'Paso 2: Restamos', operacion: '24 - 5 = 19', explicacion: 'Quitamos los cinco lápices que regaló Zori.', voz: 'Veinticuatro menos cinco es diecinueve lápices.' },
    ],
  },
  {
    id: 'prob-2',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'En una biblioteca hay 24 libros y llegan 7 libros más en total. ¿Cuántos libros hay ahora?',
    vozPregunta: 'En una biblioteca hay 24 libros y llegan 7 libros más en total. ¿Cuántos libros hay ahora? ¡A resolverlo!',
    pistaError:
      'La respuesta no es correcta. Si llegan más libros, estás agregando o sumando al total inicial. ¡Tú puedes!',
    respuesta: 31,
    color: '#66BB6A',
    pasos: [
      { titulo: 'Paso 1: Sumamos', operacion: '24 + 7 = 31', explicacion: 'Agregamos los siete libros nuevos a los veinticuatro que ya había.', voz: 'Veinticuatro más siete es treinta y uno libros.' },
    ],
  },
  {
    id: 'prob-3',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'En cada una de las 4 rondas ganas 8 puntos. ¿Cuántos puntos sumas en total?',
    vozPregunta: 'En cada una de las 4 rondas ganas 8 puntos. ¿Cuántos puntos sumas en total? ¡Tú lo tienes!',
    pistaError:
      'La respuesta no es correcta. Cuando repites la misma cantidad varias rondas, usa la multiplicación. ¡Volvamos a intentarlo!',
    respuesta: 32,
    color: '#FFA726',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '4 × 8 = 32', explicacion: 'Sumar ocho puntos en cuatro rondas equivale a multiplicar.', voz: 'Cuatro por ocho es treinta y dos puntos.' },
    ],
  },
  {
    id: 'prob-4',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'Tienes 3 paquetes de 10 figuritas y pierdes 7. ¿Cuántas figuritas te quedan?',
    vozPregunta: 'Tienes 3 paquetes de 10 figuritas y pierdes 7. ¿Cuántas figuritas te quedan? ¡Vamos!',
    pistaError:
      'La respuesta no es correcta. Primero junta las figuritas de los paquetes y luego resta las que perdiste. ¡Inténtalo de nuevo!',
    respuesta: 23,
    color: '#AB47BC',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '3 × 10 = 30', explicacion: 'Calculamos cuántas figuritas había en los tres paquetes.', voz: 'Tres paquetes de diez son treinta figuritas.' },
      { titulo: 'Paso 2: Restamos', operacion: '30 - 7 = 23', explicacion: 'Quitamos las siete figuritas que se perdieron.', voz: 'Treinta menos siete es veintitrés figuritas.' },
    ],
  },
  {
    id: 'prob-5',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'Un tren lleva 5 vagones con 9 pasajeros cada uno y bajan 6 en la estación. ¿Cuántos pasajeros quedan en el tren?',
    vozPregunta: 'Un tren lleva 5 vagones con 9 pasajeros cada uno y bajan 6 en la estación. ¿Cuántos pasajeros quedan en el tren? ¡Hazlo con calma!',
    pistaError:
      'La respuesta no es correcta. Primero halla cuántos pasajeros había en total y luego quita los que bajaron. ¡Tú lo logras!',
    respuesta: 39,
    color: '#26A69A',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '5 × 9 = 45', explicacion: 'Calculamos los pasajeros de los cinco vagones.', voz: 'Cinco por nueve son cuarenta y cinco pasajeros.' },
      { titulo: 'Paso 2: Restamos', operacion: '45 - 6 = 39', explicacion: 'Quitamos los seis pasajeros que bajaron.', voz: 'Cuarenta y cinco menos seis son treinta y nueve pasajeros.' },
    ],
  },
  {
    id: 'prob-6',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'Lucas ahorró 25 soles, recibió 15 soles más y luego gastó 12 soles. ¿Cuánto dinero le queda?',
    vozPregunta: 'Lucas ahorró 25 soles, recibió 15 soles más y luego gastó 12 soles. ¿Cuánto dinero le queda? ¡Vamos, tú puedes!',
    pistaError:
      'La respuesta no es correcta. Suma lo que reunió y luego resta lo que gastó, paso a paso. ¡Inténtalo de nuevo!',
    respuesta: 28,
    color: '#FF7043',
    pasos: [
      { titulo: 'Paso 1: Sumamos', operacion: '25 + 15 = 40', explicacion: 'Juntamos los ahorros y el dinero que recibió.', voz: 'Veinticinco más quince es cuarenta soles.' },
      { titulo: 'Paso 2: Restamos', operacion: '40 - 12 = 28', explicacion: 'Quitamos los doce soles que gastó.', voz: 'Cuarenta menos doce es veintiocho soles.' },
    ],
  },
  {
    id: 'prob-7',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'Una bolsa tiene 36 caramelos y se reparten en partes iguales entre 6 amigos. ¿Cuántos caramelos recibe cada uno?',
    vozPregunta: 'Una bolsa tiene 36 caramelos y se reparten en partes iguales entre 6 amigos. ¿Cuántos caramelos recibe cada uno? ¡Vamos!',
    pistaError:
      'La respuesta no es correcta. Repartir en partes iguales corresponde a la división. ¡Piénsalo y vuelve a intentar!',
    respuesta: 6,
    color: '#5C6BC0',
    pasos: [
      { titulo: 'Paso 1: Dividimos', operacion: '36 ÷ 6 = 6', explicacion: 'Repartimos los treinta y seis caramelos en seis partes iguales.', voz: 'Treinta y seis dividido entre seis es seis caramelos para cada amigo.' },
    ],
  },
  {
    id: 'prob-8',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'En una granja hay 7 corrales con 5 gallinas cada uno y compran 9 gallinas más. ¿Cuántas gallinas hay en total?',
    vozPregunta: 'En una granja hay 7 corrales con 5 gallinas cada uno y compran 9 gallinas más. ¿Cuántas gallinas hay en total? ¡Tú puedes!',
    pistaError:
      'La respuesta no es correcta. Multiplica primero los corrales por las gallinas y luego suma las nuevas. ¡Inténtalo!',
    respuesta: 44,
    color: '#2E7D32',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '7 × 5 = 35', explicacion: 'Calculamos las gallinas que hay en los siete corrales.', voz: 'Siete por cinco es treinta y cinco gallinas.' },
      { titulo: 'Paso 2: Sumamos', operacion: '35 + 9 = 44', explicacion: 'Agregamos las nueve gallinas nuevas.', voz: 'Treinta y cinco más nueve es cuarenta y cuatro gallinas.' },
    ],
  },
  {
    id: 'prob-9',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'Camila tenía 60 páginas por leer. Leyó 18 ayer y 12 hoy. ¿Cuántas páginas le faltan por leer?',
    vozPregunta: 'Camila tenía 60 páginas por leer. Leyó 18 ayer y 12 hoy. ¿Cuántas páginas le faltan por leer? ¡Vamos, tú puedes!',
    pistaError:
      'La respuesta no es correcta. Suma lo que ya leyó y luego réstalo del total de páginas. ¡Sigue intentando!',
    respuesta: 30,
    color: '#F57C00',
    pasos: [
      { titulo: 'Paso 1: Sumamos', operacion: '18 + 12 = 30', explicacion: 'Calculamos cuántas páginas leyó entre ayer y hoy.', voz: 'Dieciocho más doce es treinta páginas.' },
      { titulo: 'Paso 2: Restamos', operacion: '60 - 30 = 30', explicacion: 'Quitamos las páginas leídas del total.', voz: 'Sesenta menos treinta es treinta páginas por leer.' },
    ],
  },
  {
    id: 'prob-10',
    tipo: 'problema',
    titulo: 'Problema corto',
    enunciado: 'Hay 6 bandejas con 8 panes cada una. Si se comen 14 panes, ¿cuántos panes quedan?',
    vozPregunta: 'Hay 6 bandejas con 8 panes cada una. Si se comen 14 panes, ¿cuántos panes quedan? ¡Tú lo sabes!',
    pistaError:
      'La respuesta no es correcta. Recuerda calcular primero el total de panes y luego restar los que se comieron. ¡Inténtalo de nuevo!',
    respuesta: 34,
    color: '#7E57C2',
    pasos: [
      { titulo: 'Paso 1: Multiplicamos', operacion: '6 × 8 = 48', explicacion: 'Calculamos cuántos panes hay en las seis bandejas.', voz: 'Seis por ocho son cuarenta y ocho panes.' },
      { titulo: 'Paso 2: Restamos', operacion: '48 - 14 = 34', explicacion: 'Quitamos los catorce panes que se comieron.', voz: 'Cuarenta y ocho menos catorce son treinta y cuatro panes.' },
    ],
  },
];

const COLORES_OPCIONES = ['#FF7043', '#42A5F5', '#66BB6A', '#AB47BC'];

function esRetoValido(item: unknown): item is RetoAvanzadoItem {
  if (!item || typeof item !== 'object') return false;
  const r = item as Partial<RetoAvanzadoItem>;
  return (
    typeof r.id === 'string' &&
    (r.tipo === 'combinada' || r.tipo === 'problema') &&
    typeof r.enunciado === 'string' &&
    typeof r.respuesta === 'number' &&
    Array.isArray(r.pasos) &&
    r.pasos.length > 0
  );
}

function crearCuatroOpcionesNumericas(
  respuestaCorrecta: number,
  minimo = 1,
  radio = 5
): number[] {
  const setOpciones = new Set<number>([respuestaCorrecta]);
  let seguridad = 0;

  while (setOpciones.size < 4 && seguridad < 120) {
    seguridad++;
    const delta = Math.floor(Math.random() * (radio * 2 + 1)) - radio;
    const candidato = Math.max(minimo, respuestaCorrecta + delta);
    if (candidato !== respuestaCorrecta) {
      setOpciones.add(candidato);
    }
  }

  let relleno = minimo;
  while (setOpciones.size < 4) {
    if (relleno !== respuestaCorrecta) {
      setOpciones.add(relleno);
    }
    relleno++;
  }

  return Array.from(setOpciones).sort(() => Math.random() - 0.5);
}

export default function CombinadasScreen() {
  const router = useRouter();
  const catalogoRef = useRef<RetoAvanzadoItem[]>(RETOS_AVANZADOS);

  const [retoActual, setRetoActual] = useState<RetoAvanzadoItem>(RETOS_AVANZADOS[0]);
  const [filtroActivo, setFiltroActivo] = useState<ModoRetoAvanzado | undefined>(undefined);
  const [mensajeZorro, setMensajeZorro] = useState(
    `¿Cuánto es ${RETOS_AVANZADOS[0].enunciado}? ¡Vamos, tú puedes!`
  );
  const [intentosFallidos, setIntentosFallidos] = useState<number>(0);
  const [estrellas, setEstrellas] = useState<number>(1);
  const [opciones, setOpciones] = useState<OpcionAvanzada[]>([]);
  const [celebracion, setCelebracion] = useState<string | null>(null);
  const [bloqueadoPorAcierto, setBloqueadoPorAcierto] = useState<boolean>(false);
  const [modoResolucion, setModoResolucion] = useState<ModoResolucion>('seleccion');
  const [pasoActual, setPasoActual] = useState<number>(0);
  const [mostrarOpciones, setMostrarOpciones] = useState<boolean>(false);
  const [pasoCompletado, setPasoCompletado] = useState<boolean>(false);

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
      language: 'es-PE',
      rate: 0.88,
      pitch: 1.05,
    });
  };

  const generarOpcionesParaReto = (reto: RetoAvanzadoItem): OpcionAvanzada[] => {
    const valores = crearCuatroOpcionesNumericas(reto.respuesta, 1, 5);
    return valores.map((val, idx) => ({
      id: `${reto.id}-op-${val}-${idx}`,
      valor: val,
      color: COLORES_OPCIONES[idx % COLORES_OPCIONES.length],
      esCorrecta: val === reto.respuesta,
    }));
  };

  const cargarReto = (filtroTipo?: ModoRetoAvanzado, actualId?: string) => {
    limpiarTimeout();
    setBloqueadoPorAcierto(false);
    setCelebracion(null);
    setIntentosFallidos(0);
    setModoResolucion('seleccion');
    setPasoActual(0);
    setMostrarOpciones(false);
    setPasoCompletado(false);

    const fuente =
      catalogoRef.current.length > 0 ? catalogoRef.current : RETOS_AVANZADOS;
    const pool = filtroTipo
      ? fuente.filter((r) => r.tipo === filtroTipo)
      : fuente;

    const basePool = pool.length > 0 ? pool : RETOS_AVANZADOS;
    const sinRepetir = actualId
      ? basePool.filter((r) => r.id !== actualId)
      : basePool;
    const origen = sinRepetir.length > 0 ? sinRepetir : basePool;
    const elegido = origen[Math.floor(Math.random() * origen.length)];

    const preguntaVisible =
      elegido.tipo === 'combinada'
        ? `¿Cuánto es ${elegido.enunciado}? ¡Vamos, tú puedes!`
        : `${elegido.enunciado} ¡Vamos, tú puedes!`;

    setRetoActual(elegido);
    setOpciones(generarOpcionesParaReto(elegido));
    setMensajeZorro(preguntaVisible);
    hablar(elegido.vozPregunta);
  };

  useEffect(() => {
    let montado = true;
    setOpciones(generarOpcionesParaReto(RETOS_AVANZADOS[0]));
    hablar(RETOS_AVANZADOS[0].vozPregunta);

    cargarPreguntasModulo<RetoAvanzadoItem>({
      modulo: 'combinadas',
      respaldoLocal: RETOS_AVANZADOS,
      onSincronizado: (remotas) => {
        if (!montado) return;
        const validas = remotas.filter(esRetoValido);
        if (validas.length > 0) {
          catalogoRef.current = validas;
        }
      },
    }).then((iniciales) => {
      if (!montado) return;
      const validas = iniciales.filter(esRetoValido);
      if (validas.length > 0) {
        catalogoRef.current = validas;
      }
    });

    return () => {
      montado = false;
      limpiarTimeout();
      Speech.stop();
    };
  }, []);

  const iniciarAprendizaje = () => {
    limpiarTimeout();
    setModoResolucion('guiado');
    setPasoActual(0);
    setMostrarOpciones(false);
    setPasoCompletado(false);
    const primerPaso = retoActual.pasos[0];
    setMensajeZorro(primerPaso.voz);
    hablar(primerPaso.voz);
  };

  const avanzarPaso = () => {
    if (pasoActual < retoActual.pasos.length - 1) {
      const siguiente = pasoActual + 1;
      setPasoActual(siguiente);
      setMensajeZorro(retoActual.pasos[siguiente].voz);
      hablar(retoActual.pasos[siguiente].voz);
      return;
    }

    if (!pasoCompletado) {
      setPasoCompletado(true);
      setMostrarOpciones(true);
      const mensaje = `¡Muy bien! Ya vimos todos los pasos. El resultado final es ${retoActual.respuesta}. Ahora elige la respuesta correcta.`;
      setMensajeZorro(mensaje);
      hablar(mensaje);
    }
  };

  const retrocederPaso = () => {
    if (pasoCompletado || mostrarOpciones) {
      setPasoCompletado(false);
      setMostrarOpciones(false);
      const paso = retoActual.pasos[retoActual.pasos.length - 1];
      setMensajeZorro(paso.voz);
      hablar(paso.voz);
      return;
    }
    if (pasoActual > 0) {
      const anterior = pasoActual - 1;
      setPasoActual(anterior);
      setMensajeZorro(retoActual.pasos[anterior].voz);
      hablar(retoActual.pasos[anterior].voz);
    } else {
      setModoResolucion('seleccion');
      const mensaje =
        'Puedes aprender paso a paso o resolver por tu cuenta. ¿Qué prefieres?';
      setMensajeZorro(mensaje);
      hablar(mensaje);
    }
  };

  const escucharPaso = () => {
    const texto = pasoCompletado
      ? `El resultado final es ${retoActual.respuesta}. Ahora elige la respuesta correcta.`
      : retoActual.pasos[pasoActual].voz;
    hablar(texto);
  };

  const responder = (opcion: OpcionAvanzada) => {
    if (bloqueadoPorAcierto) return;

    if (opcion.esCorrecta) {
      setBloqueadoPorAcierto(true);
      setEstrellas((prev) => prev + 1);
      const msg =
        '¡Bravo, muy bien! Excelente trabajo, ganaste una estrella. Pasamos al siguiente reto.';
      setCelebracion('🎉 ¡Bravo, muy bien! Tienes una estrella ⭐');
      setMensajeZorro(msg);
      hablar(msg);

      siguienteRetoTimeoutRef.current = setTimeout(() => {
        cargarReto(filtroActivo, retoActual.id);
      }, 6500);
    } else {
      setCelebracion(null);
      const nuevoFallo = intentosFallidos + 1;
      setIntentosFallidos(nuevoFallo);
      const msgError = `${retoActual.pistaError} (Intento ${nuevoFallo})`;
      setMensajeZorro(msgError);
      hablar(retoActual.pistaError);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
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
            onPress={() => hablar(retoActual.vozPregunta)}
          >
            <Text style={styles.zorroEmoji}>🦊</Text>
            <Text style={styles.escucharTag}>🔊 Oír</Text>
          </TouchableOpacity>
          <View style={styles.globoTexto}>
            <Text style={styles.zorroNombre}>Zori te reta:</Text>
            <Text style={styles.zorroMensaje}>{mensajeZorro}</Text>
          </View>
        </View>

        {celebracion && (
          <View style={styles.celebracionBanner}>
            <Text style={styles.celebracionTexto}>{celebracion}</Text>
          </View>
        )}

        <View style={styles.filtrosRow}>
          <TouchableOpacity
            style={[
              styles.filtroBtn,
              filtroActivo === 'combinada' && styles.filtroBtnActivo,
            ]}
            onPress={() => {
              setFiltroActivo('combinada');
              cargarReto('combinada', retoActual.id);
            }}
          >
            <Text
              style={[
                styles.filtroTexto,
                filtroActivo === 'combinada' && styles.filtroTextoActivo,
              ]}
            >
              🧮 Combinadas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filtroBtn,
              filtroActivo === 'problema' && styles.filtroBtnActivo,
            ]}
            onPress={() => {
              setFiltroActivo('problema');
              cargarReto('problema', retoActual.id);
            }}
          >
            <Text
              style={[
                styles.filtroTexto,
                filtroActivo === 'problema' && styles.filtroTextoActivo,
              ]}
            >
              📝 Problemas
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.retoCard, { borderColor: retoActual.color }]}>
          <Text style={styles.retoTipo}>{retoActual.titulo}</Text>
          <Text
            style={[
              retoActual.tipo === 'combinada'
                ? styles.expresionGrande
                : styles.problemaTexto,
              { color: retoActual.color },
            ]}
          >
            {retoActual.tipo === 'combinada'
              ? `¿Cuánto es ${retoActual.enunciado}?`
              : retoActual.enunciado}
          </Text>
        </View>

        {modoResolucion === 'seleccion' && (
          <View style={styles.modosResolucionCard}>
            <Text style={styles.modosTitulo}>¿Cómo quieres resolverlo?</Text>
            <TouchableOpacity style={styles.aprenderBtn} onPress={iniciarAprendizaje}>
              <Text style={styles.modoBtnTexto}>🦊 Aprender paso a paso</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.resolverBtn}
              onPress={() => {
                setModoResolucion('libre');
                setMostrarOpciones(true);
                const msg =
                  '¡Ahora te toca! Elige la respuesta que consideres correcta.';
                setMensajeZorro(msg);
                hablar(msg);
              }}
            >
              <Text style={styles.modoBtnTexto}>✏️ Resolver por mi cuenta</Text>
            </TouchableOpacity>
          </View>
        )}

        {modoResolucion === 'guiado' && (
          <View style={styles.pasosCard}>
            <View style={styles.pasosEncabezado}>
              <Text style={styles.pasosTitulo}>
                {pasoCompletado
                  ? '¡Terminaste los pasos!'
                  : retoActual.pasos[pasoActual].titulo}
              </Text>
              <TouchableOpacity style={styles.oirPasoBtn} onPress={escucharPaso}>
                <Text style={styles.oirPasoTexto}>🔊 Escuchar</Text>
              </TouchableOpacity>
            </View>
            {!pasoCompletado ? (
              <>
                <Text style={styles.pasoOperacion}>
                  {retoActual.pasos[pasoActual].operacion}
                </Text>
                <Text style={styles.pasoExplicacion}>
                  {retoActual.pasos[pasoActual].explicacion}
                </Text>
                <Text style={styles.contadorPasos}>
                  Paso {pasoActual + 1} de {retoActual.pasos.length}
                </Text>
              </>
            ) : (
              <View style={styles.respuestaFinalCard}>
                <Text style={styles.respuestaFinalEtiqueta}>Respuesta final</Text>
                <Text style={styles.respuestaFinalValor}>{retoActual.respuesta}</Text>
                <Text style={styles.pasoExplicacion}>
                  Ahora responde para comprobar lo que aprendiste.
                </Text>
              </View>
            )}
            <View style={styles.navegacionPasos}>
              <TouchableOpacity style={styles.pasoAnteriorBtn} onPress={retrocederPaso}>
                <Text style={styles.pasoNavTexto}>← Anterior</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pasoSiguienteBtn} onPress={avanzarPaso}>
                <Text style={styles.pasoNavTexto}>
                  {pasoCompletado
                    ? 'Ir a responder'
                    : pasoActual === retoActual.pasos.length - 1
                    ? 'Terminar pasos →'
                    : 'Siguiente paso →'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {mostrarOpciones && (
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
        )}

        <TouchableOpacity
          style={styles.siguienteBtn}
          onPress={() => cargarReto(filtroActivo, retoActual.id)}
        >
          <Text style={styles.siguienteTexto}>↻ Siguiente reto</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9E6' },
  scrollContent: { padding: 20, paddingTop: 24, paddingBottom: 40 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  volverBtn: { backgroundColor: '#FFFFFF', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: '#FFE0B2' },
  volverTexto: { fontSize: 15, fontWeight: '800', color: '#E65100' },
  progresoBadge: { backgroundColor: '#FFF3E0', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: '#FFB74D' },
  progresoTexto: { fontSize: 15, fontWeight: '800', color: '#E65100' },
  zorroCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 24, padding: 14, marginBottom: 16, borderWidth: 2, borderColor: '#FFE0B2', elevation: 3 },
  avatarContainer: { width: 68, height: 74, borderRadius: 20, backgroundColor: '#FFF3E0', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  zorroEmoji: { fontSize: 36 },
  escucharTag: { fontSize: 11, fontWeight: '800', color: '#E65100', marginTop: 2 },
  globoTexto: { flex: 1 },
  zorroNombre: { fontSize: 12, fontWeight: '700', color: '#E65100', marginBottom: 2 },
  zorroMensaje: { fontSize: 14, fontWeight: '600', color: '#37474F', lineHeight: 20 },
  celebracionBanner: { backgroundColor: '#E8F5E9', borderColor: '#66BB6A', borderWidth: 2, borderRadius: 18, padding: 12, marginBottom: 16, alignItems: 'center' },
  celebracionTexto: { fontSize: 15, fontWeight: '800', color: '#2E7D32', textAlign: 'center' },
  filtrosRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  filtroBtn: { flex: 1, backgroundColor: '#FFFFFF', paddingVertical: 12, borderRadius: 16, alignItems: 'center', borderWidth: 2, borderColor: '#FFE0B2' },
  filtroBtnActivo: { backgroundColor: '#FF9800', borderColor: '#E65100' },
  filtroTexto: { fontSize: 14, fontWeight: '800', color: '#E65100' },
  filtroTextoActivo: { color: '#FFFFFF' },
  retoCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 22, alignItems: 'center', borderWidth: 3, marginBottom: 16, elevation: 3 },
  retoTipo: { fontSize: 13, fontWeight: '800', color: '#546E7A', textTransform: 'uppercase', marginBottom: 8 },
  expresionGrande: { fontSize: 30, fontWeight: '900', textAlign: 'center' },
  problemaTexto: { fontSize: 18, fontWeight: '800', textAlign: 'center', lineHeight: 26 },
  modosResolucionCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 18, borderWidth: 2, borderColor: '#FFE0B2', gap: 12, marginBottom: 16 },
  modosTitulo: { fontSize: 16, fontWeight: '800', color: '#263238', textAlign: 'center' },
  aprenderBtn: { backgroundColor: '#26A69A', paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  resolverBtn: { backgroundColor: '#42A5F5', paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  modoBtnTexto: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  pasosCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 18, borderWidth: 2, borderColor: '#B2DFDB', marginBottom: 16 },
  pasosEncabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8 },
  pasosTitulo: { flex: 1, fontSize: 16, fontWeight: '900', color: '#00695C' },
  oirPasoBtn: { backgroundColor: '#E0F2F1', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12 },
  oirPasoTexto: { fontSize: 12, fontWeight: '800', color: '#00695C' },
  pasoOperacion: { fontSize: 22, fontWeight: '900', color: '#263238', textAlign: 'center', marginVertical: 8 },
  pasoExplicacion: { fontSize: 14, fontWeight: '600', color: '#37474F', textAlign: 'center', lineHeight: 20 },
  contadorPasos: { fontSize: 12, fontWeight: '800', color: '#78909C', textAlign: 'center', marginTop: 10 },
  respuestaFinalCard: { backgroundColor: '#E8F5E9', borderRadius: 16, padding: 14, alignItems: 'center', marginVertical: 6 },
  respuestaFinalEtiqueta: { fontSize: 12, fontWeight: '800', color: '#2E7D32', textTransform: 'uppercase' },
  respuestaFinalValor: { fontSize: 32, fontWeight: '900', color: '#1B5E20', marginVertical: 4 },
  navegacionPasos: { flexDirection: 'row', gap: 10, marginTop: 14 },
  pasoAnteriorBtn: { flex: 1, backgroundColor: '#ECEFF1', paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  pasoSiguienteBtn: { flex: 1, backgroundColor: '#FF9800', paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  pasoNavTexto: { fontSize: 14, fontWeight: '800', color: '#263238' },
  opcionesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 16 },
  opcionCard: { width: '48%', borderRadius: 20, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  opcionTexto: { fontSize: 26, fontWeight: '900', color: '#FFFFFF' },
  siguienteBtn: { backgroundColor: '#FF9800', paddingVertical: 15, borderRadius: 18, alignItems: 'center' },
  siguienteTexto: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
});
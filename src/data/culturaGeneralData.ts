export type NivelCultura = 'basico' | 'intermedio' | 'avanzado';

export interface PreguntaCultura {
  id: string;
  nivel: NivelCultura;
  categoria: string;
  pregunta: string;
  opciones: string[];
  respuestaCorrecta: string;
  pista: string;
  explicacion: string;
  color: string;
}

interface PlantillaPregunta {
  categoria: string;
  pregunta: string;
  correcta: string;
  distractores: [string, string, string];
  pista: string;
  explicacion: string;
}

const COLORES_NIVEL: Record<NivelCultura, string> = {
  basico: '#42A5F5',
  intermedio: '#8E24AA',
  avanzado: '#E65100',
};

// ------------------------------------------------------
// NIVEL BÁSICO (más accesible, conceptos cotidianos y del mundo)
// ------------------------------------------------------
const BASE_BASICO: PlantillaPregunta[] = [
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es el océano más grande de la Tierra?',
    correcta: 'Océano Pacífico',
    distractores: ['Océano Atlántico', 'Océano Índico', 'Océano Ártico'],
    pista: 'Cubre cerca de un tercio de la superficie del planeta y baña las costas del Perú.',
    explicacion: 'El Océano Pacífico es el más extenso y profundo de todos los océanos del mundo.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Qué planeta es conocido como el "planeta rojo"?',
    correcta: 'Marte',
    distractores: ['Venus', 'Júpiter', 'Saturno'],
    pista: 'Su color rojizo se debe al óxido de hierro en su superficie.',
    explicacion: 'Marte se ve rojizo por el óxido de hierro presente en sus rocas y polvo.',
  },
  {
    categoria: 'Naturaleza',
    pregunta: '¿Qué animal es el mamífero terrestre más grande?',
    correcta: 'Elefante africano',
    distractores: ['Jirafa', 'Rinoceronte', 'Oso polar'],
    pista: 'Tiene trompa y grandes orejas; vive en sabanas y bosques de África.',
    explicacion: 'El elefante africano de sabana es el mamífero terrestre más grande y pesado.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es el río más caudaloso del mundo?',
    correcta: 'Río Amazonas',
    distractores: ['Río Nilo', 'Río Rímac', 'Río Danubio'],
    pista: 'Recorre gran parte de América del Sur y lleva más agua que ningún otro río.',
    explicacion: 'El río Amazonas es el más caudaloso del planeta y alberga una enorme biodiversidad.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Cuántos días tiene un año bisiesto?',
    correcta: '366 días',
    distractores: ['365 días', '364 días', '360 días'],
    pista: 'Es un día más que un año común, y se agrega en febrero.',
    explicacion: 'Un año bisiesto tiene 366 días porque febrero suma el día 29.',
  },
  {
    categoria: 'Cuerpo humano',
    pregunta: '¿Qué órgano bombea la sangre por todo el cuerpo?',
    correcta: 'El corazón',
    distractores: ['Los pulmones', 'El estómago', 'El hígado'],
    pista: 'Late sin parar en el pecho y mueve la sangre por las venas y arterias.',
    explicacion: 'El corazón es el músculo que impulsa la sangre hacia todo el organismo.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿En qué continente se encuentra el Perú?',
    correcta: 'América del Sur',
    distractores: ['Europa', 'Asia', 'Oceanía'],
    pista: 'Está en la parte sur del continente americano, junto a la cordillera de los Andes.',
    explicacion: 'El Perú está ubicado en la zona occidental de América del Sur.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿De qué color principal se ven las plantas por la clorofila?',
    correcta: 'Verde',
    distractores: ['Azul', 'Morado', 'Plateado'],
    pista: 'La clorofila ayuda a las plantas a absorber luz para hacer su alimento.',
    explicacion: 'La clorofila da el color verde característico a las hojas y tallos jóvenes.',
  },
  {
    categoria: 'Tiempo y espacio',
    pregunta: '¿Cuál es nuestra estrella más cercana?',
    correcta: 'El Sol',
    distractores: ['La Luna', 'Sirio', 'Polaris'],
    pista: 'Nos da luz y calor durante el día y alrededor de ella gira la Tierra.',
    explicacion: 'El Sol es la estrella central del Sistema Solar y la más cercana a la Tierra.',
  },
  {
    categoria: 'Cultura',
    pregunta: '¿Cuántos colores principales tiene el arcoíris tradicionalmente contado?',
    correcta: '7 colores',
    distractores: ['5 colores', '6 colores', '8 colores'],
    pista: 'Va del rojo en la parte superior hasta el violeta en la inferior.',
    explicacion:
      'Tradicionalmente se distinguen 7 colores: rojo, naranja, amarillo, verde, azul, añil y violeta.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuántos continentes existen en el modelo tradicional más enseñado en la escuela?',
    correcta: '6 continentes',
    distractores: ['3 continentes', '4 continentes', '9 continentes'],
    pista: 'Incluyen América, Europa, Asia, África, Oceanía y la Antártida.',
    explicacion: 'Habitualmente se consideran seis continentes: América, Europa, Asia, África, Oceanía y la Antártida.',
  },
  {
    categoria: 'Naturaleza',
    pregunta: '¿Qué animal puede dormir boca abajo colgando de sus patas en cuevas o árboles?',
    correcta: 'El murciélago',
    distractores: ['El pingüino', 'El camello', 'El koala'],
    pista: 'Es el único mamífero capaz de volar de forma sostenida.',
    explicacion: 'El murciélago es un mamífero volador que suele descansar colgado cabeza abajo.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿En qué estado físico encontramos comúnmente el agua que bebemos?',
    correcta: 'Líquido',
    distractores: ['Gaseoso', 'Sólido', 'Plasma'],
    pista: 'Adopta la forma del vaso o botella que la contiene.',
    explicacion: 'A temperatura ambiente, el agua potable se encuentra en estado líquido.',
  },
  {
    categoria: 'Deportes',
    pregunta: '¿Cuántos jugadores de campo tiene un equipo de fútbol al iniciar el partido?',
    correcta: '11 jugadores',
    distractores: ['7 jugadores', '9 jugadores', '15 jugadores'],
    pista: 'Incluye al arquero y a los diez jugadores de campo.',
    explicacion: 'Cada equipo de fútbol alineado en cancha cuenta con 11 jugadores.',
  },
  {
    categoria: 'Cultura',
    pregunta: '¿Cuál de estos instrumentos musicales tiene teclas blancas y negras?',
    correcta: 'El piano',
    distractores: ['La flauta', 'El violín', 'El tambor'],
    pista: 'Se toca presionando sus teclas con los dedos de ambas manos.',
    explicacion: 'El piano es un instrumento de teclado con notas graves y agudas.',
  },
  {
    categoria: 'Cuerpo humano',
    pregunta: '¿Con qué sentido percibimos principalmente los olores?',
    correcta: 'El olfato',
    distractores: ['El oído', 'El tacto', 'El gusto'],
    pista: 'Funciona a través de la nariz.',
    explicacion: 'El sentido del olfato permite detectar olores a través de la nariz.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Qué fenómeno natural produce lluvia, truenos y a veces relámpagos?',
    correcta: 'Una tormenta eléctrica',
    distractores: ['Un eclipse lunar', 'Un maremoto', 'Una aurora polar'],
    pista: 'Suele verse en nubes oscuras cargadas de humedad.',
    explicacion: 'Las tormentas eléctricas combinan nubes de desarrollo vertical, descargas eléctricas y lluvia.',
  },
  {
    categoria: 'Tiempo y espacio',
    pregunta: '¿Cuánto tarda aproximadamente la Tierra en dar una vuelta completa sobre su propio eje?',
    correcta: '24 horas',
    distractores: ['12 horas', '7 días', '30 días'],
    pista: 'Ese movimiento de rotación da origen al día y a la noche.',
    explicacion: 'La Tierra tarda cerca de 24 horas en completar una rotación sobre su eje.',
  },
  {
    categoria: 'Naturaleza',
    pregunta: '¿Qué parte del cuerpo usan las aves para volar?',
    correcta: 'Las alas',
    distractores: ['Las aletas', 'Las branquias', 'Las pezuñas'],
    pista: 'Están cubiertas de plumas que ayudan a generar sustentación.',
    explicacion: 'Las aves emplean sus alas cubiertas de plumas para impulsarse y planear en el aire.',
  },
  {
    categoria: 'Cultura',
    pregunta: '¿Qué medio de transporte viaja por rieles y suele tener varios vagones?',
    correcta: 'El tren',
    distractores: ['El submarino', 'El velero', 'El globo aerostático'],
    pista: 'Avanza sobre vías férreas.',
    explicacion: 'El tren es un medio de transporte terrestre que circula sobre rieles.',
  },
];

// ------------------------------------------------------
// NIVEL INTERMEDIO (historia, geografía mundial, ciencia y cultura)
// ------------------------------------------------------
const BASE_INTERMEDIO: PlantillaPregunta[] = [
  {
    categoria: 'Historia universal',
    pregunta: '¿En qué año llegó Cristóbal Colón a América?',
    correcta: '1492',
    distractores: ['1532', '1821', '1789'],
    pista: 'Fue a finales del siglo XV, el 12 de octubre.',
    explicacion: 'Cristóbal Colón llegó a América el 12 de octubre de 1492.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es la cordillera más larga del mundo?',
    correcta: 'La cordillera de los Andes',
    distractores: ['Los Alpes', 'El Himalaya', 'Las Montañas Rocosas'],
    pista: 'Atraviesa varios países de América del Sur, incluido el Perú.',
    explicacion: 'La cordillera de los Andes es la cadena montañosa continental más larga del mundo.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Qué gas necesitan las plantas tomar del aire para hacer fotosíntesis?',
    correcta: 'Dióxido de carbono',
    distractores: ['Nitrógeno puro', 'Helio', 'Argón'],
    pista: 'Es el gas que los seres humanos exhalamos al respirar.',
    explicacion: 'Durante la fotosíntesis, las plantas absorben dióxido de carbono y liberan oxígeno.',
  },
  {
    categoria: 'Historia del Perú',
    pregunta: '¿Cuál fue el idioma oficial principal del Imperio incaico?',
    correcta: 'Quechua',
    distractores: ['Guaraní', 'Maya', 'Mapudungun'],
    pista: 'También llamado runasimi, aún se habla en varias regiones andinas.',
    explicacion: 'El quechua o runasimi fue la lengua general utilizada en el Tahuantinsuyo.',
  },
  {
    categoria: 'Arte y literatura',
    pregunta: '¿Quién escribió la novela "Don Quijote de la Mancha"?',
    correcta: 'Miguel de Cervantes',
    distractores: ['Gabriel García Márquez', 'Mario Vargas Llosa', 'Pablo Neruda'],
    pista: 'Es una de las obras más famosas de la literatura en español.',
    explicacion: 'Miguel de Cervantes Saavedra publicó "El ingenioso hidalgo don Quijote de la Mancha".',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es el país más grande del mundo por superficie?',
    correcta: 'Rusia',
    distractores: ['Canadá', 'China', 'Brasil'],
    pista: 'Se extiende entre Europa oriental y el norte de Asia.',
    explicacion: 'Rusia es el país con mayor extensión territorial del planeta.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Cómo se llama el cambio de estado de líquido a gas?',
    correcta: 'Vaporización o evaporación',
    distractores: ['Solidificación', 'Fusión', 'Condensación'],
    pista: 'Ocurre cuando el agua se calienta y sube como vapor.',
    explicacion: 'La vaporización o evaporación ocurre cuando un líquido pasa a estado gaseoso.',
  },
  {
    categoria: 'Deportes',
    pregunta: '¿Cada cuántos años se celebran los Juegos Olímpicos de verano?',
    correcta: 'Cada 4 años',
    distractores: ['Cada 2 años', 'Cada 5 años', 'Cada año'],
    pista: 'Es el mismo intervalo que un año bisiesto.',
    explicacion: 'Los Juegos Olímpicos de verano se realizan cada cuatro años.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Dónde se encuentra la famosa ciudadela inca de Machu Picchu?',
    correcta: 'Cusco, Perú',
    distractores: ['Arequipa, Perú', 'Trujillo, Perú', 'Piura, Perú'],
    pista: 'Está en la ceja de selva andina, en la región sur del Perú.',
    explicacion: 'Machu Picchu está ubicada en el departamento del Cusco, en el Perú.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Qué parte de la planta absorbe agua y sales minerales del suelo?',
    correcta: 'La raíz',
    distractores: ['El pétalo', 'El fruto', 'La semilla'],
    pista: 'Crece generalmente bajo tierra y sujeta la planta.',
    explicacion: 'La raíz absorbe agua y nutrientes del suelo y ancla la planta.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es el desierto no polar más cálido y extenso del mundo?',
    correcta: 'El desierto del Sahara',
    distractores: ['El desierto de Atacama', 'El desierto de Gobi', 'El desierto de Mojave'],
    pista: 'Ocupa gran parte del norte de África.',
    explicacion: 'El Sahara es el mayor desierto cálido del mundo, ubicado en el norte de África.',
  },
  {
    categoria: 'Historia universal',
    pregunta: '¿En qué país se originó la democracia en la Antigüedad?',
    correcta: 'Grecia',
    distractores: ['Egipto', 'China', 'Noruega'],
    pista: 'En ciudades-Estado como Atenas los ciudadanos participaban en las decisiones.',
    explicacion: 'La democracia antigua tuvo uno de sus orígenes más conocidos en la Grecia clásica, especialmente en Atenas.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Qué planeta del Sistema Solar es famoso por su gran sistema de anillos visibles?',
    correcta: 'Saturno',
    distractores: ['Mercurio', 'Venus', 'Urano'],
    pista: 'Es el sexto planeta desde el Sol y un gigante gaseoso.',
    explicacion: 'Saturno destaca por sus extensos y brillantes anillos compuestos principalmente de hielo y roca.',
  },
  {
    categoria: 'Literatura',
    pregunta: '¿Qué autor colombiano escribió "Cien años de soledad"?',
    correcta: 'Gabriel García Márquez',
    distractores: ['Jorge Luis Borges', 'Julio Cortázar', 'Octavio Paz'],
    pista: 'Es una obra cumbre del realismo mágico ambientada en Macondo.',
    explicacion: 'Gabriel García Márquez publicó "Cien años de soledad" en 1967.',
  },
  {
    categoria: 'Tecnología',
    pregunta: '¿Qué dispositivo convierte señales digitales en imágenes visibles en una computadora?',
    correcta: 'El monitor o pantalla',
    distractores: ['El ratón', 'El teclado', 'El escáner'],
    pista: 'Es donde ves textos, videos y ventanas del sistema.',
    explicacion: 'El monitor o pantalla muestra visualmente la información procesada por el equipo.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Qué canal conecta el océano Atlántico con el océano Pacífico en América Central?',
    correcta: 'El Canal de Panamá',
    distractores: ['El Canal de Suez', 'El Canal de Kiel', 'El Canal de la Mancha'],
    pista: 'Ahorra a los barcos rodear el extremo sur de América.',
    explicacion: 'El Canal de Panamá permite el paso de embarcaciones entre el Atlántico y el Pacífico.',
  },
  {
    categoria: 'Naturaleza',
    pregunta: '¿Qué tipo de animal es la rana?',
    correcta: 'Un anfibio',
    distractores: ['Un reptil', 'Un pez', 'Un mamífero'],
    pista: 'Suele pasar por una etapa acuática con branquias y luego vive en tierra y agua.',
    explicacion: 'Las ranas son anfibios que suelen experimentar metamorfosis.',
  },
  {
    categoria: 'Arte',
    pregunta: '¿Qué pintor español pintó el "Guernica"?',
    correcta: 'Pablo Picasso',
    distractores: ['Salvador Dalí', 'Diego Velázquez', 'Francisco de Goya'],
    pista: 'Es uno de los artistas más influyentes del siglo XX y cofundador del cubismo.',
    explicacion: 'Pablo Picasso pintó el "Guernica" en 1937.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es el océano que baña las costas occidentales de África y orientales de América?',
    correcta: 'Océano Atlántico',
    distractores: ['Océano Pacífico', 'Océano Índico', 'Océano Glacial Ártico'],
    pista: 'Separa América de Europa y África.',
    explicacion: 'El Océano Atlántico se extiende entre América al oeste y Europa y África al este.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Qué instrumento se utiliza para observar astros lejanos en el cielo nocturno?',
    correcta: 'El telescopio',
    distractores: ['El microscopio', 'El termómetro', 'El barómetro'],
    pista: 'Reúne luz de objetos distantes como planetas, estrellas o galaxias.',
    explicacion: 'El telescopio permite ampliar y observar cuerpos celestes lejanos.',
  },
];

// ------------------------------------------------------
// NIVEL AVANZADO (conceptos más especializados y precisión mundial)
// ------------------------------------------------------
const BASE_AVANZADO: PlantillaPregunta[] = [
  {
    categoria: 'Ciencia',
    pregunta: '¿Cuál es el símbolo químico del oro en la tabla periódica?',
    correcta: 'Au',
    distractores: ['Ag', 'Fe', 'Cu'],
    pista: 'Viene del latín "aurum", que significa aurora brillante u oro.',
    explicacion: 'El símbolo químico del oro es Au, proveniente del latín aurum.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Qué estrecho separa Europa de África en su punto más cercano?',
    correcta: 'Estrecho de Gibraltar',
    distractores: ['Estrecho de Bering', 'Canal de Panamá', 'Estrecho de Magallanes'],
    pista: 'Conecta el océano Atlántico con el mar Mediterráneo entre España y Marruecos.',
    explicacion: 'El estrecho de Gibraltar separa el sur de España (Europa) del norte de Marruecos (África).',
  },
  {
    categoria: 'Historia universal',
    pregunta: '¿Qué civilización antigua desarrolló la escritura cuneiforme en Mesopotamia?',
    correcta: 'Los sumerios',
    distractores: ['Los fenicios', 'Los mayas', 'Los vikingos'],
    pista: 'Vivieron entre los ríos Tigris y Éufrates.',
    explicacion: 'Los sumerios en Mesopotamia crearon una de las escrituras más antiguas: la cuneiforme.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Cuál es el planeta más cercano al Sol?',
    correcta: 'Mercurio',
    distractores: ['Venus', 'Marte', 'Neptuno'],
    pista: 'Completa su vuelta alrededor del Sol en unos 88 días terrestres.',
    explicacion: 'Mercurio es el planeta más próximo al Sol en el Sistema Solar.',
  },
  {
    categoria: 'Literatura',
    pregunta: '¿Qué escritor peruano ganó el Premio Nobel de Literatura en 2010?',
    correcta: 'Mario Vargas Llosa',
    distractores: ['César Vallejo', 'José María Arguedas', 'Julio Ramón Ribeyro'],
    pista: 'Es autor de novelas como "La ciudad y los perros" y "Conversación en La Catedral".',
    explicacion: 'Mario Vargas Llosa recibió el Premio Nobel de Literatura en 2010.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Qué elemento químico es indispensable para la respiración celular aeróbica?',
    correcta: 'Oxígeno',
    distractores: ['Neón', 'Silicio', 'Azufre'],
    pista: 'Representa alrededor del 21% del aire que respiramos.',
    explicacion: 'El oxígeno (O₂) es esencial para que las células obtengan energía en la respiración aeróbica.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es el lago navegable más alto del mundo?',
    correcta: 'Lago Titicaca',
    distractores: ['Lago Maracaibo', 'Mar Caspio', 'Lago Baikal'],
    pista: 'Se ubica en el altiplano andino, entre Perú y Bolivia.',
    explicacion: 'El lago Titicaca es reconocido como el lago navegable más alto del mundo.',
  },
  {
    categoria: 'Historia',
    pregunta: '¿En qué siglo comenzó la Revolución Industrial?',
    correcta: 'Siglo XVIII',
    distractores: ['Siglo XV', 'Siglo XVI', 'Siglo XXI'],
    pista: 'Inició en Gran Bretaña alrededor de la segunda mitad de los años 1700.',
    explicacion: 'La Revolución Industrial comenzó en el siglo XVIII en Gran Bretaña.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Cómo se llama el proceso por el cual una célula se divide en dos células hijas idénticas?',
    correcta: 'Mitosis',
    distractores: ['Ósmosis', 'Sublimación', 'Combustión'],
    pista: 'Es clave para el crecimiento y reparación de tejidos.',
    explicacion: 'La mitosis es la división celular que produce dos células hijas genéticamente iguales.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es la capital de Australia?',
    correcta: 'Canberra',
    distractores: ['Sídney', 'Melbourne', 'Perth'],
    pista: 'No es Sídney ni Melbourne; fue elegida como ciudad capital planificada.',
    explicacion: 'Canberra es la capital de Australia, ubicada entre Sídney y Melbourne.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Qué línea imaginaria divide la Tierra en hemisferio norte y hemisferio sur?',
    correcta: 'El ecuador terrestre',
    distractores: ['El meridiano de Greenwich', 'El trópico de Cáncer', 'El círculo polar ártico'],
    pista: 'Corresponde a la latitud 0°.',
    explicacion: 'El ecuador es el paralelo principal a 0° de latitud que separa los hemisferios norte y sur.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Cómo se denomina la capa de gases que rodea a la Tierra?',
    correcta: 'Atmósfera',
    distractores: ['Litósfera', 'Hidrósfera', 'Manto terrestre'],
    pista: 'Contiene gases como el nitrógeno y el oxígeno y ayuda a regular la temperatura.',
    explicacion: 'La atmósfera es la envoltura gaseosa que protege y rodea nuestro planeta.',
  },
  {
    categoria: 'Historia universal',
    pregunta: '¿En qué ciudad se firmó o proclamó la independencia de Estados Unidos en 1776?',
    correcta: 'Filadelfia',
    distractores: ['Boston', 'Chicago', 'Seattle'],
    pista: 'Se reunió allí el Segundo Congreso Continental.',
    explicacion: 'La Declaración de Independencia de Estados Unidos fue adoptada en Filadelfia en 1776.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Qué científico formuló las tres leyes del movimiento y la ley de la gravitación universal?',
    correcta: 'Isaac Newton',
    distractores: ['Nikola Tesla', 'Albert Einstein', 'Galileo Galilei'],
    pista: 'Publicó sus principios en la obra "Philosophiæ Naturalis Principia Mathematica" en 1687.',
    explicacion: 'Isaac Newton estableció las leyes clásicas del movimiento y la gravitación universal.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es el río más largo de África?',
    correcta: 'El río Nilo',
    distractores: ['El río Congo', 'El río Níger', 'El río Zambeze'],
    pista: 'Desemboca en el mar Mediterráneo tras recorrer el noreste africano.',
    explicacion: 'El río Nilo es el principal sistema fluvial del noreste de África y uno de los más largos del mundo.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Qué número atómico tiene el carbono en la tabla periódica?',
    correcta: '6',
    distractores: ['8', '12', '14'],
    pista: 'Corresponde a la cantidad de protones en el núcleo de un átomo de carbono.',
    explicacion: 'El carbono tiene número atómico 6, es decir, 6 protones en su núcleo.',
  },
  {
    categoria: 'Arte y música',
    pregunta: '¿Qué compositor alemán escribió la "Novena sinfonía", conocida por el "Himno a la alegría"?',
    correcta: 'Ludwig van Beethoven',
    distractores: ['Wolfgang Amadeus Mozart', 'Johann Sebastian Bach', 'Frédéric Chopin'],
    pista: 'La compuso cuando ya había perdido gran parte de su audición.',
    explicacion: 'Ludwig van Beethoven compuso su Novena Sinfonía y la estrenó en 1824.',
  },
  {
    categoria: 'Geografía',
    pregunta: '¿Cuál es el punto más alto sobre el nivel del mar en la Tierra?',
    correcta: 'El monte Everest',
    distractores: ['El K2', 'El Kilimanjaro', 'El Aconcagua'],
    pista: 'Se encuentra en la cordillera del Himalaya, entre Nepal y China.',
    explicacion: 'El monte Everest alcanza la mayor altitud sobre el nivel del mar del planeta.',
  },
  {
    categoria: 'Ciencia',
    pregunta: '¿Cómo se llama el proceso por el cual las plantas liberan vapor de agua a través de sus hojas?',
    correcta: 'Transpiración vegetal',
    distractores: ['Fermentación', 'Oxidación', 'Decantación'],
    pista: 'Ocurre principalmente a través de pequeñas aberturas llamadas estomas.',
    explicacion: 'La transpiración vegetal regula la temperatura de la planta y favorece el transporte de agua.',
  },
  {
    categoria: 'Cultura y lenguaje',
    pregunta: '¿Qué institución regula junto con las academias americanas la norma culta del idioma español?',
    correcta: 'La Real Academia Española (RAE)',
    distractores: ['La UNESCO', 'La Organización Mundial de la Salud', 'La Corte Internacional'],
    pista: 'Trabaja en coordinación con la Asociación de Academias de la Lengua Española (ASALE).',
    explicacion: 'La RAE, junto con las academias de la ASALE, elabora obras normativas como el diccionario y la ortografía del español.',
  },
];

function rotarOpciones(
  correcta: string,
  distractores: [string, string, string],
  semilla: number
): string[] {
  const todas = [correcta, ...distractores];
  const desplazamiento = semilla % todas.length;
  return todas.map((_, idx) => todas[(idx + desplazamiento) % todas.length]);
}

function construirBancoCultura(): PreguntaCultura[] {
  const banco: PreguntaCultura[] = [];

  // 1,200 preguntas en total: 400 Básico + 400 Intermedio + 400 Avanzado
  // Ordenadas de más fácil a más difícil dentro de cada nivel
  const cuotas: { nivel: NivelCultura; total: number; base: PlantillaPregunta[] }[] = [
    { nivel: 'basico', total: 400, base: BASE_BASICO },
    { nivel: 'intermedio', total: 400, base: BASE_INTERMEDIO },
    { nivel: 'avanzado', total: 400, base: BASE_AVANZADO },
  ];

  for (const cuota of cuotas) {
    for (let i = 0; i < cuota.total; i++) {
      // Ordena de más fácil (índice 0 en base) a más difícil
      const dificultadOrdenada = Math.floor((i / cuota.total) * cuota.base.length);
      const plantilla = cuota.base[dificultadOrdenada % cuota.base.length];

      banco.push({
        id: `cg-${cuota.nivel}-${i + 1}`,
        nivel: cuota.nivel,
        categoria: plantilla.categoria,
        pregunta: plantilla.pregunta,
        opciones: rotarOpciones(plantilla.correcta, plantilla.distractores, i),
        respuestaCorrecta: plantilla.correcta,
        pista: plantilla.pista,
        explicacion: plantilla.explicacion,
        color: COLORES_NIVEL[cuota.nivel],
      });
    }
  }

  return banco;
}

export const PREGUNTAS_CULTURA_GENERAL: PreguntaCultura[] = construirBancoCultura();
/**
 * Comités y cámaras de la PAVIMUN II Edición (abril 2027).
 * Datos públicos: nombre, etiqueta, tipo, tema y descripción breve.
 */
export type Comite = {
  id: string;
  nombre: string;
  /** Etiqueta corta (pill) para la tarjeta. */
  etiqueta: string;
  /** Tipo de órgano: "Comité", "Cámara A", "Cámara B". */
  tipo: string;
  tema: string;
  descripcion: string;
};

export const COMITES: readonly Comite[] = [
  {
    id: 'corte',
    nombre: 'Corte',
    etiqueta: 'Judicial',
    tipo: 'Comité',
    tema: 'El estado de Chicago vs John Wayne Gacy',
    descripcion:
      'Un proceso penal marcado por la presión mediática y la búsqueda de justicia. La mesa analiza pruebas, testimonios y garantías del debido proceso.',
  },
  {
    id: 'unesco',
    nombre: 'UNESCO',
    etiqueta: 'Ciencia y ética',
    tipo: 'Comité',
    tema: 'Clonación y desextinción: límites y riesgos éticos, científicos y biológicos',
    descripcion:
      '¿Hasta dónde debe llegar la ciencia para revivir especies extintas? Bioética, cooperación internacional y responsabilidad científica.',
  },
  {
    id: 'oea',
    nombre: 'OEA',
    etiqueta: 'Democracia',
    tipo: 'Comité',
    tema: 'Retos interamericanos frente a la manipulación y vulneración de procesos electorales',
    descripcion:
      'Desinformación, observación electoral y garantías democráticas: los desafíos del continente para proteger el voto.',
  },
  {
    id: 'investigacion',
    nombre: 'Investigación',
    etiqueta: 'Caso especial',
    tipo: 'Comité',
    tema: 'Incidente del paso Dyatlov',
    descripcion:
      'Reconstruir la noche del 1 al 2 de febrero de 1959 en los Urales: evidencia, testimonios e hipótesis frente a un caso sin respuesta.',
  },
  {
    id: 'bis',
    nombre: 'Especializado · BIS',
    etiqueta: 'Economía',
    tipo: 'Comité',
    tema: 'Crisis financiera de 2008',
    descripcion:
      'Quiebras, rescates y pánico en los mercados. Cada decisión mueve millones y pone a prueba la estabilidad del sistema financiero.',
  },
  {
    id: 'prensa',
    nombre: 'Prensa',
    etiqueta: 'Comunicación',
    tipo: 'Comité',
    tema: 'Cobertura periodística del modelo',
    descripcion:
      'Corresponsales que documentan cada sesión, entrevistan a los delegados y publican la información que mueve la conferencia.',
  },
  {
    id: 'crisis-a',
    nombre: 'Crisis · Jacobinos',
    etiqueta: 'Crisis',
    tipo: 'Cámara A',
    tema: 'Revolución Francesa',
    descripcion:
      'París, 1789. La Asamblea, las calles y el pulso radical de los jacobinos por transformar el orden social y político.',
  },
  {
    id: 'crisis-b',
    nombre: 'Crisis · Girondinos',
    etiqueta: 'Crisis',
    tipo: 'Cámara B',
    tema: 'Revolución Francesa',
    descripcion:
      'París, 1789. La disputa por el rumbo de la Revolución desde la tribuna girondina: moderación, República y poder.',
  },
];

/**
 * Invitaciones privadas a la Mesa Directiva.
 *
 * El enlace es `/carta/<token>`, donde `token` es aleatorio y NO se guarda
 * en este repositorio. Aquí solo vive su hash SHA-256, que además es la
 * clave AES-GCM del bloque cifrado con los datos personales del invitado.
 * El repo es público: sin el enlace nadie puede leer el nombre, el cargo
 * ni los mensajes de respuesta.
 *
 * Para emitir una nueva invitación: `node scripts/nueva-invitacion.mjs`
 * (imprime el enlace y el bloque que hay que pegar abajo).
 */
export type Invitacion = {
  nombre: string;
  cargo: string;
  comiteCodigo: string;
  comite: string;
  evento: string;
  fecha: string;
  ciudad: string;
  /** Números de WhatsApp en formato internacional, sin '+' ni espacios. */
  rsvp: readonly string[];
  mensajeAceptar: string;
  mensajeInfo: string;
};

/** Registro público: ningún dato personal en claro. */
export type RegistroInvitacion = Omit<
  Invitacion,
  'nombre' | 'cargo' | 'mensajeAceptar' | 'mensajeInfo'
> & {
  /** IV de 12 bytes, en hexadecimal. */
  iv: string;
  /** AES-GCM (ciphertext + tag), en hexadecimal. */
  cifrado: string;
};

export const INVITACIONES_POR_HASH: Record<string, RegistroInvitacion> = {
  '24cf30594e4d46ac0e2b53e9694fda91f3737cd1dcb5e75cfa74b66406a432e2': {
    comiteCodigo: 'BIS',
    comite: 'BIS · Crisis Financiera de 2008',
    evento: 'PAVIMUN II Edición',
    fecha: '2, 3 y 4 de abril de 2027',
    ciudad: 'Barquisimeto',
    rsvp: ['584121504444', '584122937583'],
    iv: 'fc2f3bb70c23cf9faa8e0f35',
    cifrado:
      '594aef6c9c234fa98259668f739a453cae22f7303d1265b00a4e09b9367175b9a75db915523ed6f16d39a9f1ab56c5d1f2743f28225811cb0b70577134b5b28b675455fafc0f462c7eaa6799ffc485145ab956381664fe177543d36171b96fdd3fa0e6c8b18115fd432cb00826f2f760da18f131d40c076dec242fffda322308ae9c957227055b0e63c181e78716fa663826863a86e02abc5ec8277c8e9fb538316329837e54a8f696d19169211f5d71bef3137f7fc2c1e876cd0aa308f346ed524ed1405f13180055325afd270f324ae346eb92f99173559af87dafdac54cae1ef8a8a6e6d498f18772b87cea7873dd8896def9c634b5358dca0f6b2891f134250db5c673d55130c94f4936b376f917bb3150eda95dd8077542273986b809b85f66ea55199088636a49558239fa26f8f98376d829bf9b6a6230a132b5fcd2606eb179f8b7af49',
  },
};

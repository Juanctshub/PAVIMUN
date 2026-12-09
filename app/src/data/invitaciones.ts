/**
 * Invitaciones privadas a la Mesa Directiva.
 *
 * El enlace es `/carta/<token>`, donde `token` es aleatorio y NO se guarda
 * en este repositorio. Aquí solo vive su hash SHA-256, así que quien lea el
 * código no puede reconstruir la URL de nadie.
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

export const INVITACIONES_POR_HASH: Record<string, Invitacion> = {
  // Santiago Mujica · Co-Vicepresidente · BIS (Crisis Financiera de 2008)
  '24cf30594e4d46ac0e2b53e9694fda91f3737cd1dcb5e75cfa74b66406a432e2': {
    nombre: 'Santiago Mujica',
    cargo: 'Co-Vicepresidente',
    comiteCodigo: 'BIS',
    comite: 'BIS · Crisis Financiera de 2008',
    evento: 'PAVIMUN II Edición',
    fecha: '08 de diciembre de 2026',
    ciudad: 'Barquisimeto',
    rsvp: ['584121504444', '584122937583'],
    mensajeAceptar:
      'Hola, soy Santiago Mujica. Acepto la invitación como Co-Vicepresidente del comité BIS (Crisis Financiera de 2008) de PAVIMUN II Edición.',
    mensajeInfo:
      'Hola, soy Santiago Mujica. Recibí la invitación al comité BIS y quisiera más información antes de responder.',
  },
};

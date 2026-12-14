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
    fecha: '08 de diciembre de 2026',
    ciudad: 'Barquisimeto',
    rsvp: ['584121504444', '584122937583'],
    iv: '110a386bc37254a97206ee2f',
    cifrado:
      '281474cd34a254217848fc90d630bd757798abe34f89ac59eab0fa8229630e466bc342d2aff847c404d2c96c014a4cd5295bd9e4dd305fa1a6f98f2b4b5adb8b62a8ed83e1d8b6cea1cac7ad6299a1bafd0816db1974ae7642f5dc1400aab52f5e76918f369c03fc56322010aad18c76f8396745482c851db0c99188efc65173804ea7c1a5128e25f21b325b6890d1763852ee7aa83cb463ec16db84ca3161276220c4b227c98c9c4235628af45ebc3d58b3e94dfb23903bf7761e17d6e2d198e5e44c1d1fdc484468501e7992f71aaad33f07b07f826ed3a9c55b80f288b374f0e18fd450d27cd06f72d5584494b1722d580755cc2cd4333d97a4de4adff91d3466e93a3963d5c8a14d4ff6396c4dc0d0dafa6d22296e0464ce8ec90c2c25fb210171dcc3cbbf0df070286cdd7a65203e24b852a7e7e3e3f05f90dd32b2eed364f88ec148bf39cebe40038513b5281ab92049fa34771ea8cedde799051d28e29e61b868e8280002b0',
  },
};

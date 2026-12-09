/**
 * Emite una invitación privada nueva.
 *
 *   node scripts/nueva-invitacion.mjs "Nombre Apellido" "Cargo" "CODIGO" "Comité completo"
 *
 * Imprime:
 *   - el enlace privado que se le envía a la persona
 *   - el bloque que hay que pegar en `src/data/invitaciones.ts`
 *
 * El token NO se guarda en el repositorio: solo su hash SHA-256.
 */
import { createHash, randomBytes } from 'node:crypto';

const [nombre, cargo, comiteCodigo, comite] = process.argv.slice(2);

if (!nombre || !cargo || !comiteCodigo) {
  console.error('\nUso: node scripts/nueva-invitacion.mjs "Nombre Apellido" "Cargo" "CODIGO" "Comité completo"\n');
  process.exit(1);
}

const token = randomBytes(16).toString('hex');
const hash = createHash('sha256').update(token.trim().toLowerCase()).digest('hex');
const primerNombre = nombre.trim().split(/\s+/)[0];

const bloque = `  // ${nombre} · ${cargo} · ${comiteCodigo}
  '${hash}': {
    nombre: '${nombre}',
    cargo: '${cargo}',
    comiteCodigo: '${comiteCodigo}',
    comite: '${comite ?? `${comiteCodigo} · PAVIMUN II Edición`}',
    evento: 'PAVIMUN II Edición',
    fecha: '08 de diciembre de 2026',
    ciudad: 'Barquisimeto',
    rsvp: ['584121504444', '584122937583'],
    mensajeAceptar:
      'Hola, soy ${nombre}. Acepto la invitación como ${cargo} del comité ${comiteCodigo} de PAVIMUN II Edición.',
    mensajeInfo:
      'Hola, soy ${nombre}. Recibí la invitación al comité ${comiteCodigo} y quisiera más información antes de responder.',
  },`;

console.log('\nEnlace privado (este es el que se envía):');
console.log(`  https://pavimun.vercel.app/carta/${token}\n`);
console.log('Pega este bloque dentro de INVITACIONES_POR_HASH en src/data/invitaciones.ts:\n');
console.log(bloque);
console.log(`\n(saludo en la carta: "Estimado ${primerNombre}:")\n`);

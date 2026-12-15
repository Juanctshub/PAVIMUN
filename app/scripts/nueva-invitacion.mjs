/**
 * Emite una invitación privada nueva.
 *
 *   node scripts/nueva-invitacion.mjs "Nombre Apellido" "Cargo" "CODIGO" "Comité completo"
 *
 * Imprime:
 *   - el enlace privado que se le envía a la persona
 *   - el bloque que hay que pegar en `src/data/invitaciones.ts`
 *
 * El token NO se guarda en el repositorio: solo su hash SHA-256, que es
 * también la clave AES-GCM de los datos personales. El repo es público,
 * así que el nombre, el cargo y los mensajes viajan cifrados.
 */
import { createHash, createCipheriv, randomBytes } from 'node:crypto';

const [nombre, cargo, comiteCodigo, comite] = process.argv.slice(2);

if (!nombre || !cargo || !comiteCodigo) {
  console.error('\nUso: node scripts/nueva-invitacion.mjs "Nombre Apellido" "Cargo" "CODIGO" "Comité completo"\n');
  process.exit(1);
}

const token = randomBytes(16).toString('hex');
const clave = createHash('sha256').update(token.trim().toLowerCase()).digest();
const hash = clave.toString('hex');
const iv = randomBytes(12);
const comiteCompleto = comite ?? `${comiteCodigo} · PAVIMUN II Edición`;

const privado = {
  nombre: nombre.trim(),
  cargo: cargo.trim(),
  mensajeAceptar: `Hola, soy ${nombre}. Acepto la invitación como ${cargo} del comité ${comiteCodigo} de PAVIMUN II Edición.`,
  mensajeInfo: `Hola, soy ${nombre}. Recibí la invitación al comité ${comiteCodigo} y quisiera más información antes de responder.`,
};

const cipher = createCipheriv('aes-256-gcm', clave, iv);
const cifrado = Buffer.concat([
  cipher.update(JSON.stringify(privado), 'utf8'),
  cipher.final(),
  cipher.getAuthTag(),
]).toString('hex');

const bloque = `  '${hash}': {
    comiteCodigo: '${comiteCodigo}',
    comite: '${comiteCompleto}',
    evento: 'PAVIMUN II Edición',
    fecha: '2, 3 y 4 de abril de 2027',
    ciudad: 'Barquisimeto',
    rsvp: ['584121504444', '584122937583'],
    iv: '${iv.toString('hex')}',
    cifrado: '${cifrado}',
  },`;

console.log('\nEnlace privado (este es el que se envía):');
console.log(`  https://pavimun.vercel.app/carta/${token}\n`);
console.log('Pega este bloque dentro de INVITACIONES_POR_HASH en src/data/invitaciones.ts:\n');
console.log(bloque);
console.log(`\n(saludo en la carta: "Estimado ${nombre.trim().split(/\s+/)[0]}:")\n`);

# PAVIMUN · Guía de marca y sistema de diseño

> **Modelo de Naciones Unidas · Colegio Pablo VI**
> Versión 1.0 · Diciembre 2026 · Aplica a `app/` (sitio principal, II Edición) e `i-edicion/` (archivo I Edición).

---

## 1. Esencia de la marca

**PAVIMUN** es el Modelo de Naciones Unidas del Colegio Pablo VI (Barquisimeto, Venezuela).
La marca debe transmitir **diplomacia, rigor académico y liderazgo joven**, con la solemnidad de una institución educativa y la energía de un evento estudiantil.

**Concepto de diseño:** *anuario diplomático* — editorial, sobrio, con mucho aire, tipografía serif en los titulares, fotografía real y el emblema oficial como protagonista.

**Atributos:** institucional · académico · diplomático · cercano · excelente.

**Lema del colegio:** *Bondad · Ciencia · Paz*.

---

## 2. El emblema

El emblema oficial es **águila + globo + corona de laurel**. **No incluye texto.**

Archivos optimizados en `app/public/brand/` y `i-edicion/public/brand/`:

| Variante | Archivo (256 / 512 / 1024 px) | Uso |
| --- | --- | --- |
| Azul profundo | `pavimun-mark-blue-{size}.webp` | **Marca principal en fondos claros** (navbar, home, staff, favicon) |
| Blanco | `pavimun-mark-white-{size}.webp` | Fondos oscuros (navy/negro) |
| Amarillo | `pavimun-mark-yellow-{size}.webp` | Acento de honor, carta BIS, certificados |
| Color | `pavimun-mark-color-{size}.webp` | Usos alternativos / impresión a color |

Además: `favicon-64.png`, `favicon-180.png` y `og-image.jpg` (1200×630).

### Lockup tipográfico
El nombre se escribe al lado del emblema en **Inter 700**, mayúsculas: **PAVIMUN** (el wordmark no usa serif).
Opcional debajo: `Modelo de Naciones Unidas · Colegio Pablo VI` en Inter.
Playfair Display queda reservada para titulares editoriales, no para el wordmark.

### Reglas de uso
- Área de respeto mínima: **0.5× el ancho del emblema**.
- Tamaño mínimo del emblema en pantalla: **32 px**.
- **No** deformar, rotar, cambiar colores, agregar sombras duras ni poner el emblema sobre fotos sin velo.
- **No** usar el antiguo `pavimun-logo.jpg` (JPG con "PAVI · MODEL UNITED NATIONS" y fondo blanco).
- En fondos oscuros usar Blanco o Amarillo; nunca la versión color con recuadro blanco.
- Sobre fondos claros usar Color (o Azul profundo).

---

## 3. Color

Paleta medida del emblema oficial. Todos los valores viven como tokens CSS y en `design-tokens.json`.

| Token | Hex | Rol |
| --- | --- | --- |
| `--pavi-navy` | `#1A2164` | Primario: titulares, navegación, fondos oscuros |
| `--pavi-navy-deep` | `#12174A` | Fondos oscuros, paneles |
| `--pavi-navy-ink` | `#0B1033` | Fondo más profundo, overlays |
| `--pavi-green` | `#1F7058` | Secundario institucional: enlaces, CTA secundario, anillo |
| `--pavi-green-dark` | `#175A46` | Hover de verde |
| `--pavi-blue` | `#2C5B9E` | Azul medio del laurel; gráficos y bordes |
| `--pavi-sky` | `#6C9BD2` | Detalles sobre oscuro y anillo de foco |
| `--pavi-yellow` | `#F5D50F` | Acento de honor: SOLO sobre fondos oscuros o detalles |
| `--pavi-paper` | `#FAFAF7` | Fondo claro principal |
| `--pavi-cream` | `#EFE9D8` | Papel impreso, tarjetas, certificados |
| `--pavi-ink` | `#141C2E` | Texto principal |
| `--pavi-muted` | `#5B6478` | Texto secundario |
| `--pavi-line` | `#D5D8D6` | Bordes y divisores |

**Reglas**
- No usar hex sueltos en componentes: siempre `bg-pavi-navy`, `text-pavi-ink`, etc.
- Máximo: navy + un acento (green o yellow) + neutros por pantalla.
- El amarillo **nunca** se usa como texto sobre blanco (contraste 1.4:1).
- Contraste mínimo AA (4.5:1) en texto normal:
  - navy sobre paper: 13:1 ✓
  - ink sobre paper: 15:1 ✓
  - green sobre paper: 5.4:1 ✓
  - muted sobre paper: 5.5:1 ✓
  - yellow sobre navy: 9.7:1 ✓
  - sky sobre navy: 4.9:1 ✓

---

## 4. Tipografía

| Uso | Familia | Pesos | Notas |
| --- | --- | --- | --- |
| Titulares / cifras / portadas | **Playfair Display** | 700–900 | `font-display`; serif editorial |
| Cuerpo, UI, botones | **Inter** | 400–800 | `font-sans` (global) |
| Terminales del archivo | mono del sistema | 400–700 | Solo comités técnicos y 404 |

- Escala: `display` clamp(2.75–5rem), `h1` clamp(2.25–3.5rem), `h2` clamp(1.75–2.5rem), `h3` 1.375rem, lead 1.125rem, body 1rem, small 0.875rem, eyebrow 0.75rem (uppercase, tracking 0.18em).
- **Nada de texto funcional menor a 12 px.** Los créditos van en `small` (14 px), no en 8–10 px.
- Interlineado: cuerpo 1.65–1.75; titulares 1.05–1.15.
- Se eliminaron las fuentes cargadas sin uso (Courier Prime, Permanent Marker en el sitio principal).

---

## 5. Espaciado, radios y sombras

- Escala de espaciado: **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 px**.
- Contenedor: `1120 px` máx. (`pavi-container`), gutter fluido.
- Secciones: `py-20 md:py-28`.
- Radios: `sm 6` · `md 10` · `lg 16` · `xl 24` · `pill`. Preferir `md/lg`; evitar todo redondeado a 2rem.
- Sombras: suaves (`0 1px 2px`, `0 8px 24px`, `0 24px 60px` con tinte navy). Sin sombras de colores fuertes.
- Menos vetas de "plantilla IA": sin gradientes en textos, sin orbes blur, sin glassmorphism salvo en contadas excepciones, sin hover-scale en todo.

---

## 6. Movimiento

- Duraciones: 150 ms (micro), 250 ms (UI), 450 ms (entradas grandes).
- Easing: `cubic-bezier(0.22, 1, 0.36, 1)`.
- Reveal en scroll: solo opacidad + 12 px de desplazamiento una vez.
- Splash: máximo **1.5 s** y solo una vez por sesión (`sessionStorage`).
- Sin animaciones infinitas en contenido (ping, bounce, orb). Un indicador de scroll discreto está bien.
- `prefers-reduced-motion`: mostrar todo de inmediato.

---

## 7. Componentes base

- **Header**: transparente sobre hero oscuro; sólido papel/blanco al hacer scroll; logo = emblema color + "PAVIMUN" en Playfair.
- **Footer institucional**: emblema, "U.E. Colegio Pablo VI", lema, enlaces, crédito (`Creado por Samuel Agreda · @fotagreda`).
- **Eyebrow + título + línea**: patrón de encabezado de sección.
- **Card**: `rounded-lg`, borde `line`, sombra `sm`, hover con sombra `md` (sin scale).
- **Botones**: primario navy, secundario outline navy, acento green; radios `md`; foco visible con anillo sky.
- **Badge de edición**: píldora navy/paper `II Edición · Abril 2027`.
- **Comité**: tarjeta con emblema/icono, nombre, tema y enlace. En II Edición habrá una ficha por comité.

---

## 8. Voz y contenido

- Español venezolano formal pero cercano; tuteo respetuoso.
- Unificar: **PAVIMUN** (nunca PAVI en la web), **I Edición · Archivo** / **II Edición · Abril 2027**.
- Correcciones: "Creado por" (no "Creador por"), "Página" con tilde, "I Edición" con tilde.
- Fechas confirmadas: **II Edición: 2, 3 y 4 de abril de 2027** (Barquisimeto, Venezuela). El archivo de la I Edición conserva su fecha histórica.
- Créditos en 14 px, nunca en 8 px.

---

## 9. Accesibilidad

- Contraste AA mínimo; foco visible (`outline` sky 3 px).
- Texto mínimo 12 px; objetivos táctiles ≥ 40 px.
- Alt descriptivo en imágenes con contenido; `alt=""` en decorativas.
- Un solo `h1` por página; jerarquía correcta.
- `prefers-reduced-motion` respetado en todo el sitio.
- El menú cerrado debe quedar fuera del foco (`inert` + `aria-hidden`).

---

## 10. Estructura de archivos

```
raultelodijo/
├─ app/                  Sitio principal · PAVIMUN II Edición
│  └─ public/brand/      Brand kit optimizado (emblema, favicon, OG)
├─ i-edicion/            Proyecto · PAVIMUN I Edición (archivo)
│  └─ public/brand/      Brand kit optimizado
├─ DESIGN.md             Esta guía
└─ design-tokens.json    Tokens (colores, tipografía, espacios, motion)
```

---

## 11. Hoja de ruta del rediseño

1. ✅ Brand kit optimizado + tokens + esta guía.
2. Reemplazar el logo viejo en navegación, splash, favicon, OG y páginas.
3. Rediseñar la Home de II Edición con la línea editorial (menos glass/gradientes, más tipografía y fotografía).
4. Construir las secciones de II Edición: Comités, Cronograma, Reglamentos, Inscripciones, Staff, Sede, Galería, FAQ y Contacto.
5. Auditoría visual responsive (360 / 768 / 1280) y accesibilidad.

import type { CnComponentContract } from "./types";

export const cnButtonContract: CnComponentContract = {
  name: "CnButton",
  source: { file: "src/components/CnButton/CnButton.tsx", type: "CnButtonProps" },
  anatomy: [
    {
      part: "Contenedor",
      description:
        "Superficie del botón: relleno sólido en `contained`, borde en `outlined`, sin borde en `text`.",
      required: true,
    },
    {
      part: "Etiqueta",
      description:
        "Texto de la acción (`children` o `label`). No aparece en el botón de solo ícono.",
      required: false,
    },
    {
      part: "Ícono inicial / final",
      description: "`startIcon` y `endIcon`; un texto se pinta con `CnIcon`.",
      required: false,
    },
    {
      part: "Ícono único",
      description: "Con `iconOnly`, el ícono (`icon` o `children`) ocupa todo el botón cuadrado.",
      required: false,
    },
    {
      part: "Indicador de carga",
      description:
        "Círculo de progreso en la posición de `loadingPosition`; oculto para lectores de pantalla.",
      required: false,
    },
    {
      part: "Tooltip",
      description: "Solo en botón de solo ícono con `tooltip` y `tooltipProps`.",
      required: false,
    },
  ],
  props: {
    children: { description: "Contenido de la etiqueta; si falta, se usa `label`." },
    label: {
      description:
        "Texto de la etiqueta. En solo ícono, es el nombre accesible si no hay `aria-label`.",
    },
    variant: {
      description:
        "Énfasis: `contained` (acción principal), `outlined` o `text` (acciones secundarias).",
      default: '"contained"',
    },
    color: {
      description:
        "Intención: primary, secondary, success, warning, info, error, accent o neutral.",
      default: '"primary"',
    },
    size: { description: "Altura y tipografía: small, medium o large.", default: '"medium"' },
    shape: { description: "Esquinas: rounded, pill o square.", default: '"rounded"' },
    startIcon: { description: "Ícono antes de la etiqueta (nombre de ícono o nodo)." },
    endIcon: { description: "Ícono después de la etiqueta." },
    iconOnly: {
      description:
        "Botón cuadrado solo con ícono; exige nombre accesible (`aria-label` o `label`).",
      default: "false",
    },
    icon: { description: "Ícono del botón de solo ícono; si falta, se usa `children`." },
    loading: {
      description:
        "Muestra el indicador, marca `aria-busy` y bloquea la acción como si estuviera deshabilitado.",
      default: "false",
    },
    loadingPosition: {
      description: "Dónde va el indicador: start, end o center (en lugar del ícono inicial).",
      default: '"center"',
    },
    tooltip: {
      description: "Activa el tooltip del botón de solo ícono (requiere `tooltipProps`).",
      default: "false",
    },
    tooltipProps: { description: "Props del tooltip (`title`, `placement`…) sin `children`." },
    fullWidth: { description: "Ocupa todo el ancho de su contenedor.", default: "false" },
    href: { description: "Convierte el botón en enlace (`<a>`); deshabilitado, no navega." },
    target: { description: "Destino del enlace (solo con `href`)." },
    rel: {
      description: 'Relación del enlace (solo con `href`); usa `noopener` con `target="_blank"`.',
    },
    "aria-label": {
      description: "Nombre accesible explícito; obligatorio en solo ícono si no hay `label`.",
    },
    onClick: { description: "Acción del botón. No se llama si está deshabilitado o cargando." },
    skeleton: {
      description: "Muestra el skeleton del botón con las mismas variantes en lugar del botón.",
      default: "false",
    },
    sx: {
      description: "Estilos adicionales; se combinan con los del componente sin reemplazarlos.",
    },
  },
  states: [
    {
      name: "Reposo",
      description: "Según la variante, con texto e ícono legibles sobre su fondo.",
    },
    { name: "Hover", description: "El fondo cambia un paso para indicar que es accionable." },
    {
      name: "Foco visible",
      description: "Anillo de foco con el rol de foco del tema al navegar con teclado.",
    },
    {
      name: "Presionado",
      description: "Relleno un paso más intenso mientras se mantiene presionado.",
    },
    { name: "Deshabilitado", description: "Opacidad reducida, sin acción; en enlace, no navega." },
    {
      name: "Cargando",
      description: "Indicador de progreso, `aria-busy` y acción bloqueada.",
      prop: "loading",
    },
    {
      name: "Skeleton",
      description: "Bloque de carga con las medidas del botón real.",
      prop: "skeleton",
    },
  ],
  events: [
    {
      prop: "onClick",
      when: "Al hacer clic o activar con teclado, solo si no está deshabilitado ni cargando; recibe el evento del ratón.",
    },
  ],
  keyboard: [
    { keys: "Tab / Mayús + Tab", action: "Mueve el foco al botón y fuera de él." },
    { keys: "Enter", action: "Activa la acción (también en enlace)." },
    { keys: "Espacio", action: "Activa la acción (botón)." },
  ],
  focus:
    "Es un `<button>` o `<a>` nativo: entra en el orden de tabulación y muestra el anillo de foco solo con teclado (`:focus-visible`).",
  accessibility: {
    role: "button (nativo) o link cuando tiene `href`.",
    name: "El texto de la etiqueta; en solo ícono, `aria-label` o `label`.",
    aria: [
      "`aria-busy` mientras `loading`.",
      "`aria-label` en solo ícono.",
      "El indicador de carga lleva `aria-hidden`.",
    ],
    contrast: "Texto e ícono AA (4.5:1) sobre su fondo en reposo y hover, en claro y oscuro.",
  },
  examples: [
    {
      do: "Un solo `contained` primary por grupo de acciones; el resto `outlined` o `text`.",
      dont: "Dos botones `contained` del mismo peso compitiendo por la acción principal.",
    },
    {
      do: 'Botón de solo ícono con `aria-label="Editar"`.',
      dont: "Solo ícono sin nombre accesible: el lector de pantalla anuncia «botón» sin más.",
    },
    {
      do: "`href` para navegar a otra página.",
      dont: "`onClick` con `window.location` para navegar: pierde abrir en pestaña nueva y la semántica de enlace.",
    },
  ],
};

import type { CnComponentContract } from "./types";

export const cnDataTableContract: CnComponentContract = {
  name: "CnDataTable",
  source: { file: "src/components/CnDataTable/CnDataTable.types.ts", type: "CnDataTableProps" },
  anatomy: [
    { part: "Encabezado", description: "`title` y `description` sobre la tabla.", required: false },
    {
      part: "Barra de herramientas",
      description:
        "Búsqueda, columnas, densidad, exportar, copiar, imprimir, pantalla completa y `toolbarActions`.",
      required: false,
    },
    {
      part: "Barra de acciones masivas",
      description: "Aparece al seleccionar filas, con `bulkActions` y el conteo.",
      required: false,
    },
    {
      part: "Encabezados de columna",
      description: "Título, orden, menú de columna (⋮), mover y redimensionar.",
      required: true,
    },
    {
      part: "Fila de filtros",
      description: "Un filtro por columna con `columnFilters`.",
      required: false,
    },
    {
      part: "Filas",
      description:
        "Celdas con formato por tipo de columna; selección, número de fila, tono y acciones por fila.",
      required: true,
    },
    {
      part: "Detalle expandible",
      description: "Contenido bajo cada fila con `renderDetail`.",
      required: false,
    },
    {
      part: "Estado vacío / error",
      description:
        "`emptyTitle`, `emptyDescription`, `emptyIcon`, `emptyAction` o el mensaje de `error`.",
      required: false,
    },
    {
      part: "Paginación",
      description: "Páginas y tamaño de página con `pagination`.",
      required: false,
    },
    {
      part: "Vista de tarjetas",
      description: 'En móvil, cada fila como tarjeta (`mobileLayout="cards"`).',
      required: false,
    },
  ],
  props: {
    data: { description: "Filas a mostrar (en modo servidor, solo la página actual)." },
    columns: {
      description:
        "Definición de columnas: encabezado, acceso al dato, tipo de celda, ancho, orden y filtro.",
    },
    getRowId: {
      description: "Id estable de cada fila; necesario para conservar la selección entre páginas.",
    },
    title: { description: "Título de la tabla." },
    description: { description: "Texto bajo el título." },
    loading: {
      description:
        "Sin datos muestra el skeleton completo; con filas, una barra de progreso sobre ellas y `aria-busy`.",
    },
    skeleton: {
      description: "Muestra siempre el skeleton de la tabla con las mismas columnas y opciones.",
    },
    error: { description: "Mensaje de error en lugar de las filas, anunciado como alerta." },
    toolbarActions: { description: "Acciones a la derecha de la barra (botón «Nuevo»…)." },
    searchable: { description: "Búsqueda en todas las columnas.", default: "true" },
    searchPlaceholder: {
      description: "Texto de ejemplo de la búsqueda.",
      default: '"Buscar en todas las columnas…"',
    },
    columnFilters: { description: "Muestra la fila de filtros por columna.", default: "false" },
    columnToggle: { description: "Menú para mostrar u ocultar columnas.", default: "true" },
    densityToggle: { description: "Selector de densidad en la barra.", default: "true" },
    exportFormats: {
      description: "Formatos de exportación; `false` oculta el botón.",
      default: '["xlsx", "csv", "tsv", "json", "html", "pdf"]',
    },
    copyable: { description: "Copiar las filas al portapapeles.", default: "true" },
    exportFilename: { description: "Nombre base del archivo exportado." },
    fetchAllRows: { description: "En modo servidor, obtiene todas las filas para exportar." },
    hideToolbar: { description: "Oculta la barra de herramientas.", default: "false" },
    sortable: {
      description: "Permite ordenar por columna (Mayús + clic para varias).",
      default: "true",
    },
    defaultSort: { description: "Orden inicial." },
    pagination: { description: "Pagina las filas.", default: "true" },
    pageSize: { description: "Filas por página al iniciar.", default: "10" },
    pageSizeOptions: { description: "Opciones de filas por página.", default: "[10, 25, 50, 100]" },
    selectable: { description: "Casillas para seleccionar filas.", default: "false" },
    selectedIds: { description: "Selección controlada (ids de fila)." },
    onSelectionChange: {
      description: "Recibe los ids y las filas seleccionadas al cambiar la selección.",
    },
    bulkActions: {
      description: "Acciones sobre las filas seleccionadas; pueden pedir confirmación.",
    },
    rowActions: { description: "Acciones por fila (botones o menú)." },
    rowActionsPosition: {
      description: "Columna de acciones al inicio o al final.",
      default: '"end"',
    },
    onRowClick: {
      description:
        "Acción al hacer clic o presionar Enter en una fila; la fila se vuelve enfocable.",
    },
    renderDetail: { description: "Contenido expandible bajo cada fila." },
    getRowTone: {
      description: "Resalta filas con un tono (error, warning, success, info) o un color.",
    },
    rowNumbers: { description: "Columna con el número de fila.", default: "false" },
    selectOnRowClick: {
      description: "Con selección activa, un clic o Espacio en la fila la selecciona.",
      default: "false",
    },
    columnActions: { description: "Menú (⋮) en los encabezados.", default: "true" },
    groupable: { description: "Agrupar filas desde el menú de columna.", default: "true" },
    defaultGrouping: { description: "Columnas agrupadas al iniciar." },
    exportDetail: {
      description:
        "Exporta una fila por cada elemento de detalle, repitiendo los datos de la fila principal.",
    },
    density: {
      description: "Alto de las filas: compact, comfortable o spacious.",
      default: '"comfortable"',
    },
    selectionToggle: {
      description: "Casilla en la barra para mostrar u ocultar la columna de selección.",
      default: "false",
    },
    printable: { description: "Botón «Imprimir».", default: "true" },
    fullscreenToggle: { description: "Botón de pantalla completa.", default: "true" },
    columnReorder: { description: "Reordenar columnas arrastrándolas.", default: "true" },
    columnResize: {
      description: "Redimensionar columnas (doble clic restablece el ancho).",
      default: "true",
    },
    striped: { description: "Filas alternas con fondo distinto.", default: "false" },
    hoverable: { description: "Resalta la fila bajo el puntero.", default: "true" },
    stickyHeader: { description: "Encabezado fijo al desplazar.", default: "false" },
    maxHeight: { description: "Alto máximo con scroll interno (activa encabezado fijo)." },
    mobileLayout: { description: "En móvil: tarjetas o tabla con scroll.", default: '"cards"' },
    persistKey: {
      description:
        "Guarda columnas visibles, densidad, orden y tamaño de página en `localStorage`.",
    },
    serverSide: { description: "Orden, filtros, búsqueda y paginación resueltos por el servidor." },
    emptyTitle: { description: "Título del estado vacío." },
    emptyDescription: { description: "Texto del estado vacío." },
    emptyIcon: { description: "Ícono del estado vacío." },
    emptyAction: { description: "Acción del estado vacío (p. ej. «Crear el primero»)." },
    sx: { description: "Estilos adicionales del contenedor; se combinan con los del componente." },
    className: { description: "Clase CSS del contenedor." },
  },
  states: [
    { name: "Reposo", description: "Encabezados, filas y barra con su densidad." },
    {
      name: "Foco visible",
      description: "Anillo de foco en controles, encabezados ordenables y filas accionables.",
    },
    {
      name: "Fila en hover",
      description: "Fondo resaltado de la fila bajo el puntero.",
      prop: "hoverable",
    },
    {
      name: "Fila seleccionada",
      description: "Fondo de selección y `aria-selected`; aparece la barra de acciones masivas.",
      prop: "selectable",
    },
    {
      name: "Ordenada",
      description:
        "Flecha y `aria-sort` en la columna ordenada; número de prioridad con varias columnas.",
      prop: "sortable",
    },
    { name: "Vacía", description: "Estado vacío con título, descripción, ícono y acción." },
    { name: "Error", description: "Mensaje en lugar de filas con rol `alert`.", prop: "error" },
    {
      name: "Cargando",
      description:
        "Skeleton (primera carga) o barra de progreso con filas atenuadas y `aria-busy`.",
      prop: "loading",
    },
    { name: "Skeleton", description: "Esqueleto con las mismas columnas.", prop: "skeleton" },
    {
      name: "Pantalla completa",
      description: "La tabla ocupa la ventana y conserva su estado.",
      prop: "fullscreenToggle",
    },
  ],
  events: [
    { prop: "onRowClick", when: "Clic en una fila o Enter con la fila enfocada; recibe la fila." },
    { prop: "onSelectionChange", when: "Cada vez que cambia la selección; recibe ids y filas." },
  ],
  keyboard: [
    {
      keys: "Tab / Mayús + Tab",
      action: "Recorre barra, encabezados ordenables, controles de cada fila y paginación.",
    },
    {
      keys: "Enter / Espacio en un encabezado",
      action: "Ordena por esa columna (asc, desc, sin orden).",
    },
    { keys: "Enter en una fila", action: "Ejecuta `onRowClick` cuando la fila es accionable." },
    {
      keys: "Espacio en una fila",
      action: "Selecciona o quita la selección con `selectOnRowClick`.",
    },
    { keys: "Espacio en una casilla", action: "Selecciona la fila o todas las de la página." },
    {
      keys: "Flecha derecha / izquierda en el menú de columna",
      action: "Abre y cierra el submenú de alcance.",
    },
  ],
  focus:
    "Los controles son botones y casillas nativos. Las filas solo entran al orden de tabulación cuando son accionables (`onRowClick` o `selectOnRowClick`).",
  accessibility: {
    role: "table nativa (`<table>`); la barra de agrupación es una región «Agrupación» y el error es `alert`.",
    name: "El título de la tabla; cada casilla tiene «Seleccionar fila N» o «Seleccionar todas las filas de la página».",
    aria: [
      "`aria-sort` en la columna ordenada.",
      "`aria-selected` en filas seleccionables.",
      "`aria-busy` mientras carga.",
      "El redimensionador es `separator` vertical con «Redimensionar <columna>».",
      "El submenú de columna usa `aria-haspopup` y `aria-expanded`.",
    ],
    contrast:
      "Texto de celdas y encabezados AA (4.5:1) y tonos de fila legibles en claro y oscuro.",
  },
  examples: [
    {
      do: "`getRowId` con el id del registro cuando hay selección o paginación de servidor.",
      dont: "Depender del índice: la selección salta de fila al ordenar o cambiar de página.",
    },
    {
      do: "Pocas columnas visibles por defecto y el resto en «Columnas».",
      dont: "Veinte columnas visibles que obligan a desplazarse en horizontal.",
    },
  ],
};

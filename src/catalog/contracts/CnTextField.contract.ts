import type { CnComponentContract } from "./types";

export const cnTextFieldContract: CnComponentContract = {
  name: "CnTextField",
  source: { file: "src/components/CnTextField/CnTextField.tsx", type: "CnTextFieldProps" },
  anatomy: [
    {
      part: "Etiqueta",
      description: "Nombre del campo; con `required` lleva asterisco.",
      required: false,
    },
    {
      part: "Contenedor de entrada",
      description: "Borde o relleno según `variant`; cambia con foco, error y deshabilitado.",
      required: true,
    },
    {
      part: "Entrada",
      description: '`<input>` o `<textarea>` (con `multiline` o `type="textarea"`).',
      required: true,
    },
    {
      part: "Adornos",
      description:
        "Ícono o nodo inicial/final (`startIcon`, `endIcon`, `startAdornment`, `endAdornment`).",
      required: false,
    },
    {
      part: "Botón de limpiar",
      description: "Con `clearable`, cuando hay valor y el campo es editable.",
      required: false,
    },
    {
      part: "Botón de mostrar contraseña",
      description: 'Con `type="password"` y `passwordToggle`.',
      required: false,
    },
    {
      part: "Indicador de carga",
      description: "Círculo de progreso al final con `loading`.",
      required: false,
    },
    {
      part: "Texto de ayuda / error",
      description:
        "`helperText` o el mensaje de validación; con `reserveHelperSpace` el espacio se reserva siempre.",
      required: false,
    },
    {
      part: "Contador",
      description: "Caracteres usados / `maxLength` con `showCounter`.",
      required: false,
    },
    {
      part: "Medidor de fortaleza",
      description: "Barra de fortaleza de contraseña con `showPasswordStrength`.",
      required: false,
    },
  ],
  props: {
    id: { description: "Id del input; si falta se genera uno para ligar etiqueta y ayuda." },
    name: { description: "Nombre del campo en el formulario." },
    label: { description: "Etiqueta visible y nombre accesible del campo." },
    placeholder: { description: "Ejemplo de valor; no sustituye a la etiqueta." },
    helperText: { description: "Ayuda bajo el campo; el error de validación la reemplaza." },
    error: { description: "Fuerza el estado de error (validación externa)." },
    required: { description: "Marca el campo como obligatorio (asterisco y `required` nativo)." },
    disabled: { description: "Desactiva el campo y omite la validación interna." },
    readOnly: { description: "Muestra el valor sin permitir editarlo; sigue siendo enfocable." },
    type: {
      description: "Tipo de entrada: text, email, tel, url, number, search, password o textarea.",
      default: '"text"',
    },
    variant: {
      description: "Estilo del contenedor: outlined, filled o standard.",
      default: '"outlined"',
    },
    size: { description: "Altura: sm, md o lg.", default: '"md"' },
    value: {
      description:
        "Valor controlado (texto o número); se sincroniza aunque el campo tenga el foco.",
    },
    defaultValue: { description: "Valor inicial sin control externo." },
    onChange: { description: "Recibe el valor ya transformado y filtrado (texto) en cada cambio." },
    onBlur: {
      description:
        "Al perder el foco, después de aplicar la transformación; se emite una sola vez.",
    },
    onFocus: { description: "Al recibir el foco." },
    onKeyDown: { description: "Tecla presionada sobre la entrada (p. ej. enviar con Enter)." },
    multiline: { description: "Usa `<textarea>` que crece entre `minRows` y `maxRows`." },
    rows: { description: "Filas fijas del área de texto." },
    minRows: { description: "Filas mínimas del área de texto que crece." },
    maxRows: { description: "Filas máximas antes de mostrar scroll." },
    maxLength: { description: "Límite de caracteres; impide escribir más." },
    showCounter: {
      description: "Muestra el contador de caracteres (con `maxLength`).",
      default: "false",
    },
    clearable: { description: "Muestra el botón «Limpiar» cuando hay valor.", default: "false" },
    onClear: { description: "Se llama después de vaciar el campo con el botón «Limpiar»." },
    passwordToggle: {
      description: "Botón para mostrar u ocultar la contraseña.",
      default: "false",
    },
    passwordVisibleIcon: { description: "Ícono del botón cuando la contraseña está visible." },
    passwordHiddenIcon: { description: "Ícono del botón cuando la contraseña está oculta." },
    showPasswordStrength: {
      description: "Muestra un medidor de fortaleza bajo los campos `password`.",
      default: "false",
    },
    loading: { description: "Muestra un indicador de carga al final del campo.", default: "false" },
    skeleton: {
      description: "Muestra el skeleton del campo (mismas variantes) en lugar del campo.",
      default: "false",
    },
    autoFocus: { description: "Enfoca el campo al montarse." },
    autoComplete: {
      description: "Pista de autocompletado del navegador (`email`, `current-password`…).",
    },
    autoSelect: {
      description: "Selecciona todo el texto al enfocar y devuelve el foco tras limpiar.",
      default: "false",
    },
    startAdornment: { description: "Nodo al inicio de la entrada (prefijo, unidad)." },
    endAdornment: { description: "Nodo al final de la entrada (sufijo, acción)." },
    startIcon: { description: "Nombre de ícono al inicio de la entrada." },
    endIcon: { description: "Nombre de ícono al final de la entrada." },
    transform: {
      description:
        "Transformación del texto: uppercase, lowercase, capitalize, numeric, currency o none.",
      default: '"none"',
    },
    rules: {
      description: "Reglas de validación; también filtran la entrada (p. ej. solo dígitos).",
    },
    formValues: {
      description: "Valores del formulario para reglas que comparan con otros campos.",
    },
    sectionContext: {
      description: "Contexto de la sección del formulario (validación y estado compartidos).",
    },
    validateOnChange: {
      description: "Valida mientras se escribe, con espera de `debounceMs`.",
      default: "true",
    },
    validateOnBlur: { description: "Valida al perder el foco.", default: "true" },
    debounceMs: {
      description: "Espera antes de validar mientras se escribe, en milisegundos.",
      default: "400",
    },
    internalValidation: {
      description:
        "Desactiva la validación interna; las reglas se siguen usando para filtrar la entrada.",
      default: "true",
    },
    reserveHelperSpace: {
      description:
        "Reserva el alto del texto de ayuda para que el formulario no salte al aparecer un error.",
      default: "false",
    },
    sx: { description: "Estilos adicionales del contenedor; se combinan con los del componente." },
    className: { description: "Clase CSS del contenedor." },
    slotProps: { description: "Props para las piezas internas (`input`, `htmlInput`)." },
  },
  states: [
    { name: "Reposo", description: "Borde o relleno del campo con la etiqueta en su lugar." },
    { name: "Hover", description: "El borde se refuerza al pasar el puntero." },
    { name: "Foco visible", description: "Borde y etiqueta con el color de acento del campo." },
    { name: "Con valor", description: "La etiqueta sube; aparece «Limpiar» si `clearable`." },
    {
      name: "Error",
      description: "Borde, etiqueta y texto de ayuda con el color de error; `aria-invalid`.",
      prop: "error",
    },
    {
      name: "Deshabilitado",
      description: "Atenuado, no editable ni enfocable, sin validación interna.",
      prop: "disabled",
    },
    {
      name: "Solo lectura",
      description: "Valor visible y enfocable, no editable.",
      prop: "readOnly",
    },
    {
      name: "Cargando",
      description: "Indicador de progreso al final con nombre «Cargando».",
      prop: "loading",
    },
    {
      name: "Skeleton",
      description: "Bloque de carga con las medidas del campo real.",
      prop: "skeleton",
    },
  ],
  events: [
    { prop: "onChange", when: "En cada cambio, con el valor ya transformado y filtrado (texto)." },
    {
      prop: "onBlur",
      when: "Al perder el foco, después de aplicar `transform`; una sola vez por salida.",
    },
    { prop: "onFocus", when: "Al recibir el foco; recibe el evento." },
    { prop: "onKeyDown", when: "En cada tecla sobre la entrada; recibe el evento." },
    { prop: "onClear", when: "Después de vaciar el campo con el botón «Limpiar»." },
  ],
  keyboard: [
    {
      keys: "Tab / Mayús + Tab",
      action:
        "Entra y sale del campo; después pasa por «Limpiar» y «Mostrar contraseña» si existen.",
    },
    {
      keys: "Enter",
      action:
        "En una línea, envía el formulario con el valor ya transformado; en área de texto, salto de línea.",
    },
    {
      keys: "Enter / Espacio en un botón interno",
      action: "Activa «Limpiar» o «Mostrar/Ocultar contraseña».",
    },
  ],
  focus:
    "La entrada nativa recibe el foco; el contenedor muestra el estado de foco y la etiqueta cambia de color. Con `autoSelect`, el texto se selecciona al enfocar.",
  accessibility: {
    role: "textbox nativo (`<input>`/`<textarea>`); el medidor de fortaleza es `meter`.",
    name: "La etiqueta (`label`), ligada al input por su id.",
    aria: [
      "`aria-invalid` cuando hay error.",
      "Texto de ayuda y error ligados como descripción del input.",
      "«Mostrar contraseña» usa `aria-pressed` y cambia su nombre a «Ocultar contraseña».",
      "El medidor de fortaleza expone `aria-valuenow` y `aria-valuetext`.",
      'El contador se anuncia con `aria-live="polite"`.',
    ],
    contrast:
      "Texto, etiqueta y borde del campo legibles en claro y oscuro: texto AA (4.5:1) y borde 3:1.",
  },
  examples: [
    {
      do: 'Etiqueta visible «Correo» y `placeholder="nombre@empresa.com"`.',
      dont: "Solo `placeholder` sin etiqueta: desaparece al escribir y no da nombre accesible.",
    },
    {
      do: "`reserveHelperSpace` en formularios largos para que los errores no muevan el resto.",
      dont: "Mostrar errores mientras la persona aún escribe la primera vez: valida al salir del campo.",
    },
  ],
};

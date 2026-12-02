/**
 * Contrato de componente (DS-CMP-001): lo que el componente promete más allá de sus tipos. El
 * catálogo dice para qué sirve y cuándo no usarlo; el contrato fija su anatomía, sus props
 * documentadas, estados, eventos, teclado, foco y accesibilidad. La prueba
 * `src/__governance__/component-contract.test.ts` lo compara contra el código real: una prop sin
 * documentar o una prop inventada hace fallar la verificación.
 */
export type CnContractPart = {
  /** Nombre de la parte (p. ej. "Etiqueta", "Ícono inicial"). */
  part: string;
  description: string;
  /** Si la parte aparece siempre o solo con ciertas props. */
  required: boolean;
};

export type CnContractProp = {
  /** Qué hace, en lenguaje de comportamiento. */
  description: string;
  /** Valor por defecto tal como lo aplica el componente (texto libre: `"medium"`, `true`, `[]`). */
  default?: string;
};

export type CnContractState = {
  /** Nombre del estado (reposo, hover, foco visible, deshabilitado, cargando, error…). */
  name: string;
  description: string;
  /** Prop que lo activa, si la hay (debe existir en `props`). */
  prop?: string;
};

export type CnContractEvent = {
  /** Prop de evento (`onClick`, `onChange`…); debe existir en `props`. */
  prop: string;
  /** Cuándo se emite y qué recibe. */
  when: string;
};

export type CnContractKey = {
  /** Teclas (p. ej. "Enter", "Espacio", "Tab", "Escape", "Flechas"). */
  keys: string;
  action: string;
};

export type CnContractExample = {
  /** Uso correcto. */
  do: string;
  /** Uso incorrecto y por qué. */
  dont: string;
};

export type CnComponentContract = {
  /** Nombre del componente; debe tener entrada en el catálogo. */
  name: string;
  /** Archivo y tipo donde viven sus props (rutas relativas al repo). */
  source: { file: string; type: string };
  anatomy: CnContractPart[];
  /** Todas las props propias del componente: ni una más ni una menos que en el código. */
  props: Record<string, CnContractProp>;
  states: CnContractState[];
  events: CnContractEvent[];
  keyboard: CnContractKey[];
  /** Cómo recibe y muestra el foco. */
  focus: string;
  accessibility: {
    /** Rol que expone (nativo o ARIA). */
    role: string;
    /** De dónde sale su nombre accesible. */
    name: string;
    /** Atributos ARIA que gestiona y cuándo. */
    aria: string[];
    /** Requisito de contraste que cumple (claro y oscuro). */
    contrast: string;
  };
  examples: CnContractExample[];
};

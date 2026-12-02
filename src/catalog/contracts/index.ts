import { cnButtonContract } from "./CnButton.contract";
import { cnDataTableContract } from "./CnDataTable.contract";
import { cnTextFieldContract } from "./CnTextField.contract";
import type { CnComponentContract } from "./types";

export type * from "./types";

/**
 * Contratos de componente (DS-CMP-001). Piloto: botón, campo de texto y tabla. Al agregar uno,
 * regístralo aquí; la prueba de gobierno lo compara contra el código.
 */
export const CN_CONTRACTS: CnComponentContract[] = [
  cnButtonContract,
  cnTextFieldContract,
  cnDataTableContract,
];

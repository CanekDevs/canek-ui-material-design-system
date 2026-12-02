import { existsSync } from "node:fs";
import { join } from "node:path";
import type { CnComponentContract } from "./types";
import type { OwnProp } from "./own-props";

/**
 * Compara un contrato con las props reales del componente y devuelve la lista de problemas
 * (vacía si el contrato se cumple).
 */
export const checkContract = (
  contract: CnComponentContract,
  own: OwnProp[],
  catalogNames: string[],
): string[] => {
  const problems: string[] = [];
  const where = (text: string) => problems.push(`${contract.name}: ${text}`);
  const ownNames = own.map((prop) => prop.name);
  const documented = Object.keys(contract.props);

  if (!catalogNames.includes(contract.name)) where("no tiene entrada en el catálogo");
  if (!existsSync(join(process.cwd(), contract.source.file)))
    where(`no existe ${contract.source.file}`);

  for (const name of ownNames.filter((prop) => !documented.includes(prop)))
    where(`prop sin documentar en el contrato: ${name}`);
  for (const name of documented.filter((prop) => !ownNames.includes(prop)))
    where(`prop inventada (no existe en ${contract.source.type}): ${name}`);
  for (const [name, prop] of Object.entries(contract.props))
    if (!prop.description.trim()) where(`la prop ${name} no tiene descripción`);

  const events = contract.events.map((event) => event.prop);
  for (const name of events) {
    if (!/^on[A-Z]/.test(name)) where(`el evento ${name} no empieza con on`);
    if (!documented.includes(name)) where(`el evento ${name} no está entre las props`);
  }
  for (const name of ownNames.filter((prop) => /^on[A-Z]/.test(prop) && !events.includes(prop)))
    where(`la prop ${name} es un evento y no está en events`);

  for (const state of contract.states)
    if (state.prop && !documented.includes(state.prop))
      where(`el estado «${state.name}» usa la prop ${state.prop}, que no existe`);
  const stateNames = contract.states.map((state) => state.name);
  if (new Set(stateNames).size !== stateNames.length) where("hay estados repetidos");
  for (const required of ["Reposo", "Foco visible"])
    if (!stateNames.includes(required)) where(`falta el estado «${required}»`);
  if (documented.includes("disabled") && !stateNames.includes("Deshabilitado"))
    where("falta el estado «Deshabilitado»");
  if (documented.includes("loading") && !stateNames.includes("Cargando"))
    where("falta el estado «Cargando»");
  if (documented.includes("error") && !stateNames.includes("Error"))
    where("falta el estado «Error»");
  if (documented.includes("skeleton") && !stateNames.includes("Skeleton"))
    where("falta el estado «Skeleton»");

  if (!contract.anatomy.some((part) => part.required))
    where("la anatomía no tiene ninguna parte obligatoria");
  if (!contract.keyboard.length) where("falta el comportamiento de teclado");
  if (!contract.focus.trim()) where("falta cómo recibe el foco");
  if (!contract.accessibility.role.trim() || !contract.accessibility.name.trim())
    where("falta el rol o el nombre accesible");
  if (!contract.examples.length) where("falta al menos un ejemplo correcto/incorrecto");
  return problems;
};

import { describe, expect, it } from "vitest";
import { CN_CATALOG } from "../catalog";
import { CN_CONTRACTS } from "../catalog/contracts";
import { checkContract } from "../catalog/contracts/check";
import { ownProps } from "../catalog/contracts/own-props";

/*
 * Contrato de componente (DS-CMP-001): cada contrato registrado en src/catalog/contracts debe
 * coincidir con el código real. Una prop sin documentar o una prop inventada hace fallar la prueba.
 */
const catalogNames = CN_CATALOG.map((entry) => entry.name);
const PILOT = ["CnButton", "CnTextField", "CnDataTable"];

describe("contratos de componente", () => {
  it("el piloto tiene contrato", () => {
    expect(
      PILOT.filter((name) => !CN_CONTRACTS.some((contract) => contract.name === name)),
    ).toEqual([]);
  });

  it.each(CN_CONTRACTS.map((contract) => [contract.name, contract] as const))(
    "%s cumple su contrato contra el código",
    (_name, contract) => {
      const own = ownProps(contract.source.file, contract.source.type);
      expect(own.length).toBeGreaterThan(0);
      expect(checkContract(contract, own, catalogNames)).toEqual([]);
    },
  );

  describe("rechaza un contrato que no coincide con el código", () => {
    const button = CN_CONTRACTS.find((contract) => contract.name === "CnButton")!;
    const own = ownProps(button.source.file, button.source.type);

    it("una prop inventada", () => {
      const invented = {
        ...button,
        props: { ...button.props, rounded: { description: "Esquinas redondas." } },
      };
      expect(checkContract(invented, own, catalogNames).join("\n")).toMatch(
        /prop inventada .*: rounded/,
      );
    });

    it("una prop real sin documentar", () => {
      const { loading: _omitted, ...rest } = button.props;
      expect(checkContract({ ...button, props: rest }, own, catalogNames).join("\n")).toMatch(
        /prop sin documentar en el contrato: loading/,
      );
    });

    it("un evento que no está en events", () => {
      expect(checkContract({ ...button, events: [] }, own, catalogNames).join("\n")).toMatch(
        /onClick es un evento/,
      );
    });

    it("un estado obligatorio que falta", () => {
      const states = button.states.filter((state) => state.name !== "Cargando");
      expect(checkContract({ ...button, states }, own, catalogNames).join("\n")).toMatch(
        /falta el estado «Cargando»/,
      );
    });
  });
});

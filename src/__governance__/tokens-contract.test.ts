import { describe, expect, it } from "vitest";
import {
  flatten,
  loadContract,
  satisfies,
  validateContract,
  type Contract,
} from "../../scripts/tokens/dtcg.mjs";
import { validateSchema } from "../../scripts/tokens/json-schema.mjs";

/*
 * Contratos DS-TOK-001 (tokens) y DS-THM-001 (temas). Los archivos de tokens/ están en formato
 * DTCG 2025.10 y deben cumplir schemas/*.schema.json más las reglas semánticas de
 * scripts/tokens/dtcg.mjs. El build también los valida y falla si no se cumplen.
 */
const contract = loadContract(process.cwd());
const clone = (): Contract => structuredClone(contract);
const firstTheme = (c: Contract) => c.themes[0];
const modeTree = (c: Contract, mode: string) =>
  firstTheme(c).modes[mode] as { sys: { color: Record<string, unknown> } };
const coreRef = (c: Contract) =>
  (c.files.core as { ref: Record<string, Record<string, Record<string, unknown>>> }).ref;

describe("contrato de tokens y temas", () => {
  it("los archivos actuales cumplen el contrato", () => {
    expect(validateContract(contract)).toEqual([]);
  });

  it("todos los tokens están tipados y hay al menos un tema con claro y oscuro", () => {
    const tokens = [...flatten(contract.files.core), ...flatten(contract.files.sys)];
    expect(tokens.length).toBeGreaterThan(300);
    expect(tokens.filter(({ token }) => !token.$type)).toEqual([]);
    expect(firstTheme(contract).manifest.modes).toEqual(expect.arrayContaining(["light", "dark"]));
  });

  describe("rechaza lo que rompe el contrato", () => {
    const errorsAfter = (mutate: (c: Contract) => void) => {
      const c = clone();
      mutate(c);
      return validateContract(c).join("\n");
    };

    it("una propiedad inventada en un token", () => {
      expect(
        errorsAfter((c) => {
          coreRef(c).color["brand-700"].$valor = "#000000";
        }),
      ).toMatch(/propiedad no permitida/);
    });

    it("un alias a un token que no existe", () => {
      expect(
        errorsAfter((c) => {
          modeTree(c, "dark").sys.color.primary = {
            $type: "color",
            $value: "{ref.color.inventado}",
          };
        }),
      ).toMatch(/\{ref\.color\.inventado\}, que no existe/);
    });

    it("un alias a un token de otro tipo", () => {
      expect(
        errorsAfter((c) => {
          modeTree(c, "light").sys.color.primary = { $type: "color", $value: "{ref.space.0-5}" };
        }),
      ).toMatch(/de tipo dimension/);
    });

    it("un color cuyo hex no coincide con sus componentes", () => {
      expect(
        errorsAfter((c) => {
          (coreRef(c).color["brand-700"].$value as { hex: string }).hex = "#ffffff";
        }),
      ).toMatch(/hex #ffffff distinto/);
    });

    it("un rol que falta en un modo", () => {
      expect(
        errorsAfter((c) => {
          delete modeTree(c, "dark").sys.color.primary;
        }),
      ).toMatch(/faltan roles sys\.color\.primary/);
    });

    it("un tema que intenta definir algo fuera de los roles de color", () => {
      expect(
        errorsAfter((c) => {
          (modeTree(c, "light").sys as Record<string, unknown>).shape = {
            "corner-md": { $type: "dimension", $value: { value: 2, unit: "px" } },
          };
        }),
      ).toMatch(/fuera de sys\.color/);
    });

    it("un tema incompatible con la versión del núcleo", () => {
      expect(
        errorsAfter((c) => {
          firstTheme(c).manifest.compatibleCore = ">=9.0.0 <10.0.0";
        }),
      ).toMatch(/no admite el núcleo/);
    });

    it("un modo declarado sin archivo", () => {
      expect(
        errorsAfter((c) => {
          firstTheme(c).manifest.modes = ["light", "dark", "contrast" as never];
        }),
      ).toMatch(/contrast/);
    });

    it("un alias circular", () => {
      expect(
        errorsAfter((c) => {
          coreRef(c).color["brand-700"].$value = "{ref.color.brand-primary}";
        }),
      ).toMatch(/alias circular/);
    });
  });

  it("los rangos de compatibilidad se evalúan con semver", () => {
    expect(satisfies("0.13.0", ">=0.13.0 <1.0.0")).toBe(true);
    expect(satisfies("1.0.0", ">=0.13.0 <1.0.0")).toBe(false);
    expect(satisfies("0.12.9", ">=0.13.0")).toBe(false);
  });

  it("el validador de esquemas no acepta palabras clave que no sabe comprobar", () => {
    expect(() => validateSchema({ format: "email" }, "x")).toThrow(/no soportada/);
  });
});

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/*
 * Gobierno del sistema de diseño (governance/): los documentos que dan autoridad a las reglas
 * deben existir y estar completos. Ver governance/README.md.
 */
const ROOT = join(process.cwd(), "governance");
const read = (...parts: string[]) => readFileSync(join(ROOT, ...parts), "utf8");

/** Filas de una tabla Markdown (sin encabezado ni separador). */
const tableRows = (markdown: string, heading: string): string[][] => {
  const section = markdown.split(/^## /m).find((part) => part.startsWith(heading));
  if (!section) return [];
  return section
    .split("\n")
    .filter((line) => line.trim().startsWith("|"))
    .slice(2)
    .map((line) =>
      line
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((cell) => cell.trim()),
    );
};

describe("gobierno del sistema de diseño", () => {
  it("existen los documentos base", () => {
    const required = [
      "README.md",
      "manifiesto.md",
      "fronteras.md",
      "raci.md",
      "adr/README.md",
      "politicas/cambio-y-excepcion.md",
      "excepciones/registro.json",
    ];
    expect(required.filter((file) => !existsSync(join(ROOT, file)))).toEqual([]);
  });

  it("cada actividad de la matriz RACI tiene exactamente un aprobador (A)", () => {
    const rows = tableRows(read("raci.md"), "Actividades");
    expect(rows.length).toBeGreaterThan(0);
    const wrong = rows
      .map(([activity, ...cells]) => ({
        activity,
        approvers: cells.filter((cell) => cell.split("/").includes("A")).length,
        invalid: cells.filter((cell) => !/^(—|[ARCI](\/[ARCI])*)$/.test(cell)),
      }))
      .filter(({ approvers, invalid }) => approvers !== 1 || invalid.length > 0)
      .map(
        ({ activity, approvers, invalid }) =>
          `${activity}: ${approvers} A, celdas inválidas [${invalid.join(", ")}]`,
      );
    expect(wrong).toEqual([]);
  });

  describe("ADR", () => {
    const files = readdirSync(join(ROOT, "adr")).filter((file) =>
      /^ADR-\d{3}-[a-z0-9-]+\.md$/.test(file),
    );
    const index = read("adr", "README.md");

    it("hay al menos un ADR y los números no se repiten", () => {
      const numbers = files.map((file) => file.slice(0, 7));
      expect(files.length).toBeGreaterThan(0);
      expect(new Set(numbers).size).toBe(numbers.length);
    });

    it.each(files)("%s tiene encabezado, campos, secciones y está en el índice", (file) => {
      const text = read("adr", file);
      const problems: string[] = [];
      if (!text.startsWith(`# ${file.slice(0, 7)} — `))
        problems.push("título «# ADR-NNN — Título»");
      if (!/^- \*\*Estado:\*\* (propuesto|aceptado|rechazado|reemplazado)$/m.test(text))
        problems.push("Estado");
      if (!/^- \*\*Fecha:\*\* \d{4}-\d{2}-\d{2}$/m.test(text)) problems.push("Fecha AAAA-MM-DD");
      if (!/^- \*\*Responsable:\*\* .+$/m.test(text)) problems.push("Responsable");
      if (!/^- \*\*Aprueba:\*\* .+$/m.test(text)) problems.push("Aprueba");
      for (const section of ["Contexto", "Decisión", "Alternativas descartadas", "Consecuencias"]) {
        const body = text.split(`## ${section}\n`)[1]?.split(/^## /m)[0] ?? "";
        if (!body.trim()) problems.push(`sección «${section}» con contenido`);
      }
      if (!index.includes(`(./${file})`)) problems.push("fila en adr/README.md");
      expect(problems).toEqual([]);
    });
  });

  describe("registro de excepciones", () => {
    type Exception = Record<string, string>;
    const { excepciones } = JSON.parse(read("excepciones", "registro.json")) as {
      excepciones: Exception[];
    };
    const FIELDS = [
      "id",
      "regla",
      "alcance",
      "motivo",
      "responsable",
      "revision",
      "plan",
      "estado",
    ];

    it("los ids son únicos y con formato EXC-NNN", () => {
      const ids = excepciones.map((exception) => exception.id);
      expect(ids.filter((id) => !/^EXC-\d{3}$/.test(id))).toEqual([]);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("cada excepción tiene motivo, responsable, fecha de revisión y plan", () => {
      const problems = excepciones.flatMap((exception) => [
        ...FIELDS.filter((field) => !exception[field]?.trim()).map(
          (field) => `${exception.id}: falta ${field}`,
        ),
        ...(/^\d{4}-\d{2}-\d{2}$/.test(exception.revision ?? "")
          ? []
          : [`${exception.id}: revision AAAA-MM-DD`]),
        ...(["abierta", "permanente", "resuelta"].includes(exception.estado)
          ? []
          : [`${exception.id}: estado abierta|permanente|resuelta`]),
      ]);
      expect(problems).toEqual([]);
    });

    it("el origen declarado en código existe", () => {
      const missing = excepciones
        .filter((exception) => exception.origen)
        .filter((exception) => !existsSync(join(process.cwd(), exception.origen.split(" ")[0])))
        .map((exception) => `${exception.id}: ${exception.origen}`);
      expect(missing).toEqual([]);
    });
  });
});

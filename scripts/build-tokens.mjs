// Genera las capas ref y sys (CSS + TS) desde los archivos DTCG de tokens/ y el tema.
// Antes de generar valida los contratos DS-TOK-001 y DS-THM-001: si no se cumplen, el build falla.
import { writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  aliasTarget,
  cssValue,
  flatten,
  literalValue,
  loadContract,
  resolutionIndex,
  resolvedRaw,
  formatDimension,
  formatFamily,
  validateContract,
} from "./tokens/dtcg.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const contract = loadContract(root);

const errors = validateContract(contract);
if (errors.length) {
  console.error(`El contrato de tokens no se cumple (${errors.length}):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

const [theme] = contract.themes;
const { manifest } = theme;
const HEADER = (source) =>
  `Archivo generado por scripts/build-tokens.mjs desde ${source}. No editar a mano.`;
const cssName = (path) => `--cn-${path.join("-")}`;
const shortName = (path) => path.slice(1).join("-");

// ---------- capa ref ----------
const refIndex = resolutionIndex(contract, null);
const refTokens = flatten(contract.files.core);
const byType = (type) => refTokens.filter(({ token }) => token.$type === type);

const cssLines = [`/* ${HEADER("tokens/core.tokens.json")} */`, ":root {"];
for (const [label, type] of [
  ["color", "color"],
  ["dimension", "dimension"],
  ["number", "number"],
  ["shadow", "shadow"],
]) {
  cssLines.push(`  /* ${label} */`);
  for (const { path, token } of byType(type))
    cssLines.push(`  ${cssName(path)}: ${cssValue(token)};`);
}
cssLines.push("  /* font */");
for (const { path, token } of byType("fontFamily"))
  cssLines.push(`  ${cssName(path)}: ${cssValue(token)};`);
cssLines.push("  /* type */");
const typeStyles = byType("typography").map(({ path, token }) => {
  const value = resolvedRaw(token.$value, refIndex);
  return {
    name: path[path.length - 1],
    fontSize: formatDimension(resolvedRaw(value.fontSize, refIndex)),
    fontWeight: resolvedRaw(value.fontWeight, refIndex),
    lineHeight: resolvedRaw(value.lineHeight, refIndex),
    fontFamily: value.fontFamily,
  };
});
for (const style of typeStyles) {
  cssLines.push(`  --cn-ref-type-${style.name}-size: ${style.fontSize};`);
  cssLines.push(`  --cn-ref-type-${style.name}-weight: ${style.fontWeight};`);
  cssLines.push(`  --cn-ref-type-${style.name}-line-height: ${style.lineHeight};`);
}
cssLines.push("}", "");

// Categorías históricas del objeto `ref` (se conservan para no romper a quien lo importa).
const category = ({ path, token }) => {
  if (token.$type === "color") return "color";
  if (token.$type === "number") return "opacity";
  if (token.$type === "shadow") return "shadow";
  if (token.$type === "dimension")
    return path[1] === "space" ? "space" : shortName(path).includes("radius") ? "radius" : "size";
  return null;
};
const ref = { color: {}, space: {}, radius: {}, shadow: {}, size: {}, opacity: {} };
for (const entry of refTokens) {
  const key = category(entry);
  if (!key) continue;
  const literal = literalValue(entry.token, refIndex);
  ref[key][shortName(entry.path)] = key === "opacity" ? Number(literal) : literal;
}
ref.font = Object.fromEntries(
  byType("fontFamily").map(({ path, token }) => [
    path[path.length - 1],
    formatFamily(resolvedRaw(token.$value, refIndex)),
  ]),
);
ref.type = Object.fromEntries(
  typeStyles.map((style) => [
    style.name,
    { fontSize: style.fontSize, fontWeight: style.fontWeight, lineHeight: style.lineHeight },
  ]),
);

const source = contract.files.core.ref.$extensions?.canek?.source ?? {};
const ts = [
  `// ${HEADER("tokens/core.tokens.json")}`,
  `export const refSource = ${JSON.stringify({ source: source.source, ref: source.ref, synced: source.synced })} as const;`,
  "",
  `export const ref = ${JSON.stringify(ref, null, 2)} as const;`,
  "",
  "export type CnRefColor = keyof typeof ref.color;",
  "export type CnRefTypeStyle = keyof typeof ref.type;",
  "",
  "export const refVar = (name: string): string => `var(--cn-ref-${name})`;",
  "",
].join("\n");

await writeFile(resolve(root, "src/styles/tokens.ref.css"), cssLines.join("\n"));
await writeFile(resolve(root, "src/tokens/ref.ts"), ts);
const refCount =
  refTokens.filter(({ token }) => token.$type !== "typography").length + typeStyles.length * 3;
console.log(`Capa ref: ${refCount} variables -> src/styles/tokens.ref.css, src/tokens/ref.ts`);

// ---------- capa sys ----------
const modeIndex = Object.fromEntries(
  manifest.modes.map((mode) => [mode, resolutionIndex(contract, theme, mode)]),
);
const sysTokens = flatten(contract.files.sys);
const scalars = sysTokens.filter(({ path }) => path[1] !== "type");
const typeRoles = sysTokens
  .filter(({ path }) => path[1] === "type")
  .map(({ path, token }) => {
    const target = aliasTarget(token.$value);
    const style = typeStyles.find((item) => `ref.type.${item.name}` === target);
    if (!style) throw new Error(`Rol ${path.join(".")}: estilo base inexistente ${token.$value}`);
    const extra = token.$extensions?.canek ?? {};
    return {
      role: path[2],
      style,
      alias: extra.alias ?? [],
      textTransform: extra.textTransform ?? "none",
    };
  });
const colorRoles = (mode) => flatten(theme.modes[mode]);

const familyVar = (style) => {
  const target = aliasTarget(style.fontFamily);
  return target ? `var(--cn-${target.replaceAll(".", "-")})` : formatFamily(style.fontFamily);
};
const sysLines = (mode) => {
  const selector = mode === manifest.defaultMode ? ":root" : `[data-cn-theme="${mode}"]`;
  const lines = [`${selector} {`];
  for (const { path, token } of colorRoles(mode))
    lines.push(`  ${cssName(path)}: ${cssValue(token)};`);
  if (mode === manifest.defaultMode) {
    for (const { path, token } of scalars) lines.push(`  ${cssName(path)}: ${cssValue(token)};`);
    for (const { role, style, textTransform } of typeRoles) {
      lines.push(`  --cn-sys-type-${role}-font: ${familyVar(style)};`);
      lines.push(`  --cn-sys-type-${role}-size: var(--cn-ref-type-${style.name}-size);`);
      lines.push(`  --cn-sys-type-${role}-weight: var(--cn-ref-type-${style.name}-weight);`);
      lines.push(
        `  --cn-sys-type-${role}-line-height: var(--cn-ref-type-${style.name}-line-height);`,
      );
      lines.push(`  --cn-sys-type-${role}-transform: ${textTransform};`);
    }
  }
  lines.push("}", "");
  return lines;
};
const orderedModes = [
  manifest.defaultMode,
  ...manifest.modes.filter((mode) => mode !== manifest.defaultMode),
];
const sysCss = [
  `/* ${HEADER(`tokens/sys.tokens.json y el tema tokens/themes/${manifest.id}`)} */`,
  ...orderedModes.flatMap(sysLines),
];

const defaultIndex = modeIndex[manifest.defaultMode];
const groups = [...new Set(scalars.map(({ path }) => path[1]))];
const sysTs = {
  color: Object.fromEntries(
    manifest.modes.map((mode) => [
      mode,
      Object.fromEntries(
        colorRoles(mode).map(({ path, token }) => [path[2], literalValue(token, modeIndex[mode])]),
      ),
    ]),
  ),
  ...Object.fromEntries(
    groups.map((group) => [
      group,
      Object.fromEntries(
        scalars
          .filter(({ path }) => path[1] === group)
          .map(({ path, token }) => [shortName(path.slice(1)), literalValue(token, defaultIndex)]),
      ),
    ]),
  ),
  type: Object.fromEntries(
    typeRoles.map(({ role, style, alias, textTransform }) => [
      role,
      {
        fontFamily: formatFamily(resolvedRaw(style.fontFamily, defaultIndex)),
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        lineHeight: style.lineHeight,
        textTransform,
        source: style.name,
        alias,
      },
    ]),
  ),
};

const sysTsFile = [
  `// ${HEADER(`tokens/sys.tokens.json y el tema tokens/themes/${manifest.id}`)}`,
  `export const sys = ${JSON.stringify(sysTs, null, 2)} as const;`,
  "",
  "export type CnSysColor = keyof typeof sys.color.light;",
  "export type CnSysTypeRole = keyof typeof sys.type;",
  "export type CnThemeMode = keyof typeof sys.color;",
  "",
  "export const sysVar = (name: string): string => `var(--cn-sys-${name})`;",
  "",
  "export const typeAlias: Record<string, CnSysTypeRole> = Object.fromEntries(",
  "  Object.entries(sys.type).flatMap(([role, def]) =>",
  "    def.alias.map((name) => [name, role as CnSysTypeRole]),",
  "  ),",
  ");",
  "",
].join("\n");

await writeFile(resolve(root, "src/styles/tokens.sys.css"), sysCss.join("\n"));
await writeFile(resolve(root, "src/tokens/sys.ts"), sysTsFile);
console.log(
  `Capa sys: ${colorRoles(manifest.defaultMode).length} roles de color (${manifest.modes.join(" + ")}), ${typeRoles.length} roles de texto -> src/styles/tokens.sys.css, src/tokens/sys.ts`,
);

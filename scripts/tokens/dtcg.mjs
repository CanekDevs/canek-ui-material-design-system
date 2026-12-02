// Contratos de tokens (DS-TOK-001) y de temas (DS-THM-001) sobre archivos DTCG 2025.10.
// Carga los archivos, los valida (esquema + reglas semánticas) y formatea valores para CSS.
// Lo usan scripts/build-tokens.mjs (el build falla si el contrato no se cumple) y
// src/__governance__/tokens-contract.test.ts.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { validateSchema } from "./json-schema.mjs";

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

/** Carga núcleo, capa sys, temas y versión del paquete desde la raíz del repo. */
export const loadContract = (root) => {
  const themesDir = join(root, "tokens", "themes");
  const themes = readdirSync(themesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const dir = join(themesDir, entry.name);
      const manifest = readJson(join(dir, "theme.json"));
      const modes = Object.fromEntries(
        Object.entries(manifest.tokenSources ?? {}).map(([mode, source]) => {
          const file = resolve(dir, source);
          return [mode, existsSync(file) ? readJson(file) : null];
        }),
      );
      return { folder: entry.name, manifest, modes };
    });
  return {
    coreVersion: readJson(join(root, "package.json")).version,
    schemas: {
      tokens: readJson(join(root, "schemas", "tokens.schema.json")),
      theme: readJson(join(root, "schemas", "theme.schema.json")),
    },
    files: {
      core: readJson(join(root, "tokens", "core.tokens.json")),
      sys: readJson(join(root, "tokens", "sys.tokens.json")),
    },
    themes,
  };
};

// ---------- árbol de tokens ----------

/** Recorre un archivo DTCG y devuelve [{ path, token }] (los grupos no se devuelven). */
export const flatten = (tree, path = []) =>
  Object.entries(tree).flatMap(([key, node]) => {
    if (key.startsWith("$") || node === null || typeof node !== "object") return [];
    if ("$value" in node) return [{ path: [...path, key], token: node }];
    return flatten(node, [...path, key]);
  });

const ALIAS = /^\{([^{}]+)\}$/;
export const aliasTarget = (value) =>
  typeof value === "string" ? (ALIAS.exec(value)?.[1] ?? null) : null;

/** Tipo esperado de cada propiedad de los valores compuestos, para validar alias internos. */
const COMPOSITE = {
  shadow: {
    color: "color",
    offsetX: "dimension",
    offsetY: "dimension",
    blur: "dimension",
    spread: "dimension",
  },
  typography: {
    fontFamily: "fontFamily",
    fontSize: "dimension",
    fontWeight: "fontWeight",
    letterSpacing: "dimension",
    lineHeight: "number",
  },
};

/** Lista de alias internos de un valor: [{ target, type }]. */
const innerAliases = (type, value) => {
  const whole = aliasTarget(value);
  if (whole) return [{ target: whole, type, whole: true }];
  const layers = type === "shadow" ? [].concat(value) : type === "typography" ? [value] : [];
  return layers.flatMap((layer) =>
    Object.entries(COMPOSITE[type] ?? {}).flatMap(([prop, propType]) => {
      const target = aliasTarget(layer?.[prop]);
      return target ? [{ target, type: propType }] : [];
    }),
  );
};

/** Crea el índice "a.b.c" -> token y comprueba que no haya rutas repetidas entre archivos. */
const indexTokens = (sources, errors) => {
  const index = new Map();
  for (const [label, tree] of sources) {
    for (const { path, token } of flatten(tree)) {
      const id = path.join(".");
      if (index.has(id)) errors.push(`${label}: ${id} ya está definido en ${index.get(id).label}`);
      else index.set(id, { path, token, label });
    }
  }
  return index;
};

const hexOf = (components) =>
  `#${components
    .map((c) =>
      Math.round(c * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

const checkTokens = (index, errors) => {
  for (const [id, { token, label }] of index) {
    for (const { target, type, whole } of innerAliases(token.$type, token.$value)) {
      const ref = index.get(target);
      if (!ref) {
        errors.push(`${label}: ${id} apunta a {${target}}, que no existe`);
        continue;
      }
      if (ref.token.$type !== type)
        errors.push(
          `${label}: ${id} (${whole ? token.$type : type}) apunta a {${target}} de tipo ${ref.token.$type}`,
        );
    }
    const colors =
      token.$type === "color"
        ? [token.$value]
        : token.$type === "shadow"
          ? [].concat(token.$value).map((l) => l?.color)
          : [];
    for (const color of colors) {
      if (
        color &&
        typeof color === "object" &&
        Array.isArray(color.components) &&
        color.hex !== hexOf(color.components)
      )
        errors.push(
          `${label}: ${id} tiene hex ${color.hex} distinto de sus componentes (${hexOf(color.components)})`,
        );
    }
  }
  // Ciclos
  for (const id of index.keys()) {
    const seen = [id];
    let current = aliasTarget(index.get(id).token.$value);
    while (current && index.has(current)) {
      if (seen.includes(current)) {
        errors.push(`alias circular: ${[...seen, current].join(" -> ")}`);
        break;
      }
      seen.push(current);
      current = aliasTarget(index.get(current).token.$value);
    }
  }
};

// ---------- versiones ----------

const parseVersion = (text) => text.split(".").map(Number);
const compare = (a, b) => {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
};
/** Rango de la forma ">=x.y.z" o ">=x.y.z <a.b.c". */
export const satisfies = (version, range) => {
  const match = /^>=(\d+\.\d+\.\d+)(?: <(\d+\.\d+\.\d+))?$/.exec(range);
  if (!match) return false;
  const current = parseVersion(version);
  return (
    compare(current, parseVersion(match[1])) >= 0 &&
    (!match[2] || compare(current, parseVersion(match[2])) < 0)
  );
};

// ---------- validación del contrato completo ----------

/** Devuelve la lista de errores del contrato (vacía si todo se cumple). */
export const validateContract = (contract) => {
  const errors = [];
  const schemaErrors = (label, schema, data) =>
    validateSchema(schema, data).map((error) => `${label} ${error}`);

  errors.push(
    ...schemaErrors("tokens/core.tokens.json", contract.schemas.tokens, contract.files.core),
  );
  errors.push(
    ...schemaErrors("tokens/sys.tokens.json", contract.schemas.tokens, contract.files.sys),
  );

  const core = flatten(contract.files.core);
  const sys = flatten(contract.files.sys);
  if (core.some(({ path }) => path[0] !== "ref"))
    errors.push("tokens/core.tokens.json: todo token va bajo «ref»");
  if (sys.some(({ path }) => path[0] !== "sys" || path[1] === "color"))
    errors.push(
      "tokens/sys.tokens.json: todo token va bajo «sys» y los colores por modo van en el tema",
    );

  if (!contract.themes.length) errors.push("tokens/themes: no hay ningún tema");
  for (const { folder, manifest, modes } of contract.themes) {
    const label = `tokens/themes/${folder}`;
    errors.push(...schemaErrors(`${label}/theme.json`, contract.schemas.theme, manifest));
    if (manifest.id !== folder)
      errors.push(`${label}/theme.json: id «${manifest.id}» distinto de la carpeta`);
    if (
      typeof manifest.compatibleCore === "string" &&
      !satisfies(contract.coreVersion, manifest.compatibleCore)
    )
      errors.push(
        `${label}/theme.json: compatibleCore «${manifest.compatibleCore}» no admite el núcleo ${contract.coreVersion}`,
      );
    const declared = manifest.modes ?? [];
    if (!declared.includes(manifest.defaultMode))
      errors.push(`${label}/theme.json: defaultMode fuera de modes`);
    const sources = Object.keys(manifest.tokenSources ?? {});
    for (const mode of declared)
      if (!sources.includes(mode))
        errors.push(`${label}/theme.json: el modo ${mode} no tiene archivo`);
    for (const mode of sources)
      if (!declared.includes(mode)) errors.push(`${label}/theme.json: ${mode} no está en modes`);

    let roles = null;
    for (const mode of declared) {
      const tree = modes[mode];
      if (!tree) {
        errors.push(`${label}: falta el archivo del modo ${mode}`);
        continue;
      }
      const file = `${label}/${manifest.tokenSources[mode].replace("./", "")}`;
      errors.push(...schemaErrors(file, contract.schemas.tokens, tree));
      const own = flatten(tree);
      // Nivel 1 (visual): un tema solo aporta roles de color; nunca comportamiento.
      for (const { path } of own)
        if (path[0] !== "sys" || path[1] !== "color" || path.length !== 3)
          errors.push(
            `${file}: ${path.join(".")} está fuera de sys.color (un tema solo define roles de color)`,
          );
      const names = own.map(({ path }) => path.join(".")).sort();
      if (roles === null) roles = names;
      else {
        const missing = roles.filter((name) => !names.includes(name));
        const extra = names.filter((name) => !roles.includes(name));
        if (missing.length) errors.push(`${file}: faltan roles ${missing.join(", ")}`);
        if (extra.length)
          errors.push(`${file}: roles que el primer modo no tiene: ${extra.join(", ")}`);
      }
      const index = indexTokens(
        [
          ["tokens/core.tokens.json", contract.files.core],
          ["tokens/sys.tokens.json", contract.files.sys],
          [file, tree],
        ],
        errors,
      );
      checkTokens(index, errors);
    }
  }
  return [...new Set(errors)];
};

// ---------- formato para CSS ----------

const round = (n) => Math.round(n * 10000) / 10000;
export const formatColor = (color) => {
  if (color.alpha === undefined || color.alpha === 1) return color.hex;
  const [r, g, b] = color.components.map((c) => Math.round(c * 255));
  return `rgba(${r},${g},${b},${round(color.alpha)})`;
};
export const formatDimension = (dim) => `${dim.value}${dim.unit}`;
const shadowLength = (dim, ref) => ref(dim, (d) => (d.value === 0 ? "0" : formatDimension(d)));
export const formatFamily = (family) =>
  []
    .concat(family)
    .map((name) => (/[\s"]/.test(name) ? `"${name}"` : name))
    .join(", ");

/**
 * Formatea el valor de un token. `ref(value, format)` decide qué hacer con cada pieza: si es un
 * alias devuelve `var(--cn-…)` (CSS) o el literal resuelto (TS); si no, aplica `format`.
 */
export const formatValue = (type, value, ref) => {
  if (aliasTarget(value)) return ref(value, () => "");
  switch (type) {
    case "color":
      return formatColor(value);
    case "dimension":
      return formatDimension(value);
    case "number":
      return String(value);
    case "duration":
      return `${value.value}${value.unit}`;
    case "cubicBezier":
      return `cubic-bezier(${value.join(", ")})`;
    case "fontFamily":
      return formatFamily(value);
    case "fontWeight":
      return String(value);
    case "shadow": {
      const layers = [].concat(value);
      if (!layers.length) return "none";
      return layers
        .map((layer) =>
          [
            layer.inset ? "inset" : null,
            shadowLength(layer.offsetX, ref),
            shadowLength(layer.offsetY, ref),
            shadowLength(layer.blur, ref),
            aliasTarget(layer.spread) || layer.spread.value !== 0
              ? shadowLength(layer.spread, ref)
              : null,
            ref(layer.color, formatColor),
          ]
            .filter(Boolean)
            .join(" "),
        )
        .join(", ");
    }
    default:
      throw new Error(`Tipo sin formato CSS: ${type}`);
  }
};

/** Índice de resolución para un modo de un tema (núcleo + sys + colores del modo). */
export const resolutionIndex = (contract, theme, mode) => {
  const errors = [];
  const index = indexTokens(
    [
      ["core", contract.files.core],
      ["sys", contract.files.sys],
      ...(theme ? [["theme", theme.modes[mode]]] : []),
    ],
    errors,
  );
  if (errors.length) throw new Error(errors.join("\n"));
  return index;
};

/** Valor CSS: los alias quedan como var(--cn-<ruta>) para conservar las capas. */
export const cssValue = (token) =>
  formatValue(token.$type, token.$value, (value, format) => {
    const target = aliasTarget(value);
    return target ? `var(--cn-${target.replaceAll(".", "-")})` : format(value);
  });

/** Valor literal: los alias se resuelven hasta el valor final. */
export const literalValue = (token, index) =>
  formatValue(token.$type, token.$value, (value, format) => {
    const target = aliasTarget(value);
    if (!target) return format(value);
    const ref = index.get(target);
    if (!ref) throw new Error(`Alias sin resolver: {${target}}`);
    return literalValue(ref.token, index);
  });

/** Valor resuelto como dato (para tipografías compuestas). */
export const resolvedRaw = (value, index) => {
  const target = aliasTarget(value);
  return target ? resolvedRaw(index.get(target).token.$value, index) : value;
};

export const repoRoot = (fromFile) => resolve(dirname(fromFile), "..", "..");

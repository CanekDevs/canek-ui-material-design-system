// Validador de JSON Schema (subconjunto de 2020-12) sin dependencias, para los contratos del sistema
// de diseño. Soporta: $ref local (#/$defs/...), type, enum, const, pattern, minLength, minimum,
// maximum, minItems, maxItems, items, required, properties, additionalProperties,
// propertyNames, allOf, anyOf, oneOf, not, if/then/else. Una palabra clave desconocida es error:
// así un esquema nunca promete algo que no se comprueba.

const KNOWN = new Set([
  "$schema",
  "$id",
  "$ref",
  "$defs",
  "title",
  "description",
  "type",
  "enum",
  "const",
  "pattern",
  "minLength",
  "minimum",
  "maximum",
  "minItems",
  "maxItems",
  "items",
  "required",
  "properties",
  "additionalProperties",
  "propertyNames",
  "allOf",
  "anyOf",
  "oneOf",
  "not",
  "if",
  "then",
  "else",
]);

const typeOf = (value) => {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (Number.isInteger(value)) return "integer";
  return typeof value;
};
const matchesType = (value, type) => {
  if (type === "number") return typeof value === "number" && Number.isFinite(value);
  if (type === "integer") return Number.isInteger(value);
  return type === typeOf(value);
};
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const resolveRef = (root, ref) => {
  if (!ref.startsWith("#/")) throw new Error(`Solo se admiten $ref locales: ${ref}`);
  return ref
    .slice(2)
    .split("/")
    .reduce((node, key) => {
      if (!node || !(key in node)) throw new Error(`$ref inexistente: ${ref}`);
      return node[key];
    }, root);
};
const join = (path, key) => (typeof key === "number" ? `${path}[${key}]` : `${path}/${key}`);

/**
 * Valida `value` contra `schema` y devuelve la lista de errores (vacía si es válido).
 * Cada error: "ruta: mensaje".
 */
export const validateSchema = (schema, value, root = schema, path = "") => {
  const errors = [];
  const push = (message) => errors.push(`${path || "/"}: ${message}`);
  const sub = (s, v, p = path) => validateSchema(s, v, root, p);

  if (schema === true || schema === undefined) return errors;
  if (schema === false) return [`${path || "/"}: no se permite este valor`];

  for (const key of Object.keys(schema)) {
    if (!KNOWN.has(key)) throw new Error(`Palabra clave de esquema no soportada: ${key}`);
  }
  if (schema.$ref) errors.push(...sub(resolveRef(root, schema.$ref), value));

  if (schema.type) {
    const types = [].concat(schema.type);
    if (!types.some((type) => matchesType(value, type))) {
      push(`se esperaba ${types.join(" o ")}, llegó ${typeOf(value)}`);
      return errors;
    }
  }
  if (schema.enum && !schema.enum.some((option) => equal(option, value)))
    push(`valor no permitido ${JSON.stringify(value)}; opciones: ${schema.enum.join(", ")}`);
  if ("const" in schema && !equal(schema.const, value))
    push(`se esperaba ${JSON.stringify(schema.const)}`);

  if (typeof value === "string") {
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value))
      push(`«${value}» no cumple ${schema.pattern}`);
    if (schema.minLength !== undefined && value.length < schema.minLength)
      push(`texto más corto que ${schema.minLength}`);
  }
  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum)
      push(`${value} es menor que ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum)
      push(`${value} es mayor que ${schema.maximum}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems)
      push(`menos de ${schema.minItems} elementos`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems)
      push(`más de ${schema.maxItems} elementos`);
    if (schema.items !== undefined)
      value.forEach((item, index) => errors.push(...sub(schema.items, item, join(path, index))));
  }
  if (typeOf(value) === "object") {
    for (const key of schema.required ?? [])
      if (!(key in value)) push(`falta la propiedad «${key}»`);
    for (const [key, item] of Object.entries(value)) {
      if (schema.propertyNames) {
        const nameErrors = sub(schema.propertyNames, key, join(path, key));
        if (nameErrors.length) errors.push(`${join(path, key)}: nombre no permitido`);
      }
      if (schema.properties && key in schema.properties)
        errors.push(...sub(schema.properties[key], item, join(path, key)));
      else if (schema.additionalProperties === false)
        errors.push(`${join(path, key)}: propiedad no permitida`);
      else if (schema.additionalProperties !== undefined)
        errors.push(...sub(schema.additionalProperties, item, join(path, key)));
    }
  }

  for (const part of schema.allOf ?? []) errors.push(...sub(part, value));
  if (schema.anyOf && !schema.anyOf.some((part) => sub(part, value).length === 0)) {
    const closest = schema.anyOf
      .map((part) => sub(part, value))
      .sort((a, b) => a.length - b.length)[0];
    push(`no cumple ninguna opción (${closest.slice(0, 2).join("; ")})`);
  }
  if (schema.oneOf && schema.oneOf.filter((part) => sub(part, value).length === 0).length !== 1)
    push("debe cumplir exactamente una opción");
  if (schema.not && sub(schema.not, value).length === 0) push("no debe cumplir el esquema negado");
  if (schema.if !== undefined) {
    const branch = sub(schema.if, value).length === 0 ? schema.then : schema.else;
    if (branch !== undefined) errors.push(...sub(branch, value));
  }
  return errors;
};

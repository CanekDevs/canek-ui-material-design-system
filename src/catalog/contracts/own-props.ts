import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

/**
 * Props propias de un componente: las que su archivo declara en `<Nombre>Props`, siguiendo los
 * tipos locales del mismo archivo (literales, intersecciones, interfaces con `extends`). Lo que
 * viene de la librería base (`Omit<ButtonProps, …>`, tipos importados) no cuenta: el contrato
 * describe la API que este repositorio define. Lee el código con el parser de TypeScript para
 * comparar el contrato contra el código real y no contra una lista a mano.
 */
export type OwnProp = { name: string; optional: boolean; doc: string };

const nameOf = (name: ts.PropertyName): string =>
  ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)
    ? name.text
    : name.getText();

const docOf = (node: ts.Node): string =>
  ts
    .getJSDocCommentsAndTags(node)
    .filter(ts.isJSDoc)
    .map((doc) =>
      typeof doc.comment === "string"
        ? doc.comment
        : (doc.comment ?? []).map((part) => part.text).join(""),
    )
    .join(" ")
    .trim();

/** Devuelve las props propias de `typeName` declarado en `file` (ruta relativa al repo). */
export const ownProps = (file: string, typeName: string): OwnProp[] => {
  const text = readFileSync(join(process.cwd(), file), "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const locals = new Map<string, ts.TypeAliasDeclaration | ts.InterfaceDeclaration>();
  source.forEachChild((node) => {
    if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node))
      locals.set(node.name.text, node);
  });
  if (!locals.has(typeName)) throw new Error(`No se encontró el tipo ${typeName} en ${file}`);

  const props = new Map<string, OwnProp>();
  const visited = new Set<string>();
  const addMembers = (members: ts.NodeArray<ts.TypeElement>) => {
    for (const member of members) {
      if (!ts.isPropertySignature(member) && !ts.isMethodSignature(member)) continue;
      const name = nameOf(member.name);
      if (!props.has(name))
        props.set(name, { name, optional: Boolean(member.questionToken), doc: docOf(member) });
    }
  };
  const visitType = (node: ts.TypeNode): void => {
    if (ts.isTypeLiteralNode(node)) addMembers(node.members);
    else if (ts.isIntersectionTypeNode(node) || ts.isUnionTypeNode(node))
      node.types.forEach(visitType);
    else if (ts.isParenthesizedTypeNode(node)) visitType(node.type);
    else if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName))
      visitDeclaration(node.typeName.text);
  };
  const visitDeclaration = (name: string): void => {
    const declaration = locals.get(name);
    if (!declaration || visited.has(name)) return;
    visited.add(name);
    if (ts.isTypeAliasDeclaration(declaration)) visitType(declaration.type);
    else {
      addMembers(declaration.members);
      for (const clause of declaration.heritageClauses ?? [])
        for (const parent of clause.types)
          if (ts.isIdentifier(parent.expression)) visitDeclaration(parent.expression.text);
    }
  };
  visitDeclaration(typeName);
  return [...props.values()].sort((a, b) => a.name.localeCompare(b.name));
};

# ADR-003 — Tokens en DTCG y manifiesto de tema

- **Estado:** propuesto
- **Fecha:** 2026-12-02
- **Responsable:** UX Lead (Emiliano Hernandez)
- **Aprueba:** Tech Lead (Angel Rodriguez)

## Contexto

Los tokens vivían en un JSON con formato propio (`name`, `value`, `usage`) y los modos claro y
oscuro como pares `light`/`dark` dentro de cada rol. Ninguna herramienta externa lo entendía, no
había esquema y un error (un alias a un token inexistente, un rol sin valor oscuro) solo aparecía
al generar o, peor, en pantalla.

## Decisión

1. La fuente canónica de tokens pasa al **formato DTCG 2025.10**: cada token con `$type`, `$value`
   y `$description`; colores, medidas, sombras y tipografías como valores estructurados; alias
   `{ref.color.action}`. Los datos propios (regla de diseño, valor que tenía el código) van en
   `$extensions.canek`.
2. Archivos: `tokens/core.tokens.json` (capa ref), `tokens/sys.tokens.json` (capa sys sin modo) y
   `tokens/themes/<id>/` con un **manifiesto de tema** (`theme.json`: id, versión, rango de núcleo
   compatible, modos, archivos por modo) y un archivo de roles de color por modo.
3. Los contratos son **ejecutables**: `schemas/tokens.schema.json` (DS-TOK-001) y
   `schemas/theme.schema.json` (DS-THM-001) se validan con un validador propio sin dependencias,
   más reglas semánticas (alias que existen y del mismo tipo, sin ciclos, hex igual a componentes,
   tema compatible con la versión del paquete, mismos roles en todos los modos, un tema solo define
   roles de color). El build falla si no se cumplen.
4. Las variables CSS (`--cn-ref-*`, `--cn-sys-*`) y los objetos `ref`/`sys` no cambian.

## Alternativas descartadas

- **Conservar el formato propio** y exportar DTCG aparte: dos formatos que mantener y el canónico
  seguiría sin estándar.
- **Una librería de transformación de tokens**: agrega una dependencia (AGENTS.md pide acordarlo
  antes) para algo que hoy resuelven ~300 líneas; se puede adoptar después porque el formato ya es
  el estándar.
- **Un validador de esquemas externo**: misma razón; el validador propio rechaza cualquier palabra
  clave que no sepa comprobar, así que el esquema nunca promete algo que no se verifica.

## Consecuencias

- El archivo de diseño y otras herramientas pueden leer e importar los tokens sin traducción.
- Agregar un rol de color obliga a darle valor en todos los modos del tema.
- Un tema nuevo (otra identidad) es una carpeta en `tokens/themes/` que pasa el mismo contrato.
- Se quitó `elevation-module-icon`: era una sombra sin color (el color salía del ícono) que no se
  usaba; las variantes completas `elevation-module-<color>` siguen.

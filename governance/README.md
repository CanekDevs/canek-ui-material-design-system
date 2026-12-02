# Gobierno del sistema de diseño

Canek UI es un **sistema de diseño soberano híbrido**: un núcleo compartido y gobernado, identidades
visuales intercambiables (temas), extensiones por producto y asistentes de IA sujetos a contratos
verificables. "Soberano" significa que la organización conserva la autoridad sobre las reglas, los
artefactos y las decisiones, aunque cambien las herramientas, los proveedores o los modelos de IA.

Esta carpeta es la fuente de esa autoridad. Se escribe a mano, se revisa en PR y la vigilan las
pruebas de `src/__governance__/governance.test.ts`.

| Documento                                                              | Responde a                                                         |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [`manifiesto.md`](./manifiesto.md)                                     | ¿Qué principios se respetan siempre?                               |
| [`fronteras.md`](./fronteras.md)                                       | ¿Qué capa es dueña de qué y qué se puede personalizar?             |
| [`raci.md`](./raci.md)                                                 | ¿Quién ejecuta, aprueba, opina y se entera de cada actividad?      |
| [`adr/`](./adr/README.md)                                              | ¿Por qué decidimos algo y qué alternativas descartamos?            |
| [`politicas/cambio-y-excepcion.md`](./politicas/cambio-y-excepcion.md) | ¿Cómo se propone un cambio y cómo se pide una excepción?           |
| [`excepciones/registro.json`](./excepciones/registro.json)             | ¿Qué reglas se incumplen hoy, por qué, de quién es y hasta cuándo? |

## Contratos

Los contratos viven en Git, versionados, y se validan solos. Definir algo en el archivo de diseño o
en TypeScript, por sí solo, no basta.

| Id         | Contrato    | Dónde vive hoy                                                  | Estado    |
| ---------- | ----------- | --------------------------------------------------------------- | --------- |
| DS-TOK-001 | Tokens      | `tokens/*.tokens.json` (DTCG) + `schemas/tokens.schema.json`    | Vigente   |
| DS-THM-001 | Temas       | `tokens/themes/<id>/theme.json` + `schemas/theme.schema.json`   | Vigente   |
| DS-CMP-001 | Componentes | `src/catalog/contracts/` (piloto: botón, campo de texto, tabla) | Piloto    |
| DS-UXP-001 | Patrones UX | —                                                               | Pendiente |
| DS-AI-001  | IA          | [`AGENTS.md`](../AGENTS.md)                                     | Parcial   |
| DS-PRD-001 | Producto    | —                                                               | Pendiente |

"Vigente" quiere decir que tiene esquema y validador, y que el build falla si no se cumple.
"Piloto" quiere decir que el validador existe y se aplica a unos cuantos casos antes de extenderlo
([ADR-004](./adr/ADR-004-contrato-de-componente.md)).
"Parcial" quiere decir que la pieza existe pero aún no tiene esquema ni validador propio. Cada
contrato que se complete se anota aquí y se registra con su ADR (tokens y temas:
[ADR-003](./adr/ADR-003-tokens-dtcg-y-manifiesto-de-tema.md)).

## Puertas de calidad

Todo cambio pasa por las pruebas de `src/__governance__` (estructura, exports, catálogo, colores,
docs generadas, términos prohibidos y gobierno) además de typecheck, lint, pruebas y build
(`npm run verify:all`). Las verificaciones son deterministas: funcionan igual sin importar quién o
qué escribió el cambio.

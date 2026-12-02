# Fronteras y niveles de personalización

La arquitectura separa lo que se comparte de lo que es propio de cada producto. La IA y las puertas
de calidad atraviesan todas las capas, pero no son dueñas de ninguna. Decisión registrada en
[ADR-001](./adr/ADR-001-arquitectura-hibrida.md).

## Capas

| Capa                 | Qué gobierna                                                  | Dónde vive en este repositorio                          |
| -------------------- | ------------------------------------------------------------- | ------------------------------------------------------- |
| Gobierno             | Principios, políticas, autoridad, ADR, excepciones            | `governance/`                                           |
| Núcleo               | Tokens, contratos, accesibilidad, componentes base y patrones | `tokens/`, `src/tokens/`, `src/styles/`, `src/catalog/` |
| Motor de temas       | Identidades visuales, modos (claro/oscuro) y densidades       | `src/theme/`, bloques `[data-cn-theme]` de `tokens.css` |
| Motor de componentes | Comportamiento reutilizable y composición                     | `src/components/`, `src/utils/`                         |
| Producto             | Flujos, permisos, datos y extensiones propias                 | Repositorios de cada producto (fuera de este repo)      |
| Asistentes de IA     | Lectura de contratos, propuestas y generación aislada         | `AGENTS.md` y el contexto generado para agentes         |
| Puertas de calidad   | Esquemas, pruebas, auditorías y evidencia de aprobación       | `src/__governance__/`, pruebas de cada componente, CI   |

## Niveles de personalización

| Nivel           | Qué incluye                                                  | Política                                                   |
| --------------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| 0 · Invariantes | Semántica, accesibilidad, seguridad y contratos              | Ningún tema ni producto los sobrescribe                    |
| 1 · Visual      | Color, tipografía, radios, espaciado, íconos                 | Configurable por tema, dentro de los límites del núcleo    |
| 2 · Producto    | Componentes propios de un dominio (p. ej. matriz de riesgos) | Extensión versionada en el producto, sin tocar el núcleo   |
| 3 · Núcleo      | Cambios a APIs públicas o a reglas compartidas               | Revisión y aprobación central, con ADR si cambia una regla |

Regla práctica: si un cambio solo afecta cómo se ve, es nivel 1 y se resuelve con tokens o tema. Si
cambia qué hace un componente para todos, es nivel 3. Si solo lo necesita un producto, es nivel 2 y
no entra al núcleo hasta que un segundo producto lo necesite (ver la regla de utilidad en
[`AGENTS.md`](../AGENTS.md)).

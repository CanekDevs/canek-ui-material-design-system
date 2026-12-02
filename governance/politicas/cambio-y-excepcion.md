# Política de cambio y excepción

## Flujo de un cambio

1. **Solicitud.** Issue o comentario en diseño: qué problema de producto resuelve y en qué
   productos aparece.
2. **Análisis de reutilización.** ¿Lo cubre un componente, token o patrón existente con una prop o
   variante? (regla de utilidad en [`AGENTS.md`](../../AGENTS.md)).
3. **Clasificación por nivel** ([`fronteras.md`](../fronteras.md)):
   - Nivel 1 (visual): tokens o tema.
   - Nivel 2 (producto): extensión en el producto; no entra al núcleo.
   - Nivel 3 (núcleo): API pública o regla compartida; requiere ADR si cambia una regla.
   - Nivel 0 (invariantes): no se cambia; si hace falta, se abre un ADR para discutir el principio.
4. **Propuesta.** Diseño en el archivo de diseño y/o código en una rama desde `develop`.
5. **Revisión** de diseño y técnica, según la matriz [`raci.md`](../raci.md).
6. **Puertas de calidad.** `npm run docs:catalog` y `npm run verify:all` en verde; revisión visual
   en claro y oscuro.
7. **Aprobación** en el PR por quien tiene la A en la matriz.
8. **Publicación** con versión semántica y línea en el CHANGELOG.
9. **Adopción** en los productos, con nota de migración si hay cambios de comportamiento.

## Excepciones

Una excepción es un incumplimiento conocido y aceptado de una regla. Nunca se apaga una prueba de
gobierno para dejar pasar un cambio: se registra la excepción.

Cada excepción vive en [`excepciones/registro.json`](../excepciones/registro.json) con:

| Campo         | Qué es                                                                      |
| ------------- | --------------------------------------------------------------------------- |
| `id`          | `EXC-NNN`, único                                                            |
| `regla`       | La regla o prueba que se incumple                                           |
| `alcance`     | Archivos, componentes o productos afectados                                 |
| `motivo`      | Por qué hoy no se puede cumplir                                             |
| `responsable` | Rol que responde por resolverla                                             |
| `revision`    | Fecha (AAAA-MM-DD) en que se vuelve a evaluar                               |
| `plan`        | Cómo y cuándo se resolverá, o por qué es permanente                         |
| `origen`      | Dónde está declarada en código (línea base, lista de permitidos), si aplica |
| `estado`      | `abierta`, `permanente` o `resuelta`                                        |

Las listas de excepciones que ya viven junto a su prueba (líneas base de los trinquetes, listas de
permitidos) siguen ahí; el registro las referencia en `origen` para que haya una sola vista de todo
lo que se incumple, de quién es y hasta cuándo.

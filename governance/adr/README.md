# Registro de decisiones de arquitectura (ADR)

Un ADR documenta una decisión que cambia o fija una regla del sistema: contexto, decisión,
alternativas descartadas, consecuencias, responsable, fecha y estado. No se borran: una decisión
que deja de valer pasa a estado `reemplazado` y enlaza la que la sustituye.

## Índice

| ADR                                                      | Título                                   | Estado    |
| -------------------------------------------------------- | ---------------------------------------- | --------- |
| [ADR-001](./ADR-001-arquitectura-hibrida.md)             | Arquitectura híbrida                     | propuesto |
| [ADR-002](./ADR-002-diseno-explora-repo-decide.md)       | El diseño explora, el repositorio decide | propuesto |
| [ADR-003](./ADR-003-tokens-dtcg-y-manifiesto-de-tema.md) | Tokens en DTCG y manifiesto de tema      | propuesto |
| [ADR-004](./ADR-004-contrato-de-componente.md)           | Contrato de componente                   | propuesto |

## Cómo escribir uno

1. Copia la plantilla de abajo en `ADR-NNN-titulo-en-kebab.md` con el siguiente número libre.
2. Llena todas las secciones. Las alternativas descartadas son obligatorias: sin ellas no se
   entiende por qué se eligió esta.
3. Agrega la fila al índice y abre el PR. El aprobador es el que marca la matriz RACI para el tema.
4. Al aprobarse, cambia el estado a `aceptado`.

Estados válidos: `propuesto`, `aceptado`, `rechazado`, `reemplazado`. La prueba de gobierno exige los
campos y que cada ADR esté en el índice.

```markdown
# ADR-NNN — Título

- **Estado:** propuesto
- **Fecha:** AAAA-MM-DD
- **Responsable:** Rol (Nombre)
- **Aprueba:** Rol (Nombre)

## Contexto

## Decisión

## Alternativas descartadas

## Consecuencias
```

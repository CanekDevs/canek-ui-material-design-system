# ADR-001 — Arquitectura híbrida

- **Estado:** propuesto
- **Fecha:** 2026-12-02
- **Responsable:** UX Lead (Emiliano Hernandez)
- **Aprueba:** Tech Lead (Angel Rodriguez)

## Contexto

Varios productos (CRM, GRC, administración de flotas, tableros) necesitan compartir experiencia,
componentes y accesibilidad sin perder su identidad ni sus reglas de negocio. Hoy cada producto
resuelve por su cuenta tablas, filtros, formularios y estados vacíos, con estilos y comportamientos
distintos, y no hay un lugar con autoridad para decidir qué es compartido y qué es propio.

## Decisión

Adoptar un sistema de diseño **híbrido**:

- Un **núcleo** compartido y gobernado (tokens, contratos, componentes base, patrones,
  accesibilidad) en este repositorio.
- **Temas** intercambiables (claro, oscuro y, a futuro, otras identidades) que solo cambian el nivel
  visual y nunca el comportamiento.
- **Extensiones** por producto, versionadas en cada producto, para lo que solo un dominio necesita.
- **Gobierno** explícito en `governance/` (manifiesto, RACI, ADR, excepciones) y **puertas de
  calidad** automáticas en `src/__governance__/`.

Las capas y los niveles de personalización están en [`fronteras.md`](../fronteras.md).

## Alternativas descartadas

- **Totalmente centralizado** (un solo sistema que incluye todo lo de cada producto): el núcleo
  crecería con componentes de un solo uso y cada producto quedaría bloqueado por la revisión
  central.
- **Totalmente independiente** (cada producto con su biblioteca): duplica trabajo, diverge la
  experiencia y obliga a corregir la misma falla de accesibilidad varias veces.
- **Solo biblioteca de componentes, sin gobierno**: depende de la adopción manual y no deja rastro
  de por qué se decidió cada regla.

## Consecuencias

- Mayor esfuerzo inicial: contratos, validadores y documentos de gobierno antes de escalar.
- Cada cambio se clasifica por nivel (0 a 3) y sigue la
  [política de cambio](../politicas/cambio-y-excepcion.md).
- Un componente que hoy solo necesita un producto no entra al núcleo; se queda como extensión hasta
  que un segundo producto lo necesite.
- La prueba decisiva de la arquitectura: cambiar de tema sin reprogramar comportamiento y compartir
  componentes entre CRM y GRC sin duplicarlos.

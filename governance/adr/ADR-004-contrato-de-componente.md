# ADR-004 — Contrato de componente

- **Estado:** propuesto
- **Fecha:** 2026-12-02
- **Responsable:** UX Lead (Emiliano Hernandez)
- **Aprueba:** Tech Lead (Angel Rodriguez)

## Contexto

El catálogo explica para qué sirve cada componente y cuándo no usarlo, y los tipos de TypeScript
dicen qué props acepta. Ninguno de los dos fija qué promete el componente: sus partes, sus
estados, qué hace con el teclado, cómo recibe el foco, qué expone a lectores de pantalla. Esa
información vive dispersa en el código y en las pruebas, y una prop nueva puede aparecer sin
documentación (o un agente puede describir una prop que no existe).

## Decisión

1. Cada componente puede tener un **contrato** en `src/catalog/contracts/CnX.contract.ts`, tipado
   con `CnComponentContract`: anatomía, todas sus props propias (descripción y valor por defecto),
   estados, eventos, teclado, foco, accesibilidad (rol, nombre, ARIA, contraste) y ejemplos
   correcto/incorrecto.
2. `component-contract.test.ts` lee el tipo `CnXProps` con el parser de TypeScript y exige que el
   contrato documente **exactamente** las props propias (las heredadas de la librería base no
   cuentan): una prop sin documentar o una inventada falla. También exige que los eventos estén
   completos y que existan los estados que las props implican (Cargando, Error, Deshabilitado,
   Skeleton), además de Reposo y Foco visible.
3. Se empieza con un **piloto**: `CnButton`, `CnTextField` y `CnDataTable`. Si el formato funciona,
   se extiende al resto y se vuelve parte de la definición de terminado.
4. El contrato describe el código de la rama en la que vive: no promete comportamiento que todavía
   no existe.

## Alternativas descartadas

- **Contratos en JSON con esquema aparte**: el tipo de TypeScript ya los valida al compilar y se
  editan con autocompletado; un JSON duplicaría la validación.
- **Leer las props con el compilador completo**: tarda decenas de segundos y no resuelve bien los
  tipos de la librería base; leer el archivo del componente es rápido y describe justo la API que
  define este repositorio.
- **Exigirlo de golpe a todos los componentes**: más de cien contratos antes de validar el formato.

## Consecuencias

- Cambiar una prop de un componente con contrato obliga a actualizar el contrato en el mismo PR.
- El contrato es la base para la documentación por componente y para el contexto de los agentes
  de IA.
- Los contratos no se publican en el paquete: viven en el catálogo y en las pruebas.

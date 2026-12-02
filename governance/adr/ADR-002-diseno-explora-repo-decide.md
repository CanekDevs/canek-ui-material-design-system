# ADR-002 — El diseño explora, el repositorio decide

- **Estado:** propuesto
- **Fecha:** 2026-12-02
- **Responsable:** UX Lead (Emiliano Hernandez)
- **Aprueba:** Tech Lead (Angel Rodriguez)

## Contexto

El equipo diseña en un archivo de diseño compartido (variables de color con modo claro y oscuro,
estilos de texto y una ficha por componente) y en un lienzo de revisión que pinta los componentes
reales. Hace falta que un ajuste visual (un padding, un gris, un radio) llegue al código sin
perderse y sin que el archivo de diseño se vuelva una segunda fuente de verdad que diverja del
repositorio.

## Decisión

1. **El repositorio es la fuente canónica** de tokens, contratos y comportamiento. El archivo de
   diseño es para explorar y proponer.
2. El archivo de diseño se **genera desde el código** (fichas capturadas de las historias, con sus
   colores ligados a las variables de rol), de modo que parte siempre del estado real.
3. **Ciclo de cambio de diseño a código:**
   1. Diseño edita la ficha del componente (columna clara) o el valor de una variable de rol, y deja
      un comentario con la intención.
   2. Se lee el cambio, se clasifica por nivel ([`fronteras.md`](../fronteras.md)) y se implementa
      en una rama: un valor nuevo entra como token; un cambio de estructura, en el componente.
   3. Se vuelve a capturar y se compara contra el diseño aprobado; se revisa en Storybook en claro y
      oscuro.
   4. Pasa las puertas de calidad y se aprueba en un PR según la matriz RACI.
4. Un cambio hecho en diseño **no llega a los productos** hasta completar el ciclo.

## Alternativas descartadas

- **El archivo de diseño como fuente de verdad** con exportación automática a código: los cambios
  saltarían la revisión técnica y las pruebas, y los colores sueltos no se pueden convertir a
  tokens de forma confiable.
- **Mantener diseño y código por separado** sin ciclo definido: ya produjo divergencias (fuentes,
  grises y espaciados distintos entre diseño y componentes).

## Consecuencias

- Cada ajuste visual deja rastro: comentario en diseño, commit y PR.
- Diseño debe usar variables y estilos, no valores sueltos: un valor sin variable no se acepta como
  token hasta que se crea el rol.
- La columna oscura de cada ficha se deriva del modo oscuro de las variables; no se edita a mano.
- Hace falta una puerta de regresión visual que compare contra referencias aprobadas (pendiente).

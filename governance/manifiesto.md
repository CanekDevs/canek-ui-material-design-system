# Manifiesto

Principios que el sistema respeta siempre. Son pocos a propósito: si un cambio choca con alguno, se
corrige el cambio o se abre un ADR para discutir el principio; no se ignora en silencio.

Aprobado por: UX Lead (principios) y Tech Lead (consultado). Ver [`raci.md`](./raci.md).

## 1. Consistencia funcional

Un mismo problema se resuelve con el mismo componente o patrón en todos los productos. La identidad
de un producto puede cambiar sin alterar sus comportamientos críticos: un tema nunca modifica la
lógica de negocio, los permisos, los pasos de aprobación ni los cálculos.

## 2. Accesibilidad por defecto

Todo componente cumple contraste AA en claro y en oscuro, se puede usar con teclado, tiene foco
visible y nombres accesibles. Las pruebas automáticas no prueban por sí solas la conformidad
completa: se complementan con revisión manual y, cuando corresponde, con usuarios.

## 3. Reutilizar antes de crear

Crear un componente es la última opción (ver la regla de utilidad en [`AGENTS.md`](../AGENTS.md)).
Lo que comparten dos componentes vive una sola vez.

## 4. Intenciones, no valores

Los componentes consultan tokens de intención (acción primaria, texto atenuado, borde de campo), no
colores ni medidas sueltas. Un valor nuevo entra primero como token.

## 5. Formatos abiertos e interoperables

Los artefactos canónicos (tokens, contratos, decisiones) están en formatos abiertos, documentados y
versionados en Git, para que ninguna herramienta sea indispensable.

## 6. Trazabilidad

Todo cambio estructural queda versionado, revisado y explicado: un PR, una línea en el CHANGELOG y,
si cambia una regla, un ADR. Toda excepción tiene motivo, responsable, fecha de revisión y plan.

## 7. El diseño explora, el repositorio decide

El archivo de diseño es el lugar para explorar y proponer. La fuente canónica de tokens, contratos y
comportamiento es el repositorio. Un cambio visual propuesto en diseño no llega a los productos
hasta que se implementa, pasa las puertas de calidad y se aprueba en un PR.

## 8. Autonomía limitada de la IA

La IA propone; las políticas, las pruebas y las personas deciden. La IA no redefine los estándares
compartidos ni publica cambios normativos sin revisión humana. Una propiedad, un token o un patrón
inventado por IA debe fallar la validación.

## 9. Verificación centrada en usuarios

La plataforma no sustituye la investigación. Los cambios de experiencia se sustentan en evidencia
de uso (investigación, pruebas, métricas) y no solo en preferencia estética.

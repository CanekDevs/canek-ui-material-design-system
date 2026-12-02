# Matriz RACI

- **R** (responsable): ejecuta el trabajo.
- **A** (aprobador): responde por el resultado final. Cada actividad tiene **exactamente un A**; la
  prueba de gobierno lo verifica.
- **C** (consultado): opina antes de decidir.
- **I** (informado): se entera de la decisión.

Una celda puede combinar letras (`A/R`). Las celdas vacías se marcan con `—`.

## Roles

| Rol       | Persona               |
| --------- | --------------------- |
| UX Lead   | Emiliano Hernandez    |
| Tech Lead | Angel Rodriguez       |
| Dev       | Equipos de desarrollo |
| Dirección | Dirección del área    |

## Actividades

| Actividad                            | UX Lead | Tech Lead | Dev | Dirección |
| ------------------------------------ | ------- | --------- | --- | --------- |
| Principios UX y manifiesto           | A/R     | C         | I   | I         |
| Tokens de intención y temas          | A/R     | C         | I   | I         |
| Diseño de componentes y patrones     | A/R     | C         | C   | I         |
| Programación de componentes          | C       | A         | R   | I         |
| Arquitectura técnica y APIs públicas | C       | A/R       | C   | I         |
| Puertas de calidad y CI              | C       | A/R       | C   | I         |
| Accesibilidad                        | A/R     | C         | R   | I         |
| Registro de decisiones (ADR)         | R       | A         | C   | I         |
| Excepciones a reglas de diseño       | A       | C         | R   | I         |
| Excepciones a reglas técnicas        | C       | A         | R   | I         |
| Publicación de versiones             | I       | A/R       | I   | I         |
| Inversión y prioridades              | C       | C         | I   | A/R       |

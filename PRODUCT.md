# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Docentes o instructores de SENATI que revisan a sus estudiantes para decidir a quién hacer seguimiento.

## Product Purpose

Estimar el nivel de rendimiento académico (Bajo, Medio, Alto) de un estudiante o de un grupo, como apoyo a la decisión de seguimiento.

## Capabilities and Constraints

- Predicción individual con un formulario de 12 datos.
- Reporte de grupo a partir de un CSV (máximo 1000 registros), con descarga del reporte.
- React con Vite; predicción con una función de Python (`api/predict.py`) y un modelo Random Forest. Despliegue en Vercel.
- Idioma: español.

## Brand Commitments

- Apariencia inspirada en el Blackboard de SENATI, con el logo de SENATI y su azul. No se usa el logo de Blackboard.

## Evidence on Hand

- Datos: Student Performance, UCI Machine Learning Repository, uso didáctico. No son datos de estudiantes de SENATI.
- Datos de ejemplo en `public/estudiantes_prueba.csv`.

## Product Principles

- Es apoyo para el docente: no sirve para sancionar ni excluir estudiantes.
- No se piden nombres de estudiantes.
- El resultado es una estimación con probabilidades, no un veredicto.

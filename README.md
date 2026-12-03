# Predicción del rendimiento académico

Web en React con Vite. La predicción la hace una función de Python (`api/predict.py`) con un modelo Random Forest ajustado para detectar mejor el nivel Bajo.

## Ejecutar en la computadora
Terminal 1:
```
python -m pip install -r requirements.txt
python dev_api.py
```
Terminal 2:
```
npm install
npm run dev
```

## Desplegar en Vercel
Importar el repositorio en Vercel y pulsar Deploy. No necesita variables de entorno.

## Datos
Student Performance, UCI Machine Learning Repository. Uso didáctico.

## Carpetas
| Carpeta | Contenido |
|---|---|
| `src/` y `api/` | Aplicación web y función de predicción |
| `entrenamiento/` | Notebook, datos, gráficos, modelo y versión en Streamlit |
| `evidencias/` | Capturas de la web y diagrama de funcionamiento |

## Limitaciones
Los datos son de estudiantes de secundaria de dos colegios de Portugal. El modelo depende mucho de las notas de periodos anteriores y es solo un apoyo para el docente.

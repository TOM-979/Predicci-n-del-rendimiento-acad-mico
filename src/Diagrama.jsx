const ETAPAS = [
  ['Entrenamiento', [
    ['Datos históricos', 'UCI, 1044 registros'],
    ['Preparación', 'Limpieza y variables'],
    ['División', '835 entrenar, 209 probar'],
    ['Comparación y ajuste', '4 algoritmos y métricas'],
    ['Modelo guardado', 'Random Forest ajustado, Joblib'],
  ]],
  ['Uso de la aplicación', [
    ['Docente', 'Ingresa datos o un CSV'],
    ['Web en React', 'Envía a /api/predict'],
    ['API en Python', 'Carga el modelo'],
    ['predict()', 'Nivel y probabilidades'],
    ['Seguimiento', 'El docente decide'],
  ]],
]

export default function Diagrama() {
  return (
    <div className="diagrama">
      {ETAPAS.map(([titulo, pasos]) => (
        <div key={titulo}>
          <h3>{titulo}</h3>
          <ol>
            {pasos.map(([nombre, detalle]) => <li key={nombre}><b>{nombre}</b><span>{detalle}</span></li>)}
          </ol>
        </div>
      ))}
    </div>
  )
}

import { useState } from 'react'
import R from './resultados.json'
import Diagrama from './Diagrama.jsx'
import { NIVELES } from './niveles.js'

const pct = (v) => `${(v * 100).toFixed(1)}\u00a0%`
const CONJUNTOS = {
  prueba: ['Datos de prueba', ['Accuracy', 'Precision', 'Recall', 'F1', 'Recall Bajo']],
  val: ['Validación cruzada', ['Accuracy', 'F1', 'Recall Bajo']],
}
const VARIABLES = {
  G2: 'Nota del periodo 2', G1: 'Nota del periodo 1', curso: 'Curso', age: 'Edad', schoolsup: 'Refuerzo del colegio',
  absences: 'Inasistencias', higher: 'Quiere estudios superiores', activities: 'Actividades extracurriculares',
  internet: 'Internet en casa', studytime: 'Estudio por semana', failures: 'Cursos reprobados', paid: 'Clases particulares',
}

export default function Modelo() {
  const [conjunto, setConjunto] = useState('prueba')
  const [titulo, metricas] = CONJUNTOS[conjunto]
  const filas = R[conjunto]
  const mejores = metricas.map((_, i) => Math.max(...filas.map((f) => f[i + 1])))
  const [total, entrena, prueba] = R.n
  const pesos = Object.entries(R.imp).slice(0, 6)

  return (
    <>
      <section className="tarjeta">
        <h2>Cómo funciona la solución</h2>
        <p>{total} registros: {entrena} para entrenar y {prueba} para probar, sin repetir alumnos entre ambos grupos.</p>
        <Diagrama />
      </section>

      <section className="tarjeta">
        <div className="titulo-tabla">
          <h2>4 algoritmos y el modelo ajustado</h2>
          <div className="conmutador" role="group" aria-label="Conjunto evaluado">
            {Object.entries(CONJUNTOS).map(([id, [texto]]) => (
              <button key={id} type="button" aria-pressed={conjunto === id} onClick={() => setConjunto(id)}>{texto}</button>
            ))}
          </div>
        </div>
        <div className="tabla" tabIndex="0" role="region" aria-label={`Métricas en ${titulo}`}>
          <table>
            <thead><tr><th>Algoritmo</th>{metricas.map((m) => <th key={m}>{m}</th>)}</tr></thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f[0]} className={f[0] === R.mejor ? 'elegido' : undefined}>
                  <th scope="row">{f[0]}{f[0] === R.mejor && <span className="sello">Elegido</span>}</th>
                  {metricas.map((m, i) => (
                    <td key={m}>
                      <span className={f[i + 1] === mejores[i] ? 'maximo' : undefined}>{pct(f[i + 1])}</span>
                      <span className="medida"><i style={{ transform: `scaleX(${f[i + 1]})` }} /></span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="nota">En negrita y azul, el valor más alto de cada columna.</p>
      </section>

      <div className="pareja">
        <section className="tarjeta">
          <h2>Matriz de confusión</h2>
          <p>{R.mejor} en los {prueba} registros de prueba.</p>
          <table className="matriz">
            <thead><tr><th>Real \ Predicho</th>{NIVELES.map((n) => <th key={n}>{n}</th>)}</tr></thead>
            <tbody>
              {NIVELES.map((n, i) => {
                const suma = R.matriz[i].reduce((a, b) => a + b, 0)
                return (
                  <tr key={n}>
                    <th scope="row">{n}</th>
                    {R.matriz[i].map((v, j) => (
                      <td key={j} className={i === j ? 'acierto' : undefined} style={{ '--peso': `${Math.round((v / suma) * 100)}%` }}>{v}</td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="nota">De {R.matriz[0].reduce((a, b) => a + b, 0)} estudiantes de nivel Bajo, detectó {R.matriz[0][0]}. Los otros {R.matriz[0][1]} quedaron como Medio.</p>
        </section>

        <section className="tarjeta">
          <h2>Por qué {R.mejor}</h2>
          <p>Lo más costoso es no detectar a un estudiante de nivel Bajo. Se probaron {R.ajuste.candidatos} configuraciones con validación cruzada repetida, usando solo los datos de entrenamiento.</p>
          <p>Se eligió la de mayor Recall en Bajo entre las que no perdían más de 0.01 de F1: un Random Forest que da el doble de peso a esa clase.</p>
          <table>
            <thead><tr><th>Medida</th><th>Antes</th><th>Ahora</th></tr></thead>
            <tbody>
              <tr><th scope="row">Recall Bajo (validación)</th><td>{pct(R.ajuste.antes.recall)}</td><td><b>{pct(R.ajuste.despues.recall)}</b></td></tr>
              <tr><th scope="row">Bajo detectados (prueba)</th><td>{R.ajuste.antes.detectados} de {R.ajuste.bajos}</td><td><b>{R.ajuste.despues.detectados} de {R.ajuste.bajos}</b></td></tr>
              <tr><th scope="row">Falsas alarmas (prueba)</th><td>{R.ajuste.antes.falsas}</td><td>{R.ajuste.despues.falsas}</td></tr>
              <tr><th scope="row">Precisión en Bajo (validación)</th><td>{pct(R.ajuste.antes.precision)}</td><td>{pct(R.ajuste.despues.precision)}</td></tr>
            </tbody>
          </table>
        </section>
      </div>

      <div className="pareja">
        <section className="tarjeta">
          <h2>Qué variables pesan más</h2>
          <p>Cuánto baja el F1 al desordenar cada variable.</p>
          <ul className="pesos">
            {pesos.map(([k, v]) => (
              <li key={k}>
                <span>{VARIABLES[k]}</span>
                <span className="medida"><i style={{ transform: `scaleX(${Math.max(v, 0) / pesos[0][1]})` }} /></span>
                <span className="num">{v.toFixed(3)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="tarjeta">
          <h2>Sin las notas del curso</h2>
          <p>El mismo algoritmo, entrenado con menos notas.</p>
          <table>
            <thead><tr><th>Entradas</th><th>Accuracy</th><th>Recall Bajo</th></tr></thead>
            <tbody>
              {R.temprano.map(([caso, acc, , bajo]) => <tr key={caso}><th scope="row">{caso}</th><td>{pct(acc)}</td><td>{pct(bajo)}</td></tr>)}
            </tbody>
          </table>
        </section>
      </div>

      <section className="tarjeta">
        <h2>Limitaciones</h2>
        <ul className="lista">
          <li>Los datos son de estudiantes de secundaria de dos colegios de Portugal (UCI, P. Cortez). Antes de usarlo en otra institución hay que entrenarlo con sus propios registros.</li>
          <li>Depende mucho de la nota del periodo 2: sin notas del curso no es confiable.</li>
          <li>No hay porcentaje de asistencia ni tareas entregadas; se usan las inasistencias y las demás variables disponibles.</li>
          <li>El nivel sale de la nota final (Bajo 0 a 9, Medio 10 a 13, Alto 14 a 20), que no se usa como entrada.</li>
          <li>Es una estimación de apoyo, no un diagnóstico ni un motivo de sanción o exclusión.</li>
        </ul>
      </section>
    </>
  )
}

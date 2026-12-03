import { useEffect, useRef, useState } from 'react'
import { predecir } from './api.js'
import { NIVELES, SUGERENCIA } from './niveles.js'
import Cuenta from './Cuenta.jsx'

const INICIAL = {
  curso: 'Matemática', age: 17, G1: 8, G2: 8, absences: 6, studytime: 2, failures: 1,
  schoolsup: 'no', paid: 'no', activities: 'no', higher: 'yes', internet: 'yes',
}
const SECCIONES = [
  ['Datos académicos', [
    ['curso', 'Curso', [['Matemática', 'Matemática'], ['Lengua', 'Lengua']]],
    ['G1', 'Nota del periodo 1 (0 a 20)', [0, 20]],
    ['G2', 'Nota del periodo 2 (0 a 20)', [0, 20]],
    ['absences', 'Inasistencias', [0, 93]],
    ['failures', 'Cursos reprobados antes', [0, 3]],
  ]],
  ['Datos del estudiante', [
    ['age', 'Edad', [15, 22]],
    ['studytime', 'Estudio por semana', [[1, 'Menos de 2 horas'], [2, 'De 2 a 5 horas'], [3, 'De 5 a 10 horas'], [4, 'Más de 10 horas']]],
  ]],
]
const APOYOS = [
  ['schoolsup', 'Recibe refuerzo del colegio'],
  ['paid', 'Paga clases particulares'],
  ['activities', 'Actividades extracurriculares'],
  ['higher', 'Quiere estudios superiores'],
  ['internet', 'Tiene internet en casa'],
]

export default function Individual({ alResultado }) {
  const [datos, setDatos] = useState(INICIAL)
  const [res, setRes] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const salida = useRef(null)

  const cambiar = (k, v) => { setDatos({ ...datos, [k]: v }); setRes(null) }

  useEffect(() => { alResultado(res?.nivel ?? null) }, [res, alResultado])

  useEffect(() => {
    if (!res && !error) return
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    salida.current?.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' })
  }, [res, error])

  async function enviar(e) {
    e.preventDefault()
    setCargando(true); setError(''); setRes(null)
    try {
      setRes((await predecir([datos]))[0])
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <>
      <form className="formulario" onSubmit={enviar}>
        {SECCIONES.map(([titulo, campos]) => (
          <fieldset key={titulo} className="tarjeta" disabled={cargando}>
            <legend>{titulo}</legend>
            <div className="campos">
              {campos.map(([k, etiqueta, op]) => (
                <div key={k} className="campo">
                  <label htmlFor={k}>{etiqueta}</label>
                  {Array.isArray(op[0]) ? (
                    <select id={k} name={k} value={datos[k]} onChange={(e) => cambiar(k, e.target.value)}>
                      {op.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                    </select>
                  ) : (
                    <>
                      <input id={k} name={k} type="number" inputMode="numeric" autoComplete="off" required min={op[0]} max={op[1]}
                        value={datos[k]} onChange={(e) => cambiar(k, e.target.value)} />
                      <input type="range" aria-label={`${etiqueta}, deslizador`} min={op[0]} max={op[1]}
                        value={datos[k] === '' ? op[0] : datos[k]} onChange={(e) => cambiar(k, e.target.value)}
                        style={{ '--lleno': `${Math.min(Math.max((datos[k] - op[0]) / (op[1] - op[0]), 0), 1) * 100}%` }} />
                    </>
                  )}
                </div>
              ))}
            </div>
          </fieldset>
        ))}
        <fieldset className="tarjeta" disabled={cargando}>
          <legend>Apoyo y contexto</legend>
          {APOYOS.map(([k, etiqueta]) => (
            <div key={k} className="pregunta" role="radiogroup" aria-labelledby={`p-${k}`}>
              <span id={`p-${k}`}>{etiqueta}</span>
              <div className="opciones">
                {[['no', 'No'], ['yes', 'Sí']].map(([v, t]) => (
                  <label key={v}>
                    <input type="radio" name={k} value={v} checked={datos[k] === v} onChange={() => cambiar(k, v)} />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
        <button className="principal" disabled={cargando}>{cargando && <span className="giro" aria-hidden="true" />}{cargando ? 'Calculando…' : 'Predecir rendimiento'}</button>
      </form>
      <div ref={salida} className="salida" aria-live="polite">
        {error && <p className="error" role="alert">{error}</p>}
        {res && (
          <section className={`tarjeta resultado ${res.nivel}`}>
            <div className="veredicto">
              <h2>Nivel de rendimiento estimado</h2>
              <strong>{res.nivel}</strong>
              <p>{SUGERENCIA[res.nivel]}</p>
            </div>
            <ul aria-label="Probabilidad de cada nivel">
              {NIVELES.map((n) => (
                <li key={n} className={n}>
                  <span>{n}</span>
                  <div className="barra"><i style={{ transform: `scaleX(${res.prob[n]})` }} /></div>
                  <span className="num"><Cuenta valor={Math.round(res.prob[n] * 100)} sufijo={'\u00a0%'} /></span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}

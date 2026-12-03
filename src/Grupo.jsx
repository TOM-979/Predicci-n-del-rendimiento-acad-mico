import { useState } from 'react'
import { predecir } from './api.js'
import Icono from './Iconos.jsx'
import { NIVELES } from './niveles.js'
import Cuenta from './Cuenta.jsx'

const COLUMNAS = ['curso', 'age', 'G1', 'G2', 'absences', 'studytime', 'failures', 'schoolsup', 'paid', 'activities', 'higher', 'internet']

function leerCsv(texto) {
  const lineas = texto.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim())
  if (lineas.length < 2) throw new Error('El archivo está vacío.')
  const sep = lineas[0].includes(';') ? ';' : ','
  const partir = (l) => l.split(sep).map((v) => v.trim().replace(/^"|"$/g, ''))
  const cabecera = partir(lineas[0])
  const faltan = COLUMNAS.filter((c) => !cabecera.includes(c))
  if (faltan.length) throw new Error(`Al archivo le faltan columnas: ${faltan.join(', ')}.`)
  return lineas.slice(1).map((l) => {
    const v = partir(l)
    const fila = Object.fromEntries(COLUMNAS.map((c) => [c, v[cabecera.indexOf(c)]]))
    // La columna «real» es opcional y solo sirve para comparar; no se envía como entrada del modelo.
    if (NIVELES.includes(v[cabecera.indexOf('real')])) fila.real = v[cabecera.indexOf('real')]
    return fila
  })
}

function descargar(filas) {
  const cab = ['registro', ...COLUMNAS, 'nivel_estimado', 'prob_bajo', ...(filas.some((f) => f.real) ? ['real'] : [])]
  const csv = [cab, ...filas.map((f) => cab.map((c) => f[c]))].map((l) => l.join(',')).join('\n')
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'reporte.csv' })
  a.click()
  URL.revokeObjectURL(url)
}

export default function Grupo() {
  const [filas, setFilas] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [encima, setEncima] = useState(false)
  const [nivel, setNivel] = useState('Bajo')

  async function procesar(obtener) {
    setCargando(true); setError(''); setFilas(null); setNivel('Bajo')
    try {
      const datos = leerCsv(await obtener())
      const res = await predecir(datos.map(({ real, ...entradas }) => entradas))
      setFilas(datos.map((d, i) => ({ ...d, registro: i + 1, nivel_estimado: res[i].nivel, prob_bajo: res[i].prob.Bajo.toFixed(2), prob: res[i].prob })))
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  const leer = (f) => { if (f && !cargando) procesar(() => f.text()) }

  const lista = filas?.filter((f) => f.nivel_estimado === nivel).sort((a, b) => b.prob[nivel] - a.prob[nivel])

  const conReal = filas?.filter((f) => f.real) ?? []
  const aciertos = conReal.filter((f) => f.real === f.nivel_estimado).length
  const bajosReales = conReal.filter((f) => f.real === 'Bajo')
  const detectados = bajosReales.filter((f) => f.nivel_estimado === 'Bajo').length

  return (
    <>
      <section className="tarjeta">
        <h2>Cargar estudiantes</h2>
        <p>Sube un archivo CSV (valores separados por comas) con las columnas del ejemplo. No incluyas nombres.</p>
        <label className={encima ? 'zona encima' : 'zona'}
          onDragOver={(e) => { e.preventDefault(); setEncima(true) }}
          onDragLeave={() => setEncima(false)}
          onDrop={(e) => { e.preventDefault(); setEncima(false); leer(e.dataTransfer.files[0]) }}>
          <input type="file" accept=".csv" disabled={cargando}
            onChange={(e) => { leer(e.target.files[0]); e.target.value = '' }} />
          <Icono nombre="subir" />
          <span><b>Elegir archivo CSV</b> o arrastrarlo aquí</span>
        </label>
        <div className="acciones">
          <button type="button" className="principal" disabled={cargando}
            onClick={() => procesar(() => fetch('/estudiantes_prueba.csv').then((r) => r.text()))}>
            {cargando ? 'Calculando…' : 'Usar datos de prueba'}
          </button>
          <a href="/estudiantes_prueba.csv" download>Descargar ejemplo</a>
        </div>
      </section>
      {error && <p className="error" role="alert">{error}</p>}
      {filas && (
        <div className="salida" aria-live="polite">
          <div className="conteo">
            {NIVELES.map((n) => {
              const total = filas.filter((f) => f.nivel_estimado === n).length
              return (
                <button key={n} type="button" className={`tarjeta ${n}`} aria-pressed={nivel === n} onClick={() => setNivel(n)}>
                  <span>Nivel {n}</span>
                  <strong><Cuenta valor={total} /></strong>
                  <small>{Math.round((total / filas.length) * 100)}&nbsp;% de {filas.length}</small>
                  <i aria-hidden="true" style={{ transform: `scaleX(${total / filas.length})` }} />
                </button>
              )
            })}
          </div>
          {conReal.length > 0 && (
            <section className="tarjeta comparacion">
              <h2>Nivel real frente a nivel estimado</h2>
              <p><b><Cuenta valor={aciertos} /></b> aciertos de {conReal.length} registros con nivel real ({(aciertos / conReal.length * 100).toFixed(1)}&nbsp;%).</p>
              {bajosReales.length > 0 && <p><b><Cuenta valor={detectados} /></b> detectados de {bajosReales.length} estudiantes que realmente tenían nivel Bajo ({(detectados / bajosReales.length * 100).toFixed(1)}&nbsp;%).</p>}
            </section>
          )}
          <section className="tarjeta">
            <div className="titulo-tabla">
              <h2>{nivel === 'Bajo' ? 'Estudiantes que requieren seguimiento' : `Estudiantes en nivel ${nivel}`}</h2>
              <button type="button" onClick={() => descargar(filas)}><Icono nombre="bajar" />Descargar reporte completo</button>
            </div>
            {lista.length === 0 ? <p>Ningún registro quedó en nivel {nivel}.</p> : (
              <div key={nivel} className="tabla" tabIndex="0" role="region" aria-label={`Tabla de estudiantes en nivel ${nivel}`}>
                <table>
                  <thead><tr><th>Registro</th><th>Prob. {nivel}</th><th>Curso</th><th>Nota 1</th><th>Nota 2</th><th>Faltas</th>{conReal.length > 0 && <th>Nivel real</th>}</tr></thead>
                  <tbody>
                    {lista.map((f) => (
                      <tr key={f.registro}><td>{f.registro}</td><td><span className={`prob ${nivel}`}>{Math.round(f.prob[nivel] * 100)}&nbsp;%</span></td><td>{f.curso}</td><td>{f.G1}</td><td>{f.G2}</td><td>{f.absences}</td>{conReal.length > 0 && <td>{f.real ?? 'Sin dato'}{f.real && <span className={f.real === nivel ? 'marca-ok' : 'marca-no'}>{f.real === nivel ? 'Coincide' : 'No coincide'}</span>}</td>}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  )
}

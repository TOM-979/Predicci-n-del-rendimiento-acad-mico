import { useEffect, useState } from 'react'
import Individual from './Individual.jsx'
import Grupo from './Grupo.jsx'
import Modelo from './Modelo.jsx'
import Icono from './Iconos.jsx'
import { NIVELES, SUGERENCIA } from './niveles.js'

const VISTAS = [
  ['uno', 'Un estudiante', 'Completa los datos y obtén el nivel de rendimiento estimado.'],
  ['grupo', 'Reporte de un grupo', 'Carga un archivo CSV y revisa quiénes requieren seguimiento.'],
  ['modelo', 'El modelo', 'Cómo se entrenó, qué tan bien acierta y cuáles son sus límites.'],
]

export default function App() {
  const [vista, setVista] = useState('uno')
  const [nivel, setNivel] = useState(null)
  const [entrando, setEntrando] = useState(true)
  // La entrada ocurre una sola vez; después se quita para que no se repita al cambiar de vista.
  useEffect(() => {
    const espera = setTimeout(() => setEntrando(false), 2600)
    return () => clearTimeout(espera)
  }, [])
  const [, titulo, resumen] = VISTAS.find(([id]) => id === vista)

  return (
    <div className={entrando ? 'marco entrando' : 'marco'}>
      {entrando && (
        <div className="intro" aria-hidden="true">
          <img src="/senati.webp" alt="" width="3840" height="1037" />
          <p>Predicción del rendimiento académico</p>
          <span />
        </div>
      )}
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <div className="lateral">
        <div className="marca">
          <img src="/senati.webp" alt="SENATI" width="3840" height="1037" />
        </div>
        <nav aria-label="Principal" data-vista={vista}>
          <span className="indicador" aria-hidden="true" />
          {VISTAS.map(([id, texto]) => (
            <button key={id} type="button" aria-current={vista === id ? 'page' : undefined} onClick={() => setVista(id)}>
              <Icono nombre={id} />
              {texto}
            </button>
          ))}
        </nav>
        <p className="pie">Predicción del rendimiento académico</p>
      </div>

      <header className="cabecera">
        <h1>{titulo}</h1>
      </header>

      <main id="contenido" tabIndex="-1">
        <div className="portada">
          <svg viewBox="0 0 420 140" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
            <path className="c1" d="M150 0h70l60 70-60 70h-70l60-70Z" />
            <path className="c2" d="M240 0h45l60 70-60 70h-45l60-70Z" />
            <path className="c3" d="M310 0h22l60 70-60 70h-22l60-70Z" />
          </svg>
          <h2>Predicción del rendimiento académico</h2>
          <p>{resumen}</p>
        </div>
        <div hidden={vista !== 'uno'}><Individual alResultado={setNivel} /></div>
        <div hidden={vista !== 'grupo'}><Grupo /></div>
        {vista === 'modelo' && <Modelo />}
      </main>

      <aside className="guia">
        <h2>Cómo leer el resultado</h2>
        <dl>
          {NIVELES.map((n) => (
            <div key={n} className={vista === 'uno' && nivel === n ? `${n} activo` : n}>
              <dt>Nivel {n}</dt>
              <dd>{SUGERENCIA[n]}</dd>
            </div>
          ))}
        </dl>
        <h2>Uso responsable</h2>
        <p>Herramienta de apoyo para el docente. No sirve para sancionar ni excluir estudiantes.</p>
        <p>El modelo se entrenó con datos públicos de Student Performance (UCI), de uso didáctico.</p>
      </aside>
    </div>
  )
}

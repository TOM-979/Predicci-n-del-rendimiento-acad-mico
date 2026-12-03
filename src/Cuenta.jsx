import { useEffect, useRef } from 'react'

// Cuenta desde 0 hasta el valor. El lector de pantalla recibe solo el número final.
export default function Cuenta({ valor, sufijo = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const nodo = ref.current
    const pintar = (n) => { nodo.textContent = `${n}${sufijo}` }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pintar(valor); return }
    let cuadro
    let inicio
    const paso = (t) => {
      inicio ??= t
      const p = Math.min((t - inicio) / 600, 1)
      pintar(Math.round(valor * (1 - (1 - p) ** 3)))
      if (p < 1) cuadro = requestAnimationFrame(paso)
    }
    pintar(0)
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [valor, sufijo])
  return (
    <>
      <span ref={ref} aria-hidden="true" />
      <span className="oculto">{valor}{sufijo}</span>
    </>
  )
}

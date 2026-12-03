export async function predecir(filas) {
  let r
  try {
    r = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filas }),
    })
  } catch {
    throw new Error('No hay conexión con el servidor. Revisa tu internet e intenta otra vez.')
  }
  const datos = await r.json().catch(() => null)
  if (!r.ok || !datos) throw new Error(datos?.error ?? 'El servidor no respondió. Intenta otra vez.')
  return datos.resultados
}

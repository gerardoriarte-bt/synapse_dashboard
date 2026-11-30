/** A dónde volver después del login, cuando el guardia no pudo decirlo · F6.13
 *
 *  **El enlace del correo del reporte abre `/?period=2026-10`**, y quien lo abre
 *  casi nunca tiene la sesión viva. Hay dos caminos al login y sólo uno lleva
 *  el destino:
 *
 *  - **sin token**, el `AuthGuard` navega con `state.from`, y eso basta;
 *  - **con un token vencido**, el `401` lo atrapa `AppProviders` y hace
 *    `window.location.assign('/login')`: una navegación de página entera, que
 *    no puede llevar estado del router. Ese es el caso común —el token queda
 *    guardado y vence— y por eso existe esto.
 *
 *  **`sessionStorage` y no la dirección**: es una comodidad de esta pestaña, y
 *  si no se puede guardar el login lleva a la consola como siempre.
 *
 *  **Sólo rutas propias**: `/algo`, nunca `//otro-sitio` ni una URL entera. Lo
 *  que se lee de vuelta se valida igual, porque el almacenamiento lo puede
 *  escribir cualquier script de la misma página.
 */
const CLAVE = 'synapseVolverA'

function esRutaPropia(ruta: string): boolean {
  return ruta.startsWith('/') && !ruta.startsWith('//') && !ruta.startsWith('/login')
}

export function guardarVolverA(ruta: string): void {
  if (!esRutaPropia(ruta)) return
  try {
    sessionStorage.setItem(CLAVE, ruta)
  } catch {
    // Sin almacenamiento, el login lleva a la consola.
  }
}

export function leerVolverA(): string | null {
  try {
    const ruta = sessionStorage.getItem(CLAVE)
    return ruta !== null && esRutaPropia(ruta) ? ruta : null
  } catch {
    return null
  }
}

export function olvidarVolverA(): void {
  try {
    sessionStorage.removeItem(CLAVE)
  } catch {
    // Nada que olvidar.
  }
}

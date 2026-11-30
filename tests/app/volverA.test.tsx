// @vitest-environment jsdom

/** El enlace del correo sobrevive al login · F6.13 · 2026-11-30
 *
 *  «Abrir en Synapse» enlaza `/?period=2026-10`, y quien lo abre casi nunca
 *  tiene la sesión viva. Medido en el navegador el mismo día: el período se
 *  perdía en los DOS caminos al login.
 *
 *  - **Sin token**, el guardia guardaba sólo `pathname`.
 *  - **Con un token vencido** —el caso común: queda guardado y vence—, el `401`
 *    hacía `window.location.assign('/login')` sin guardar nada.
 *
 *  Las pruebas siguen el período hasta la pantalla de destino, no hasta el
 *  almacenamiento: guardarlo y no usarlo se ve igual desde adentro.
 */
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it } from 'vitest'
import { AuthGuard } from '@/app/auth/AuthGuard'
import { signOut } from '@/app/auth/session'
import { AppProviders } from '@/app/providers/AppProviders'
import { ApiError } from '@/api/types'
import { Login } from '@/surfaces/console/Login'
import { server } from '../mocks/server'

const AUTH = '*/api/v1/auth/login'
const CLAVE = 'synapseVolverA'

afterEach(() => {
  signOut()
  sessionStorage.clear()
})

function Destino() {
  const { pathname, search } = useLocation()
  return <p>DESTINO {pathname + search}</p>
}

describe('sin token · el guardia', () => {
  it('lleva al login con la consulta, no sólo con la ruta', async () => {
    function LoginQueMuestra() {
      const from = (useLocation().state as { from?: string } | null)?.from
      return <p>VUELVE A {from}</p>
    }
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={['/?period=2026-10']}>
          <Routes>
            <Route path="/login" element={<LoginQueMuestra />} />
            <Route
              path="/"
              element={
                <AuthGuard>
                  <p>LA CONSOLA</p>
                </AuthGuard>
              }
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(await screen.findByText('VUELVE A /?period=2026-10')).toBeInTheDocument()
  })
})

describe('con un token vencido · el 401', () => {
  it('guarda a dónde volver antes de ir al login', async () => {
    window.history.pushState({}, '', '/?period=2026-10')
    function PideYRecibe401() {
      useQuery({
        queryKey: ['vencido'],
        queryFn: () => Promise.reject(new ApiError('UNAUTHORIZED', 'Token vencido', 401)),
        retry: false,
      })
      return null
    }
    render(
      <AppProviders>
        <PideYRecibe401 />
      </AppProviders>,
    )

    await waitFor(() => expect(sessionStorage.getItem(CLAVE)).toBe('/?period=2026-10'))
    window.history.pushState({}, '', '/')
  })
})

describe('el login', () => {
  function montarLogin() {
    return render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Destino />} />
        </Routes>
      </MemoryRouter>,
    )
  }

  async function entrar() {
    server.use(
      http.post(AUTH, () =>
        HttpResponse.json({
          success: true,
          data: {
            token: 'jwt.abc',
            user: { id: 'u-1', tenant_id: 't-1', email: 'prueba@uamx.test', role: 'planner', password_updated: true },
          },
        }),
      ),
    )
    await userEvent.type(screen.getByLabelText(/correo/i), 'prueba@uamx.test')
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'secreto123')
    await userEvent.click(screen.getByRole('button', { name: /entrar/i }))
  }

  it('sin estado del guardia, vuelve a lo que guardó el 401, con su período', async () => {
    sessionStorage.setItem(CLAVE, '/?period=2026-10')
    montarLogin()
    await entrar()

    expect(await screen.findByText('DESTINO /?period=2026-10')).toBeInTheDocument()
    // Y lo olvida: el próximo login sin enlace no tiene que volver a octubre.
    expect(sessionStorage.getItem(CLAVE)).toBeNull()
  })

  it('una ruta ajena guardada no se sigue · va a la consola', async () => {
    sessionStorage.setItem(CLAVE, '//otro-sitio.example/robar')
    montarLogin()
    await entrar()

    expect(await screen.findByText('DESTINO /')).toBeInTheDocument()
  })
})

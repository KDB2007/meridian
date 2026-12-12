import { cookies } from 'next/headers'
import { getPayloadClient } from './payload'

export const APP_SESSION_COOKIE = 'app-session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14 // 14 days

export type AppUserRecord = Record<string, unknown> & {
  id: string | number
  email: string
  collection?: string
}

export function createAppAuth(appUserCollection: 'users') {
  async function getCurrentUser(): Promise<AppUserRecord | null> {
    const cookieStore = await cookies()
    const token = cookieStore.get(APP_SESSION_COOKIE)?.value
    if (!token) return null

    try {
      const payload = await getPayloadClient()
      // Strictly isolated headers containing ONLY the app-session JWT (never ambient request cookies)
      const authHeaders = new Headers({ Authorization: `JWT ${token}` })
      const { user } = await payload.auth({ headers: authHeaders })
      if (!user || user.collection !== appUserCollection) {
        return null
      }
      return user as unknown as AppUserRecord
    } catch {
      return null
    }
  }

  async function setSessionCookie(token: string) {
    const cookieStore = await cookies()
    cookieStore.set(APP_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    })
  }

  async function clearSessionCookie() {
    const cookieStore = await cookies()
    cookieStore.set(APP_SESSION_COOKIE, '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 0,
    })
  }

  async function login(email: string, password: string): Promise<{
    user: AppUserRecord
    token: string
  }> {
    const payload = await getPayloadClient()
    const result = await payload.login({
      collection: appUserCollection,
      data: {
        email: email.trim().toLowerCase(),
        password,
      },
    })
    if (!result.token || !result.user) {
      throw new Error('Invalid email or password.')
    }
    await setSessionCookie(result.token)
    return {
      user: {
        ...(result.user as unknown as AppUserRecord),
        collection: appUserCollection,
      },
      token: result.token,
    }
  }

  async function logout() {
    await clearSessionCookie()
  }

  return {
    collection: appUserCollection,
    getCurrentUser,
    setSessionCookie,
    clearSessionCookie,
    login,
    logout,
  }
}

export const appAuth = createAppAuth('users')

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import axios from 'axios'
import type { LoginInput, RegisterInput, User } from '../types/auth.types'
import { authApi, getErrorMessage } from '../services/auth.api'
import { AuthContext } from './auth.context'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    authApi
      .getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((requestError: unknown) => {
        if (active && !(axios.isAxiosError(requestError) && requestError.response?.status === 401)) {
          setError(getErrorMessage(requestError))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (input: LoginInput) => {
    try {
      const authenticatedUser = await authApi.login(input)
      setUser(authenticatedUser)
      setError(null)
    } catch (requestError) {
      throw new Error(getErrorMessage(requestError), { cause: requestError })
    }
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    try {
      await authApi.register(input)
      setError(null)
    } catch (requestError) {
      throw new Error(getErrorMessage(requestError), { cause: requestError })
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
      setUser(null)
      setError(null)
    } catch (requestError) {
      throw new Error(getErrorMessage(requestError), { cause: requestError })
    }
  }, [])

  const value = useMemo(
    () => ({ error, loading, user, login, logout, register }),
    [error, loading, user, login, logout, register],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

import { createContext } from 'react'
import type { LoginInput, RegisterInput, User } from '../types/auth.types'

export interface AuthContextValue {
  error: string | null
  loading: boolean
  user: User | null
  login: (input: LoginInput) => Promise<void>
  logout: () => Promise<void>
  register: (input: RegisterInput) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

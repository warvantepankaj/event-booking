export type UserRole = 'CUSTOMER' | 'ORGANIZER' | 'ADMIN'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt?: string
  updatedAt?: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput extends LoginInput {
  name: string
  role: 'CUSTOMER' | 'ORGANIZER'
}

export interface AuthResponse<T> {
  success: boolean
  message: string
  data: T
}

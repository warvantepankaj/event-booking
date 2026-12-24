import axios from 'axios'
import { endpoints } from './endpoints'


interface CsrfResponse {
  success: boolean;
  message: string;
  data: {
    csrfToken: string;
  };
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function fetchCsrfToken(): Promise<string> {
  const response = await api.get<CsrfResponse>(
    endpoints.auth.csrfToken,
  )

  return response.data.data.csrfToken
}
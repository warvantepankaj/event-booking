// import axios from 'axios'
// import { api, fetchCsrfToken } from '../../../api/axios'
// import { endpoints } from '../../../api/endpoints'
// import type {
//   AuthResponse,
//   LoginInput,
//   RegisterInput,
//   User,
// } from '../types/auth.types'

// function getErrorMessage(error: unknown): string {
//   if (axios.isAxiosError<{ error?: { message?: string } }>(error)) {
//     if (!error.response) {
//       return 'Cannot reach the API. Check that the backend is running and VITE_API_PROXY_TARGET points to its port.'
//     }

//     return error.response.data.error?.message ?? 'The request could not be completed.'
//   }

//   return error instanceof Error ? error.message : 'The request could not be completed.'
// }

// export const authApi = {
//   async login(input: LoginInput): Promise<User> {
//     const csrfToken = await fetchCsrfToken()
//     const response = await api.post<AuthResponse<User>>(endpoints.auth.login, input, {
//       headers: { 'X-CSRF-Token': csrfToken },
//     })
//     await fetchCsrfToken()
//     return response.data.data
//   },

//   async register(input: RegisterInput): Promise<User> {
//     const csrfToken = await fetchCsrfToken()
//     const response = await api.post<AuthResponse<User>>(
//       endpoints.auth.register,
//       input,
//       { headers: { 'X-CSRF-Token': csrfToken } },
//     )
//     return response.data.data
//   },

//   async logout(): Promise<void> {
//     const csrfToken = await fetchCsrfToken()
//     await api.post(endpoints.auth.logout, undefined, {
//       headers: { 'X-CSRF-Token': csrfToken },
//     })
//   },

//   async getCurrentUser(): Promise<User> {
//     const response = await api.get<AuthResponse<User>>(endpoints.auth.me)
//     return response.data.data
//   },
// }

// export { getErrorMessage }

import axios from "axios";

import { api, fetchCsrfToken } from "../../../api/axios";
import { endpoints } from "../../../api/endpoints";

import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
  User,
} from "../types/auth.types";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Cannot reach the API. Check whether the backend is running.";
    }

    const data = error.response.data;

    return (
      data?.error?.message ??
      data?.message ??
      "The request could not be completed."
    );
  }

  return error instanceof Error
    ? error.message
    : "The request could not be completed.";
}

export const authApi = {
  async login(input: LoginInput): Promise<User> {
    const csrfToken = await fetchCsrfToken();

    const response = await api.post<AuthResponse<User>>(
      endpoints.auth.login,
      input,
      {
        headers: {
          "X-CSRF-Token": csrfToken,
        },
      }
    );

    // Login regenerates the Express session.
    // Fetch a fresh CSRF token for the new session.
    await fetchCsrfToken();

    return response.data.data;
  },

  async register(input: RegisterInput): Promise<User> {
    const csrfToken = await fetchCsrfToken();

    const response = await api.post<AuthResponse<User>>(
      endpoints.auth.register,
      input,
      {
        headers: {
          "X-CSRF-Token": csrfToken,
        },
      }
    );

    return response.data.data;
  },

  async logout(): Promise<void> {
    const csrfToken = await fetchCsrfToken();

    await api.post(
      endpoints.auth.logout,
      undefined,
      {
        headers: {
          "X-CSRF-Token": csrfToken,
        },
      }
    );
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<AuthResponse<User>>(
      endpoints.auth.me
    );

    return response.data.data;
  },
};

export { getErrorMessage };

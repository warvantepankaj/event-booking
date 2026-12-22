export const endpoints = {
  auth: {
    csrfToken: '/auth/csrf-token',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
    register: '/auth/register',
  },
} as const

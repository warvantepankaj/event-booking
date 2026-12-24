export const endpoints = {
  auth: {
    csrfToken: '/auth/csrf-token',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
    register: '/auth/register',
  },
  events: {
    all: "/events",
    myEvents: "/events/my-events",
    create: "/events",
    update: (id: string) => `/events/${id}`,
    delete: (id: string) => `/events/${id}`,
  },

  bookings: {
    create: "/bookings",
    myBookings: "/bookings/me",
    byId: (id: string) => `/bookings/${id}`,
    cancel: (id: string) => `/bookings/${id}/cancel`,
  },
} as const

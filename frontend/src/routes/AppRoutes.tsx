import {
  lazy,
  Suspense,
} from "react";

import {
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import { Loader } from "@/components/common/Loader";

import MainLayout from "@/components/layout/MainLayout";

import { useAuth } from "@/features/auth/hooks/useAuth";

import type {
  UserRole,
} from "@/features/auth/types/auth.types";

// Authentication pages
import { Login } from "@/features/auth/pages/Login";

import {
  Register,
} from "@/features/auth/pages/Register";

// Lazy-loaded event pages
const EventsPage = lazy(
  () => import("@/features/events/pages/EventsPage")
);

const EventDetailsPage = lazy(
  () =>
    import(
      "@/features/events/pages/EventDetailsPage"
    )
);

const CreateEventPage = lazy(
  () =>
    import(
      "@/features/events/pages/CreateEventPage"
    )
);

const EditEventPage = lazy(
  () =>
    import(
      "@/features/events/pages/EditEventPage"
    )
);

const MyEventsPage = lazy(
  () =>
    import(
      "@/features/events/pages/MyEventsPage"
    )
);

// Lazy-loaded booking page
const MyBookingsPage = lazy(
  () =>
    import(
      "@/features/bookings/pages/MyBookingsPage"
    )
);

// Role-based authorization
function RoleGuard({
  role,
}: {
  role: UserRole;
}) {
  const { user } = useAuth();

  return user?.role === role ? (
    <Outlet />
  ) : (
    <Navigate to="/" replace />
  );
}

export function AppRoutes() {
  const { user, loading } = useAuth();

  // Verify existing authentication session
  if (loading) {
    return (
      <Loader label="Checking your session" />
    );
  }

  return (
    <Suspense
      fallback={
        <Loader label="Loading page" />
      }
    >
      <Routes>
        {/* Authentication routes */}
        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* Authenticated routes */}
        <Route
          element={
            user ? (
              <MainLayout />
            ) : (
              <Navigate
                to="/login"
                replace
              />
            )
          }
        >
          {/* Common routes */}
          <Route
            index
            element={<EventsPage />}
          />

          <Route
            path="/events/:id"
            element={<EventDetailsPage />}
          />

          {/* Customer routes */}
          <Route
            element={
              <RoleGuard role="CUSTOMER" />
            }
          >
            <Route
              path="/my-bookings"
              element={<MyBookingsPage />}
            />
          </Route>

          {/* Organizer routes */}
          <Route
            element={
              <RoleGuard role="ORGANIZER" />
            }
          >
            <Route
              path="/my-events"
              element={<MyEventsPage />}
            />

            <Route
              path="/events/create"
              element={<CreateEventPage />}
            />

            <Route
              path="/events/:id/edit"
              element={<EditEventPage />}
            />
          </Route>
        </Route>

        {/* Fallback route */}
        <Route
          path="*"
          element={
            <Navigate to="/" replace />
          }
        />
      </Routes>
    </Suspense>
  );
}
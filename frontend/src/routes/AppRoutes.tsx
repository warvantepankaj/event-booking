import {
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import { Loader } from "@/components/common/Loader";

import MainLayout from "@/components/layout/MainLayout";

// Authentication
import { useAuth } from "@/features/auth/hooks/useAuth";

import type {
  UserRole,
} from "@/features/auth/types/auth.types";

import { Login } from "@/features/auth/pages/Login";

import {
  Register,
} from "@/features/auth/pages/Register";

// Events
import EventsPage from "@/features/events/pages/EventsPage";

import EventDetailsPage from "@/features/events/pages/EventDetailsPage";

import CreateEventPage from "@/features/events/pages/CreateEventPage";

import EditEventPage from "@/features/events/pages/EditEventPage";

import MyEventsPage from "@/features/events/pages/MyEventsPage";

// Bookings
import MyBookingsPage from "@/features/bookings/pages/MyBookingsPage";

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

  // Wait for session verification
  if (loading) {
    return (
      <Loader label="Checking your session" />
    );
  }

  return (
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
            <Navigate to="/login" replace />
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
          element={<RoleGuard role="CUSTOMER" />}
        >
          <Route
            path="/my-bookings"
            element={<MyBookingsPage />}
          />
        </Route>

        {/* Organizer routes */}
        <Route
          element={<RoleGuard role="ORGANIZER" />}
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

      {/* Unknown routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}